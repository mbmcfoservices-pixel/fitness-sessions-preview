{
const C = window.SITE, $ = id => document.getElementById(id);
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

// Small Instagram handle at the top. The sample shows a placeholder; a live page without a link hides it.
if (safe(C.instagram)) {
  link($('insta'), C.instagram);
  $('insta').textContent = '@' + new URL(C.instagram).pathname.split('/')[1];
  $('insta').setAttribute('aria-label', 'Peter on Instagram');
} else $('insta').hidden = ready;

// Remove test bookings that the earlier sample kept in this browser.
try { localStorage.removeItem('peter-sample-v1'); } catch {}
}
