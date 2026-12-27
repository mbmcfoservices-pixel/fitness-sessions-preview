# Fitness Sessions With Peter (sample site)

Open `index.html` in a browser. Everything editable is in `content.js`.

## What works in the sample
- Booking in five steps: new or returning, gym, day and time, training questions, check.
- Peter's view (footer link, or `#peters-view`): upcoming sessions, client search, made-up client files, progress, session log.
- Bookings and notes are stored in that one browser only. Nothing is sent to Peter.

## Before real clients use it
1. **Bookings must reach Peter.** Connect a booking or form service in an account HE owns. Until then `draft: false` refuses bookings instead of pretending.
2. **Client files must be private.** Peter's view is a demo with no login. Never put real client details in these files: everything here is public. Real files belong in an account only Peter can sign in to.
3. **Fill in `content.js`:** hours, prices, payment links, Instagram.
4. **Remove** the `noindex` line in `index.html` and the `SAMPLE` clients in `app.js`.
