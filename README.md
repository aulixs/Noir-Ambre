# Au Grain d’Orge — site demo

Static website demo for Au Grain d’Orge, a drinks shop in Neuchâtel. The site is in French and includes a homepage and a searchable, filterable drinks catalogue.

## Files

- `index.html` — homepage
- `assortiment.html` — catalogue page
- `assortiment-data.js` — catalogue data
- `assortiment.js` — catalogue search and filters
- `script.js` — mobile navigation and scroll animations
- `styles.css` — site styles and responsive layouts
- `whiskies.html` — redirect to the catalogue

## Preview locally

Open `index.html` in a browser. The catalogue and navigation use relative paths, so the site can also be served from a subdirectory.

## Publish with GitHub Pages

1. Extract or copy these files into the root of a GitHub repository.
2. In the repository, open **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**.
4. Select the branch (usually `main`) and the `/ (root)` folder, then save.
5. Open the Pages URL shown in the repository settings.

The catalogue uses JavaScript data in `assortiment-data.js`; keep that file alongside `assortiment.html` when publishing.
