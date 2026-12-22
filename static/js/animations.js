export function flip(container, mutate) {
  const first = new Map();
  [...container.children].forEach((el) => {
    const r = el.getBoundingClientRect();
    first.set(el, r);
  });
  mutate();
  [...container.children].forEach((el) => {
    const prev = first.get(el);
    if (!prev) return;
    const now = el.getBoundingClientRect();
    const dx = prev.left - now.left;
    const dy = prev.top - now.top;
    if (dx === 0 && dy === 0) return;
    el.style.transform = `translate(${dx}px, ${dy}px)`;
    el.style.transition = "none";
    requestAnimationFrame(() => {
      el.style.transition = "transform .3s ease";
      el.style.transform = "";
    });
  });
}

export function stagger(elements, delay = 40) {
  elements.forEach((el, i) => {
    el.style.animationDelay = `${i * delay}ms`;
  });
}
