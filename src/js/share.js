/* Shared Kundali page: /share/?t=TOKEN */
(async () => {
  const tok = new URLSearchParams(INITIAL_SEARCH).get('t') || '';
  const host = $('#results');
  if (!tok) { host.innerHTML = `<p class="empty">${esc(t('share.missing'))}</p>`; return; }
  host.innerHTML = '<div class="card" style="padding:40px;text-align:center;margin-top:28px"><span class="spin"></span></div>';
  try {
    const data = await api('/api/share/?t=' + encodeURIComponent(tok));
    renderFull(data, host);
    if (data && data.brand && data.brand.enabled && (data.brand.name || data.brand.logo)) {
      const b = data.brand, ph = $('.print-head');
      if (ph) {
        ph.classList.add('branded');
        ph.style.display = 'flex';
        ph.innerHTML = `${b.logo ? `<img src="${esc(b.logo)}" alt="" style="max-height:56px;max-width:150px">` : ''}<div><b>${esc(b.name || '')}</b><span>${[b.phone, b.email, b.website].filter(Boolean).map(esc).join(' · ')}</span>${b.address ? `<span>${esc(b.address)}</span>` : ''}</div>`;
      }
    }
  }
  catch (e) { host.innerHTML = `<div class="card lock-card" style="margin-top:28px"><span class="lock">${ic('i-link')}</span><div><b>${esc(t('share.gone'))}</b><p>${esc(t('share.goneText'))}</p></div><a class="btn-cta" href="${HOME}">${esc(t('share.makeOwn'))}</a></div>`; }
})();
