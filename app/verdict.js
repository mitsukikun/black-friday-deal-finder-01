// Deal maths: one job — discount, saving and the best-first score.
// discountPct(deal) returns the whole-number percent off from price/was.
// saving(deal) returns dollars saved. scoreDeal(deal) ranks deals so the
// biggest, best-evidenced cuts come first: discount weighted by verdict.
export function discountPct(d) { return Math.round((1 - d.price / d.was) * 100); }
export function saving(d) { return Math.round((d.was - d.price) * 100) / 100; }
export function verdictRank(d) { return d.verdict === 'low' ? 3 : d.verdict === 'strong' ? 2 : 1; }
export function scoreDeal(d) { return discountPct(d) * 2 + verdictRank(d) * 15 + Math.min(saving(d), 200) / 10; }
export function verdictLabel(d) { return d.verdict === 'low' ? 'True new low' : d.verdict === 'strong' ? 'Strong price' : 'Routine sale'; }
export function money(n) { return '$' + n.toFixed(2).replace(/\.00$/, ''); }
