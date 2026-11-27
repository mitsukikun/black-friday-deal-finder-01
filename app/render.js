// Deal views: one job — turn deals into HTML strings for the list and
// the single-deal page. dealCard(deal) is one card; dealDetail(deal) is
// the full page for one deal; emptyList() is the no-results message.
import { discountPct, money, saving, verdictLabel } from './verdict.js';

export function dealCard(d) {
  const pct = discountPct(d);
  const code = d.code ? `<p class="code">Code: <b>${d.code}</b>${d.note ? ' — ' + d.note : ''}</p>` : (d.note ? `<p class="code">${d.note}</p>` : '');
  return `<article class="card">
    <div class="meta"><span class="tag">${d.category}</span><span class="tag">${d.store}</span></div>
    <h2><a href="#/deal/${d.id}">${d.title}</a></h2>
    <p class="price"><span class="now">${money(d.price)}</span><span class="was">${money(d.was)}</span><span class="off">-${pct}%</span></p>
    <p class="verdict ${d.verdict}">${verdictLabel(d)} · save ${money(saving(d))}</p>
    <p class="evidence">${d.evidence}</p>
    ${code}
    <p class="checked">Checked ${d.checked.slice(0, 10)} · ${d.source}</p>
    <a class="buy" href="${d.url}" target="_blank" rel="noopener">View at ${d.store} &rarr;</a>
  </article>`;
}

export function dealDetail(d) {
  const pct = discountPct(d);
  return `<article class="detail">
    <p><a class="back" href="#/">&larr; All deals</a></p>
    <div class="meta"><span class="tag">${d.category}</span><span class="tag">${d.store}</span></div>
    <h2>${d.title}</h2>
    <p class="price"><span class="now">${money(d.price)}</span><span class="was">${money(d.was)}</span><span class="off">-${pct}%</span></p>
    <p class="verdict ${d.verdict}">${verdictLabel(d)} · save ${money(saving(d))}</p>
    <p class="evidence">${d.evidence}</p>
    ${d.code ? `<p class="code">Code: <b>${d.code}</b>${d.note ? ' — ' + d.note : ''}</p>` : ''}
    ${d.note && !d.code ? `<p class="code">${d.note}</p>` : ''}
    <p class="checked">Checked ${d.checked} · Source: ${d.source}</p>
    <p><a class="buy" href="${d.url}" target="_blank" rel="noopener">View at ${d.store} &rarr;</a></p>
  </article>`;
}

export function emptyList() { return '<p class="empty">No deals match those filters. Try clearing the search or lowering the discount.</p>'; }
