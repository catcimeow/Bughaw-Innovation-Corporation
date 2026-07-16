import { initWebGL } from './webgl.js';
import { initUI } from './ui.js';

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
let lenis;
let webglDispose;

function runLoader() {
  const loader = document.getElementById('loader');
  const pct = document.getElementById('loaderPct');
  if (!loader || reduced) {
    loader?.classList.add('is-done');
    return Promise.resolve();
  }
  document.body.classList.add('is-loading');
  return new Promise((resolve) => {
    const o = { v: 0 };
    gsap.to(o, {
      v: 100,
      duration: 2,
      ease: 'power2.inOut',
      onUpdate: () => { if (pct) pct.textContent = Math.round(o.v); },
      onComplete: () => {
        gsap.to(loader, {
          opacity: 0,
          duration: 0.7,
          onComplete: () => {
            loader.classList.add('is-done');
            document.body.classList.remove('is-loading');
            resolve();
          },
        });
      },
    });
  });
}

function initLenis() {
  if (typeof Lenis === 'undefined' || reduced) return;
  lenis = new Lenis({ duration: 1.3, smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}

function initAnimations() {
  gsap.registerPlugin(ScrollTrigger);

  const heroItems = gsap.utils.toArray('.hero [data-reveal]');
  if (heroItems.length) {
    gsap.from(heroItems, {
      y: 90,
      opacity: 0,
      stagger: 0.09,
      duration: 1.2,
      delay: 0.1,
      ease: 'power4.out',
    });
  }

  gsap.utils.toArray('[data-reveal]').forEach((el) => {
    if (el.closest('.hero')) return;
    gsap.from(el, {
      y: 50,
      opacity: 0,
      duration: 1,
      ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 88%' },
    });
  });

  gsap.utils.toArray('[data-fade]').forEach((el) => {
    gsap.from(el, {
      y: 36,
      opacity: 0,
      filter: 'blur(6px)',
      duration: 0.9,
      ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 85%' },
    });
  });

  document.querySelectorAll('[data-parallax]').forEach((el) => {
    const s = parseFloat(el.dataset.parallax) || 0.2;
    gsap.to(el, {
      y: -60 * s,
      ease: 'none',
      scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true },
    });
  });

  const track = document.getElementById('processTrack');
  const pin = document.querySelector('.process');
  if (track && pin && !reduced) {
    const scroll = () => track.scrollWidth - pin.offsetWidth + 80;
    gsap.to(track, {
      x: () => -scroll(),
      ease: 'none',
      scrollTrigger: {
        trigger: '.process',
        start: 'top top',
        end: () => `+=${scroll()}`,
        pin: true,
        scrub: 1,
        invalidateOnRefresh: true,
      },
    });
  }

  const words = document.querySelectorAll('[data-sticky] span');
  const blocks = document.querySelectorAll('.block');
  words.forEach((w, i) => {
    ScrollTrigger.create({
      trigger: blocks[i] || blocks[0],
      start: 'top center',
      end: 'bottom center',
      onEnter: () => setWord(i),
      onEnterBack: () => setWord(i),
    });
  });
  function setWord(i) {
    words.forEach((w, j) => w.classList.toggle('is-active', j === i));
  }
  if (words[0]) words[0].classList.add('is-active');

  document.querySelectorAll('[data-count]').forEach((el) => {
    const target = +el.dataset.count;
    const o = { v: 0 };
    ScrollTrigger.create({
      trigger: el.closest('.metric'),
      start: 'top 82%',
      once: true,
      onEnter: () => {
        gsap.to(o, {
          v: target,
          duration: 2,
          ease: 'power2.out',
          onUpdate: () => { el.textContent = Math.round(o.v).toLocaleString(); },
        });
      },
    });
  });

  document.querySelectorAll('[data-expand]').forEach((card) => {
    card.addEventListener('mouseenter', () => card.classList.add('is-open'));
    card.addEventListener('mouseleave', () => card.classList.remove('is-open'));
  });

  gsap.to('.hero__gradient', {
    scale: 1.1,
    ease: 'none',
    scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true },
  });

  ScrollTrigger.refresh();
}

async function boot() {
  gsap.registerPlugin(ScrollTrigger);
  initLenis();
  await runLoader();
  initUI();
  webglDispose = initWebGL();
  initAnimations();
}

boot();
