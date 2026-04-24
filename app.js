// Dentysta Bukowe — interactions
// Emil Kowalski-style subtle polish: reveals, count-up, nav scroll state.
// Respects prefers-reduced-motion.

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---- Reveal on scroll (IntersectionObserver) ----
const revealEls = document.querySelectorAll('.reveal, .reveal-line');
const io = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        io.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.15, rootMargin: '0px 0px -8% 0px' }
);
revealEls.forEach((el) => io.observe(el));

// ---- Nav scroll state ----
const nav = document.querySelector('.nav');
let lastY = 0;
const onScroll = () => {
  const y = window.scrollY;
  if (nav) nav.classList.toggle('nav--scrolled', y > 12);
  lastY = y;
};
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

// ---- Count-up stats (ease-out) ----
const easeOut = (t) => 1 - Math.pow(1 - t, 3);

function animateCount(el) {
  const target = parseFloat(el.dataset.count);
  const suffix = el.dataset.suffix || '';
  const duration = reduceMotion ? 0 : 1400;

  if (reduceMotion) {
    el.textContent = formatNumber(target) + suffix;
    return;
  }

  const start = performance.now();
  const tick = (now) => {
    const t = Math.min(1, (now - start) / duration);
    const v = target * easeOut(t);
    el.textContent = formatNumber(Math.round(v)) + suffix;
    if (t < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

function formatNumber(n) {
  return n.toLocaleString('pl-PL');
}

const statObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        animateCount(entry.target);
        statObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.6 }
);
document.querySelectorAll('.stat__num[data-count]').forEach((el) => statObserver.observe(el));

// ---- Smooth anchor scroll compensation for fixed nav ----
document.querySelectorAll('a[href^="#"]').forEach((a) => {
  a.addEventListener('click', (e) => {
    const id = a.getAttribute('href');
    if (!id || id === '#') return;
    const target = document.querySelector(id);
    if (!target) return;
    e.preventDefault();
    const top = target.getBoundingClientRect().top + window.scrollY - 80;
    window.scrollTo({ top, behavior: reduceMotion ? 'auto' : 'smooth' });
  });
});

// ---- Parallax on hero card stack (spring-lite, throttled) ----
const stack = document.querySelector('.hero__card-stack');
if (stack && !reduceMotion) {
  let mx = 0, my = 0, cx = 0, cy = 0;
  let raf = null;

  window.addEventListener('mousemove', (e) => {
    const rx = (e.clientX / window.innerWidth) - 0.5;
    const ry = (e.clientY / window.innerHeight) - 0.5;
    mx = rx * 14;
    my = ry * 10;
    if (!raf) raf = requestAnimationFrame(render);
  });

  function render() {
    raf = null;
    // Lerp toward target (spring-like)
    cx += (mx - cx) * 0.08;
    cy += (my - cy) * 0.08;

    const cards = stack.querySelectorAll('.card-photo');
    cards.forEach((card, i) => {
      const depth = 1 + i * 0.35;
      card.style.transform = `translate3d(${cx * depth}px, ${cy * depth}px, 0) rotate(${card.dataset.rot || 0}deg)`;
    });

    if (Math.abs(mx - cx) > 0.02 || Math.abs(my - cy) > 0.02) {
      raf = requestAnimationFrame(render);
    }
  }

  // Preserve original rotations as data attributes (kept from CSS)
  stack.querySelector('.card-photo--1')?.setAttribute('data-rot', '-6');
  stack.querySelector('.card-photo--2')?.setAttribute('data-rot', '4');
  stack.querySelector('.card-photo--3')?.setAttribute('data-rot', '-2');
}
