// SPDX-License-Identifier: GPL-3.0-or-later
// やねうら王(WASM・1スレッド)を画面とは別に動かす
let engine = null;
const fail = e => postMessage({ type: 'error', message: String((e && e.message) || e) });
onmessage = async ev => {
  if (typeof ev.data === 'string') { if (engine) engine.postMessage(ev.data); return; }
  try {
    const get = async (name, kind) => {
      const r = await fetch(name);
      if (!r.ok) throw new Error(name + ' が見つかりません (' + r.status + ')');
      const b = await r.arrayBuffer();
      postMessage({ type: 'loaded', name, size: b.byteLength });
      return b;
    };
    const names = ['nn.bin', 'progress.bin', 'eval_options.txt'];
    const [wasm, ...files] = await Promise.all(['yaneuraou.wasm', ...names].map(n => get(n)));
    importScripts('yaneuraou.js');
    const m = await YaneuraOu({
      wasmBinary: wasm,
      locateFile: n => new URL(n, location.href).href,
      onUsiLine: l => postMessage(l),
      printErr: () => {},
      onAbort: r => fail('エンジンが止まりました: ' + r)
    });
    m.FS.mkdir('/eval');
    names.forEach((n, i) => m.FS.writeFile('/eval/' + n, new Uint8Array(files[i])));
    engine = m;
    postMessage({ type: 'ready' });
  } catch (e) { fail(e); }
};
