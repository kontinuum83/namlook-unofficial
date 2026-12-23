// Home page: six kinds of music, the year dial, and the record search.
const HU = document.documentElement.lang === 'hu';
const $ = (id) => document.getElementById(id);
const all = (sel) => [...document.querySelectorAll(sel)];

// Records shown first, before anyone searches
const PICKS = ['PK 08/127', 'PK 08/137', 'PK 08/146', 'PK 08/164', 'PK 08/119', 'PK 08/107', 'PS 08/91', 'PW 26', 'PK 08/117', 'PK 08/125', 'PK 08/140', 'PK 08/149'];
// Records that have their own page in records/. Add the page name here when a new one is ready.
const PAGES = ['dark-side-of-the-moog-8'];

const MONTHS = HU
  ? ['január', 'február', 'március', 'április', 'május', 'június', 'július', 'augusztus', 'szeptember', 'október', 'november', 'december']
  : ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const count = (n) => HU ? n + ' kiadvány' : n + (n === 1 ? ' release' : ' releases');
const escape = (s) => String(s).replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
const fold = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

function dateText(r) {
  let m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(r[4]);
  if (m) return HU ? `${m[1]}. ${MONTHS[m[2] - 1]} ${+m[3]}.` : `${+m[3]} ${MONTHS[m[2] - 1]} ${m[1]}`;
  m = /^(\d\d)\/(\d\d)$/.exec(r[4]);
  if (m) return HU ? `19${m[2]}, ${+m[1]}. hét` : `week ${+m[1]}, 19${m[2]}`;
  return r[3] ? String(r[3]) : (HU ? 'év nem ismert' : 'year unknown');
}

// Fills a <template> with one record
function draw(tpl, r) {
  const [title, artists, code, , , , cover, page, words] = r;
  const own = PAGES.includes(page);
  const number = /(?:^|\s)(\d{1,2}|[IVX]{1,5})(?:\s*12".*)?$/.exec(title);
  const values = {
    t: title, w: artists, code, no: number ? number[1] : '',
    m: (code ? code.replace(/ /g, '\u00a0') + ', ' : '') + dateText(r).replace(/ /g, '\u00a0'),
    pos: cover < 0 ? '0 0' : `${(cover % 12) / 11 * 100}% ${Math.floor(cover / 12) / 11 * 100}%`,
    alt: HU ? title + ' borítója' : 'Cover of ' + title,
    href: own ? `records/${page}.html` : 'https://www.discogs.com/search/?type=release&q=' + words,
    target: own ? '_self' : '_blank', rel: 'noopener',
    go: own ? (HU ? 'A lemez oldala' : 'Read more') : (HU ? 'Keresés a Discogson' : 'Search on Discogs')
  };
  const box = document.createElement('template');
  box.innerHTML = $('tpl-' + tpl).innerHTML.replace(/\[\[(\w+)\]\]/g, (_, k) => escape(values[k]));
  box.content.querySelector(cover < 0 ? '[data-if=has]' : '[data-if=none]').remove();
  return box.content;
}

// ---- Six kinds of music
all('[data-kind]').forEach((b) => b.addEventListener('click', () => {
  all('[data-kind]').forEach((x) => x.setAttribute('aria-pressed', x === b));
  all('[data-panel]').forEach((p) => { p.hidden = p.dataset.panel !== b.dataset.kind; });
}));

// ---- Year dial, 1992 to 2005
const YEARS = 14;
let year = 4, turn = 4;
function showYear(i) {
  let step = (i - year + YEARS) % YEARS;
  if (step > YEARS / 2) step -= YEARS;            // take the shorter way round
  turn += step; year = i;
  const y = 1992 + i, found = RECORDS.filter((r) => r[3] === y);
  $('dial-arm').style.transform = `rotate(${turn * 360 / YEARS}deg)`;
  $('dial-short').textContent = String(y).slice(2);
  $('year').textContent = y;
  $('year-count').textContent = count(found.length);
  $('year-all').textContent = HU ? `Mind a ${found.length} megnézése` : `See all ${found.length}`;
  all('.yr').forEach((b, n) => b.setAttribute('aria-pressed', n === i));
  const withCoverFirst = [...found].sort((a, b) => (b[6] >= 0) - (a[6] >= 0)).slice(0, 4);
  $('year-list').replaceChildren(...withCoverFirst.map((r) => draw('mini', r)));
}
all('.yr').forEach((b, i) => b.addEventListener('click', () => showYear(i)));
$('year-prev').addEventListener('click', () => showYear((year + YEARS - 1) % YEARS));
$('year-next').addEventListener('click', () => showYear((year + 1) % YEARS));

// ---- Record search
const HAY = RECORDS.map((r) => fold([r[0], r[1], r[2], r[2].replace(/ /g, '')].join(' ')));
const START = PICKS.map((c) => RECORDS.find((r) => r[2] === c));
const REST = RECORDS.filter((r) => !START.includes(r));
let limit = 12;
function search(n = 24) {
  const words = fold($('q').value).split(/\s+/).filter(Boolean), y = +$('fy').value, l = $('fl').value;
  const filtered = words.length > 0 || y > 0 || l !== '';
  limit = filtered ? n : Math.max(n, 12);
  const found = filtered
    ? RECORDS.filter((r, i) => (!y || r[3] === y) && (!l || r[2].startsWith(l)) && words.every((w) => HAY[i].includes(w)))
    : [...START, ...REST];
  const left = found.length - limit;
  $('grid').replaceChildren(...found.slice(0, limit).map((r) => draw('card', r)));
  $('grid').classList.toggle('first', !filtered && limit === 12);
  $('result').textContent = filtered ? count(found.length) : (HU ? 'Kezdésnek néhány a 375-ből' : 'A few of the 375 to start with');
  $('clear').hidden = !filtered;
  $('none').hidden = found.length > 0;
  $('more').hidden = left <= 0;
  $('more').textContent = HU ? `Még ${Math.min(24, left)} lemez` : `Show ${Math.min(24, left)} more`;
}
function setSearch(q, y, l, n) { $('q').value = q; $('fy').value = y; $('fl').value = l; search(n); }
$('q').addEventListener('input', () => search());
$('fy').addEventListener('change', () => search());
$('fl').addEventListener('change', () => search());
$('clear').addEventListener('click', () => { setSearch('', '0', '', 12); $('q').focus(); });
$('more').addEventListener('click', () => search(limit + 24));
$('year-all').addEventListener('click', () => setSearch('', String(1992 + year), '', 24));
all('[data-find]').forEach((a) => a.addEventListener('click', () => setSearch(a.dataset.find, '0', '', 24)));

setSearch('', '0', '', 12);
