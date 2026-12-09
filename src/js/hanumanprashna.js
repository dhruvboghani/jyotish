/* Shri Hanuman Prashna Yantra (49-cell Sankat Mochan oracle) */
(() => {
  const ANSWERS = [
    ['Good', 'Sankat Mochan Hanuman blesses your path. Success will come swiftly without fear.'],
    ['Good', 'Obstacles are clearing; trust your courage and start your work on a Tuesday or Saturday.'],
    ['Wait', 'Wait a short while before finalizing. Chant Hanuman Chalisa for 7 days for clarity.'],
    ['Good', 'Support from an elder or loyal friend will turn this situation in your favour.'],
    ['Caution', 'Be careful of hidden rivals or hasty promises; double-check all details first.'],
    ['Good', 'Financial or career improvement is strongly indicated. Stay humble and persistent.'],
    ['Mixed', 'Progress is steady but slower than expected; patience and devotion will bring results.']
  ];

  const box = $('#han-grid');
  box.innerHTML = Array.from({ length: 49 }, (_, i) => `<button type="button" class="btn-line" data-hi="${i}" style="padding:10px 4px;justify-content:center;font-weight:600">${i + 1}</button>`).join('');

  box.addEventListener('click', e => {
    const b = e.target.closest('[data-hi]'); if (!b) return;
    const idx = +b.dataset.hi;
    box.querySelectorAll('button').forEach((x, i) => {
      x.style.background = i === idx ? 'var(--gold-soft, #F7E7B8)' : '';
      x.style.borderColor = i === idx ? 'var(--gold, #E2A92E)' : '';
    });
    const ans = ANSWERS[idx % ANSWERS.length];
    const tone = ans[0] === 'Good' ? 'good' : ans[0] === 'Caution' ? 'bad' : 'warn';
    $('#han-res').innerHTML = `<article class="card pad prose"><p class="eyebrow">Cell #${idx + 1} · Shri Hanuman Prashna</p><p><span class="tag ${tone}">${esc(ans[0])}</span></p><p>${esc(ans[1])}</p><p class="muted small">Remedy: Recite Shri Hanuman Chalisa and offer jasmine oil / sindoor on Tuesday.</p></article>`;
  });
})();
