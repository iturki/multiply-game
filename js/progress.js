// شاشة التقدّم: دقّة كل عملية (١٠×١٠) + سجل آخر الجولات
const Progress = (() => {
  function renderGrid() {
    const facts = Store.state.facts;
    let html = '<div class="h">×</div>';
    for (let n = 1; n <= 10; n++) html += `<div class="h">${ar(n)}</div>`;

    Store.ALL_TABLES.forEach(t => {
      html += `<div class="h">${ar(t)}</div>`;
      for (let n = 1; n <= 10; n++) {
        const f = facts[t + 'x' + n];
        if (!f || !f.t) {
          html += `<div class="c" title="${ar(t)} × ${ar(n)}: لم يُجرَّب">–</div>`;
        } else {
          const pct = f.c / f.t;
          const hue = Math.round(pct * 120);
          html += `<div class="c" style="background:hsl(${hue},70%,72%)"
            title="${ar(t)} × ${ar(n)}: ${ar(f.c)} صحيحة من ${ar(f.t)}">${ar(Math.round(pct * 100))}٪</div>`;
        }
      }
    });
    $('facts-grid').innerHTML = html;
  }

  function formatDate(ms) {
    try {
      return new Date(ms).toLocaleString('ar-u-ca-gregory-nu-arab', {
        day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit'
      });
    } catch (e) {
      return ar(new Date(ms).toLocaleDateString());
    }
  }

  function tablesLabel(tables) {
    if (tables.length === Store.ALL_TABLES.length) return 'الكل';
    return tables.map(ar).join('، ');
  }

  function renderHistory() {
    const sessions = Store.state.sessions;
    if (!sessions.length) {
      $('history').innerHTML = '<p class="hint">لا توجد جولات بعد. اضغط «ابدأ» لتلعب أول جولة!</p>';
      return;
    }
    const rows = sessions.map(x => `<tr>
        <td>${escapeHTML(formatDate(x.date))}</td>
        <td>${tablesLabel(x.tables)}</td>
        <td><span class="frac">${ar(x.correct)} / ${ar(10)}</span></td>
        <td>${signedHTML(x.points)}</td>
      </tr>`).join('');
    $('history').innerHTML = `<table>
      <thead><tr><th>التاريخ</th><th>الجداول</th><th>الصحيحة</th><th>النقاط</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>`;
  }

  App.onShow('progress', () => { renderGrid(); renderHistory(); });
  $('btn-progress').addEventListener('click', () => App.show('progress'));

  return {};
})();
