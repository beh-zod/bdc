# bdc
Behzod dot com

A parallel build of [behzod.com](https://behzod.com). The site serves 44 essays and eight photo stories with 161 photographs locally.

## Preview

Run `npm run build` with a recent version of Node.js. No third-party packages are required. Serve the output locally with `python3 -m http.server 8000 --bind 127.0.0.1 --directory dist`. Rebuild after editing the source and reload [the local site](http://127.0.0.1:8000).

For Vercel, import the repository root using the Other preset. `vercel.json` provides the build command and output directory. Use the generated preview domain while the migration is in progress. The HTML requests no indexing. The repository and preview copy can still be read by anyone with access.

## Edit the site

- `content/*.html` holds the page copy. Home has two slots filled at build time.
- `content/questions.json` pairs each homepage question with its projects, introduction, and ordered reading list. The ID is also the fragment on `/writing`.
- `content/essays.json` holds titles, permanent slugs, dates, descriptions and old RSS identifiers. Each short key identifies one essay. The essay bodies live in `content/writing/` and images in `assets/writing/`.
- `content/writing.json` also contains the four homepage picks and five essay pairings.
- `content/photography.json` sets the gallery order and cover photos. In `content/photography/<slug>.html`, use `{{photos:1-2}}` for a row or `<figure>{{photos:3}}</figure>` for a single photo. Number photos starting at 1 in the order listed in the story’s JSON file.
- `assets/site.css` sets the typography, colors, and responsive layout. The shared sizes for page titles, section headings, body copy, and labels are 48/28/18/13px on desktop and 36/24/17/13px on mobile. Only essay subsections add a size between section headings and body copy.
- The typefaces match [Yet Another Studio](https://yetanother.studio/). Geist and Geist Mono are served locally under the [SIL Open Font License](assets/fonts/LICENSE.txt). Georgia provides italic emphasis.
- `src/build.mjs` renders the shared layout. `src/writing.mjs` renders the lists. `src/check.mjs` checks all local page links, IDs, assets, and archive membership as part of the build.

## Publish an essay

1. Put the body in `content/writing/my-essay.html` as an HTML fragment. Start with a paragraph and use h2 for sections. The template provides the page title, date and reading links. Use local paths for figures and internal links.
2. Add a short key in `content/essays.json` with `title`, `slug` (here `my-essay`), `date` (YYYY-MM-DD in Seattle) and `description`. New posts use their canonical URL as the feed ID. Keep the original GUID and timestamp on imported posts.
3. Add the key to at least one collection in `content/writing.json`. You can also feature it in a pairing, a question or the homepage picks. The order of a collection determines the next reading suggestion when there is no explicit pairing.
4. Run `npm test`. The year index, RSS, sitemap and reading pages are generated together.

### Essay headings

Use each level under its parent. The build checks for skipped levels. Sizes below assume default browser settings.

| Element | Use | Desktop | Mobile | Weight |
| --- | --- | ---: | ---: | ---: |
| H1 | Essay title, supplied by the template | 48px | 36px | 450 |
| H2 | Main section | 28px | 24px | 450 |
| H3 | Subsection, such as “Advising + Coaching” | 22px | 20px | 500 |
| H4 | Subdivision of a subsection | 18px | 17px | 550 |
| Paragraph | Body copy and lists | 18px | 17px | 375 |

## Routes

- `/writing` lists every essay. Browsing choices are shareable fragments such as `/writing#2024`, `/writing#read-friendship` and `/writing#organizations-as-ecosystems`. The last one includes the five original essays and six references.
- Each essay has one URL at `/writing/my-essay`. Keep the slug stable when editing a title or moving it between collections. If you rename a slug, add a permanent redirect for the previous URL and update any matching legacy redirects.
- `vercel.json` sends old post links, categories, tags and the two feeds to their new destinations. Keep the feed conditions and the exceptions for renamed slugs above the general rules.
- `/now-ish` redirects permanently to `/now`. The retired `/angel` URL returns the custom 404. The standalone `/maas` reading list links to the essay at `/writing/me-as-a-service`.
- `/writing/feed.xml` contains the full archive. `/writing/organizations-as-ecosystems.xml` preserves the series feed. Both feeds and `/sitemap.xml` use the intended public origin `https://behzod.com`. The XML sitemap includes only canonical HTML pages. The preview uses noindex and leaves the sitemap out of robots.txt.

## Before moving the domain

Review the public copy and image rights. Check redirects on the final host. Set `INDEX_SITE=true` for production only when ready to index and redeploy. Keep existing mail and verification records intact at cutover.
