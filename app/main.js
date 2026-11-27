// The finder itself: one job — state, search, filters, sorting and routing.
// applyFilters() reads the controls and returns the matching deals sorted
// best-first; render() paints the list or one deal page from the hash.
// window.__shotReady is true once a page is on screen, for screenshots.
import { CHECKED_DAY, deals } from './deals.js';
import { discountPct, saving, scoreDeal } from './verdict.js';
import { dealCard, dealDetail, emptyList } from './render.js';

const app = document.getElementById('app');
const q = document.getElementById('q');
const cat = document.getElementById('cat');
const store = document.getElementById('store');
const disc = document.getElementById('disc');
const sort = document.getElementById('sort');
const count = document.getElementById('count');
const stats = document.getElementById('stats');

function fillSelect(el, values, allLabel) {
  el.innerHTML = `<option value="">${allLabel}</option>` + values.map((v) => `<option value="${v}">${v}</option>`).join('');
}

fillSelect(cat, [...new Set(deals.map((d) => d.category))].sort(), 'All categories');
fillSelect(store, [...new Set(deals.map((d) => d.store))].sort(), 'All stores');

// Shareable filters: ?q=lego&cat=Toys+%26+Gaming&store=Walmart&disc=40&sort=discount
// pre-fills the controls on load, so a filtered view can be linked and shot.
const params = new URLSearchParams(location.search);
for (const [el, key] of [[q, 'q'], [cat, 'cat'], [store, 'store'], [disc, 'disc'], [sort, 'sort']]) {
  const v = params.get(key);
  if (v !== null) el.value = v;
}

function applyFilters() {
  const needle = q.value.trim().toLowerCase();
  const minDisc = Number(disc.value);
  let list = deals.filter((d) => (!needle || (d.title + ' ' + d.store + ' ' + d.category).toLowerCase().includes(needle))
    && (!cat.value || d.category === cat.value)
    && (!store.value || d.store === store.value)
    && discountPct(d) >= minDisc);
  if (location.hash === '#/new-lows') list = list.filter((d) => d.verdict === 'low');
  if (sort.value === 'discount') list.sort((a, b) => discountPct(b) - discountPct(a));
  else if (sort.value === 'saving') list.sort((a, b) => saving(b) - saving(a));
  else if (sort.value === 'price-asc') list.sort((a, b) => a.price - b.price);
  else if (sort.value === 'price-desc') list.sort((a, b) => b.price - a.price);
  else list.sort((a, b) => scoreDeal(b) - scoreDeal(a));
  return list;
}

function render() {
  window.__shotReady = false;
  const match = location.hash.match(/^#\/deal\/([^/?]+)/);
  document.body.classList.toggle('detail-view', Boolean(match));
  if (match) {
    const found = deals.find((d) => d.id === decodeURIComponent(match[1]));
    document.title = (found ? found.title : 'Not found') + ' | Bargain Beacon';
    app.innerHTML = found ? dealDetail(found) : emptyList();
    count.textContent = found ? `One deal · checked ${CHECKED_DAY}` : '';
  } else {
    if (location.hash === '#/best') sort.value = 'score';
    if (location.hash === '#/new-lows') sort.value = 'score';
    const list = applyFilters();
    document.title = 'Bargain Beacon — Black Friday Deal Finder';
    app.innerHTML = list.length ? `<div class="grid">${list.map(dealCard).join('')}</div>` : emptyList();
    count.textContent = `${list.length} of ${deals.length} deals · checked ${CHECKED_DAY} · prices in USD`;
  }
  const lows = deals.filter((d) => d.verdict === 'low').length;
  const best = Math.max(...deals.map(discountPct));
  stats.innerHTML = `<span class="stat"><b>${deals.length}</b> deals checked</span><span class="stat"><b>${lows}</b> true new lows</span><span class="stat">up to <b>${best}% off</b></span><span class="stat"><b>${new Set(deals.map((d) => d.store)).size}</b> stores</span>`;
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

for (const el of [q, cat, store, disc, sort]) el.addEventListener('input', render);
window.addEventListener('hashchange', render);
render();
