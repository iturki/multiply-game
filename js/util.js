// أدوات مساعدة عامة
const AR_DIGITS = '٠١٢٣٤٥٦٧٨٩';

/** تحويل الأرقام الغربية إلى أرقام عربية مشرقية */
function ar(n) {
  return String(n).replace(/[0-9]/g, d => AR_DIGITS[d]);
}

/** تحويل الأرقام العربية المشرقية (والفارسية) إلى غربية */
function fromAr(s) {
  return String(s)
    .replace(/[٠-٩]/g, d => AR_DIGITS.indexOf(d))
    .replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d));
}

/** رقم بإشارة (+٥ / −٣) داخل عنصر باتجاه LTR */
function signedHTML(n) {
  const sign = n > 0 ? '+' : n < 0 ? '−' : '';
  const cls = n > 0 ? 'pos' : n < 0 ? 'neg' : '';
  return `<span class="num ${cls}">${sign}${ar(Math.abs(n))}</span>`;
}

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function randInt(min, max) {
  return min + Math.floor(Math.random() * (max - min + 1));
}

const $ = id => document.getElementById(id);

function escapeHTML(s) {
  return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function starsHTML(count) {
  let s = '';
  for (let i = 0; i < 3; i++) s += `<span class="${i < count ? 'star-on' : 'star-off'}">★</span>`;
  return s;
}
