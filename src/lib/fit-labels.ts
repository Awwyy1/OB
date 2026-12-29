// Keep drawing labels at reading size whatever the drawing is scaled to, and inside its edges.
const fit = (svg: SVGSVGElement) => {
  const m = svg.getScreenCTM(); if (!m || !m.a) return;
  const box = svg.getBoundingClientRect();
  svg.querySelectorAll<SVGGElement>('.tag').forEach((g) => {
    const [x, y, dx0, dy0] = g.dataset.at!.split(',').map(Number);
    const line = g.children[0], text = g.children[2] as SVGTextElement;
    const w = text.getComputedTextLength(), px = x * m.a + m.e - box.left;
    const small = box.width < 500 ? 0.6 : 1, py = y * m.d + m.f - box.top;
    let dx = dx0 * small;
    const dy = Math.min(Math.max(dy0 * small, 14 - py), box.height - 8 - py);
    const over = (d: number) => (d < 0 ? -(px + d - 9 - w) : px + d + 9 + w - box.width);
    if (over(dx) > 0) dx = over(-dx) <= 0 ? -dx : Math.abs(over(-dx)) < over(dx) ? -dx : dx;
    if (over(dx) > 0) dx += (dx < 0 ? 1 : -1) * over(dx);
    const left = dx0 && over(dx) <= 1 && px + dx + 9 + w > box.width;
    line.setAttribute('d', `M0 0L${dx} ${dy}`);
    text.setAttribute('x', String(dx + (left || (dx < 0 && px + dx - 9 - w > 0) ? -5 : 5)));
    text.setAttribute('y', String(dy + 4));
    text.setAttribute('text-anchor', left || (dx < 0 && px + dx - 9 - w > 0) ? 'end' : 'start');
    g.setAttribute('transform', `translate(${x} ${y}) scale(${1 / m.a})`);
  });
};
const ro = new ResizeObserver((list) => list.forEach((e) => fit(e.target as SVGSVGElement)));
document.querySelectorAll<SVGSVGElement>('.still svg').forEach((s) => ro.observe(s));
document.fonts?.ready.then(() => document.querySelectorAll<SVGSVGElement>('.still svg').forEach(fit));
export {};
