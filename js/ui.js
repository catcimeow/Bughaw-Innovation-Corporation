let coreReady = false;
let mx = innerWidth / 2, my = innerHeight / 2;

export function initUI(root = document) {
  const touch = matchMedia('(pointer: coarse)').matches;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!coreReady && !touch && !reduced) {
    initCursor();
    initOrb();
    initParticles();
    initMenu();
    coreReady = true;
  } else if (touch || reduced) {
    document.body.style.cursor = 'auto';
  }

  bindMagnetic(root);
  bindRipple(root);
}

function initCursor() {
  const el = document.getElementById('cursor');
  if (!el) return;
  let cx = 0, cy = 0, rx = 0, ry = 0;

  document.addEventListener('mousemove', (e) => {
    mx = e.clientX;
    my = e.clientY;
    cx = e.clientX;
    cy = e.clientY;
    el.style.transform = `translate(${cx}px, ${cy}px)`;
  });

  const loop = () => {
    rx += (mx - rx) * 0.12;
    ry += (my - ry) * 0.12;
    const ring = el.querySelector('.cursor__ring');
    if (ring) ring.style.transform = `translate(${rx - cx}px, ${ry - cy}px) translate(-50%, -50%)`;
    requestAnimationFrame(loop);
  };
  loop();

  document.querySelectorAll('a, button, .card, .menu__item, .btn').forEach((n) => {
    n.addEventListener('mouseenter', () => el.classList.add('is-hover'));
    n.addEventListener('mouseleave', () => el.classList.remove('is-hover'));
  });
}

function initOrb() {
  const orb = document.getElementById('orb');
  if (!orb) return;
  let x = innerWidth / 2, y = innerHeight / 2;
  const loop = () => {
    x += (mx - x) * 0.06;
    y += (my - y) * 0.06;
    orb.style.left = `${x}px`;
    orb.style.top = `${y}px`;
    requestAnimationFrame(loop);
  };
  loop();
}

function initParticles() {
  const c = document.getElementById('particles');
  if (!c) return;
  const ctx = c.getContext('2d');
  const dots = Array.from({ length: 70 }, () => ({
    x: Math.random() * innerWidth,
    y: Math.random() * innerHeight,
    r: Math.random() * 1.2 + 0.3,
    vx: (Math.random() - 0.5) * 0.25,
    vy: (Math.random() - 0.5) * 0.25,
  }));

  const draw = () => {
    c.width = innerWidth;
    c.height = innerHeight;
    ctx.clearRect(0, 0, c.width, c.height);
    dots.forEach((d) => {
      d.x += d.vx;
      d.y += d.vy;
      if (d.x < 0) d.x = c.width;
      if (d.x > c.width) d.x = 0;
      if (d.y < 0) d.y = c.height;
      if (d.y > c.height) d.y = 0;
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(34, 197, 94, 0.35)';
      ctx.fill();
    });
    requestAnimationFrame(draw);
  };
  draw();
}

function initMenu() {
  const btn = document.getElementById('menuToggle');
  const menu = document.getElementById('menu');
  if (!btn) return;
  btn.addEventListener('click', () => document.body.classList.toggle('menu-open'));
  menu?.querySelectorAll('a').forEach((a) => {
    a.addEventListener('click', () => document.body.classList.remove('menu-open'));
  });
}

function bindMagnetic(root) {
  root.querySelectorAll('[data-magnetic]:not([data-bound])').forEach((el) => {
    el.dataset.bound = '1';
    el.addEventListener('mousemove', (e) => {
      const r = el.getBoundingClientRect();
      const x = e.clientX - r.left - r.width / 2;
      const y = e.clientY - r.top - r.height / 2;
      el.style.transform = `translate(${x * 0.22}px, ${y * 0.22}px)`;
    });
    el.addEventListener('mouseleave', () => { el.style.transform = ''; });
  });
}

function bindRipple(root) {
  root.querySelectorAll('.ripple:not([data-rip])').forEach((el) => {
    el.dataset.rip = '1';
    el.addEventListener('mousemove', (e) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty('--rx', `${((e.clientX - r.left) / r.width) * 100}%`);
      el.style.setProperty('--ry', `${((e.clientY - r.top) / r.height) * 100}%`);
    });
  });
}
