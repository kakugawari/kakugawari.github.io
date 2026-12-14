// scenes.js — デモの舞台づくり (画面とは別。node でも動く)
(function (root) {
  const P = root.Physics2D || (typeof require === 'function' ? require('./physics2d.js') : null);
  const S = {};
  const COLORS = ['#e2412f', '#f2b705', '#2f6fd6', '#2f9e5b', '#f07f1d', '#7a4fd0', '#e4629a', '#18a3a8'];
  S.COLORS = COLORS;
  const pick = i => COLORS[((i % COLORS.length) + COLORS.length) % COLORS.length];
  function wallBox(x0, y0, x1, y1, o) { return P.box((x0 + x1) / 2, (y0 + y1) / 2, x1 - x0, y1 - y0, Object.assign({ type: 'static' }, o)); }
  // 上面が (x0,y0)→(x1,y1) の坂 (厚さ t)
  function ramp(x0, y0, x1, y1, t, o) {
    const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy), nx = -dy / l * (dx > 0 ? -1 : 1), ny = dx / l * (dx > 0 ? 1 : -1);
    // 下向き (y+) に厚み
    const ox = Math.abs(nx) * Math.sign(ny) === 0 ? 0 : 0;
    return P.polygon(0, 0, [[x0, y0], [x1, y1], [x1, y1 + t], [x0, y0 + t]], Object.assign({ type: 'static' }, o));
  }

  // ---------- ビリヤード (上から見る。単位は dm) ----------
  S.billiards = function () {
    const W = 12.7, H = 25.4, R = 0.286;
    const world = new P.World({
      gravity: [0, 0], hz: 240, velocityIterations: 8,
      mixRestitution: (a, b) => (a.data && b.data && a.data.ball && b.data.ball) ? 0.94 : 0.76,
      mixFriction: (a, b) => (a.data && b.data && a.data.ball && b.data.ball) ? 0.05 : 0.18
    });
    world.settings.velocityThreshold = 0.3;
    const cush = { type: 'static', friction: 0.18, restitution: 0.76, data: { cushion: true } };
    const D = 0.55, cg = 1.05, sg = 0.62, j = 0.42; // 奥行き・角の口・横の口・あご
    // 左右
    for (const side of [0, 1]) {
      const x = side ? W : 0, o = side ? D : -D;
      for (const [y0, y1] of [[cg, H / 2 - sg], [H / 2 + sg, H - cg]]) {
        const a0 = y0 === cg ? y0 - j : y0 - j * 0.6, a1 = y1 === H - cg ? y1 + j : y1 + j * 0.6;
        world.add(P.polygon(0, 0, [[x, y0], [x, y1], [x + o, a1], [x + o, a0]], cush));
      }
    }
    // 上下
    for (const side of [0, 1]) {
      const y = side ? H : 0, o = side ? D : -D;
      world.add(P.polygon(0, 0, [[cg, y], [W - cg, y], [W - cg + j, y + o], [cg - j, y + o]], cush));
    }
    const pockets = [[-0.28, -0.28, 0.62], [W + 0.28, -0.28, 0.62], [-0.28, H + 0.28, 0.62], [W + 0.28, H + 0.28, 0.62], [-0.5, H / 2, 0.58], [W + 0.5, H / 2, 0.58]]
      .map(([x, y, r]) => ({ x, y, r }));
    const ballOpt = { restitution: 0.94, friction: 0.05, density: 1, rollFriction: 2.2, linearDamping: 0.1, angularDamping: 3 };
    const balls = [];
    const BALL_COLORS = ['#f2c200', '#2456c6', '#d6312a', '#6b3fb0', '#f07f1d', '#1f8a4c', '#8a2c22', '#1b1b1b'];
    function rack() {
      for (const b of balls) world.remove(b);
      balls.length = 0;
      // 1〜15 を三角に (8を真ん中)
      const order = [1, 9, 2, 10, 8, 3, 11, 7, 14, 4, 5, 13, 15, 6, 12];
      let k = 0; const fy = H * 0.25, dx = R * 2.02;
      for (let row = 0; row < 5; row++) for (let i = 0; i <= row; i++) {
        const n = order[k++], x = W / 2 + (i - row / 2) * dx, y = fy - row * dx * Math.sqrt(3) / 2;
        balls.push(world.add(P.circle(x, y, R, Object.assign({}, ballOpt, { data: { ball: true, n, color: BALL_COLORS[(n - 1) % 8], stripe: n > 8 } }))));
      }
      placeCue();
    }
    let cue = null;
    function placeCue() {
      if (cue && cue.world) world.remove(cue);
      cue = world.add(P.circle(W / 2, H * 0.75, R, Object.assign({}, ballOpt, { data: { ball: true, n: 0, color: '#fbfaf5', cue: true } })));
      st.cue = cue;
    }
    const st = { world, W, H, R, pockets, balls, cue: null, sunk: [], rack, placeCue, shots: 0 };
    rack();
    /** 毎ステップ: ポケットに落ちた玉を集める */
    world.on('step', () => {
      for (const b of world.bodies) {
        if (!b.data || !b.data.ball) continue;
        let gone = b.x < -0.95 || b.x > W + 0.95 || b.y < -0.95 || b.y > H + 0.95;
        for (const p of pockets) if ((b.x - p.x) ** 2 + (b.y - p.y) ** 2 < p.r * p.r) gone = true;
        if (gone) { world.remove(b); if (b.data.cue) st.cueSunk = true; else { st.sunk.push(b.data); const i = balls.indexOf(b); if (i >= 0) balls.splice(i, 1); } if (st.onSink) st.onSink(b); }
      }
    });
    st.moving = () => world.bodies.some(b => b.data && b.data.ball && b.awake && (Math.abs(b.vx) + Math.abs(b.vy) > 0.02));
    st.shoot = (dx, dy, power) => { if (!cue.world) return; const l = Math.hypot(dx, dy) || 1; cue.setVelocity(dx / l * power, dy / l * power); st.shots++; };
    st.MAX_SPEED = 34;
    return st;
  };

  // ---------- ドミノ ----------
  S.domino = function () {
    const world = new P.World({ gravity: [0, 9.8] });
    const st = { world, view: { x: 0, y: -16.4, w: 10, h: 16.8 }, dominos: [] };
    world.add(wallBox(-6, 0, 16, 2, { friction: 0.6, data: { kind: 'ground' } }));
    world.add(wallBox(-1, -30, 0, 0, { data: { kind: 'wall' } }), wallBox(10, -30, 11, 0, { data: { kind: 'wall' } }));
    const shelf = (x0, x1, y) => world.add(wallBox(x0, y, x1, y + 0.3, { friction: 0.6, data: { kind: 'shelf' } }));
    const dom = (x, ytop, h, i, o) => { const t = Math.max(0.1, h * 0.17); const d = world.add(P.box(x, ytop - h / 2, t, h, Object.assign({ density: 2, friction: 0.45, data: { kind: 'domino', color: pick(i) } }, o))); st.dominos.push(d); return d; };
    // だん1 (右へ)
    shelf(0.6, 7.1, -12.6);
    for (let i = 0; i < 14; i++) dom(1.0 + i * 0.42, -12.6, 0.8, 0);
    st.ball1 = world.add(P.circle(6.86, -12.6 - 0.36, 0.36, { density: 0.5, friction: 0.6, data: { kind: 'ball', color: '#1d1b1a' } }));
    world.add(ramp(9.95, -11.4, 6.85, -10.2, 0.25, { friction: 0.5, data: { kind: 'shelf' } }));
    // だん2 (左へ)
    shelf(0.75, 6.9, -10.2);
    for (let i = 0; i < 12; i++) dom(6.1 - i * 0.42, -10.2, 0.8, 2).data.dir = -1;
    st.ball2 = world.add(P.circle(1.03, -10.2 - 0.36, 0.36, { density: 0.5, friction: 0.6, data: { kind: 'ball', color: '#1d1b1a' } }));
    world.add(ramp(0.05, -8.4, 2.25, -6.2, 0.25, { friction: 0.4, data: { kind: 'shelf' } }));
    // だん3 (右へ、だんだん大きく)
    shelf(2.2, 9.95, -6.2);
    let x = 2.9, h = 0.5;
    for (let i = 0; i < 9; i++) { dom(x, -6.2, h, 3 + (i % 2) * 1); x += h * 0.55; h *= 1.15; }
    // ゴールのつみき
    const gx = x + 0.35;
    st.goal = [];
    for (let r = 0; r < 4; r++) st.goal.push(world.add(P.box(gx, -6.2 - 0.25 - r * 0.5, 0.5, 0.5, { density: 0.3, data: { kind: 'goal', color: pick(5 + r) } })));
    st.goalDone = () => st.goal.some(g => Math.abs(g.angle) > 0.5 || Math.abs(g.x - gx) > 0.6);
    st.first = st.dominos[0];
    st.start = () => { const d = st.first; d.applyImpulse(0.7 * d.mass, 0, d.x, d.y - 0.3); };
    st.fallen = () => st.dominos.filter(d => Math.abs(d.angle) > 0.6).length;
    return st;
  };

  // ---------- つみき ----------
  S.blocks = function (preset) {
    const world = new P.World({ gravity: [0, 9.8] });
    const st = { world, view: { x: 0, y: -16.4, w: 10, h: 16.8 }, n: 0 };
    st.ground = world.add(P.box(5, 1, 30, 2, { type: 'kinematic', friction: 0.7, data: { kind: 'ground' } }));
    world.add(wallBox(-1.2, -40, -0.2, 0.2), wallBox(10.2, -40, 11.2, 0.2));
    const blk = (b) => { b.data = Object.assign({ kind: 'block', color: pick(st.n++) }, b.data); b.friction = 0.6; return world.add(b); };
    st.make = (kind, x, y, angle) => {
      const o = { angle: angle || 0 };
      if (kind === 'box') return blk(P.box(x, y, 0.9, 0.9, o));
      if (kind === 'plank') return blk(P.box(x, y, 2.6, 0.3, o));
      if (kind === 'pillar') return blk(P.box(x, y, 0.35, 1.5, o));
      if (kind === 'tri') return blk(P.polygon(x, y, [[-0.6, 0.45], [0.6, 0.45], [0, -0.55]], o));
      if (kind === 'ball') return blk(P.circle(x, y, 0.45, Object.assign(o, { rollingResistance: 0.03 })));
      if (kind === 'hex') return blk(P.regular(x, y, 6, 0.5, o));
    };
    st.clear = () => { for (const b of world.bodies.slice()) if (b.data && b.data.kind === 'block') world.remove(b); st.n = 0; };
    st.preset = (p) => {
      st.clear();
      if (p === 'tower') { for (let i = 0; i < 14; i++) st.make('box', 5, -0.45 - i * 0.92); }
      if (p === 'pyramid') { for (let r = 0; r < 8; r++) for (let i = 0; i < 8 - r; i++) st.make('box', 5 + (i - (7 - r) / 2) * 0.94, -0.45 - r * 0.92); }
      if (p === 'castle') {
        let y = 0;
        for (let lv = 0; lv < 4; lv++) {
          const w = 3 - lv * 0.5;
          for (const dx of [-w / 2, w / 2]) st.make('pillar', 5 + dx, y - 0.75);
          y -= 1.5; st.make('plank', 5, y - 0.15); y -= 0.3;
          if (lv === 0) { st.make('pillar', 2.1, -0.75); st.make('pillar', 3.3, -0.75); st.make('plank', 2.7, -1.65); st.make('tri', 2.7, -2.25); st.make('pillar', 6.7, -0.75); st.make('pillar', 7.9, -0.75); st.make('plank', 7.3, -1.65); st.make('tri', 7.3, -2.25); }
        }
        st.make('tri', 5, y - 0.5);
      }
    };
    st.shake = 0;
    world.on('step', h => {
      const g = st.ground;
      if (st.shake > 0) { st.shake -= h; const t = 2 - st.shake; g.setVelocity(Math.cos(t * 14) * 0.18 * 14 * Math.min(1, st.shake * 2), 0); }
      else if (g.vx !== 0) { g.setVelocity(0, 0); g.setPosition(5, 1, 0); }
    });
    st.preset(preset || 'pyramid');
    return st;
  };

  // ---------- 坂道 ----------
  S.slope = function () {
    const world = new P.World({ gravity: [0, 9.8] });
    const st = { world, view: { x: 0, y: -16.4, w: 10, h: 16.8 }, n: 0, auto: false, t: 0 };
    world.add(wallBox(-6, 0, 16, 2, { friction: 0.6, data: { kind: 'ground' } }));
    world.add(wallBox(-1, -40, 0, 0), wallBox(10, -40, 11, 0));
    const rr = (a, b, c, d) => world.add(ramp(a, b, c, d, 0.3, { friction: 0.5, data: { kind: 'ramp' } }));
    rr(0, -13.6, 7.7, -11.9); rr(10, -9.9, 2.3, -8.2); rr(0, -6.2, 6.9, -4.7);
    // かざぐるま (ピン+モーター)
    const arm1 = world.add(P.box(7.6, -2.4, 3.2, 0.24, { density: 2, data: { kind: 'mill', color: '#1d1b1a' } }));
    const arm2 = world.add(P.box(7.6, -2.4, 0.24, 3.2, { density: 2, data: { kind: 'mill', color: '#1d1b1a' } }));
    world.add(new P.PinJoint(arm1, null, 7.6, -2.4, { enableMotor: true, motorSpeed: -1.2, maxMotorTorque: 400 }));
    world.add(new P.PinJoint(arm2, null, 7.6, -2.4, { enableMotor: true, motorSpeed: -1.2, maxMotorTorque: 400 }));
    arm1.group = -1; arm2.group = -1;
    st.mill = [arm1, arm2];
    const kinds = ['ball', 'hex', 'ball', 'box', 'ball', 'tri'];
    st.spawn = (x, y, kind) => {
      kind = kind || kinds[st.n % kinds.length];
      const o = { friction: 0.55, data: { kind: 'thing', shape: kind, color: pick(st.n++) } };
      let b;
      if (kind === 'ball') b = P.circle(x, y, 0.3 + (st.n % 3) * 0.06, Object.assign(o, { rollingResistance: 0.02 }));
      else if (kind === 'hex') b = P.regular(x, y, 6, 0.36, o);
      else if (kind === 'tri') b = P.regular(x, y, 3, 0.42, o);
      else b = P.box(x, y, 0.6, 0.6, o);
      world.add(b);
      const things = world.bodies.filter(q => q.data && q.data.kind === 'thing');
      if (things.length > 70) world.remove(things[0]);
      return b;
    };
    world.on('step', h => {
      if (st.auto) { st.t += h; if (st.t > 0.45) { st.t = 0; st.spawn(0.9 + Math.random() * 1.2, -15.6); } }
      for (const b of world.bodies) if (b.data && b.data.kind === 'thing' && (b.x < -2 || b.x > 12)) world.remove(b);
    });
    for (let i = 0; i < 6; i++) st.spawn(1 + i * 0.75, -15.2 + (i % 2) * 0.5);
    return st;
  };

  // ---------- ヤリとたま ----------
  S.spear = function () {
    const world = new P.World({ gravity: [0, 9.8] });
    const st = { world, view: { x: 0, y: -16.4, w: 10, h: 16.8 }, spears: [], best: 0, over: false, BOUNCE: 9.6, L: 0.8, R: 9.2 };
    world.add(wallBox(-3, 0, 13, 2, { friction: 0.4, data: { kind: 'ground' } }));
    world.add(wallBox(-3, -3000, st.L, 0, { friction: 0.2, restitution: 0.5, data: { kind: 'building' } }));
    world.add(wallBox(st.R, -3000, 13, 0, { friction: 0.2, restitution: 0.5, data: { kind: 'building' } }));
    const ball = st.ball = world.add(P.circle(5, -0.4, 0.32, { density: 0.4, friction: 0.2, restitution: 0.55, canSleep: false, data: { kind: 'ball' } }));
    ball.setVelocity(1.3, -st.BOUNCE);
    let bounce = false;
    world.on('begin', c => {
      if (c.a !== ball && c.b !== ball) return;
      const o = c.other(ball); if (!o.data || (o.data.kind !== 'spear' && o.data.kind !== 'ground')) return;
      const ny = c.a === ball ? -c.normal.y : c.normal.y; // 相手→玉 の向き
      if (ny < -0.5) bounce = o;
      if (st.onHit) st.onHit(c);
    });
    world.on('step', h => {
      if (bounce) { ball.setVelocity(ball.vx, -st.BOUNCE); if (st.onBounce) st.onBounce(bounce); bounce = false; }
      for (const s of st.spears) {
        if (s.type === 'kinematic') {
          const goal = s.data.goalX;
          if ((s.data.dir > 0 && s.x >= goal) || (s.data.dir < 0 && s.x <= goal)) { s.setPosition(goal, s.y); s.setType('static'); }
        }
      }
      const hgt = Math.max(0, -(ball.y + 0.32));
      if (hgt > st.best) st.best = hgt;
      if (!st.over && hgt < st.best - 14) { st.over = true; if (st.onOver) st.onOver(); }
      // 下に遠く離れたヤリは片づける
      for (const s of st.spears.slice()) if (s.y > ball.y + 30) { world.remove(s); st.spears.splice(st.spears.indexOf(s), 1); }
    });
    /** (x, y) までとどくヤリを、近いほうのビルから刺す */
    st.throwSpear = (x, y) => {
      const dir = x < (st.L + st.R) / 2 ? 1 : -1;
      const wallX = dir > 0 ? st.L : st.R;
      const reach = Math.max(1.4, Math.min(5.0, Math.abs(x - wallX)));
      const emb = 0.45, len = reach + emb, tip = 0.34, t = 0.16;
      const pts = [[-len / 2, -t / 2], [len / 2 - tip, -t / 2], [len / 2, 0], [len / 2 - tip, t / 2], [-len / 2, t / 2]].map(([px, py]) => [px * dir, py]);
      const s = world.add(P.polygon(0, y, pts, { type: 'kinematic', friction: 0.4, restitution: 0.3, data: { kind: 'spear', dir, len } }));
      // 重心がずれるので、いまの位置から「出きった位置」を決める
      const off = s.x; // 形の重心 (左右)
      s.data.goalX = wallX + dir * (len / 2 - emb) + off;
      s.setPosition(wallX - dir * (len / 2 + 0.05) + off, s.y);
      s.setVelocity(dir * 40, 0);
      st.spears.push(s);
      return s;
    };
    st.height = () => Math.max(0, -(ball.y + 0.32));
    return st;
  };

  if (typeof module === 'object' && module.exports) module.exports = S; else root.Scenes = S;
})(typeof globalThis !== 'undefined' ? globalThis : this);
