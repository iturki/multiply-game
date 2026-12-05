// حفظ البيانات في المتصفح (localStorage)
const Store = (() => {
  const KEY = 'multiplyGame.v1';
  const HISTORY_PER_TABLE = 20;   // آخر ٢٠ إجابة لكل جدول
  const MIN_FOR_STARS = 10;       // أقل عدد إجابات قبل ظهور النجوم
  const MAX_SESSIONS = 50;        // آخر ٥٠ جولة

  const ALL_TABLES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

  function defaults() {
    return {
      settings: { tables: ALL_TABLES.slice(), timer: 10, name: '', pin: null, muted: false },
      overall: 0,
      tableHistory: {},   // { "7": [1,0,1,...] }
      facts: {},          // { "7x3": { c: 2, t: 3 } }
      sessions: []        // [{ date, tables, correct, points }]
    };
  }

  let state = defaults();

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const saved = JSON.parse(raw);
        const d = defaults();
        state = { ...d, ...saved, settings: { ...d.settings, ...(saved.settings || {}) } };
      }
    } catch (e) {
      state = defaults();
    }
  }

  function save() {
    localStorage.setItem(KEY, JSON.stringify(state));
  }

  /** تسجيل إجابة واحدة: تحديث مجموع النقاط والنجوم ودقة العملية */
  function recordAnswer(table, n, correct) {
    state.overall = Math.max(0, state.overall + (correct ? 2 : -1));

    const h = state.tableHistory[table] || (state.tableHistory[table] = []);
    h.push(correct ? 1 : 0);
    if (h.length > HISTORY_PER_TABLE) h.splice(0, h.length - HISTORY_PER_TABLE);

    const key = table + 'x' + n;
    const f = state.facts[key] || (state.facts[key] = { c: 0, t: 0 });
    f.t++;
    if (correct) f.c++;

    save();
  }

  /** عدد النجوم (٠–٣) لجدول معيّن */
  function stars(table) {
    const h = state.tableHistory[table] || [];
    if (h.length < MIN_FOR_STARS) return 0;
    const acc = h.reduce((a, b) => a + b, 0) / h.length;
    if (acc >= 0.9) return 3;
    if (acc >= 0.75) return 2;
    if (acc >= 0.5) return 1;
    return 0;
  }

  function logSession(session) {
    state.sessions.unshift(session);
    if (state.sessions.length > MAX_SESSIONS) state.sessions.length = MAX_SESSIONS;
    save();
  }

  /** مسح التقدّم مع إبقاء الإعدادات */
  function resetProgress() {
    const settings = state.settings;
    state = defaults();
    state.settings = settings;
    save();
  }

  function updateSettings(patch) {
    Object.assign(state.settings, patch);
    save();
  }

  load();

  return {
    ALL_TABLES,
    get state() { return state; },
    get settings() { return state.settings; },
    save, recordAnswer, stars, logSession, resetProgress, updateSettings
  };
})();
