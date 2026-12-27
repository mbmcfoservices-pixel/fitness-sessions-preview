{
const C = window.SITE, $ = id => document.getElementById(id), form = $('form');
const all = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const digits = s => { const d = String(s).replace(/\D/g, ''); return d.length === 11 && d[0] === '1' ? d.slice(1) : d; };

/* ---------- saving on this device only (sample mode) ---------- */
const KEY = 'peter-sample-v1';
let store = { bookings: [], logs: [] };
try { store = { ...store, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch {} };

/* ---------- dates, always in local time ---------- */
const DAY = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const iso = d => [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, '0')).join('-');
const plus = n => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + n); return d; };
const at = s => new Date(s + 'T12:00');
const nice = (s, o = { weekday: 'long', month: 'long', day: 'numeric' }) => at(s).toLocaleDateString('en-US', o);
const short = s => nice(s, { month: 'short', day: 'numeric' });
const mins = t => { const [h, m] = t.split(':'); return h * 60 + +m; };
const clock = t => { const [h, m] = t.split(':'); return (h % 12 || 12) + ':' + m + (h < 12 ? ' AM' : ' PM'); };

/* ---------- options drawn from content.js ---------- */
const opts = (box, name, list, type = 'radio') => $(box).innerHTML = list.map(([v, t], i) =>
  `<label><input type="${type}" name="${name}" id="${name}-${i}" value="${esc(v)}">${esc(t)}</label>`).join('');
const same = a => a.map(x => [x, x]);
$('mainName').textContent = C.mainGym.name;
$('mainDetail').textContent = C.mainGym.detail;
opts('lengths', 'length', C.sessions.map(s => [s.minutes, s.minutes + ' min' + (s.price ? ', ' + s.price : '')]));
$('length-' + Math.min(1, C.sessions.length - 1)).checked = true;
opts('goals', 'goal', same(['Build muscle', 'Lose weight', 'Get stronger', 'Improve stamina', 'Move better', 'Learn the basics']));
opts('levels', 'level', same(['Brand new', 'On and off', 'Train every week', 'Advanced']));
opts('focus', 'focus', same(['Upper body', 'Legs', 'Core', 'Full body', 'Cardio', 'Form and technique', "Peter's choice"]), 'checkbox');
opts('styles', 'style', same(['Push me hard', 'Steady and patient', 'Explain everything', 'Not sure yet']));
all('.demo').forEach(e => e.hidden = !C.draft);
$('sampleBar').hidden = !C.draft;

const val = n => form.querySelector(`[name="${n}"]:checked`)?.value || '';
const many = n => all(`[name="${n}"]:checked`, form).map(e => e.value);

/* ---------- calendar ---------- */
const free = (day, len) => {
  const now = new Date(), today = iso(now), n = now.getHours() * 60 + now.getMinutes();
  return C.hours[DAY[at(day).getDay()]].filter(t => {
    const a = mins(t);
    if (day === today && a <= n) return false;
    return !store.bookings.some(b => b.day === day && a < mins(b.time) + b.length && mins(b.time) < a + len);
  });
};
const drawDays = () => {
  const was = val('day');
  $('days').innerHTML = Array.from({ length: C.daysAhead }, (_, i) => {
    const d = plus(i), k = iso(d), off = !free(k, +val('length')).length;
    return `<label><input type="radio" name="day" id="day-${k}" value="${k}" aria-label="${nice(k)}${off ? ', no times' : ''}"${off ? ' disabled' : ''}${k === was && !off ? ' checked' : ''}><span>${d.toLocaleDateString('en-US', { weekday: 'short' })}</span><b>${d.getDate()}</b></label>`;
  }).join('');
  if (!val('day')) { const f = form.querySelector('[name=day]:not(:disabled)'); if (f) f.checked = true; }
  drawTimes();
};
const drawTimes = () => {
  const was = val('time'), d = val('day');
  opts('times', 'time', d ? free(d, +val('length')).map(t => [t, clock(t)]) : []);
  all('[name=time]').forEach(e => e.checked = e.value === was);
  if (!d) $('times').textContent = 'No open times right now.';
};

/* ---------- booking steps ---------- */
let step = 0;
const WHERE = { gym: 'Which gym, and what city?', other: 'Where should Peter meet you?' };
const sync = () => {
  const back = val('client') === 'returning', p = val('place');
  all('.returning', form).forEach(e => e.hidden = !back);
  all('.new', form).forEach(e => e.hidden = back);
  $('whereBox').hidden = p === 'main';
  $('whereLabel').textContent = WHERE[p] || '';
};
const placeText = () => { const p = val('place'), w = $('where').value.trim();
  return p === 'main' ? C.mainGym.name + ', ' + C.mainGym.detail : w; };
