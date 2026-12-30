# Rupam Architecture

Rupam is an offline-first symbol communication and Easy Read studio for UK care, NHS and SEND teams. The React application runs in the browser, stores working documents locally and exports print-ready resources. The separate `factory/` directory holds symbol inventory source data used by the asset workflow.

## Repository layout

- `app/`: Vite application, static assets, source code and asset-management scripts.
- `app/src/`: React entry points, routes, components, contexts, data, services, styles, types and utilities.
- `app/public/`: self-hosted symbols, fonts, static metadata, icons and the production service worker.
- `app/scripts/`: Python and Node scripts for symbol inventory, validation, conversion and factory generation.
- `factory/`: source JSON for the 250-symbol factory inventory and its batch files; this is separate from application runtime code.
- `.github/`: repository instructions and Copilot configuration.
- `.vscode/`: workspace settings.

The factory inventory is not the application symbol catalogue. Runtime symbol data and interfaces are maintained under `app/src/data/` and `app/src/types/`.

## Runtime and data flow

- `app/src/main.tsx` loads global styles, mounts the React application and registers `app/public/sw.js` in production.
- `app/src/App.tsx` defines the public, kiosk, calm and studio routes.
- The studio and its utilities process document text in the browser. Local symbols, IndexedDB caching, browser storage and local exports support offline use.
- Speech uses the device's Web Speech API. Online symbol search is disabled until a person enables its search control; search results are assembled from local matches first.
- Supabase invite verification requires explicit URL and key configuration. Without it, the studio is available locally unless local access codes are configured.
- The service worker caches application and symbol assets for offline use. Uploaded photos and document text must not be sent to a hosted service by core workflows.

## Development commands

Run these commands from `app/`:

- `npm run dev`: start the Vite development server.
- `npm run build`: run TypeScript project checks and create a production build.
- `npm run preview`: serve the production build locally.
- `npm run lint`: run Oxlint.
- `npm run sync:symbols`: synchronise the symbol inventory with available SVG/WebP assets.
- `npm run verify:symbols`: validate the symbol inventory and assets.
- `npm run build:hybrid` / `npm run verify:hybrid`: build or verify the hybrid symbol factory output.
- `npm run prepare:webp`: prepare WebP symbol assets.
- `npm run ship:symbols`: prepare, synchronise, verify and build symbol assets.

There is no `test` script in `app/package.json`.

## First files to read

- `PRODUCT.md`: product scope and Zero-PII rules.
- `DESIGN.md`: editorial, accessibility and colour requirements.
- `app/src/App.tsx`: route map and application entry.
- `app/src/StudioWorkspace.tsx`: studio composition and primary workspace.
- `app/src/utils/`: local persistence, symbol search, speech and export utilities.
- `app/package.json`: application commands and dependencies.
