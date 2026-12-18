# bdc
Behzod dot com

A parallel build of [behzod.com](https://behzod.com). Six static pages, a custom 404, and a small script that enhances the Writing archive. The index links to the original essays and galleries while those are still on Squarespace.

## Preview

Run `npm run build` with a recent version of Node.js. No third-party packages are required. Serve the output locally with `python3 -m http.server 8000 --bind 127.0.0.1 --directory dist`. Rebuild after editing the source and reload [the local site](http://127.0.0.1:8000).

For Vercel, import the repository root using the Other preset. `vercel.json` provides the build command and output directory. Use the generated preview domain while the migration is in progress. The HTML requests no indexing. The repository and preview copy can still be read by anyone with access.

## Edit the site

- `content/*.html` holds the page copy. Home has two slots filled at build time.
- `content/questions.json` pairs each homepage question with its projects, introduction, and ordered reading list. The ID is also the fragment on `/writing`.
- `content/essays.json` holds essay dates, titles, and URLs. Each short key identifies one essay. Use that key to add it to a collection in `content/writing.json`. The year index is automatic.
- `content/writing.json` also contains the four homepage picks and five essay pairings.
- `assets/site.css` sets the typography, colors, and responsive layout. The four sizes for page titles, section headings, body copy, and labels are 48/28/18/13px on desktop and 36/24/17/13px on mobile at default browser settings. Subheadings use body size with a heavier weight.
- The typefaces match [Yet Another Studio](https://yetanother.studio/). Geist and Geist Mono are served locally under the [SIL Open Font License](assets/fonts/LICENSE.txt). Georgia provides italic emphasis.
- `src/build.mjs` renders the shared layout. `src/writing.mjs` renders the lists. `src/check.mjs` checks all local page links, IDs, assets, and archive membership as part of the build.

## Before moving the domain

Migrate the essay bodies, feeds, galleries, and remaining standalone pages. Replace legacy article and gallery links with the new paths. Check inbound URLs and redirects against the old sitemap, then remove the preview robots directive when ready to index. Review the public copy and image rights. Keep existing mail and verification records intact at cutover.
