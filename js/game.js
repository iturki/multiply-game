// جولة اللعب: ١٠ أسئلة، مؤقت لكل سؤال، ثم شاشة النتيجة
const Game = (() => {
  const TOTAL = 10;
  const FEEDBACK_MS = 1500;
  const MAX_DIGITS = 3;

  const PRAISE = ['أحسنت! 🎉', 'ممتاز! ⭐', 'رائع! 👏', 'بطل! 💪', 'إجابة صحيحة! ✨'];

  let s = null;  // حالة الجولة الحالية

  // ---------- لوحة الأرقام ----------
  function buildKeypad() {
    const keys = [1, 2, 3, 4, 5, 6, 7, 8, 9];
    let html = keys.map(d => `<button class="key" data-d="${d}">${ar(d)}</button>`).join('');
    html += `<button class="key back" data-k="back" aria-label="مسح">⌫</button>`;
    html += `<button class="key" data-d="0">${ar(0)}</button>`;
    html += `<button class="key enter" data-k="enter">تحقق ✓</button>`;
    $('keypad').innerHTML = html;
  }

  $('keypad').addEventListener('click', e => {
    const k = e.target.closest('.key');
    if (!k || !s) return;
    if (k.dataset.d !== undefined) typeDigit(k.dataset.d);
    else if (k.dataset.k === 'back') backspace();
    else if (k.dataset.k === 'enter') submit(false);
  });

  document.addEventListener('keydown', e => {
    if (!s || App.current !== 'game' || App.modalOpen()) return;
    const d = fromAr(e.key);
    if (/^[0-9]$/.test(d)) { typeDigit(d); e.preventDefault(); }
    else if (e.key === 'Backspace') { backspace(); e.preventDefault(); }
    else if (e.key === 'Enter') { submit(false); e.preventDefault(); }
  });

  function typeDigit(d) {
    if (s.locked || s.paused) return;
    if (s.input.length >= MAX_DIGITS) return;
    if (s.input === '0') s.input = '';
    s.input += d;
    renderInput();
  }

  function backspace() {
    if (s.locked || s.paused) return;
    s.input = s.input.slice(0, -1);
    renderInput();
  }

  function renderInput() {
    $('answer').textContent = ar(s.input);
  }

  // ---------- بدء الجولة ----------
  function start() {
    const tables = Store.settings.tables;
    if (!tables.length) {
      App.confirmBox('اطلب من والديك اختيار الجداول من الإعدادات ⚙️', 'حسنًا', '');
      return;
    }

    // كل العمليات الممكنة من الجداول المختارة، بترتيب عشوائي وبدون تكرار
    const pool = [];
    tables.forEach(t => { for (let n = 1; n <= 10; n++) pool.push({ table: t, n }); });
    const qs = shuffle(pool).slice(0, TOTAL).map(q => ({ ...q, swap: Math.random() < 0.5 }));

    const starsBefore = {};
    Store.ALL_TABLES.forEach(t => { starsBefore[t] = Store.stars(t); });

    s = {
      qs, i: 0, correct: 0, points: 0,
      input: '', locked: false, paused: false, pendingNext: false,
      timeLimit: Store.settings.timer * 1000, remaining: 0, deadline: 0,
      raf: null, nextTimer: null,
      tables: tables.slice(), starsBefore
    };

    App.show('game');
    showQuestion();
  }

  function showQuestion() {
    const q = s.qs[s.i];
    const [a, b] = q.swap ? [q.n, q.table] : [q.table, q.n];
    $('question').textContent = `${ar(a)} × ${ar(b)} = ؟`;
    $('q-counter').textContent = `سؤال ${ar(s.i + 1)} من ${ar(TOTAL)}`;
    $('session-points').innerHTML = `${signedHTML(s.points)} نقطة`;
    $('feedback').textContent = '';
    $('feedback').className = 'feedback';
    $('answer').className = 'answer-box';
    s.input = '';
    s.locked = false;
    renderInput();
    startTimer(s.timeLimit);
  }

  // ---------- المؤقت ----------
  function startTimer(ms) {
    s.deadline = performance.now() + ms;
    cancelAnimationFrame(s.raf);
    tick();
  }

  function tick() {
    if (!s || s.locked || s.paused) return;
    const left = Math.max(0, s.deadline - performance.now());
    const frac = left / s.timeLimit;
    const bar = $('timer-bar');
    bar.style.width = (frac * 100) + '%';
    bar.className = 'timer-bar' + (frac < 0.25 ? ' danger' : frac < 0.5 ? ' warn' : '');
    $('timer-text').textContent = `${ar(Math.ceil(left / 1000))} ث`;
    if (left <= 0) { submit(true); return; }
    s.raf = requestAnimationFrame(tick);
  }

  function pause() {
    s.paused = true;
    cancelAnimationFrame(s.raf);
    s.remaining = Math.max(0, s.deadline - performance.now());
  }

  function resume() {
    s.paused = false;
    if (s.pendingNext) { s.pendingNext = false; next(); return; }
    if (!s.locked) startTimer(s.remaining);
  }

  // ---------- الإجابة ----------
  function submit(timedOut) {
    if (!s || s.locked || s.paused) return;
    if (!timedOut && s.input === '') {
      const box = $('answer');
      box.classList.remove('shake');
      void box.offsetWidth;
      box.classList.add('shake');
      return;
    }

    s.locked = true;
    cancelAnimationFrame(s.raf);

    const q = s.qs[s.i];
    const answer = q.table * q.n;
    const correct = !timedOut && parseInt(s.input, 10) === answer;

    Store.recordAnswer(q.table, q.n, correct);
    s.points += correct ? 2 : -1;
    if (correct) s.correct++;
    $('session-points').innerHTML = `${signedHTML(s.points)} نقطة`;

    const fb = $('feedback');
    if (correct) {
      $('answer').classList.add('correct');
      fb.textContent = PRAISE[randInt(0, PRAISE.length - 1)];
      fb.className = 'feedback good';
      Sound.play('correct');
    } else {
      $('answer').classList.add('wrong');
      if (timedOut) $('answer').textContent = ar(answer);
      fb.textContent = (timedOut ? '⏰ انتهى الوقت! ' : '✘ ') + `الإجابة الصحيحة: ${ar(answer)}`;
      fb.className = 'feedback bad';
      Sound.play('wrong');
    }

    s.nextTimer = setTimeout(next, FEEDBACK_MS);
  }

  function next() {
    if (!s) return;
    if (s.paused) { s.pendingNext = true; return; }
    s.i++;
    if (s.i >= TOTAL) finish();
    else showQuestion();
  }

  // ---------- الخروج المبكر ----------
  $('btn-quit').addEventListener('click', async () => {
    if (!s) return;
    pause();
    const ok = await App.confirmBox('هل تريد إنهاء الجولة؟', 'نعم، أنهِ', 'لا، أكمل');
    if (!s) return;
    if (ok) {
      clearTimeout(s.nextTimer);
      s = null;
      App.show('home');
    } else {
      resume();
    }
  });

  // ---------- النتيجة ----------
  function finish() {
    const done = s;
    s = null;

    Store.logSession({
      date: Date.now(),
      tables: done.tables,
      correct: done.correct,
      points: done.points
    });
    Sound.play('end');

    const c = done.correct;
    $('result-title').textContent =
      c === TOTAL ? 'علامة كاملة! 🏆' :
      c >= 8 ? 'رائع جدًا! 🌟' :
      c >= 5 ? 'جيد، استمر! 👍' :
      'لا بأس، تمرّن أكثر 💪';

    $('result-correct').innerHTML = `<span class="frac">${ar(c)}<small style="font-size:1rem"> / ${ar(TOTAL)}</small></span>`;
    $('result-points').innerHTML = signedHTML(done.points);
    $('result-overall').textContent = ar(Store.state.overall);

    const changes = [];
    Store.ALL_TABLES.forEach(t => {
      const before = done.starsBefore[t];
      const after = Store.stars(t);
      if (after > before) {
        changes.push(`<div class="star-change">${starsHTML(after)} نجوم جديدة في جدول ${ar(t)}!</div>`);
      } else if (after < before) {
        changes.push(`<div class="star-change down">${starsHTML(after)} جدول ${ar(t)} يحتاج تمرينًا أكثر</div>`);
      }
    });
    $('result-stars').innerHTML = changes.join('');

    App.show('result');
  }

  $('btn-start').addEventListener('click', start);
  $('btn-again').addEventListener('click', start);
  $('btn-result-home').addEventListener('click', () => App.show('home'));

  buildKeypad();

  return { start };
})();
