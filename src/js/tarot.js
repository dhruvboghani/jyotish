/* Interactive Tarot Card Reading (Daily, Yes/No, 3-Card Spread) */
(() => {
  const DECK = [
    ['0 · The Fool', 'Yes', 'New beginnings, leap of faith, fresh adventure, trusting your path.'],
    ['I · The Magician', 'Yes', 'Skill, willpower, manifestation, turning ideas into real action.'],
    ['II · The High Priestess', 'Wait', 'Inner intuition, hidden truths, patience before speaking or acting.'],
    ['III · The Empress', 'Yes', 'Abundance, creativity, nurturing love, comfort and family harmony.'],
    ['IV · The Emperor', 'Yes', 'Structure, leadership, authority, discipline bringing lasting stability.'],
    ['V · The Hierophant', 'Yes', 'Tradition, mentorship, spiritual wisdom, formal commitment.'],
    ['VI · The Lovers', 'Yes', 'Heartfelt alignment, important relationship choice, mutual harmony.'],
    ['VII · The Chariot', 'Yes', 'Determined focus, victory through effort, overcoming obstacles.'],
    ['VIII · Strength', 'Yes', 'Gentle courage, inner resilience, calm mastery over challenges.'],
    ['IX · The Hermit', 'Wait', 'Quiet reflection, seeking inner clarity, wise solitude.'],
    ['X · Wheel of Fortune', 'Yes', 'Turning point, fortunate timing, positive change of cycle.'],
    ['XI · Justice', 'Wait', 'Fairness, truth, balanced decision, karmic accountability.'],
    ['XII · The Hanged Man', 'No', 'Pause and shift perspective; forcing things now will delay progress.'],
    ['XIII · Transformation', 'Wait', 'Letting go of the old chapter so a stronger new chapter can begin.'],
    ['XIV · Temperance', 'Yes', 'Balance, healing, patience, blending different paths smoothly.'],
    ['XV · The Devil', 'No', 'Attachment or overindulgence; break limiting habits before deciding.'],
    ['XVI · The Tower', 'No', 'Sudden shake-up clearing false foundations; protect stability first.'],
    ['XVII · The Star', 'Yes', 'Hope, healing, renewed inspiration, quiet blessings ahead.'],
    ['XVIII · The Moon', 'Wait', 'Unclear details or emotional fog; wait until facts are fully visible.'],
    ['XIX · The Sun', 'Yes', 'Joy, clarity, recognition, success and warm vitality.'],
    ['XX · Judgement', 'Yes', 'Awakening, second chance, clear calling and renewal.'],
    ['XXI · The World', 'Yes', 'Completion, fulfillment, milestone reached, successful closure.']
  ];
  let mode = 'daily';

  function draw() {
    const q = ($('#tr-q').value || '').trim();
    const pool = DECK.slice().sort(() => Math.random() - 0.5);
    const n = mode === 'three' ? 3 : 1;
    const labels = mode === 'three' ? ['Past', 'Present', 'Future'] : [mode === 'yesno' ? 'Answer' : 'Daily Card'];
    const cards = pool.slice(0, n).map((c, i) => `
      <article class="card pad prose" style="margin:0">
        <p class="eyebrow">${esc(labels[i])}</p>
        <h3>${esc(c[0])}</h3>
        ${mode === 'yesno' ? `<p><span class="tag ${c[1] === 'Yes' ? 'good' : c[1] === 'No' ? 'bad' : 'warn'}">${esc(c[1])}</span></p>` : ''}
        <p>${esc(c[2])}</p>
      </article>`).join('');
    $('#tr-res').innerHTML = `${q ? `<p class="muted" style="margin-bottom:10px"><b>Question:</b> ${esc(q)}</p>` : ''}<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:14px">${cards}</div>`;
  }

  $$('#tr-mode button').forEach(b => b.addEventListener('click', () => {
    mode = b.dataset.mode;
    $$('#tr-mode button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    draw();
  }));
  $('#tr-draw').addEventListener('click', draw);
  draw();
})();