const read = () => {
  const back = val('client') === 'returning';
  return { client: val('client'), name: $('name').value.trim(), phone: $('phone').value.trim(), place: placeText(),
    length: +val('length'), day: val('day'), time: val('time'), goal: back ? '' : val('goal'), level: back ? '' : val('level'),
    style: back ? '' : val('style'), focus: many('focus'), since: back ? $('since').value.trim() : '', notes: $('notes').value.trim() };
};
const problem = i => {
  if (i === 0 && !$('name').value.trim()) return ['name', 'Add your name.'];
  if (i === 0 && digits($('phone').value).length !== 10) return ['phone', 'Add a 10-digit phone number.'];
  if (i === 1 && val('place') !== 'main' && !$('where').value.trim()) return ['where', 'Tell Peter where to meet you.'];
  if (i === 2 && !val('time')) return ['time-0', 'Pick a start time.'];
  if (i === 3 && val('client') === 'new' && !val('goal')) return ['goal-0', 'Pick your main goal.'];
  if (i === 3 && val('client') === 'new' && !val('level')) return ['level-0', 'Pick your experience.'];
  if (i === 3 && !many('focus').length) return ['focus-0', 'Pick at least one focus.'];
};
const rows = l => l.filter(r => r[1]).map(([a, b]) => `<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('');
const show = (n, focus = true) => {
  step = n;
  all('fieldset', form).forEach((f, i) => f.hidden = i !== n);
  all('#steps li').forEach((l, i) => { l.className = i < n ? 'past' : i === n ? 'now' : ''; i === n ? l.setAttribute('aria-current', 'step') : l.removeAttribute('aria-current'); });
  $('back').hidden = !n;
  $('next').textContent = n === 4 ? 'Book it' : 'Next';
  $('err').textContent = '';
  if (n === 2) drawDays();
  if (n === 4) { const b = read(); $('review').innerHTML = rows([['Client', b.name + (b.client === 'new' ? ' (new)' : ' (returning)')], ['Phone', b.phone], ['Where', b.place],
    ['When', nice(b.day) + ' at ' + clock(b.time)], ['Length', b.length + ' minutes'], ['Goal', b.goal], ['Experience', b.level], ['Since last time', b.since],
    ['Focus', b.focus.join(', ')], ['Coaching', b.style], ['Requests', b.notes]]); }
  if (focus) { form.scrollIntoView({ block: 'start' }); form.querySelector(`[data-step="${n}"] legend`).focus({ preventScroll: true }); }
};
const fail = p => { $('err').textContent = p[1]; $(p[0])?.focus(); };

form.addEventListener('change', e => { sync(); if (e.target.name === 'length') drawDays(); if (e.target.name === 'day') drawTimes(); if (e.target.name === 'place') $('where').value = ''; $('err').textContent = ''; });
$('back').addEventListener('click', () => show(step - 1));
form.addEventListener('submit', e => {
  e.preventDefault();
  const p = problem(step);
  if (p) return fail(p);
  if (step < 4) return show(step + 1);
  const b = read();
  // Never tell someone they are booked when nothing was delivered.
  if (!C.draft) return void ($('err').textContent = "Online booking isn't connected yet, so this was not sent.");
  if (!free(b.day, b.length).includes(b.time)) { show(2); $('err').textContent = 'That time is no longer open. Pick another.'; return; }
  store.bookings.push({ ...b, id: Date.now() }); save();
  form.hidden = true;
  $('done').hidden = false;
  $('done').innerHTML = `<h2>Sample booking saved</h2><p>${esc(b.name)}, ${nice(b.day)} at ${clock(b.time)}, ${b.length} minutes.<br>${esc(b.place)}</p>
    <p>It's saved on this device only. Peter has not been contacted.</p>
    <div class="row"><a class="btn" href="#peters-view">See what Peter sees</a><a class="btn ghost" href="#pay">Payment options</a><button type="button" class="btn ghost" id="again">Book another</button></div>`;
  $('again').addEventListener('click', () => { form.reset(); $('length-' + Math.min(1, C.sessions.length - 1)).checked = true; $('done').hidden = true; form.hidden = false; sync(); show(0); });
  $('done').scrollIntoView({ block: 'center' }); $('done').focus({ preventScroll: true });
});

/* ---------- payments and Instagram ---------- */
const safe = u => /^https:\/\//.test(u || '');
$('prices').innerHTML = C.sessions.map(s => `<div><dt>${s.minutes} minutes</dt><dd>${esc(s.price || 'Price to be added')}</dd></div>`).join('');
$('payList').innerHTML = C.payments.map((p, i) => safe(p.link)
  ? `<li><a href="${esc(p.link)}" target="_blank" rel="noopener">${esc(p.name)}<span>Opens ${esc(p.name)}</span></a></li>`
  : `<li><button type="button" data-i="${i}">${esc(p.name)}<span>${'sendTo' in p ? (p.sendTo ? esc(p.sendTo) + ' (tap to copy)' : "Send from your bank's app") : 'Link to be added'}</span></button></li>`).join('');
$('payList').addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return;
  const p = C.payments[b.dataset.i];
  if (p.sendTo) { try { await navigator.clipboard.writeText(p.sendTo); $('payNote').textContent = 'Copied. Paste it into Zelle in your bank app.'; } catch { $('payNote').textContent = 'Send Zelle to ' + p.sendTo; } }
  else $('payNote').textContent = 'sendTo' in p ? "Peter's Zelle phone number or email will show here, with a tap to copy." : `Peter's own ${p.name} link will open from here.`;
});
if (safe(C.instagram)) { $('insta').href = C.instagram; $('insta').target = '_blank'; $('insta').rel = 'noopener'; }
else if (!C.draft) $('insta').hidden = true;
else $('insta').addEventListener('click', e => { e.preventDefault(); $('sampleBar').textContent = "Peter's Instagram link goes here once we have his handle."; $('sampleBar').scrollIntoView({ block: 'nearest' }); });

