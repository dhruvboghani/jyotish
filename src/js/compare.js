/* Multi-Chart Side-by-Side Comparison */
(() => {
  let rows = [];
  async function init() {
    if (!session) { $('#cm-note').hidden = false; return; }
    $('#cm-note').hidden = true;
    rows = await loadMyKundalis().catch(() => []);
    const opts = rows.map((r, i) => `<option value="${i}">${esc(r.birth.name || t('res.defaultName'))} · ${esc(birthLine(r.birth))}</option>`).join('');
    $('#cm-a').innerHTML = opts;
    $('#cm-b').innerHTML = opts;
    if (rows.length > 1) $('#cm-b').value = '1';
    if (rows.length >= 1) run();
  }

  function run() {
    const J = window.Jyotish; if (!J || !rows.length) return;
    const a = rows[+$('#cm-a').value || 0].birth, b = rows[+$('#cm-b').value || 0].birth;
    const ca = J.compute({ year: a.year, month: a.month, day: a.day, hour: a.hour, minute: a.minute, lat: a.lat, lon: a.lon, tzMinutes: a.tzMinutes || 330 });
    const cb = J.compute({ year: b.year, month: b.month, day: b.day, hour: b.hour, minute: b.minute, lat: b.lat, lon: b.lon, tzMinutes: b.tzMinutes || 330 });
    const now = Date.now();
    const curDasha = c => { const md = c.dashas.find(m => m.start <= now && now < m.end); return md ? gn(md.lord) : '—'; };
    const row = (lbl, va, vb) => `<tr><th>${esc(lbl)}</th><td>${va}</td><td>${vb}</td></tr>`;

    $('#cm-res').innerHTML = `
      <h2 class="sub-h">${esc(t('pages.compareTool.title'))}</h2>
      <div class="card tbl-card">
        <table>
          <thead><tr><th>Attribute</th><th>${esc(a.name || 'Chart A')}</th><th>${esc(b.name || 'Chart B')}</th></tr></thead>
          <tbody>
            ${row(t('res.lagna'), `${rg(ca.lagna.sign, 'rg sm')}${esc(rn(ca.lagna.sign))} (${ca.lagna.deg.toFixed(1)}°)`, `${rg(cb.lagna.sign, 'rg sm')}${esc(rn(cb.lagna.sign))} (${cb.lagna.deg.toFixed(1)}°)`)}
            ${row(t('res.rashi'), `${rg(ca.P.Moon.sign, 'rg sm')}${esc(rn(ca.P.Moon.sign))}`, `${rg(cb.P.Moon.sign, 'rg sm')}${esc(rn(cb.P.Moon.sign))}`)}
            ${row(t('res.nakshatra'), esc(nk(ca.P.Moon.nak)), esc(nk(cb.P.Moon.nak)))}
            ${row(t('res.dasha'), esc(curDasha(ca)), esc(curDasha(cb)))}
            ${row('Sun', `${g('Sun', 'gimg sm')}${esc(rn(ca.P.Sun.sign))}`, `${g('Sun', 'gimg sm')}${esc(rn(cb.P.Sun.sign))}`)}
            ${row('Jupiter', `${g('Jupiter', 'gimg sm')}${esc(rn(ca.P.Jupiter.sign))}`, `${g('Jupiter', 'gimg sm')}${esc(rn(cb.P.Jupiter.sign))}`)}
            ${row('Saturn', `${g('Saturn', 'gimg sm')}${esc(rn(ca.P.Saturn.sign))}`, `${g('Saturn', 'gimg sm')}${esc(rn(cb.P.Saturn.sign))}`)}
          </tbody>
        </table>
      </div>`;
  }

  $('#cm-form').addEventListener('submit', e => { e.preventDefault(); run(); });
  readyHooks.push(init);
  authHooks.push(init);
})();
