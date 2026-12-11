// A shared observer keeps the cascade local to the rows visible on screen.
let observer: IntersectionObserver | undefined;
export function departureRow(node: HTMLElement | null) {
  if (!node || typeof IntersectionObserver === 'undefined') return;
  observer ??= new IntersectionObserver(entries => {
    const order = new Map<Element,number>();
    for (const entry of entries) {
      const row = entry.target as HTMLElement;
      const panel = row.parentElement;
      if (!panel) continue;
      if (!entry.isIntersecting) {
        row.classList.remove('departure-visible');
        continue;
      }
      if (entry.intersectionRatio < .15 || row.classList.contains('departure-visible')) continue;
      const i = order.get(panel) || 0;
      order.set(panel,i+1);
      row.style.setProperty('--arrival-delay', Math.min(i,9)*88+'ms');
      row.classList.add('departure-visible');
    }
  }, {threshold:[0,.15]});
  observer.observe(node);
  return () => { observer?.unobserve(node); };
}