/* ---------- Peter's view: demo with made-up clients ---------- */
const ago = n => iso(plus(-n));
const SAMPLE = [
  { id: 's1', name: 'Maya R.', phone: '(951) 555-0142', goal: 'Get stronger', level: 'Train every week', style: 'Push me hard', notes: 'Easy on the left knee', lift: 'Goblet squat',
    logs: [[42, 25, 'Learned the setup. Good depth.'], [28, 30, 'Three sets of 10, steady.'], [14, 35, 'Last set was tough, form held.'], [5, 40, 'Best day yet. Try 45 next time.']] },
  { id: 's2', name: 'Andre T.', phone: '(951) 555-0178', goal: 'Build muscle', level: 'On and off', style: 'Explain everything', notes: '', lift: 'Bench press',
    logs: [[30, 95, 'Worked on bar path.'], [16, 105, 'Shoulders set well.'], [7, 105, 'Slept badly, kept it light.']] },
  { id: 's3', name: 'Lena K.', phone: '(951) 555-0113', goal: 'Improve stamina', level: 'Brand new', style: 'Steady and patient', notes: 'Prefers mornings', lift: 'Kettlebell deadlift',
    logs: [[9, 35, 'First session. Went over the hinge.']] },
].map(c => ({ ...c, sample: true, logs: c.logs.map(([n, w, note]) => ({ day: ago(n), lift: c.lift, weight: w, note })) }));

