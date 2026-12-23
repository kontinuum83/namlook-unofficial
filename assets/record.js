// Record page: turning the label, the photographs, and the parts of the series.
const all = (sel) => [...document.querySelectorAll(sel)];

let turns = 0;
document.getElementById('flip').addEventListener('click', () => {
  turns += 1;
  document.getElementById('plate').style.transform = `rotate(${turns * 360}deg)`;
  const side = String(turns % 2);
  setTimeout(() => all('[data-side]').forEach((s) => { s.hidden = s.dataset.side !== side; }), 480);
});

// Pressing a button shows the matching block and hides the others
function connect(button, block, after) {
  all(`[data-${button}]`).forEach((b) => b.addEventListener('click', () => {
    all(`[data-${button}]`).forEach((x) => x.setAttribute('aria-pressed', x === b));
    all(`[data-${block}]`).forEach((x) => { x.hidden = x.dataset[block] !== b.dataset[button]; });
    if (after) after(b);
  }));
}
connect('thumb', 'photo', (b) => { document.getElementById('photo-text').textContent = b.getAttribute('aria-label'); });
connect('part', 'panel');
