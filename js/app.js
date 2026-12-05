// التنقل بين الشاشات + الشاشة الرئيسية + نافذة التأكيد
const App = (() => {
  let current = 'home';
  const renderers = {};

  function show(name) {
    current = name;
    document.querySelectorAll('.screen').forEach(s => {
      s.classList.toggle('hidden', s.id !== 'screen-' + name);
    });
    if (renderers[name]) renderers[name]();
    window.scrollTo(0, 0);
  }

  function onShow(name, fn) { renderers[name] = fn; }

  /** نافذة تأكيد بالعربية. ترجع Promise<boolean> */
  function confirmBox(text, okText = 'نعم', cancelText = 'لا') {
    return new Promise(resolve => {
      $('modal-text').textContent = text;
      $('modal-ok').textContent = okText;
      $('modal-cancel').textContent = cancelText;
      $('modal-cancel').classList.toggle('hidden', !cancelText);
      $('modal').classList.remove('hidden');
      const done = val => {
        $('modal').classList.add('hidden');
        $('modal-ok').onclick = $('modal-cancel').onclick = null;
        resolve(val);
      };
      $('modal-ok').onclick = () => done(true);
      $('modal-cancel').onclick = () => done(false);
    });
  }

  function modalOpen() { return !$('modal').classList.contains('hidden'); }

  // ---------- الرئيسية ----------
  function renderHome() {
    const s = Store.settings;
    $('greeting').textContent = s.name ? `مرحبًا يا ${s.name}! 👋` : 'مرحبًا يا بطل! 👋';
    $('overall-score').textContent = ar(Store.state.overall);
    $('btn-mute').textContent = s.muted ? '🔇' : '🔊';

    $('tables-stars').innerHTML = Store.ALL_TABLES.map(t => {
      const off = !s.tables.includes(t);
      return `<div class="table-tile${off ? ' off' : ''}">
        <div class="tnum">${ar(t)}</div>
        <div class="stars">${starsHTML(Store.stars(t))}</div>
      </div>`;
    }).join('');
  }

  onShow('home', renderHome);

  $('btn-mute').addEventListener('click', () => {
    Store.updateSettings({ muted: !Store.settings.muted });
    $('btn-mute').textContent = Store.settings.muted ? '🔇' : '🔊';
  });

  document.querySelectorAll('.btn-home').forEach(b => b.addEventListener('click', () => show('home')));

  return {
    show, onShow, confirmBox, modalOpen,
    get current() { return current; }
  };
})();

window.addEventListener('DOMContentLoaded', () => App.show('home'));
