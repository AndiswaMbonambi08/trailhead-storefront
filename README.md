# Hydrogen React Router template

[![Deploy to Oxygen](../../.github/images/deploy-to-oxygen.svg)](https://admin.shopify.com/hydrogen/new?template=react-router)

A React Router 7 (framework mode, SSR) storefront built on
[`@shopify/hydrogen`](https://www.npmjs.com/package/@shopify/hydrogen) and the
Oxygen runtime through Vite and Mini Oxygen. It's a starting point you can clone
and build your store on top of — five pages on a shared layout, with a real cart,
analytics, and a consent banner wired up.

## Pages

- `/` — home (editorial hero, new arrivals, shop by category)
- `/products/:handle` — product detail (gallery, variants, add to cart, Shop Pay)
- `/collections` — all collections
- `/collections/:handle` — collection with filters, sort, and pagination
- `/search` — product search with the same filtering (also the no-JS fallback for the
  predictive search drawer)
- `/cart` — cart with Shop Pay (also the no-JS fallback for the cart drawer)
- `/account` — Customer Account sign-in, log out, and order history

## What it demonstrates

- Server `loader`s as the data path; each route owns its GraphQL query (typed via
  `gql.tada`).
- A real cart: storefront client + request handlers + `/api/cart` + an accessible
  cart drawer wired to Shopify Standard Actions.
- A shared layout (header with mobile nav, footer, optional announcement bar).
- Predictive search: Hydrogen's `/api/predictive-search` handler + an accessible
  search drawer that suggests products as you type and falls back to the
  `/search` page without JavaScript.
- Analytics + a consent banner.
- Customer Accounts: Hydrogen's `/account/login`, `/account/authorize`,
  `/account/refresh`, and `/account/logout` handlers, backed by a signed cookie
  session (`app/lib/session.ts`). Needs a real store, `SHOP_ID`,
  `PUBLIC_CUSTOMER_ACCOUNT_API_CLIENT_ID`, `SESSION_SECRET`, and HTTPS.
- The design tokens in `app/tokens.css` and SVG icons in `public/icons/`.

## Run it

Requires Node.js 22 (22.12 or later) or Node.js 24.

```bash
npm install
```

**Zero-config demo** — runs against `mock.shop` (a public mock Storefront API, no
account or token needed):

```bash
cp .env.example .env
# uncomment MOCK_SHOP=1 in .env
npm run dev
```

`mock.shop` is a catalog of fictional stores, each on its own host. The default at
`mock.shop` sells apparel basics; the directory at
[mock.shop/llms.txt](https://mock.shop/llms.txt) lists every other store with what it
sells. To build against one of them, set `PUBLIC_STORE_DOMAIN` to its host (for
example `pets.mock.shop`) and leave the token empty.

**Against a real store** — link a Hydrogen storefront and pull its environment
variables into `.env`, then run normally:

```bash
npx shopify hydrogen link       # skip if the project is already linked
npx shopify hydrogen env pull   # writes the storefront's variables to .env
npm run dev                     # Vite/Mini Oxygen loads .env into the worker environment
```

Oxygen creates `PUBLIC_STORE_DOMAIN`, `PUBLIC_STOREFRONT_ID`, and
`PRIVATE_STOREFRONT_API_TOKEN` for a linked storefront, so you don't copy them by
hand. If `env pull` reports secret values it couldn't pull, set those in `.env`. To
use an existing **private** Storefront API token without linking, copy `.env.example`
to `.env` and set `PUBLIC_STORE_DOMAIN` and `PRIVATE_STOREFRONT_API_TOKEN`.
`PUBLIC_STOREFRONT_ID` is optional; providing it enables Shopify analytics for real
stores.

Customer Account OAuth requires trusted local HTTPS. Run:

```bash
npm run dev:https
```

Open <https://local.tryhydrogen.dev:5173>.

The local HTTPS plugin provisions and reuses a trusted certificate under `~/.shopify/hydrogen/certs/` (on first run, it may prompt to install the local certificate authority), links an unlinked Hydrogen storefront, and pushes the Customer Account callback, JavaScript origin, and logout URLs. See the `hydrogen-local-https` skill for CI and manual fallback behavior.

Mode is **auto-detected**: when a `PRIVATE_STOREFRONT_API_TOKEN` is present the
app talks to the real store (`PUBLIC_STORE_DOMAIN`, falling back to the default in
`app/lib/shop.ts`); with none it falls back to the `mock.shop` demo, so a fresh
deploy always renders. **On Oxygen, a linked storefront injects these env vars
automatically** — the deployed site connects to your store with no extra config
(and shows the `mock.shop` demo until it's linked). `MOCK_SHOP=1` forces mock, and so
does a `mock.shop` host in `PUBLIC_STORE_DOMAIN`.
(`mock.shop` and the Hydrogen Preview store are different data sources.)

## Announcement bar (optional)

Add entries to `ANNOUNCEMENTS` in `app/components/AnnouncementBar.tsx`. An empty
list hides the bar. Each entry's `content` is a React element, so it can include links:

```tsx
import { Link } from "react-router";

const ANNOUNCEMENTS: Announcement[] = [
  {
    content: (
      <p>
        Discover our <Link to="/collections" className="underline">latest collections</Link>.
      </p>
    ),
  },
];
```

You can connect metafields or a CMS later with your own data loading and rendering.
No specific metafield format is required.

## Scripts

| Script | Does |
| --- | --- |
| `npm run dev` | Start the Vite dev server with Mini Oxygen. |
| `npm run dev:https` | Start the Vite dev server with trusted local HTTPS. |
| `npm run build` | Production React Router build for Oxygen. |
| `npm run preview` | Build and preview locally with Vite and Mini Oxygen. |
| `npm run deploy` | Deploy to Oxygen with the Shopify CLI. |
| `npm run typecheck` | React Router typegen + TypeScript + Hydrogen GraphQL checks. |

## Where to start

- Swap the store in `app/lib/shop.ts` + `.env`.
- Routes live in `app/routes/`; shared UI in `app/components/`; data/query helpers
  in `app/lib/`.
- The design is yours to change — `app/tokens.css` holds the design tokens; the
  components use them via semantic classes.

## License

MIT — see [LICENSE](./LICENSE).


## Storefront decisions

1. **Recommendation.** Keep the theme as Trailhead Gear's primary storefront for
   now: this brief does not establish a need that justifies a second rendering
   stack and its maintenance. Reconsider if a specific experience cannot be
   delivered adequately in the theme and the team can own the headless stack.

2. **Specs and API values.** Product-page specs are queried only in the product
   query. These are the definitions recorded for the earlier theme assignment:
   - custom.weight: weight; JSON string parsed into its value and stored unit.
   - custom.waterproof_rating: single_line_text_field; displayed verbatim.
   - custom.materials: list.single_line_text_field; JSON string parsed into a list.
   - custom.size_chart: metaobject_reference; resolved through reference fields.
   Size chart fields: name, measurement_name, sizes, measurements.
   TODO: capture real Storefront API values and verify the current types.
   Test fixtures are not evidence of actual store data.

3. **Theme parity.** Match snippets/specs.liquid: Weight, Waterproof rating,
   Materials, in that order. Hide missing rows. Materials are individual list
   items. Preserve stored weight units. A size chart needs nonempty sizes and
   measurements. Render nothing when there are no rows and no valid chart.
   TODO: compare actual weight formatting with Liquid metafield_text and capture
   complete, partial, empty, and app-edit screenshot evidence.

4. **Storefront access.** Verify access on all four product metafield definitions
   and the Size chart metaobject definition. Earlier assignment notes recorded
   access enabled, but current access has not yet been rechecked for this work.
   TODO: record where each current setting was checked.

5. **Filters.** Collection filter labels, values, counts and input come from the
   API response, not a rating list in code. The existing collection loader sends
   URL-derived filters to the API. Enable the waterproof rating filter in Search
   & Discovery. A newly assigned rating should then appear without a code edit.
   TODO: prove the new choice with count 1 and a filtered URL, including combined
   product-type/price filters, reload, shared links, Back and an empty result.

6. **Server and browser.** The product loader performs the query; React renders
   the returned product. The pure specs parser contains no credentials or SDK.
   TODO: inspect environment handling and confirm the private token is absent
   from dist/client after building. Never commit .env or token values.

7. **Reviewer access.** The production environment was shown as private during
   setup. Plan for reviewer staff access unless a working share link is verified.
   TODO: record the production URL, PR preview URL and tested access method.

## Assignment 14.2 checks and evidence

Run locally with Node 22.12+ or 24:

~~~sh
npm install
npx shopify hydrogen link --storefront "Trailhead Gear"
npx shopify hydrogen env pull
npm run dev
~~~

Data must come from the linked Trailhead Gear store, not mock.shop.
Keep .env private. Do not include it in screenshots or commits.

~~~sh
npm test
npm run typecheck
npm run build
~~~

Outstanding: real collection/channel publication checks, current access checks,
Windows GraphQL workaround if needed, intentional failures with restoration,
browser-token scan, parity screenshots, new-filter-value proof, clean final checks,
preview deployment and pull request. None are claimed completed by this README.

## Pause checkpoint: Assignment 14.2

- Implementation checkpoint: 312ac76.
- PR: https://github.com/AndiswaMbonambi08/trailhead-storefront/pull/1
- Preview: https://01m9eqg91ya5vc1m1nd0a5e203-6d0311cada4d28ea106e.myshopify.dev
- 35 specs tests passed; full typecheck including GraphQL passed.
- Production build passed after the stored-weight-unit fix.
- Earlier browser-build scan found no private token in 41 files.
- Misspelled query field and raw-weight-JSON failures were captured,
  restored, and checked successfully.
- Trek Pack specs were confirmed on the deployed preview.
- Search & Discovery installed; Waterproof rating and Product type added.
- Camping showed Water-resistant (1), plus product-type options.

Still outstanding: theme/Hydrogen screenshot comparisons, Spec Manager edit
proof, new rating/count-1 proof, URL/reload/Back/combined/empty filter checks,
storefront-access-off evidence and restoration, completed README decisions,
reviewer access verification, and final PR evidence.
Assignment 14.2 is paused, not complete. Do not merge solely from this checkpoint.

## Club decisions

Planning draft: implementation and store-specific outcomes are not yet verified.

### 1. Follow an order
The storefront submits cart actions and renders Shopify's response.
Customer Accounts handles sign-in; checkout handles buyer identification,
discount validation and payment. The account page reads order savings.
The planned Flow workflows handle membership tagging and stock alerts,
not the storefront. Test orders will use the store's test gateway.

### 2. Honest discount status
A pure tested function will check pending state first, then Shopify's
returned applicability. Show Checking while pending, an ineligible message
when rejected, and Applied only when the available evidence supports it.
Applying/removing a code must preserve other codes and existing cart actions.

### 3. CLUB10 eligibility
Plan: 10% off, restricted through the discount's own customer-segment
eligibility. Segment rule: customer_tags CONTAINS 'club-member'.
Do not implement membership eligibility only in browser code.
For CLUB10 without confirmed buyer eligibility, use
"Members' code: confirmed at checkout" rather than promising Applied.
Record actual cart and checkout outcomes for guest, signed-in non-member,
and signed-in member. Store-specific timing remains to be tested.
Initial policy: do not combine CLUB10 with the earlier kit discount;
verify the saved combination settings and document any later change.

### 4. Workflow plans and no-op cases
Membership: after an order, require a customer, total spend >= R5 000,
and no existing club-member tag; then add the tag.
No action for no customer, spend below threshold, or an existing member.
Inventory: quantity change, prior quantity >= 5 and new quantity < 5;
then send one internal warehouse email with product, variant and quantity.
No alert above threshold, while already below it, or on restocking.
Restocking to at least 5 permits a later crossing to alert again.
Verify trigger fields, spend timing, currency and recipient before building.

### 5. Why these tools
Choose Flow for the requested merchant-maintainable event automations.
Consider an app/webhook when external integration or custom processing
requires application-owned logic, with retries and duplicate handling.
Consider a discount function for custom checkout discount calculation,
not for replacing these tagging and notification workflows.

### 6. Local HTTPS and security
Customer Account OAuth requires HTTPS and does not support localhost.
Plan to use npm run dev:https and verify the generated hostname,
certificate trust and callback configuration.
If certificate installation is unavailable, use an approved HTTPS tunnel
with matching callback/origin/logout settings, or test on Oxygen.
Never bypass certificate validation or expose private tokens.
The deliberate HTTP-localhost failure must be recorded, not assumed.

### 7. Test customers and orders
These are planned roles, not claims that customers/orders already exist.

| Buyer/case | Order/sign-in | Code expectation | Tag expectation | Stock expectation |
| --- | --- | --- | --- | --- |
| Guest without an account | Guest checkout | CLUB10 not promised; verify after email | No customer means no tag action | Alert only on crossing |
| Non-member | Signed in, total stays below R5 000 | Rejected | No tag | Alert only on crossing |
| Threshold buyer | Signed in, first order takes total to >= R5 000 | No early membership promise | Tag after qualifying run | Alert only on crossing |
| Existing member | Signed in, next order | CLUB10 eligible; verify order savings | No duplicate change | Alert only on crossing |
| Already-low variant | Sell from 4 to 3 | Not relevant | Not relevant | No second email |
| Restocked variant | Restock to 5+, then drop below 5 | Not relevant | Not relevant | One new email |

Before implementation: inspect the installed cart types and current account
query, verify new customer accounts and test payments, select a warehouse
recipient, and prepare dated evidence for all required positive/no-op cases.
Do not send internal emails or place orders before confirming test details.

### 14.3 implementation checkpoint

- Shared discount form added to cart drawer and /cart.
- Six discount-status tests added; all 41 project tests passed.
- Invalid-code rejection and removal observed locally.
- Typecheck, GraphQL validation, and production build passed.
- Local HTTPS sign-in and signed-in empty order history verified.
- Trail Club members segment saved; CLUB10 saved as 10% off orders,
  segment-restricted, with no discount combinations.
- Live Customer Account API 2026-10 rejected Order.discountInformation,
  despite bundled types accepting it. Live introspection confirmed its absence.
- Current workaround sums line-item and shipping discount allocations.
  Orders beyond 100 line items show savings unavailable, not a partial total.
  Real discounted-order amounts have not yet been verified.
- Temporary schema diagnostic removed.

Remaining: complete order-line pagination, savings tests and real-order proof,
buyer identity at checkout, three-buyer CLUB10 evidence, both Flow workflows
and their positive/no-op runs, required deliberate failures, token scan,
Oxygen sign-in verification, final README evidence, and PR.
Flow preparation failed because its tool connection was unavailable;
no workflow was created or activated. Assignment is not complete.
