function observeReveals(signal: AbortSignal) {
  if (!('IntersectionObserver' in window)) return;

  const observer = new IntersectionObserver((entries) => {
    if (signal.aborted) return;
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      if (!target.matches(':focus-within, :target') && !target.querySelector(':target')) {
        target.setAttribute('data-revealed', '');
        target.setAttribute('data-revealing', '');
      }
      observer.unobserve(target);
    }
  }, { rootMargin: '0px 0px -32px' });

  for (const element of document.querySelectorAll('[data-reveal]:not([data-revealed])')) {
    // Leave the first paint, restored viewports and direct anchor landings visible.
    if (element.getBoundingClientRect().top > window.innerHeight) observer.observe(element);
  }

  function finishReveal(event: AnimationEvent) {
    if (event.animationName === 'motion-reveal' && event.target instanceof Element) {
      event.target.removeAttribute('data-revealing');
    }
  }

  document.addEventListener('animationend', finishReveal, { signal });
  document.addEventListener('animationcancel', finishReveal, { signal });
  signal.addEventListener('abort', () => {
    observer.disconnect();
    for (const element of document.querySelectorAll('[data-revealing]')) {
      element.removeAttribute('data-revealing');
    }
  }, { once: true });
}

function enableSpotlight(signal: AbortSignal) {
  const group = document.querySelector('[data-spotlight-group]');
  if (!group) return;
  const pointer = matchMedia('(hover: hover) and (pointer: fine)');
  let hovered: HTMLElement | null = null;
  let frame = 0;
  let x = 0;
  let y = 0;

  function clear() {
    hovered?.removeAttribute('data-spotlit');
    hovered = null;
    cancelAnimationFrame(frame);
    frame = 0;
  }

  group.addEventListener('pointermove', (event: Event) => {
    if (!pointer.matches || !(event instanceof PointerEvent) || event.pointerType === 'touch'
      || !(event.target instanceof Element)) return;
    const card = event.target.closest<HTMLElement>('[data-spotlight]');
    if (card !== hovered) {
      clear();
      hovered = card;
    }
    if (!hovered) return;
    x = event.clientX;
    y = event.clientY;
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      if (!hovered) return;
      const { left, top } = hovered.getBoundingClientRect();
      hovered.style.setProperty('--spot-x', `${x - left}px`);
      hovered.style.setProperty('--spot-y', `${y - top}px`);
      hovered.setAttribute('data-spotlit', '');
    });
  }, { passive: true, signal });

  group.addEventListener('pointerout', (event: Event) => {
    if (!(event instanceof PointerEvent)) return;
    if (!(event.relatedTarget instanceof Node) || !hovered?.contains(event.relatedTarget)) clear();
  }, { passive: true, signal });
  pointer.addEventListener('change', clear, { signal });
  signal.addEventListener('abort', clear, { once: true });
}

function trackNavigation(signal: AbortSignal) {
  const header = document.querySelector<HTMLElement>('.site-header');
  if (!header) return;

  const progress = CSS.supports('animation-timeline: scroll(root block)')
    ? null
    : header.querySelector<HTMLElement>('.scroll-progress');
  const sections = new Map<HTMLElement, HTMLAnchorElement[]>();
  for (const link of header.querySelectorAll<HTMLAnchorElement>('nav a[href^="#"]:not(.button)')) {
    const target = document.getElementById(link.hash.slice(1));
    if (target) sections.set(target, [...(sections.get(target) ?? []), link]);
  }

  let current: HTMLElement | undefined;
  let frame = 0;

  const update = () => {
    frame = 0;
    if (signal.aborted) return;
    const top = window.scrollY;
    const headerEdge = header.getBoundingClientRect().bottom;
    let active = sections.keys().next().value;
    for (const section of sections.keys()) {
      if (section.getBoundingClientRect().top <= headerEdge + 28) active = section;
    }
    const scrollRange = progress ? document.documentElement.scrollHeight - window.innerHeight : 0;

    header.toggleAttribute('data-scrolled', top > 16);
    if (progress) {
      progress.style.setProperty('--scroll-progress', String(scrollRange > 0 ? Math.min(1, Math.max(0, top / scrollRange)) : 0));
    }
    if (active === current) return;
    // A restored document retains its DOM, even though this controller starts fresh.
    for (const [section, links] of sections) {
      if (section !== active) links.forEach((link) => link.removeAttribute('aria-current'));
    }
    if (active) sections.get(active)?.forEach((link) => link.setAttribute('aria-current', 'location'));
    current = active;
  };

  function schedule() {
    if (!frame) frame = requestAnimationFrame(update);
  }

  window.addEventListener('scroll', schedule, { passive: true, signal });
  window.addEventListener('resize', schedule, { passive: true, signal });
  const resize = new ResizeObserver(schedule);
  resize.observe(document.body);
  signal.addEventListener('abort', () => {
    cancelAnimationFrame(frame);
    resize.disconnect();
  }, { once: true });
  update();
}

function observeCircuit(signal: AbortSignal) {
  const hero = document.querySelector('.hero');
  if (!hero || !('IntersectionObserver' in window)) return;

  let inView = false;
  function syncCircuit() {
    if (signal.aborted) return;
    const running = inView && !document.hidden;
    hero?.toggleAttribute('data-circuit-paused', !running);
    if (running) hero?.setAttribute('data-circuit-running', '');
  }

  const observer = new IntersectionObserver((entries) => {
    const entry = entries.at(-1);
    if (!entry) return;
    inView = entry.isIntersecting;
    syncCircuit();
  });
  observer.observe(hero);
  document.addEventListener('visibilitychange', syncCircuit, { signal });
  signal.addEventListener('abort', () => {
    observer.disconnect();
    hero.removeAttribute('data-circuit-running');
  }, { once: true });
}

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let pageMotion: AbortController;

function activateMotion() {
  pageMotion?.abort();
  pageMotion = new AbortController();
  const { signal } = pageMotion;
  trackNavigation(signal);
  let effects: AbortController | undefined;

  function syncPreference() {
    effects?.abort();
    if (reducedMotion.matches) return;
    effects = new AbortController();
    observeReveals(effects.signal);
    observeCircuit(effects.signal);
    enableSpotlight(effects.signal);
  }

  syncPreference();
  reducedMotion.addEventListener('change', syncPreference, { signal });
  signal.addEventListener('abort', () => effects?.abort(), { once: true });
}

activateMotion();
window.addEventListener('pagehide', () => pageMotion.abort());
window.addEventListener('pageshow', (event) => {
  if (event.persisted) activateMotion();
});
