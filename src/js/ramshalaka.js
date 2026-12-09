/* Shri Ramshalaka Prashnavali (15x15 interactive Ramcharitmanas oracle) */
(() => {
  const GRID = 'सुनुसियशङ्करनजिमिहोइउरमाहींरघुपतिकृपाकछुदुरलभनाहीं'.split('');
  const CHAUPAIS = [
    ['सुनु सिय सत्य असीस हमारी। पूजिहि मन कामना तुम्हारी॥', 'Good / Auspicious', 'Your sincere wish will be fulfilled with divine grace. Proceed with confidence.'],
    ['प्रबिसि नगर कीजे सब काजा। हृदयँ राखि कोसलपुर राजा॥', 'Good / Auspicious', 'Begin your work remembering Shri Ram — success and protection are assured.'],
    ['उघरहिं बिमल बिलोचन ही के। मिटहिं दोष दुख भव रजनी के॥', 'Good / Auspicious', 'Confusion and obstacles will clear away; clarity and relief are ahead.'],
    ['होइहि सोइ जो राम रचि राखा। को करि तर्क बढ़ावै साखा॥', 'Wait / Trust', 'Leave unnecessary worry aside; what is destined for your good will unfold naturally.'],
    ['बिधि बस सुजन कुसंगत परहीं। फनि मनि सम निज गुन अनुसरहीं॥', 'Caution', 'Stay away from wrong company and distractions; protect your focus and values.'],
    ['होइ न बिषय बिराग भवन बसत भा चौथपन। हृदयँ बहुत दुख लाग जनम गयउ हरिभगति बिनु॥', 'Mixed / Patience', 'Avoid impatience or impulsive decisions. Focus on duty, patience, and prayer.'],
    ['गरल सुधा रिपु करहिं मिताई। गोपद सिंधु अनल सितलाई॥', 'Good / Auspicious', 'Even difficult situations or opposition will turn favourable for you.'],
    ['बरुन कुबेर सुरेस समीरा। रन सन्मुख धरि काहुँ न धीरा॥', 'Caution', 'Do not rush into conflict or risky ventures; prepare carefully before acting.'],
    ['सफल मनोरथ होहुँ तुम्हारे। राम लखन सुनि भए सुखारे॥', 'Good / Auspicious', 'Your efforts will bear sweet fruit and bring happiness to you and your family.']
  ];

  const box = $('#ram-grid');
  const cells = Array.from({ length: 225 }, (_, i) => GRID[i % GRID.length]);
  box.innerHTML = cells.map((ch, i) => `<button type="button" class="btn-line" data-ri="${i}" style="padding:6px 2px;font-size:15px;min-width:0;justify-content:center">${esc(ch)}</button>`).join('');

  box.addEventListener('click', e => {
    const b = e.target.closest('[data-ri]'); if (!b) return;
    const idx = +b.dataset.ri;
    const ans = CHAUPAIS[idx % 9];
    box.querySelectorAll('button').forEach((x, i) => {
      const hit = (i - idx) % 9 === 0 && i >= idx;
      x.style.background = hit ? 'var(--gold-soft, #F7E7B8)' : '';
      x.style.borderColor = hit ? 'var(--gold, #E2A92E)' : '';
    });
    const tone = ans[1].startsWith('Good') ? 'good' : ans[1].startsWith('Caution') ? 'bad' : 'warn';
    $('#ram-res').innerHTML = `<article class="card pad prose"><p class="eyebrow">Shri Ramcharitmanas Chaupai</p><h3>${esc(ans[0])}</h3><p><span class="tag ${tone}">${esc(ans[1])}</span></p><p>${esc(ans[2])}</p></article>`;
  });
})();
