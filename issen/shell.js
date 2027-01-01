/*!
 * shell.js — どのアプリでも使う「共通の殻」。DOM を触らないので node でテストできる。
 *
 *   記録の保存   Shell.createStore   … localStorage に、アプリごとの名前で、まとめて書く
 *   自己ベスト   Shell.records       … 高いほど良い / 低いほど良い、遊んだ回数
 *   称号         Shell.titles        … しきい値の表から今の称号・次の称号・あと何か
 *   ずっと開く印 Shell.unlocks       … 一度開いたら、記録を消しても閉じない
 *   お金         Shell.wallet        … ためる・つかう (足りなければ使えない)
 *   ガチャ       Shell.gacha         … レア度の割合、天井、図鑑 (持っている数)
 *
 * ブラウザでは <script src="./shell.js"> で window.Shell になり、node からは require() できる。
 * アプリの中身 (core.js / app.js) は、この殻を呼ぶだけにする。殻そのものはアプリごとに書き換えない。
 */
(function (root, factory) {
  'use strict';
  if (typeof module === 'object' && typeof module.exports === 'object') {
    module.exports = factory();
  } else {
    root.Shell = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  /* ------------------------------------------------------------ 乱数 */

  /** 決まった順番で数を出す乱数。同じ seed からは同じ並び (テストで結果を固定できる)。 */
  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ------------------------------------------------------------ 記録の保存 */

  /** 何もしない置き場 (localStorage が使えないとき・テスト用)。 */
  function memoryStorage() {
    const m = new Map();
    return {
      getItem: (k) => (m.has(k) ? m.get(k) : null),
      setItem: (k, v) => { m.set(k, String(v)); },
      removeItem: (k) => { m.delete(k); }
    };
  }

  function clone(o) { return o === undefined ? undefined : JSON.parse(JSON.stringify(o)); }

  /** 足りない所だけ defaults で埋める (保存した値は消さない)。 */
  function fill(target, defaults) {
    for (const k of Object.keys(defaults)) {
      const d = defaults[k];
      if (!(k in target)) target[k] = clone(d);
      else if (d && typeof d === 'object' && !Array.isArray(d) && target[k] && typeof target[k] === 'object') fill(target[k], d);
    }
    return target;
  }

  /**
   * 記録の置き場を作る。
   *
   *   const store = Shell.createStore({ app: 'gomoku', defaults: { settings: { level: 2 } } });
   *   store.data.settings.level = 3;  store.save();
   *
   * - 置き場の名前は `kakugawari:<app>`。kakugawari のアプリは全部 同じ住所 (kakugawari.github.io) なので、
   *   名前をアプリごとに分けないと、別のアプリの記録を上書きしてしまう
   * - save() はすぐには書かず、少し待ってまとめて書く (操作のたびに書くと止まる。CLAUDE.md の落とし穴)。
   *   画面を閉じるときは flush() で書き切る (pwa.js が自動でやる)
   * - 形を変えたら version を上げ、migrate(古い data, 古い version) で直す
   *
   * data の中身: { v, records, unlocks, wallet, collection, pity, settings, app }
   */
  function createStore(opts) {
    const o = opts || {};
    if (!o.app || !/^[a-z0-9][a-z0-9_-]*$/.test(o.app)) throw new Error('createStore: app に英小文字の名前を渡す (例: "gomoku")');
    const storage = o.storage || (typeof localStorage !== 'undefined' ? safeLocalStorage() : memoryStorage());
    const key = 'kakugawari:' + o.app;
    const version = o.version || 1;
    const delay = o.delay === undefined ? 300 : o.delay;
    const base = { v: version, records: {}, unlocks: {}, wallet: { coins: 0 }, collection: {}, pity: {}, settings: {}, app: {} };
    const defaults = fill(clone(base), o.defaults || {});

    let data;
    let broken = false;
    try {
      const raw = storage.getItem(key);
      data = raw ? JSON.parse(raw) : null;
    } catch (e) { data = null; broken = true; }
    if (!data || typeof data !== 'object') data = {};
    if (data.v && data.v !== version && typeof o.migrate === 'function') {
      data = o.migrate(data, data.v) || data;
    }
    data.v = version;
    fill(data, defaults);

    let timer = null;
    const store = {
      key: key,
      data: data,
      /** 前の記録が読めなかった (壊れていた) か。読めなければ新しく始める */
      broken: broken,
      /** 少し待ってまとめて書く */
      save() {
        if (delay <= 0) { store.flush(); return; }
        if (timer) return;
        timer = setTimeout(() => { timer = null; store.flush(); }, delay);
      },
      /** 今すぐ書き切る。書けなかったら false */
      flush() {
        if (timer) { clearTimeout(timer); timer = null; }
        try { storage.setItem(key, JSON.stringify(store.data)); return true; } catch (e) { return false; }
      },
      /**
       * 自己ベストと遊んだ回数 (records) だけを消す。称号の印・お金・図鑑・設定は残す
       * (「記録を消したら、開いたごほうびまで閉じた」を防ぐ。CLAUDE.md の落とし穴)
       */
      resetRecords() {
        store.data.records = {};
        store.flush();
      },
      /** 全部消す (設定も印も)。いちばん強い消し方 */
      resetAll() {
        store.data = fill(clone(base), defaults);
        store.flush();
      },
      /** 記録を文字にする (別の端末へ写すとき・控え) */
      exportText() {
        return JSON.stringify({ app: o.app, data: store.data });
      },
      /** exportText() の文字から戻す。別のアプリの文字なら戻さない */
      importText(text) {
        let parsed;
        try { parsed = JSON.parse(text); } catch (e) { return false; }
        if (!parsed || parsed.app !== o.app || !parsed.data || typeof parsed.data !== 'object') return false;
        store.data = fill(parsed.data, defaults);
        store.flush();
        return true;
      }
    };
    return store;
  }

  /** Safari のプライベートモードなどで localStorage が投げることがある。投げたら置き場を手もとに切り替える */
  function safeLocalStorage() {
    try {
      const t = '__kakugawari_test__';
      localStorage.setItem(t, '1');
      localStorage.removeItem(t);
      return localStorage;
    } catch (e) {
      return memoryStorage();
    }
  }

  /* ------------------------------------------------------------ 自己ベスト */

  /**
   *   const rec = Shell.records(store);
   *   const r = rec.submit('10byou', 37);              // 高いほど良い (ふつう)
   *   const t = rec.submit('time', 12.4, { better: 'low' });  // 低いほど良い (タイム)
   *   r.isNew → 記録更新したか / r.best / r.prev / r.plays
   */
  function records(store) {
    const all = () => store.data.records;
    function entry(key) {
      if (!all()[key]) all()[key] = { best: null, plays: 0, last: null };
      return all()[key];
    }
    return {
      submit(key, value, opt) {
        const better = (opt && opt.better) || 'high';
        if (typeof value !== 'number' || !isFinite(value)) throw new Error('records.submit: 数を渡す');
        const e = entry(key);
        const prev = e.best;
        const isNew = prev === null || (better === 'low' ? value < prev : value > prev);
        if (isNew) e.best = value;
        e.plays++;
        e.last = value;
        store.save();
        return { best: e.best, prev: prev, isNew: isNew, plays: e.plays, first: prev === null };
      },
      best(key) { return all()[key] ? all()[key].best : null; },
      plays(key) { return all()[key] ? all()[key].plays : 0; },
      totalPlays() { return Object.values(all()).reduce((s, e) => s + (e.plays || 0), 0); }
    };
  }

  /* ------------------------------------------------------------ ずっと開く印 */

  /** 一度開いたら閉じない印。記録とは別に持つので、記録を消しても残る */
  function unlocks(store) {
    return {
      open(id) {
        if (store.data.unlocks[id]) return false;
        store.data.unlocks[id] = Date.now();
        store.save();
        return true;          // いま初めて開いた
      },
      has(id) { return !!store.data.unlocks[id]; },
      list() { return Object.keys(store.data.unlocks); }
    };
  }

  /* ------------------------------------------------------------ 称号 */

  /**
   * しきい値の表から称号を決める。表は「at 以上でその称号」。小さい順に並べる。
   *
   *   const T = Shell.titles([
   *     { at: 0,  name: 'みならい' },
   *     { at: 10, name: 'いっちょまえ' },
   *     { at: 30, name: 'めいじん' }
   *   ]);
   *   T.of(17) → { index: 1, name: 'いっちょまえ', next: { name: 'めいじん', at: 30 }, need: 13, progress: 0.35 }
   *
   * 低いほど良い (タイム) ときは { better: 'low' } を付け、表は「at 以下でその称号」で、大きい順に並べる。
   *
   * T.track(store, 'main', value) … 取ったことのある いちばん上の称号を印として残す。
   * 戻り値の earned に、いま新しく取った称号が入る (れんだで 1→3 段飛ばしたら 2つ入る)。
   */
  function titles(list, opt) {
    const low = !!(opt && opt.better === 'low');
    if (!Array.isArray(list) || !list.length) throw new Error('titles: 表を渡す');
    for (let i = 1; i < list.length; i++) {
      if (low ? list[i].at >= list[i - 1].at : list[i].at <= list[i - 1].at) {
        throw new Error('titles: 表の並びが逆 (' + list[i - 1].name + ' → ' + list[i].name + ')');
      }
    }
    const reaches = (v, t) => (low ? v <= t.at : v >= t.at);

    function of(value) {
      let index = -1;
      if (typeof value === 'number' && isFinite(value)) {
        for (let i = 0; i < list.length; i++) if (reaches(value, list[i])) index = i;
      }
      const cur = index >= 0 ? list[index] : null;
      const next = list[index + 1] || null;
      let progress = 1;
      let need = 0;
      if (next) {
        const from = cur ? cur.at : (low ? next.at * 2 : 0);
        const span = Math.abs(next.at - from) || 1;
        const v = typeof value === 'number' && isFinite(value) ? value : from;
        progress = Math.max(0, Math.min(1, Math.abs(v - from) / span));
        need = Math.abs(next.at - v);
      }
      return {
        index: index,
        name: cur ? cur.name : null,
        title: cur,
        next: next ? { name: next.name, at: next.at } : null,
        need: need,
        progress: progress,
        top: !next
      };
    }

    function track(store, id, value) {
      const r = of(value);
      const key = 'title:' + id;
      const had = typeof store.data.unlocks[key] === 'number' ? store.data.unlocks[key] : -1;
      const earned = [];
      if (r.index > had) {
        for (let i = had + 1; i <= r.index; i++) earned.push(list[i]);
        store.data.unlocks[key] = r.index;
        store.save();
      }
      return Object.assign(r, { earned: earned, highest: Math.max(had, r.index) });
    }

    /** 取ったことのある いちばん上の称号 (記録を消しても残る) */
    function highest(store, id) {
      const i = store.data.unlocks['title:' + id];
      return typeof i === 'number' && i >= 0 ? list[i] : null;
    }

    return { list: list, of: of, track: track, highest: highest };
  }

  /* ------------------------------------------------------------ お金 */

  function wallet(store, name) {
    const k = name || 'coins';
    const w = store.data.wallet;
    if (typeof w[k] !== 'number') w[k] = 0;
    return {
      get() { return w[k]; },
      add(n) {
        if (!(n >= 0)) throw new Error('wallet.add: 0 以上の数を渡す');
        w[k] += Math.floor(n);
        store.save();
        return w[k];
      },
      /** 足りれば払って true、足りなければ何もせず false */
      spend(n) {
        if (!(n >= 0) || w[k] < n) return false;
        w[k] -= n;
        store.save();
        return true;
      },
      can(n) { return w[k] >= n; }
    };
  }

  /* ------------------------------------------------------------ ガチャ */

  /**
   *   const G = Shell.gacha({
   *     id: 'buki',
   *     rates: { N: 70, R: 25, SR: 5 },               // 合計は 100 でなくてよい (重み)
   *     items: [ { id: 'ken', name: 'けん', rarity: 'N' }, … ],
   *     pity: { rarity: 'SR', every: 30 },            // 30 回 SR が出なければ、30 回目は必ず SR (天井)
   *     cost: 10                                      // 1 回のねだん (wallet から払う)
   *   });
   *   const res = G.pull(store, rng, 10);   // 10 連。お金が足りなければ null
   *   res[i] → { item, isNew, count, pity }   isNew は図鑑に初めて入ったか
   *
   * - 引いた数は store.data.collection[gachaId][itemId] にたまる (かぶりは数が増える。合成などに使える)
   * - 天井の数は store.data.pity[gachaId] に残るので、アプリを閉じても続きから数える
   * - rng を渡さなければ Math.random。テストでは Shell.mulberry32(seed) を渡して結果を固定する
   */
  function gacha(cfg) {
    if (!cfg || !cfg.id) throw new Error('gacha: id を渡す');
    const rates = cfg.rates || {};
    const items = cfg.items || [];
    const byRarity = {};
    for (const it of items) {
      if (!(it.rarity in rates)) throw new Error('gacha: ' + it.id + ' のレア度 ' + it.rarity + ' が rates に無い');
      (byRarity[it.rarity] = byRarity[it.rarity] || []).push(it);
    }
    const rarities = Object.keys(rates).filter((r) => rates[r] > 0 && byRarity[r]);
    if (!rarities.length) throw new Error('gacha: 出せる物が無い');
    const total = rarities.reduce((s, r) => s + rates[r], 0);
    const pity = cfg.pity && byRarity[cfg.pity.rarity] ? cfg.pity : null;
    const cost = cfg.cost || 0;

    function pickRarity(rnd) {
      let x = rnd() * total;
      for (const r of rarities) { x -= rates[r]; if (x < 0) return r; }
      return rarities[rarities.length - 1];
    }

    /** 1 回ぶん。お金は払わない (払うのは pull) */
    function drawOne(store, rnd) {
      const counter = store.data.pity;
      const since = (counter[cfg.id] || 0) + 1;
      let rarity = pickRarity(rnd);
      let forced = false;
      if (pity && rarity !== pity.rarity && since >= pity.every) { rarity = pity.rarity; forced = true; }
      counter[cfg.id] = rarity === (pity && pity.rarity) ? 0 : since;
      const pool = byRarity[rarity];
      const item = pool[Math.floor(rnd() * pool.length)];
      const col = store.data.collection[cfg.id] = store.data.collection[cfg.id] || {};
      const isNew = !col[item.id];
      col[item.id] = (col[item.id] || 0) + 1;
      return { item: item, rarity: rarity, isNew: isNew, count: col[item.id], pity: forced };
    }

    return {
      items: items,
      cost: cost,
      /** 何回で天井か (天井が無ければ null) */
      untilPity(store) {
        if (!pity) return null;
        return Math.max(1, pity.every - (store.data.pity[cfg.id] || 0));
      },
      /** n 回引く。お金が足りなければ null で、何も変わらない */
      pull(store, rng, n) {
        const times = Math.max(1, Math.floor(n || 1));
        if (cost && !wallet(store).spend(cost * times)) return null;
        const rnd = rng || Math.random;
        const out = [];
        for (let i = 0; i < times; i++) out.push(drawOne(store, rnd));
        store.save();
        return out;
      },
      /** 図鑑: 持っている数 (0 なら まだ) */
      owned(store, itemId) {
        const col = store.data.collection[cfg.id] || {};
        return col[itemId] || 0;
      },
      /** 図鑑のうめぐあい { have, all } */
      progress(store) {
        const col = store.data.collection[cfg.id] || {};
        return { have: items.filter((it) => col[it.id]).length, all: items.length };
      },
      /** 何枚かを使って別の物にする (合成)。足りなければ false */
      use(store, itemId, n) {
        const col = store.data.collection[cfg.id] || {};
        const k = n || 1;
        if ((col[itemId] || 0) < k) return false;
        col[itemId] -= k;
        store.save();
        return true;
      },
      /** 確かめ用: 1 回あたりの出やすさ (%) */
      chance() {
        const o = {};
        for (const r of rarities) o[r] = Math.round((rates[r] / total) * 10000) / 100;
        return o;
      }
    };
  }

  return {
    mulberry32: mulberry32,
    memoryStorage: memoryStorage,
    createStore: createStore,
    records: records,
    unlocks: unlocks,
    titles: titles,
    wallet: wallet,
    gacha: gacha
  };
});
