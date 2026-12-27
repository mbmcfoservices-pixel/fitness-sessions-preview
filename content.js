/*
  ======================================================================
  THIS IS THE ONLY FILE YOU NEED TO EDIT.
  Words, gyms, times, prices, payment links and Instagram all live here.

    1. Only change what is BETWEEN the "quotation marks". Keep the quotes.
    2. Every line that holds a value ends with a comma ,
    3. Lines starting with // are notes. The page ignores them.
  ======================================================================
*/
window.SITE = {

  // true = sample. Bookings stay on the visitor's own device and the
  // "Peter's view" demo is reachable. Do NOT set this to false until online
  // booking has been connected to Peter's own account (see README.md).
  draft: true,

  // Peter's Instagram link, such as "https://www.instagram.com/hishandle/"
  instagram: "",

  // The gym shown first. 27220 Eucalyptus Ave is on EoS Fitness's own website.
  mainGym: { name: "EoS on Eucalyptus", detail: "27220 Eucalyptus Ave, Moreno Valley" },

  // SAMPLE lengths. Put the price between the quotes, such as "$50".
  sessions: [
    { minutes: 30, price: "" },
    { minutes: 60, price: "" },
    { minutes: 90, price: "" },
  ],

  // SAMPLE start times, 24-hour clock. Leave a day as [] when Peter is off.
  hours: {
    Sunday:    [],
    Monday:    ["06:00", "07:30", "09:00", "16:00", "17:30", "19:00"],
    Tuesday:   ["06:00", "07:30", "09:00", "16:00", "17:30", "19:00"],
    Wednesday: ["06:00", "07:30", "09:00", "16:00", "17:30", "19:00"],
    Thursday:  ["06:00", "07:30", "09:00", "16:00", "17:30", "19:00"],
    Friday:    ["06:00", "07:30", "09:00", "16:00", "17:30"],
    Saturday:  ["08:00", "09:30", "11:00"],
  },

  // How many days ahead people can book.
  daysAhead: 14,

  // PAYMENT LINKS. The page only links out; it never takes money or card details.
  payments: [
    { name: "Cash App", link: "" },   // such as "https://cash.app/$hisname"
    { name: "Venmo",    link: "" },   // copy it from the Venmo app
    { name: "PayPal",   link: "" },   // such as "https://paypal.me/hisname"
    // Zelle has no link. People send it from their bank's app to a phone number or email.
    { name: "Zelle",    sendTo: "" },
  ],
};
