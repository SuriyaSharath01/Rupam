# Rupam.co.uk Product Scope

Rupam is an offline-first visual symbol communication and Easy Read studio for the United Kingdom. It supports adult social care, NHS and Speech and Language Therapy teams, SEND educators, families and communication partners.

## Primary users

- Adults using AAC and their paid or unpaid communication partners.
- Adult social care teams creating choice boards, routines, lanyards and communication support.
- NHS teams producing Hospital Passports, discharge information and accessible care tools.
- SEND schools and colleges creating symbol-above-text sheets, visual timetables and Easy Read resources.
- Accessible communication leads, charities and local authorities creating repeatable, reviewed documents.

## Core scope

- Live symbol-above-text composition.
- A4 communication boards and printable choice grids.
- Easy Read writers with simple, direct UK English.
- Visual timetables and now/next/then sequences.
- Six-up staff lanyard cards and clinical print formats.
- NHS-style Hospital Passport data and offline QR hand-off.
- Social stories, anchors, support packs and media review.
- Local saving and export; Open Board Format where it is accurate and supported.

Rupam must not become a general-purpose social network or a cloud identity platform. The product is a local document and communication studio.

## Zero-PII offline-first architecture

- The browser is the primary processing boundary. User text and resident information stay on the device.
- Uploaded photographs are re-encoded to remove EXIF, GPS, XMP and other metadata before use.
- No account, advertising identifier or third-party analytics is required to use the core product.
- Local storage, IndexedDB and the service worker are preferred for persistence and offline operation.
- Invites and optional hosted services must be isolated from core AAC and print workflows.
- Exported files and shared QR payloads must be explicitly reviewed and contain only what the user chose to share.
- Network features are opt-in, degraded safely offline and do not receive resident text.
- Static application assets and symbol assets must be cacheable, self-hosted and available without a third-party request.

## Brand split

Rupam's public identity is the only production brand. `Spark Symbol Studio`, `Spark Core`, `care-comm-studio` and related legacy names describe historical implementation assets or migrations, not current public copy.

### Brand and interaction rules

- Follow strict WCAG 2.2 AA for normal product use.
- Apply WCAG 2.2 AAA targets where stated in the editorial design system: enhanced text contrast, larger targets and stronger visual separation.
- Use 48px minimum touch targets for primary actions.
- Use UK English, plain language and short sentences.
- Do not use 3D effects, WebGL, Three.js or Spline.
- Do not autoplay video or audio.
- Do not use external trackers, analytics pixels or behavioural advertising.
- Do not use decorative motion that obscures meaning or can continue indefinitely.

## Commercial-Rights Firewall

The commercial pack is a controlled asset product. It contains 250 commercial-safe proprietary SVG symbols in the Rupam House Style.

- Every commercial SVG must have a recorded source, licence and allowed-use review.
- Every commercial export must identify the asset set and licence state.
- Never place ARASAAC, Sclera or OmniSVG artwork in a commercial pack.
- Never relabel a third-party restricted source as Rupam artwork.
- CC BY-SA sources require attribution and licence review before redistribution or any commercial form.
- Open-symbol and generated content must pass content, trademark and style review before inclusion.

The planned open-source local/WASM pipeline is:

- `@visioncortex/vtracer` v1.0, MIT licence, for local raster-to-vector conversion.
- `Baidu Unlimited-SVG`, MIT licence, for the vector and style foundation.
- `mflux` with `FLUX.2 Klein 4B` or `Z-Image Turbo`, Apache-2.0, for permitted local generation workflows.

All generated source material remains subject to legal review. Proprietary Rupam House Style assets are separate from open-source pipeline outputs.
