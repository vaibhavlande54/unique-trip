# UniqueTrip

[Release and authorship record](RELEASE.md) · [Live release record](https://vaibhavlande54.github.io/unique-trip/release.html) · [Citation](CITATION.cff)

**Published by Vaibhav Lande** · Travel Planning Edition v1.0

UniqueTrip helps travelers discover suitable destinations, compare sample travel costs and build a personal trip plan for free.

- [Open the live travel planner](https://vaibhavlande54.github.io/unique-trip/)
- [Download Android APK](https://vaibhavlande54.github.io/unique-trip/UniqueTrip-Android-v1.0.apk)
- [Original full-stack project](uniquetrip/README.md)

**Example:** choose Mumbai → Goa, two travelers, three nights, compare flight and train budget estimates, add a hotel, and download your plan.

## Travel Planning Edition

- 15 destinations from the original UniqueTrip catalog, ranked by the existing weighted content-based recommendation approach (style, activity, climate and budget).
- Hard filters for budget and maximum duration; transparent match explanation. Not a trained ML accuracy score.
- Six categories (flight, train, bus, cab, hotel, holiday) and 20 Indian cities; cost estimates based on clearly labeled illustrative rates.
- Local itinerary with running total, budget balance, remove options, clear history, text report and light/dark themes.
- No sign-in, API key, personal contact details, paid services or cloud storage required.

The free web and Android edition is a planning tool, not a booking engine. It does not fetch real-time fares, actual schedules or availability, make reservations, or process payments. The original server-driven implementation stays under `uniquetrip/`, and the unrelated historical root HTML files are unchanged. This release does not change existing licensing.

## Run on a computer
From the root:
```
python -m http.server 8080 --directory docs
```
Open http://localhost:8080. Run model and estimate checks with `node --test tests/planner.test.mjs` (Node.js 18+).

Android requires Android 8.0 or newer. The APK's signature and bundled assets were verified; installation on a physical phone has not yet been tested. For the build process and checksum see [android/README.md](android/README.md).
