/* Embeddable Daily Panchang Widget Generator */
(() => {
  function sync() {
    const l = $('#wg-lang').value, c = $('#wg-city').value;
    const base = location.origin;
    const prefix = l === 'hi' ? '' : '/' + l;
    const src = `${base}${prefix}/panchang/${c}/`;
    const code = `<iframe src="${src}" title="Daily Panchang — Grahavani" width="100%" height="520" style="border:1px solid #e6dec8;border-radius:12px" loading="lazy"></iframe>\n<p style="font-size:12px;text-align:center">Powered by <a href="${base}${prefix}/" target="_blank" rel="noopener">Grahavani</a></p>`;
    $('#wg-code').value = code;
    $('#wg-prev').src = src;
  }
  $('#wg-lang').addEventListener('change', sync);
  $('#wg-city').addEventListener('change', sync);
  $('#wg-copy').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText($('#wg-code').value); } catch (e) { $('#wg-code').select(); document.execCommand('copy'); }
    toast(t('share.copied'));
  });
  readyHooks.push(sync);
})();
