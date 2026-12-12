/*!
 * app.js — 画面まわり。操作と描画はここに書く。
 *
 * ここにあるのは殻の使い方の見本 (5 秒れんだ + ガチャ)。新しいアプリでは中身ごと書き換えてよい。
 * 殻の呼び方だけ残しておくと便利:
 *   const store = Shell.createStore({ app: APP.id, defaults: {...} })   記録の置き場
 *   Shell.records(store) / Shell.titles([...]) / Shell.wallet(store) / Shell.gacha({...})
 */
(function () {
  'use strict';

  const S = window.Shell;
  const store = S.createStore({ app: window.APP.id, defaults: { settings: { sound: true } } });
  const rec = S.records(store);
  const coins = S.wallet(store);

  // 称号の表: 「at 回以上で その称号」
  const TITLES = S.titles([
    { at: 1, name: 'たたきはじめ' },
    { at: 15, name: 'いっちょまえ' },
    { at: 25, name: 'はやうち' },
    { at: 35, name: 'れんだめいじん' },
    { at: 45, name: 'かみのゆび' }
  ]);

  const GACHA = S.gacha({
    id: 'omamori',
    cost: 10,
    rates: { N: 70, R: 25, SR: 5 },
    pity: { rarity: 'SR', every: 30 },
    items: [
      { id: 'maru', name: 'まる', icon: '⚪', rarity: 'N' },
      { id: 'sankaku', name: 'さんかく', icon: '🔺', rarity: 'N' },
      { id: 'shikaku', name: 'しかく', icon: '🟦', rarity: 'N' },
      { id: 'hoshi', name: 'ほし', icon: '⭐', rarity: 'N' },
      { id: 'tsuki', name: 'つき', icon: '🌙', rarity: 'R' },
      { id: 'taiyou', name: 'たいよう', icon: '☀️', rarity: 'R' },
      { id: 'niji', name: 'にじ', icon: '🌈', rarity: 'R' },
      { id: 'kinkan', name: 'きんのかんむり', icon: '👑', rarity: 'SR' }
    ]
  });

  const $ = (id) => document.getElementById(id);
  const els = {
    coins: $('coins'), tap: $('btnTap'), result: $('result'), best: $('best'),
    title: $('title'), titleBar: $('titleBar'), gacha: $('btnGacha'), gacha10: $('btnGacha10'),
    gachaCost: $('gachaCost'), pity: $('pity'), dex: $('dex'), reset: $('btnReset'),
    build: $('build'), toast: $('toast')
  };

  const ROUND_MS = 5000;
  const state = { playing: false, taps: 0, endAt: 0, last: null, lastPull: [] };

  let toastTimer = null;
  function toast(text) {
    els.toast.textContent = text;
    els.toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => els.toast.classList.remove('show'), 1800);
  }

  function render() {
    els.coins.textContent = '🪙 ' + coins.get();
    els.result.textContent = state.playing ? String(state.taps) : (state.last === null ? '—' : state.last + 'かい');
    const best = rec.best('renda');
    els.best.textContent = 'じこベスト ' + (best === null ? '—' : best + 'かい') + ' ・ あそんだ ' + rec.plays('renda') + 'かい';
    const t = TITLES.of(best);
    const top = TITLES.highest(store, 'renda');
    els.title.textContent = 'しょうごう ' + ((top && top.name) || '—') +
      (t.next ? ' ・ つぎの「' + t.next.name + '」まで あと' + Math.ceil(t.need) + 'かい' : ' ・ いちばん上！');
    els.titleBar.style.width = Math.round(t.progress * 100) + '%';

    els.gachaCost.textContent = '1かい ' + GACHA.cost + 'まい';
    els.gacha.disabled = !coins.can(GACHA.cost);
    els.gacha10.disabled = !coins.can(GACHA.cost * 10);
    const p = GACHA.progress(store);
    els.pity.textContent = 'ずかん ' + p.have + '/' + p.all + ' ・ あと' + GACHA.untilPity(store) + 'かいで SR かくてい';
    els.dex.innerHTML = '';
    for (const it of GACHA.items) {
      const n = GACHA.owned(store, it.id);
      const li = document.createElement('li');
      li.className = 'dex-item r-' + it.rarity + (n ? '' : ' locked');
      li.innerHTML = '<span class="dex-icon"></span><span class="dex-name"></span>';
      li.querySelector('.dex-icon').textContent = n ? it.icon : '？';
      li.querySelector('.dex-name').textContent = n ? it.name + (n > 1 ? ' ×' + n : '') : it.rarity;
      els.dex.appendChild(li);
    }
  }

  function tick() {
    if (!state.playing) return;
    if (performance.now() >= state.endAt) { finish(); return; }
    requestAnimationFrame(tick);
  }

  function onTap() {
    if (!state.playing) {
      state.playing = true;
      state.taps = 0;
      state.endAt = performance.now() + ROUND_MS;
      els.tap.textContent = 'たたけ！';
      els.tap.classList.add('playing');
      requestAnimationFrame(tick);
    } else {
      state.taps++;
    }
    render();
  }

  function finish() {
    state.playing = false;
    state.last = state.taps;
    els.tap.textContent = 'もういちど';
    els.tap.classList.remove('playing');
    const r = rec.submit('renda', state.taps);
    coins.add(state.taps);
    const t = TITLES.track(store, 'renda', r.best);
    if (t.earned.length) toast('しょうごう「' + t.earned[t.earned.length - 1].name + '」をとった！');
    else if (r.isNew && !r.first) toast('きろく こうしん！');
    render();
  }

  function pull(n) {
    const res = GACHA.pull(store, null, n);
    if (!res) { toast('🪙 がたりない'); return; }
    state.lastPull = res;
    const best = res.slice().sort((a, b) => 'N R SR'.indexOf(b.rarity) - 'N R SR'.indexOf(a.rarity))[0];
    const news = res.filter((x) => x.isNew).length;
    toast(best.item.icon + ' ' + best.item.name + ' (' + best.rarity + ')' + (news ? ' ・ あたらしい ' + news + 'こ' : ''));
    render();
  }

  function main() {
    els.build.textContent = window.PWA ? window.PWA.build : '?';
    els.tap.addEventListener('pointerdown', (e) => { e.preventDefault(); onTap(); });
    els.gacha.addEventListener('click', () => pull(1));
    els.gacha10.addEventListener('click', () => pull(10));
    // 消すのは 2 回押したときだけ (confirm はホーム画面のアプリや Claude の仮ページで出ないことがある)
    let armed = 0;
    els.reset.addEventListener('click', () => {
      if (Date.now() - armed > 3000) {
        armed = Date.now();
        els.reset.textContent = 'もういちど押すと消す';
        setTimeout(() => { els.reset.textContent = 'きろくを消す'; }, 3000);
        return;
      }
      armed = 0;
      store.resetRecords();
      state.last = null;
      els.reset.textContent = 'きろくを消す';
      toast('きろくを消した (しょうごう・ずかん・🪙 は のこる)');
      render();
    });
    render();

    // 自動テストから中身をのぞくための入口
    window.__app = { state: () => state, store: store, render: render, finish: finish, pull: pull, onTap: onTap };
  }

  main();
})();