const clients = () => {
  const list = SAMPLE.map(c => ({ ...c, logs: [...c.logs], books: [] }));
  for (const b of store.bookings) {
    let c = list.find(x => digits(x.phone) === digits(b.phone));
    if (!c) list.push(c = { id: 'b' + digits(b.phone), name: b.name, phone: b.phone, goal: b.goal, level: b.level, style: b.style, notes: b.notes, logs: [], books: [], unmatched: b.client === 'returning' });
    c.books.push(b);
  }
  for (const l of store.logs) list.find(c => c.id === l.client)?.logs.push(l);
  list.forEach(c => c.logs.sort((a, b) => a.day < b.day ? -1 : a.day > b.day ? 1 : 0));
  return list;
};
let open = 's1';
const drawPeople = () => {
  const q = $('find').value.trim().toLowerCase(), d = digits(q);
  const l = clients().filter(c => !q || c.name.toLowerCase().includes(q) || (d && digits(c.phone).includes(d)));
  $('people').innerHTML = l.map(c => `<li><button type="button" data-id="${esc(c.id)}" aria-current="${c.id === open}">${esc(c.name)}<span>${c.sample ? 'Sample, ' : ''}${esc(c.phone)}</span></button></li>`).join('') || '<li>No client matches that.</li>';
};
const drawFile = () => {
  const c = clients().find(x => x.id === open) || clients()[0], last = c.logs.at(-1);
  const count = n => c.logs.filter(l => l.lift === n && l.weight > 0).length;
  // Chart the exercise logged most often, so one new exercise doesn't hide the history.
  const lift = c.logs.reduce((best, l) => count(l.lift) > count(best) ? l.lift : best, last?.lift), run = c.logs.filter(l => l.lift === lift && l.weight > 0).slice(-6), top = Math.max(1, ...run.map(l => l.weight));
  $('file').innerHTML = `<h2>${esc(c.name)} ${c.sample ? '<span class="tag">Sample client</span>' : ''}</h2>
    ${c.unmatched ? '<p>They said they have trained with you, but no file matches this number.</p>' : ''}
    ${c.books.map(b => `<h3>Booked: ${nice(b.day)} at ${clock(b.time)}</h3><dl>${rows([['Where', b.place], ['Length', b.length + ' minutes'], ['Focus', b.focus.join(', ')], ['Since last time', b.since], ['Requests', b.notes]])}</dl>`).join('')}
    <h3>Training profile</h3><dl>${rows([['Phone', c.phone], ['Goal', c.goal], ['Experience', c.level], ['Coaching', c.style], ['Work around', c.notes]])}</dl>
    <h3>${run.length ? 'Progress: ' + esc(lift) : 'Progress'}</h3>${run.map(l => `<div class="bar"><span>${short(l.day)}</span><i style="width:${l.weight / top * 100}%">${l.weight} lb</i></div>`).join('') || '<p>Nothing logged yet. Add the first session below.</p>'}
    ${c.logs.length ? `<h3>Session notes</h3><ul class="log">${[...c.logs].reverse().map(l => `<li><b>${short(l.day)}</b> ${esc(l.lift)}${l.weight ? ', ' + l.weight + ' lb' : ''}<br>${esc(l.note)}${l.id ? ` <button type="button" class="link" data-del="${l.id}">Remove</button>` : ''}</li>`).join('')}</ul>` : ''}
    <form id="logForm"><h3>Log today's session</h3><div class="pair"><label class="f" for="lift">Exercise<input id="lift" maxlength="60" value="${esc(lift || '')}" required></label><label class="f" for="weight">Weight (lb)<input id="weight" type="number" min="0" max="2000" inputmode="numeric"></label></div>
    <label class="f" for="note">Notes for next time<textarea id="note" rows="2" maxlength="600"></textarea></label><button class="btn">Save to file</button></form>`;
};
const drawDesk = () => {
  const now = new Date(), today = iso(now);
  const next = store.bookings.filter(b => b.day >= today).sort((a, b) => (a.day + a.time).localeCompare(b.day + b.time));
  $('upcoming').innerHTML = next.map(b => { const c = clients().find(x => digits(x.phone) === digits(b.phone));
    return `<li><b>${nice(b.day, { weekday: 'short', month: 'short', day: 'numeric' })}, ${clock(b.time)}</b><span>${esc(b.name)}, ${b.client}. ${b.length} min at ${esc(b.place)}</span><button type="button" class="link" data-id="${esc(c.id)}">Open file</button></li>`; }).join('')
    || '<li>No bookings yet. Book one on the page and it appears here.</li>';
  drawPeople(); drawFile();
};
const openFile = id => { open = id; drawPeople(); drawFile(); $('file').scrollIntoView({ block: 'start' }); $('file').focus({ preventScroll: true }); };
$('desk').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.id) openFile(b.dataset.id);
  if (b.dataset.del) { store.logs = store.logs.filter(l => String(l.id) !== b.dataset.del); save(); drawFile(); }
});
$('find').addEventListener('input', drawPeople);
$('file').addEventListener('submit', e => {
  e.preventDefault();
  store.logs.push({ id: Date.now(), client: open, day: iso(new Date()), lift: $('lift').value.trim(), weight: Math.max(0, +$('weight').value || 0), note: $('note').value.trim() });
  save(); drawFile();
});
$('reset').addEventListener('click', () => { store = { bookings: [], logs: [] }; save(); open = 's1'; drawDesk(); $('resetNote').textContent = 'Cleared.'; });

/* ---------- which view ---------- */
let onDesk = false;
const route = () => {
  const desk = C.draft && location.hash === '#peters-view';
  $('site').hidden = desk; $('desk').hidden = !desk;
  if (desk) { const last = store.bookings.at(-1); if (last) open = clients().find(c => digits(c.phone) === digits(last.phone)).id; drawDesk(); scrollTo(0, 0); }
  else if (onDesk) document.querySelector(location.hash || '#top')?.scrollIntoView();
  onDesk = desk;
};
addEventListener('hashchange', route);

/* ---------- keep a half-filled form if the page is refreshed by an update ---------- */
const snap = () => ({ step, v: form.hidden ? [] : all('input,textarea', form).filter(e => e.type === 'radio' || e.type === 'checkbox' ? e.checked : e.value).map(e => [e.id, e.value]) });
const start = d => {
  sync(); drawDays();
  const put = () => d?.v?.forEach(([i, v]) => { const e = $(i); if (!e) return; if (e.type === 'radio' || e.type === 'checkbox') e.checked = !e.disabled; else e.value = v; });
  if (d?.v?.length) { put(); sync(); drawDays(); put(); drawTimes(); put(); let n = 0; while (n < Math.min(d.step, 4) && !problem(n)) n++; show(n, false); } else show(0, false);
  route();
};
const hot = window.claude?.hot;
hot?.snapshot?.(snap);
hot?.ready ? hot.ready(start) : start(hot?.data);
}
