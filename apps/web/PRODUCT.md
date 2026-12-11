# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Two sides of one local marketplace for home repair work:

- **Home owners** ("uy egalari") who need a tradesperson for a concrete job (tiling, electrical, plumbing, drywall, painting, air conditioning). They browse masters by their past work, price and service area, or post a job and wait for masters to call.
- **Masters** ("ustalar"), independent tradespeople who open a profile with prices, phone and photo/video of past work, and find nearby jobs on a map to call the owner directly.

Most visits happen on phones. Browsing works without an account; phone numbers and exact addresses open after phone sign-in.

## Product Purpose

e-master puts trustworthy masters and real jobs in one place for Tashkent. Success means an owner finds and calls a suitable master, or a master finds a nearby job and agrees with the owner, without a middleman.

## Positioning

Compared with OLX listings and Telegram groups, e-master combines four things:

- **Verified profiles:** every master profile and every job post passes admin review, and a master's past work is visible as photos and video before choosing.
- **Jobs on a map:** masters find work near them geographically, not by scrolling a feed.
- **Free and direct:** browsing, posting and opening a profile are free, and owner and master talk directly.
- **Phone protection:** phone numbers and exact addresses are visible only to signed-in users, which cuts spam and fraud. Guests see approximate locations.

## Operating Context

- City first: Tashkent now, with region and district data already modeled for expanding to other regions of Uzbekistan later.
- Three interface languages: Uzbek (primary), Russian, English.
- Light and dark themes; the dark theme follows Telegram's Night palette.
- Sign-in is by phone with an SMS code. Telegram sign-in is planned but not decided.
- Roles are chosen once at sign-up: owner or master.

## Capabilities and Constraints

- Masters catalog filtered by category and district.
- Job board with list and map views, category and district filters, sorting by date or budget, and paginated loading.
- Job posting with a location pin on the map.
- Profiles for owners and masters; reports and moderation through a separate admin app (apps/admin).
- Budgets are free text today (for example "1–1,5 mln") and may be "negotiable".
- Terminology: "usta" (master), "uy egasi" (owner), "e'lon" (job post), "tuman" (district).

## Brand Commitments

- Name: e-master. Tagline: "ishonchli usta va ish bir joyda" (trusted masters and work in one place).
- Voice: plain, friendly Uzbek; short sentences; no jargon.
- Amber brand accent, kept in both themes.

## Evidence on Hand

Pre-launch. All masters, jobs and photos are mock data from the mock API in packages/api. There are no real users, testimonials, ratings, counts or press; do not invent them.

## Product Principles

1. Trust before contact: show proof of work and verification before asking anyone to call.
2. Free to look: never force sign-in to browse; gate only phone numbers and exact addresses.
3. Local and near: location (district, map) is a first-class filter, not a detail.
4. Phone first: every flow must be easy one-handed on a small screen.
5. Two sides, one product: owner and master paths stay equally clear.
