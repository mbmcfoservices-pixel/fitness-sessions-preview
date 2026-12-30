{
const C = window.SITE, $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const safe = u => /^https:\/\//.test(u || '');
const link = (a, url) => { a.href = url; a.target = '_blank'; a.rel = 'noopener'; };

// With no Square link yet, say so plainly instead of looking like a working booking.
const ready = safe(C.bookingLink);
$('sampleBar').hidden = ready;
if (ready) link($('bookBtn'), C.bookingLink);
else {
  $('bookNote').textContent = "Sample: Peter's Square link goes here.";
  $('bookBtn').addEventListener('click', e => { e.preventDefault(); $('bookNote').textContent = "Nothing was booked. This button will open Peter's Square page once Peter's link is added."; });
}

$('prices').innerHTML = C.sessions.map(s => `<div><dt>${esc(s.name)}</dt><dd>${esc(s.price || 'Price to be added')}</dd></div>`).join('');
$('cancel').textContent = C.cancellation || (ready ? '' : "Peter's cancellation policy goes here.");

if (safe(C.instagram)) link($('insta'), C.instagram);
else if (ready) $('insta').hidden = true;
else $('insta').addEventListener('click', e => { e.preventDefault(); $('sampleBar').textContent = "Peter's Instagram link goes here."; $('sampleBar').scrollIntoView({ block: 'nearest' }); });

// Remove test bookings that the earlier sample kept in this browser.
try { localStorage.removeItem('peter-sample-v1'); } catch {}
}
