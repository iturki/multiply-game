// الرمز السري للوالدين + شاشة الإعدادات
const Settings = (() => {
  // ---------------- الرمز السري ----------------
  // الأوضاع: create → confirm ، enter ، gate (نسيت الرمز)
  let mode = 'enter';
  let pendingPin = null;
  let afterEnter = 'settings';   // إلى أين بعد إدخال الرمز الصحيح
  let cancelTo = 'home';
  let gate = null;               // { a, b }

  function openPin(newMode, opts = {}) {
    afterEnter = opts.after || 'settings';
    cancelTo = opts.cancelTo || 'home';
    setMode(newMode);
    App.show('pin');
  }

  function setMode(m) {
    mode = m;
    $('pin-error').textContent = '';
    $('pin-input').value = '';
    $('pin-question').classList.add('hidden');
    $('pin-forgot').classList.toggle('hidden', m !== 'enter');
    $('pin-input').maxLength = 4;
    $('pin-input').type = 'password';

    if (m === 'create') {
      $('pin-title').textContent = '🔒 رمز سري للوالدين';
      $('pin-msg').textContent = 'أنشئ رمزًا من ٤ أرقام لحماية الإعدادات';
    } else if (m === 'confirm') {
      $('pin-title').textContent = '🔒 تأكيد الرمز';
      $('pin-msg').textContent = 'أعد إدخال الرمز نفسه';
    } else if (m === 'enter') {
      $('pin-title').textContent = '🔒 للوالدين فقط';
      $('pin-msg').textContent = 'أدخل الرمز السري';
    } else if (m === 'gate') {
      gate = { a: randInt(12, 19), b: randInt(12, 19) };
      $('pin-title').textContent = '🔑 نسيت الرمز؟';
      $('pin-msg').textContent = 'أجب عن هذه المسألة لإنشاء رمز جديد';
      $('pin-question').textContent = `${ar(gate.a)} × ${ar(gate.b)} = ؟`;
      $('pin-question').classList.remove('hidden');
      $('pin-input').maxLength = 3;
      $('pin-input').type = 'text';
    }
    setTimeout(() => $('pin-input').focus(), 50);
  }

  function submitPin() {
    const val = fromAr($('pin-input').value.trim());

    if (mode === 'gate') {
      if (parseInt(val, 10) === gate.a * gate.b) {
        afterEnter = 'settings';
        setMode('create');
      } else {
        setMode('gate');
        $('pin-error').textContent = 'إجابة غير صحيحة، جرّب مسألة أخرى';
      }
      return;
    }

    if (!/^\d{4}$/.test(val)) {
      $('pin-error').textContent = 'الرمز يجب أن يكون ٤ أرقام';
      return;
    }

    if (mode === 'create') {
      pendingPin = val;
      setMode('confirm');
    } else if (mode === 'confirm') {
      if (val === pendingPin) {
        Store.updateSettings({ pin: val });
        pendingPin = null;
        App.show('settings');
      } else {
        setMode('create');
        $('pin-error').textContent = 'الرمزان غير متطابقين، حاول مرة أخرى';
      }
    } else if (mode === 'enter') {
      if (val === Store.settings.pin) {
        if (afterEnter === 'create') setMode('create');
        else App.show('settings');
      } else {
        $('pin-input').value = '';
        $('pin-error').textContent = 'الرمز غير صحيح';
      }
    }
  }

  $('pin-ok').addEventListener('click', submitPin);
  $('pin-input').addEventListener('keydown', e => { if (e.key === 'Enter') submitPin(); });
  $('pin-cancel').addEventListener('click', () => { pendingPin = null; App.show(cancelTo); });
  $('pin-forgot').addEventListener('click', () => setMode('gate'));

  $('btn-settings').addEventListener('click', () => {
    if (Store.settings.pin) openPin('enter');
    else openPin('create');
  });

  // ---------------- الإعدادات ----------------
  function renderSettings() {
    const s = Store.settings;
    $('set-name').value = s.name;
    $('set-timer').value = s.timer;
    $('set-timer-val').textContent = ar(s.timer);
    $('set-tables-error').textContent = '';
    renderTablePicker();
  }

  function renderTablePicker() {
    const sel = Store.settings.tables;
    $('set-tables').innerHTML = Store.ALL_TABLES.map(t =>
      `<button class="tpick${sel.includes(t) ? ' on' : ''}" data-t="${t}">${ar(t)}</button>`
    ).join('');
  }

  $('set-tables').addEventListener('click', e => {
    const btn = e.target.closest('.tpick');
    if (!btn) return;
    const t = Number(btn.dataset.t);
    let sel = Store.settings.tables.slice();
    if (sel.includes(t)) {
      if (sel.length === 1) {
        $('set-tables-error').textContent = 'يجب اختيار جدول واحد على الأقل';
        return;
      }
      sel = sel.filter(x => x !== t);
    } else {
      sel.push(t);
      sel.sort((a, b) => a - b);
    }
    $('set-tables-error').textContent = '';
    Store.updateSettings({ tables: sel });
    renderTablePicker();
  });

  $('set-all').addEventListener('click', () => {
    Store.updateSettings({ tables: Store.ALL_TABLES.slice() });
    $('set-tables-error').textContent = '';
    renderTablePicker();
  });

  $('set-name').addEventListener('input', e => Store.updateSettings({ name: e.target.value.trim() }));

  $('set-timer').addEventListener('input', e => {
    const v = Number(e.target.value);
    $('set-timer-val').textContent = ar(v);
    Store.updateSettings({ timer: v });
  });

  $('set-change-pin').addEventListener('click', () => openPin('enter', { after: 'create', cancelTo: 'settings' }));

  $('set-reset').addEventListener('click', async () => {
    const ok = await App.confirmBox(
      'سيتم مسح كل النقاط والنجوم وسجل الجولات. لا يمكن التراجع عن ذلك. هل أنت متأكد؟',
      'نعم، امسح', 'إلغاء'
    );
    if (ok) {
      Store.resetProgress();
      await App.confirmBox('تم مسح التقدّم ✓', 'حسنًا', '');
    }
  });

  $('set-done').addEventListener('click', () => App.show('home'));

  App.onShow('settings', renderSettings);

  return { openPin };
})();
