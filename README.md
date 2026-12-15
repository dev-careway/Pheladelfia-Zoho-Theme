# Pheladelfia Zoho Commerce Theme

Custom Zoho Commerce (V8.x) theme for **Pheladelfia Agricultural LLC** — specialist
nursery & specimen-tree supplier, Al Ajban, Abu Dhabi (est. 2004).
Bilingual EN/AR with RTL support.

## Layout

- `template/` — all theme files. `.face` files use the legacy Zoho FACE engine;
  `stylesheets/style.css` and `stylesheets/ph-storefront.css` hold storefront styling; `js/pheladelfia.js` holds
  storefront JS including the Arabic string dictionary.
- `form-endpoint/` — PHP contact/quote form backend (PHPMailer + OTP email
  verification). `config.php` holds credentials and is **gitignored** — copy
  `config.sample.php` to create it.
- `build-zip.sh` — packages `template/` into `Pheladelfia-Nursery-V<version>-Upload.zip`
  (version read from `template/template.conf`).

## Versioning

Bump `version` and `name` in `template/template.conf` and update
`ph-theme-build` in `template/_theme.face` for each release. Keep `design_id`
unchanged unless creating a new Zoho design.

## Build

```sh
sh ./build-zip.sh
```

Requires macOS with `zip`, `unzip` and Node.js. The script verifies the archive
after building. Upload the resulting ZIP via Zoho Commerce theme manager and
preview before activating.

## Conventions

- Every UI string needs an English source string plus an Arabic entry in the
  `AR` dictionary in `template/js/pheladelfia.js`; markup must work in RTL.
- Prices are AED, exclusive of 5% VAT.
- No invented claims, stats, testimonials or client logos — use TODO
  placeholders and list them in the PR.
- Site images live in the Zoho store (`/images`), not this repo.
- Validate JS with `node --check template/js/pheladelfia.js`.


## V8.8.0 storefront

`ph-storefront.css` adds the centered header, category menus, catalog sidebar,
responsive product cards and light footer. `ph-workspace.css` styles Zoho's native
checkout form and scrolls the entire desktop order summary on short screens.
`store-product-list.face` is the native AJAX list entry point (a `products` loop);
`store-product-list-view.face` renders one card. Keep these contracts separate.
`products-pagination.js` uses Zoho's bundled `sort_by_products.getProducts` and
its success/failure events. Facet IDs and attribute group IDs come from Zoho.

The theme does not require sign-in for cart or checkout. Wishlist/account
features retain their native authentication. Guest eligibility, shipping rates,
validation and payment methods are controlled by Zoho. The external
`zohosecurepay.com` payment page cannot be restyled from this theme.

## Local validation and layout preview

```sh
node --check template/js/pheladelfia.js
node --check template/js/products-pagination.js
node --check template/js/ph-storefront.js
npm install --prefix /tmp/ph-qa --no-audit --no-fund jsdom
NODE_PATH=/tmp/ph-qa/node_modules node scripts/check-theme.cjs
python3 -m pip install --target /tmp/ph-preview-libs jinja2
PYTHONPATH=/tmp/ph-preview-libs python3 scripts/preview.py --download
python3 scripts/serve-preview.py
```

Open `http://127.0.0.1:8765` in Chrome. The preview renderer is only a layout
adapter; it cannot validate FACE in Zoho or run native checkout. It downloads
public catalog snapshots without customer data or credentials. It blocks network
mutations and never creates a local cart. Upload the ZIP to Zoho's theme preview
and rerun the native commerce checks before activation. See `VALIDATION.md` for
observed tests and remaining limitations.
