# Google Analytics 4

Updated December 7, 2026. Account: CDL Editorial Sites (418903660).

- Drivers News: property 567745295, stream 16498346748, measurement ID G-2H7GY13M2K.
- CDL Career Desk: property 567712704, stream 16498321605, measurement ID G-DFHF29R96D. Its current stream address is the working GitHub Pages site.

The public measurement IDs are passed from Base.astro. PUBLIC_GA_ID can override them at build time; no Vercel environment-variable edit is needed.

## Consent and privacy
No Google tag is requested before Allow analytics. Only necessary saves a denial. Choices are kept separately by measurement ID in localStorage for 180 days. Browser Do Not Track / Global Privacy Control prevents loading. Analytics choices in the footer reopens the banner; withdrawing consent disables the property, clears the site's prefixed cookies and reloads. The /privacy/ page explains this behavior.

Enhanced measurement and Google Signals are off. Advertising consent stays denied. Page and referrer URLs sent by our code omit query strings and fragments. No form fields, driver record details or report files are collected by our events.

## Events
| Event | Trigger | Parameters |
| --- | --- | --- |
| page_view | A page opens after consent | Clean page_location, page_referrer, page_title |
| cdlscan_click | A link to CDLscan / CDLscan PRO is followed | destination_host, destination_path |
| article_read | The end-of-article takeaway or references appears after consent | article_path |

article_read is a reading-depth proxy, not proof of reading. Analytics is incomplete when visitors decline, use privacy controls or block tags. Search Console and Bing measure search separately.

## Validation
Run node --test scripts/analytics-consent.test.mjs. Then verify a published page: before consent there is no Google tag; after consent one gtag.js script loads with the correct G- ID. Check the appropriate GA4 real-time report for received page_view / cdlscan_click events. Real-time receipt and normal report processing are distinct; reports may lag.
