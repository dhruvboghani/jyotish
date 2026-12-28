/* Vedic Ephemeris (/ephemeris/): daily sidereal planetary longitudes (1900–2100) using window.Jyotish */
(() => {
  const form = $('#eph-form'), res = $('#eph-res');
  if (!form || !res) return;

  const PL = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu'];
  const now = new Date();
  const defYear = Math.min(2100, Math.max(1900, now.getFullYear()));
  $('#eph-year').value = String(defYear);
  $('#eph-month').value = String(now.getMonth() + 1);
  // Default to visitor's local UTC offset
  const offMin = -now.getTimezoneOffset();
  const offSign = offMin >= 0 ? '+' : '-';
  const absOff = Math.abs(offMin);
  $('#eph-tz').value = `${offSign}${pad(Math.floor(absOff / 60))}:${pad(absOff % 60)}`;

  function parseTz(str) {
    const m = String(str || '+05:30').trim().match(/^([+-]?)(\d{1,2}):?(\d{2})$/);
    if (!m) return 330;
    const s = m[1] === '-' ? -1 : 1;
    return s * (parseInt(m[2], 10) * 60 + parseInt(m[3], 10));
  }
  const fmtDm = lon => {
    const dIn = ((lon % 30) + 30) % 30;
    const d = Math.floor(dIn), mi = Math.floor((dIn - d) * 60);
    return `${pad(d)}°${pad(mi)}′`;
  };
  const nakPada = lon => {
    const x = ((lon % 360) + 360) % 360;
    const nk = Math.floor(x / (360 / 27));
    const pada = Math.floor((x - nk * (360 / 27)) / (360 / 108)) + 1;
    return { nk, pada };
  };

  let lastCsv = '';

  function render() {
    const J = window.Jyotish; if (!J) return;
    const year = Math.min(2100, Math.max(1900, parseInt($('#eph-year').value, 10) || 2027));
    const month = Math.min(12, Math.max(1, parseInt($('#eph-month').value, 10) || 1));
    $('#eph-year').value = String(year);
    const [hh, mm] = ($('#eph-time').value || '00:00').split(':').map(Number);
    const tzMin = parseTz($('#eph-tz').value);
    const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();

    const rows = [];
    const ingresses = [];
    const retroEvents = [];
    let prevData = null;

    for (let day = 1; day <= daysInMonth; day++) {
      const utMs = Date.UTC(year, month - 1, day, hh || 0, mm || 0) - tzMin * 60000;
      const jd = utMs / 86400000 + 2440587.5;
      const sid = J.sidereal(jd);
      const prevSid = J.sidereal(jd - 0.5).lon;
      const nextSid = J.sidereal(jd + 0.5).lon;
      const dayRec = { day, iso: `${year}-${pad(month)}-${pad(day)}`, planets: {} };

      for (const p of PL) {
        const lon = sid.lon[p];
        const sign = Math.floor(lon / 30);
        const speed = J.norm(nextSid[p] - prevSid[p] + 180) - 180;
        const retro = (p === 'Rahu' || p === 'Ketu') ? true : (p === 'Sun' || p === 'Moon' ? false : speed < 0);
        const changed = prevData && prevData.planets[p].sign !== sign;
        if (changed) ingresses.push({ day: dayRec.iso, planet: p, from: prevData.planets[p].sign, to: sign });
        if (prevData && p !== 'Sun' && p !== 'Moon' && p !== 'Rahu' && p !== 'Ketu' && prevData.planets[p].retro !== retro) {
          retroEvents.push({ day: dayRec.iso, planet: p, state: retro ? 'Retrograde (R)' : 'Direct (D)' });
        }
        dayRec.planets[p] = { lon, sign, retro, changed, ...nakPada(lon) };
      }
      rows.push(dayRec);
      prevData = dayRec;
    }

    const csvHead = ['Date', ...PL].join(',');
    const csvBody = rows.map(r => [r.iso, ...PL.map(p => {
      const x = r.planets[p];
      return `"${rn(x.sign)} ${fmtDm(x.lon)}${x.retro ? ' R' : ''}"`;
    })].join(','));
    lastCsv = [csvHead, ...csvBody].join('\n');

    const headCells = PL.map(p => `<th>${g(p, 'gimg sm')} ${esc(gn(p))}</th>`).join('');
    const bodyRows = rows.map(r => {
      const cells = PL.map(p => {
        const x = r.planets[p];
        const nkName = (L.names.nak && L.names.nak[x.nk]) || `#${x.nk + 1}`;
        const tip = `${gn(p)}: ${rn(x.sign)} ${fmtDm(x.lon)} · ${nkName} Pada ${x.pada}${x.retro ? ' (R)' : ''}`;
        return `<td class="num${x.changed ? ' eph-chg' : ''}" title="${esc(tip)}" style="${x.changed ? 'background:rgba(211,151,28,.16);font-weight:700;' : ''}">${esc(rn(x.sign).slice(0, 3))} ${fmtDm(x.lon)}${x.retro ? ' <span class="r">R</span>' : ''}</td>`;
      }).join('');
      return `<tr><td class="num" style="position:sticky;left:0;background:var(--surface,#fff);font-weight:700;z-index:1;">${r.iso.slice(5)}</td>${cells}</tr>`;
    }).join('');

    res.innerHTML = `
      <div class="card tbl-card" style="margin-top:1rem;overflow-x:auto;">
        <table class="eph-table" style="min-width:920px;">
          <thead><tr><th style="position:sticky;left:0;background:var(--surface,#fff);z-index:2;">Date</th>${headCells}</tr></thead>
          <tbody>${bodyRows}</tbody>
        </table>
      </div>
      <div class="row2" style="margin-top:1rem;gap:1rem;">
        <div class="card pad">
          <h3>Sign Entries (Ingresses)</h3>
          ${ingresses.length ? `<ul class="dl-why">${ingresses.map(x => `<li><b>${esc(x.day)}</b>: ${esc(gn(x.planet))} ${esc(rn(x.from))} → <b>${esc(rn(x.to))}</b></li>`).join('')}</ul>` : '<p class="muted small">No sign changes this month.</p>'}
        </div>
        <div class="card pad">
          <h3>Retrograde / Direct Stations</h3>
          ${retroEvents.length ? `<ul class="dl-why">${retroEvents.map(x => `<li><b>${esc(x.day)}</b>: ${esc(gn(x.planet))} → ${esc(x.state)}</li>`).join('')}</ul>` : '<p class="muted small">No retrograde stations this month.</p>'}
        </div>
      </div>`;
  }

  form.addEventListener('submit', e => { e.preventDefault(); render(); });
  $('#eph-prev').onclick = () => {
    let m = parseInt($('#eph-month').value, 10) - 1, y = parseInt($('#eph-year').value, 10);
    if (m < 1) { m = 12; y = Math.max(1900, y - 1); }
    $('#eph-month').value = String(m); $('#eph-year').value = String(y); render();
  };
  $('#eph-next').onclick = () => {
    let m = parseInt($('#eph-month').value, 10) + 1, y = parseInt($('#eph-year').value, 10);
    if (m > 12) { m = 1; y = Math.min(2100, y + 1); }
    $('#eph-month').value = String(m); $('#eph-year').value = String(y); render();
  };
  $('#eph-csv').onclick = () => {
    if (!lastCsv) return;
    const blob = new Blob([lastCsv], { type: 'text/csv;charset=utf-8;' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `grahavani-ephemeris-${$('#eph-year').value}-${pad(parseInt($('#eph-month').value, 10))}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  };
  readyHooks.push(() => render());
})();
