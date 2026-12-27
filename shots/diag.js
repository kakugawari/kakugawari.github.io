module.exports = async (b, U, open, dev) => {
  for (const swipe of [true, false]) {
    const p = await open(() => { window.__test = window.__noloop = true; window.__ev = []; for (const k of ['pointerdown', 'pointerup', 'pointercancel', 'touchstart', 'touchend', 'click']) addEventListener(k, e => __ev.push(k + ':' + (e.target.id || e.target.className || e.target.tagName)), true); }, false, { ...dev, viewport: { width: 430, height: 739 } });
    const play = () => p.evaluate(() => { let k = 0; while (__g.G.st === 'aim' && k++ < 70) { __g.shoot(7.5, 0, 0); let n = 0; while (__g.G.st === 'roll' && n++ < 1500) __g.tick(1 / 60); if (__g.G.skip) __g.G.skip(); while (__g.G.st === 'sweep' && n++ < 2500) __g.tick(1 / 60); } });
    await p.tap('[data-m="1"]'); await p.tap('#duoGo');
    if (swipe) { const d = await p.context().newCDPSession(p); const T = (type, y) => d.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: 215, y }] }); await T('touchStart', 480); for (let i = 1; i < 7; i++) { await T('touchMove', 480 - i * 45); await p.waitForTimeout(12); } await T('touchEnd'); }
    console.log('swipe', swipe, await p.evaluate(() => __g.G.st)); if (swipe) await p.evaluate(() => { let n = 0; while (__g.G.st === 'roll' && n++ < 1500) __g.tick(1 / 60); if (__g.G.skip) __g.G.skip(); while (__g.G.st === 'sweep' && n++ < 2500) __g.tick(1 / 60); });
    await play(); await p.evaluate(() => { __ev.length = 0; });
    for (let i = 0; i < 2; i++) { await p.tap('#home2').catch(e => console.log('x', e.message.slice(0, 60))); await p.waitForTimeout(400); const o = await p.evaluate(() => [__g.G.st, __ev.splice(0), document.getElementById('title').hidden, document.getElementById('end').hidden]); console.log('DIAG', swipe, i, JSON.stringify(o)); if (o[0] === 'title') break; }
  }
};
