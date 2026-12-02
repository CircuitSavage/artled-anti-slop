# Live and real elements

A page that shows something real right now beats a page that describes it. Pick at least one.

## Choosing the live element

| Product | Live element |
|---|---|
| Trading, markets, crypto | Current price, a live window or order book, the model's call vs the market |
| Developer tool | A command with copy, a playground that runs, a real API response |
| Local business | Opening hours computed from the real schedule, a postcode delivery check, today's menu |
| SaaS | An interactive calculator using the real pricing formula, a demo workspace |
| Content or media | The latest real items from the feed |

## Before you build it

1. Find a public endpoint and check CORS from the browser
   (`curl -s -D - -H "Origin: https://example.com" URL | grep -i access-control`).
2. Check rate limits and how to batch (many APIs accept repeated query parameters or a comma list;
   find the real limit by testing, and keep batches below it).
3. Decide the refresh rate from how often the data truly changes. Poll in the 1 to 5 second range
   only for genuinely live data; use a websocket when one exists.

## Every live element ships

- **Loading**: says what is loading ("Connecting to the marine forecast…").
- **Empty**: says why it is empty and what will fill it.
- **Error**: says what failed, with a "Try again" button. A failed request is never shown as "no data".
- **Retry**: one automatic retry for transient errors; then the error state.
- **Pause**: a visible pause control if it moves for more than five seconds; stop polling when the
  section is off screen.
- **Live indicator**: a dot whose colour reflects the real connection state.

## Lazy loading

Load heavy panels with an IntersectionObserver (rootMargin about 300px). Remember that a scripted
jump past the section will not trigger it; test by scrolling to it.

## Caching

Version static asset URLs (`site.css?v=7`) so browsers pick up changes after a deploy.
