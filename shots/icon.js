module.exports = async (b, U, open) => {
  const p = await open(() => { window.__test = window.__noloop = true; }, false, { viewport: { width: 1024, height: 1024 }, deviceScaleFactor: 1 });
  await p.addStyleTag({ content: 'body>*:not(#gl){display:none!important}html,body{height:1024px!important}' });
  // A: ゲームの景色そのまま、当たる瞬間を低い目線で
  await p.evaluate(() => { const g = __g; g.G.st = 'x'; g.ballM.map = g.ballT[0]; g.P.rack(); g.P.launch(.06, 7.5, 0, 0); let n = 0; while (g.P.ball.position.z > -g.P.L + .12 && n++ < 3000) g.P.step(); });
  for (const [k, f] of [[0, 20], [1, 25], [2, 30], [3, 40]]) {
    await p.evaluate(([f]) => { const g = __g; for (let i = 0; i < f; i++) g.P.step();
      g.P.pins.forEach((q, i) => g.pinO[i].forEach(o => { o.visible = true; o.position.copy(q.position); o.quaternion.copy(q.quaternion); })); g.ballO.forEach(o => { o.position.copy(g.P.ball.position); });
      const c = new g.T.PerspectiveCamera(30, 1, .05, 60); c.position.set(-.35, .32, -g.P.L + 1.75); c.lookAt(.02, .33, -g.P.L - .2); g.gl.render(g.scene, c); }, [f]);
    await p.screenshot({ path: `out/icon-a${k}.png` });
  }
  // B: 同じ部品 (ピン・ボール・木のレーン) と、昭和の後光で組んだ 1 枚
  for (const v of [0, 1]) {
    await p.evaluate(([v]) => { const g = __g, T = g.T, s = new T.Scene(); s.environment = g.scene.environment;
      const bg = g.tex(1024, 1024, (c, w, h) => { const cx = w * .5, cy = h * .62; c.fillStyle = '#fbe6bd'; c.fillRect(0, 0, w, h); const N = 24, C = v ? ['#e4572e', '#f5b52e', '#12777a', '#fbe6bd'] : ['#f5b52e', '#fbe6bd'];
        for (let i = 0; i < N; i++) { c.fillStyle = C[i % C.length]; c.beginPath(); c.moveTo(cx, cy); c.arc(cx, cy, 1200, i * 2 * Math.PI / N, (i + 1) * 2 * Math.PI / N); c.fill(); }
        if (!v) [['#e4572e', 470], ['#fbe6bd', 405], ['#12777a', 380], ['#fbe6bd', 315], ['#f5b52e', 290], ['#7b2b14', 215]].forEach(([k, r]) => { c.fillStyle = k; c.beginPath(); c.arc(cx, cy, r, 0, 7); c.fill(); }); });
      s.background = bg; s.add(new T.HemisphereLight('#fff0d8', '#8a4a28', 1.3)); const l = new T.DirectionalLight('#fff2dc', 2.6); l.position.set(-1.2, 2.2, 1.6); l.castShadow = true; l.shadow.mapSize.set(2048, 2048); Object.assign(l.shadow.camera, { left: -1, right: 1, top: 1, bottom: -1, near: .1, far: 6 }); l.shadow.bias = -.0006; l.shadow.normalBias = .01; s.add(l);
      const lane = g.laneT.clone(); lane.repeat.set(1, .09); lane.offset.set(0, .5); lane.needsUpdate = true; const fl = new T.Mesh(new T.PlaneGeometry(1.05, 1.5), new T.MeshStandardMaterial({ map: lane, roughness: .3, envMapIntensity: .4 })); fl.rotation.x = -Math.PI / 2; fl.position.z = -.35; fl.receiveShadow = true; s.add(fl);
      const pin = (x, y, z, rz, rx) => { const o = new T.Mesh(g.pinG, g.pinM); o.position.set(x, y, z); o.rotation.set(rx, 0, rz); o.castShadow = o.receiveShadow = true; s.add(o); };
      pin(-.17, .235, -.18, .5, -.2); pin(.19, .25, -.2, -.55, -.15); pin(.01, .33, -.32, -.08, -.35);
      const bl = new T.Mesh(g.ballG, g.ballM); g.ballM.map = g.ballT[0]; bl.position.set(0, g.P.R, .12); bl.rotation.set(-.55, -.5, .1); bl.castShadow = true; s.add(bl);
      const c = new T.PerspectiveCamera(30, 1, .05, 20); c.position.set(0, .3, 1.25); c.lookAt(0, .215, -.1); g.gl.render(s, c); }, [v]);
    await p.screenshot({ path: `out/icon-b${v}.png` });
  }
};
