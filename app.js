{
const C = window.SITE, $ = id => document.getElementById(id), hero = $('top');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const link = (a, url) => { a.href = url; a.target = '_blank'; a.rel = 'noopener'; };

/* ---------- booking ---------- */
// With no Square link yet, say so plainly instead of looking like a working booking.
const ready = /^https:\/\//.test(C.bookingLink || '');
$('sampleBar').hidden = ready;
if (ready) link($('bookBtn'), C.bookingLink);
else $('bookBtn').addEventListener('click', e => { e.preventDefault(); $('bookNote').textContent = "Nothing was booked. This button will open Coach Peter's Square page once the link is added."; });

/* ---------- words, phone and Instagram from content.js ---------- */
$('slogan').textContent = C.slogan;
const num = String(C.phone || '').replace(/\D/g, '');
$('contact').hidden = !num;
$('call').textContent = C.phone;
$('call').href = $('callBtn').href = 'tel:+1' + num;
$('textBtn').href = 'sms:+1' + num;
$('insta').hidden = !C.instagram;
$('insta').textContent = '@' + C.instagram;
$('insta').setAttribute('aria-label', C.instagram + ' on Instagram');
link($('insta'), 'https://www.instagram.com/' + encodeURIComponent(C.instagram) + '/');

/* ---------- the eyes follow you ---------- */
const beast = document.querySelector('.beast'), irises = document.querySelectorAll('.iris');
const look = e => {
  const r = beast.getBoundingClientRect(), x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height * .45;
  const d = Math.hypot(x, y) || 1, k = Math.min(1, d / 260);
  // The right half of the face is drawn first; the left half is its mirror image, so flip x there.
  irises.forEach((i, n) => i.style.transform = `translate(${(n ? -1 : 1) * x / d * 20 * k}px,${y / d * 11 * k}px)`);
};
addEventListener('pointermove', look, { passive: true });

/* ---------- poke it: claws across the screen ---------- */
const cv = $('claws'), g = cv.getContext('2d');
let marks = [], busy = false;
const claw = (x, y) => {
  const lean = (Math.random() < .5 ? -1 : 1) * (.45 + Math.random() * .3), len = Math.min(620, hero.clientHeight * .75);
  for (let i = -1; i < 2; i++) {
    const pts = Array.from({ length: 23 }, (_, n) => {
      const t = n / 22 - .5, w = Math.sin(Math.PI * n / 22) ** .8 * (i ? 11 : 15);
      return [x + i * 62 + lean * t * len + 18 * Math.cos(t * 3), y + i * lean * -24 + t * len, w * (.5 + Math.random()), w * (.5 + Math.random())];
    });
    marks.push({ pts, t0: performance.now() + (i + 1) * 45 });
  }
  marks = marks.slice(-12);
  if (!busy) { busy = true; requestAnimationFrame(draw); }
};
const shape = (pts, k, color) => {
  g.fillStyle = color; g.beginPath();
  pts.forEach(p => g.lineTo(p[0] - p[2] * k, p[1]));
  [...pts].reverse().forEach(p => g.lineTo(p[0] + p[3] * k, p[1]));
  g.fill();
};
const draw = now => {
  const dpr = Math.min(devicePixelRatio || 1, 2), w = hero.clientWidth, h = hero.clientHeight;
  if (cv.width !== Math.round(w * dpr)) cv.width = Math.round(w * dpr);
  if (cv.height !== Math.round(h * dpr)) cv.height = Math.round(h * dpr);
  g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h);
  marks = marks.filter(m => now - m.t0 < 1300);
  for (const m of marks) {
    const a = now - m.t0; if (a < 0) continue;
    const pts = m.pts.slice(0, Math.max(2, Math.ceil(Math.min(1, a / 130) * m.pts.length)));
    const close = 1 - Math.max(0, (a - 600) / 700);
    shape(pts, 1.5 * close, '#05070c'); shape(pts, close, '#3d92ff'); shape(pts, .35 * close, '#fff');
  }
  if (marks.length) requestAnimationFrame(draw); else busy = false;
};
hero.addEventListener('click', e => {
  if (e.target.closest('a')) return;
  look(e);
  if (calm) return;
  const r = hero.getBoundingClientRect();
  claw(e.clientX - r.left, e.clientY - r.top);
  hero.classList.remove('hit'); void hero.offsetWidth; hero.classList.add('hit');
  setTimeout(() => hero.classList.remove('hit'), 420);
});

/* ---------- plates load and the key turns when they come into view ---------- */
if (!calm && 'IntersectionObserver' in window) {
  const seen = new IntersectionObserver(l => l.forEach(e => { if (e.isIntersecting) { e.target.classList.remove('ready'); seen.unobserve(e.target); } }), { threshold: .3 });
  for (const e of [document.querySelector('.bar'), $('key')]) if (e.getBoundingClientRect().top > innerHeight) { e.classList.add('ready'); seen.observe(e); }
}
}
