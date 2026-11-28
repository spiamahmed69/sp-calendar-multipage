# SP Calendar — বাংলা, হিজরি ও ইংরেজি ক্যালেন্ডার (Multi-page Static SEO Version)

Static multi-page rebuild of SP Calendar. Pure HTML + one shared CSS + shared JS.
Regenerate everything with `python3 build.py` (pages + sitemap.xml + robots.txt).

- Live (to be deployed): https://sp-calendar-bd.netlify.app
- Developer: SP Siam Ahmed, Full Stack Web Developer, CEO Nlith Agency
- Project by [Nlith Agency](https://nlith-agency.netlify.app/)

## Pages

71 pages: home, month calendar + 12 Gregorian month pages (Nov 2026–Oct 2027),
Bangla calendar + 3 year pages (1432–1434) + 12 Bangla month pages,
Hijri calendar + 3 year pages (1447–1449) + 12 Hijri month pages,
holidays 2026 + 12 month pages, international days, events, reminders,
date calculator, age calculator, countdown, world clock, about, privacy,
terms, contact, developer.

## How the calendars work

- **Bangla calendar — official Bangladesh calendar (revised 2019).**
  Month lengths: Boishakh–Ashwin 31 days, Kartik–Magh 30 days,
  Falgun 29 days (30 in leap years), Chaitra 30 days. Pohela Boishakh is
  always 14 April. Verified anchors:
  - 14 Apr 2026 = 1 Boishakh 1433
  - 28 Nov 2026 = 13 Agrahayan 1433
  - 16 Dec 2026 = 1 Poush 1433
  - 21 Feb 2026 = 8 Falgun 1432
  - Correction note: an early draft of this build used Ashwin 30 / Falgun 30 /
    Chaitra 31-in-leap, which contradicts both anchors by one day. The
    lengths above were verified against the anchors and against the
    official 2019 calendar (Ashwin 31, Falgun 29/30 leap, Chaitra 30),
    and the code was fixed before building.
- **Hijri calendar — tabular (Kuwaiti algorithm), always approximate.**
  The Kuwaiti algorithm gives 17 Jumada al-Thani 1448 for 28 Nov 2026;
  other converters give 18–19 for the same day (Umm al-Qura vs tabular).
  Every Hijri date on the site is labelled tabular/approximate, and the
  user can adjust −2…+2 days (stored in localStorage).
- **Gregorian calendar** via the browser's Date object.

## Holidays 2026 — sources

The 2026 government holiday list follows the Ministry of Public
Administration gazette of 9 November 2025 (as reported by The Daily Star
and Bangladesh Bank): Eid-ul-Fitr 21 Mar, Eid-ul-Adha 28 May,
Shab-e-Qadr 17 Mar, Ashura 26 Jun, Pohela Boishakh 14 Apr, Victory Day
16 Dec, Christmas 25 Dec, and the rest. Moon-dependent holidays are
labelled "আনুমানিক — চাঁদ দেখার উপর নির্ভরশীল". Shab-e-Meraj
(17 Jan 2026) is listed as a religious observance, not a government holiday.

## Honest limits

- Hijri dates are tabular estimates (±1 day vs moon sighting) — never
  presented as confirmed moon-sighting dates.
- Moon-dependent holidays may shift by a day; they are labelled estimated.
- International Men's Day is 19 November — NOT 28 November (the reference
  site labelled 28 Nov as International Men's Day; that error was not repeated).
- No gazette numbers are claimed; the holiday list cites its gazette date only.
- Events and reminders live only in the visitor's browser (localStorage)
  and start empty. Reminders do NOT send notifications when the tab is closed.
- The contact form is demo-only (says so on the page); no email address is
  published and no reply-time promise is made.
- Countdown ticks in the browser only; world clocks use the browser's
  timezone data (DST handled by the browser).
- No fake reviews, counts, ratings or "verified" badges anywhere.
