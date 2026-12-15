# Pheladelfia V8.8.0 — validation record

Date: 27 November 2026 (Asia/Dubai). Working copy:
`/Users/ahmedamer/Documents/projects/Pheladelfia-Zoho-Theme`.

Initial Git status was clean. No AGENTS.md was found in the project or its
ancestor directories. During work, `checkout-design-preview.html` was deleted
outside the agent's edits. That deletion has been preserved. Generated previews
use `.preview/` instead; they are excluded from the upload.

## Reference observations

Acacia's desktop home, product listing, product and cart drawer were opened in
Chrome. Observed: announcement strip, centered brand, separate category row,
search/account/cart controls, 3-column product listing with a filter sidebar,
4:5 imagery, variant chips and quantity controls. The home accessibility tree
exposed categories, product sections, visit section, news and the footer links.
The footer structure was read; every footer destination was not opened.

Added one product to Acacia's cart, then opened its guest checkout. Observed
contact, delivery/pickup choice, address fields, shipping method, billing option,
card/Tabby/COD/bank choices and order totals. No personal data or payment was
submitted to Acacia. Its search results/empty search, all dropdown interactions,
full cart page and actual mobile rendering were not fully tested. The result
follows the observed layout; it is not a claim of complete visual parity.

## Native guest checkout — existing published theme

The public store was `testpheladelfia.zohoecommerce.com` (its V8.7.6 marker matched
the source's initial release). Browser tests preceded upload of any new theme.

- Safari private session: add Washingtonia without signing in; open full cart;
  change quantity from 1 to 2; total changed from AED 680 to AED 1,360; reload
  retained both items; open native guest option and address form.
- After the user requested Chrome, a clean Chrome incognito session also added
  a product, selected Login As Guest, and used synthetic QA contact/address
  values. Address and shipping stages were reached. Selecting Standard Shipping
  led to Zoho Secure Pay, showing AED 764 (680 + 34 VAT + 50 shipping).
- No card details were entered and Pay was not pressed. No purchase was
  intentionally submitted. Any platform-created checkout/payment session is
  owned by Zoho; the test did not inspect the order administration afterward.
- Read Customer Portal preferences in the existing authenticated admin session:
  Mandatory Sign In was unchecked. All customers/guests setting was evidenced by
  the user's screenshot. No admin settings were changed.

## New local code

`node --check` passed for all theme scripts and `lang/ar.js`.
`NODE_PATH=/tmp/ph-qa/node_modules node scripts/check-theme.cjs` passed:

- Real Zoho facet parameter contracts, multiple attribute choices, queued sort,
  URL query preservation, price validation, empty result, load more and failure.
- Guest cart requests use the native endpoint, same-origin cookies and native
  CSRF header. Quantity/totals update, application-level rejection recovery,
  line-item deletion, and no automatic sign-in redirect.
- EN/AR direction, case-insensitive checkout labels, decorated required labels,
  dynamically inserted product counts and bilingual product/category names.

These are DOM tests with mocked Zoho responses, not live tests of V8.8.0.

Chrome layout QA used a desktop window and local iframe viewports 390×844 and
768×1024, including Arabic home/navigation and product/address layouts. The
local checkout fixture comes from the previous repository preview and does not
run Zoho checkout or create a local cart. Public catalog images and IDs remain
Pheladelfia's. Long-summary fixture repeats a sample line only for overflow QA;
it is not included in the uploaded theme.

## Required Zoho preview checks before activation

The V8.8.0 ZIP has NOT been uploaded or activated. Zoho must compile FACE and
supply the native product/facet/cart/checkout contexts. Recheck on that preview:
search and no results, category links, server facets, sort and load more, variant
selection and stock limits, guest add/reload/update/delete, contact/address
validation, shipping options, and transfer to payment in EN/AR on narrow and
short screens. Confirm the whole desktop summary can scroll to its totals,
coupon and actions. Do not press Pay in production testing.

Checkout guest eligibility, stock restrictions, shipping zones/rates, coupon
rules and payment methods remain Zoho settings. Offline payment for guests can
be restricted separately (`allow_cod_for_guest` in store metadata); this was not
changed or verified. The external secure payment page and Stripe frames are
outside theme CSS/translation control. Extra product filters need to be enabled
and populated in Zoho; the theme does not invent facet options.

## Official sources consulted

- [Legacy FACE templates and base theme](https://documentation.zohoecommerce.com/template.html)
- [Legacy FACE objects](https://documentation.zohoecommerce.com/objects.html)
- [Add to cart](https://www.zoho.com/commerce/api/add-to-cart.html)
- [Update cart](https://www.zoho.com/commerce/api/update-cart.html)
- [Cart overview](https://www.zoho.com/commerce/api/introduction-to-carts.html)
- [Checkout objects and guest flag](https://www.zoho.com/commerce/api/introduction-to-checkout.html)
- [Store metadata and guest payment flags](https://www.zoho.com/commerce/api/store-meta.html)
- [Guest cart cookies](https://www.zoho.com/commerce/cookie-policy.html)
- [Checkout and mandatory sign-in settings](https://www.zoho.com/en-us/commerce/help/online-store-settings/)

The newer Liquid theme documentation uses different layouts and object names;
this release deliberately retains the existing legacy FACE architecture.
