# JobHunter Landing Site

Production website for [JobHunter](https://appjobhunter.com/), an iPhone job
search and application assistant with matched jobs, Safari autofill, resume
tools, cover-letter support, and application tracking.

## Development

The repository contains source content and generated static HTML served by a
Cloudflare Worker. Regenerate and validate the site with:

```sh
node scripts/build-homepage.mjs
node scripts/build-tools.mjs
node scripts/build-guides.mjs
node scripts/apply-seo-patches.mjs
node scripts/validate-seo.mjs
node --test scripts/*.test.mjs
```

Production deploys from the `master` branch to
[appjobhunter.com](https://appjobhunter.com/). GitHub Pages also serves the
repository so legacy App Store links can redirect to the canonical site.
The Worker owns the apex custom domain. The separate Cloudflare route
`www.appjobhunter.com/*` points to the same Worker. Keep that route in place
when deploying. Test HTTP and www requests with a query string after release,
including a retired guide, and verify a single 301 to the HTTPS apex.
GitHub Pages uses a host-specific browser redirect on the public landing
page, guides and tools. The old privacy URL retains its immediate refresh.

## Guide design

The guide index and all article pages share the Field Notes layout. Edit
`content/guides.css` and `scripts/guide-interactions.js`, then regenerate with
`node scripts/build-guides.mjs`. The builder replaces the whole `guides/`
directory; edit its sources rather than the generated pages.

Section navigation is generated from the article headings, with unique fragment
IDs for consolidated sections. Native disclosure menus, internal links, FAQs
and checklists work without JavaScript. The small enhancement script tracks the
current reading section and closes the mobile contents menu after a jump.
Reading times are estimates at 220 words per minute. A visual-only change does
not update an article's publication or modification date.

Inter is self-hosted in `fonts/` under its included SIL Open Font License.
The document, notes and Apple icons in `images/ui/` come from Tabler Icons
under its included MIT license; their paths are unchanged and their colors
match the site palette. The JobHunter logo and product screenshots are the
existing project assets. `design-qa.md` records the selected reference and
browser verification and is excluded from public assets.

The 10 canonical guides are explicitly authored in `content/seo-plan.mjs`.
The older topic sources provide history and labels; their sections are replaced
by the canonical plan rather than appended to it. The application workflow
includes the former matched-jobs/tracking article, and the indexed cover-letter
URL includes the former fast-drafting article. All 30 retired guide URLs redirect
directly to a retained article, including aliases of the consolidated pages.

## SEO publishing standard

Before an article is ready for review:

- Choose one reader task and search intent. Refresh the existing canonical guide when it answers that intent; create a new URL only for a meaningfully different task. Search Console queries are incomplete observations of our own visibility, not market-wide keyword volume.
- Answer the question early, then provide useful steps, original examples or tested product evidence. Verify app claims against a published version, label fictional examples and controlled tests, and cite primary sources where they substantiate advice. Length follows the task; there is no minimum SEO word count.
- Make the advice usable without JobHunter. Explain native or manual methods, distinguish upload, parsing and submission, and qualify instructions that vary by employer or system. Product promotion belongs in the single optional block after the advice, FAQs and sources. Publisher branding and site navigation remain separate from editorial advice. Do not insert product plugs into individual sections or FAQs.
- Link to the guide from a relevant existing page and the guide index. Add links beside advice where the next resource helps the reader, using concise, descriptive anchor text. Keep the related-guide cards useful. There is no fixed target number of links; avoid forcing unrelated links or keywords.
- Use ordinary HTML anchors pointing directly to canonical URLs. Preserve existing URLs and redirects. Check titles, descriptions, headings, indexability, sitemap membership, image descriptions and structured data against the actual page.
- Keep the original publication date; set actual publication and modification dates explicitly for new guides. Set `dateModified` only after a substantive article change. Fixed-page modification overrides live in `PAGE_MODIFIED`; unchanged pages retain their dates. Visible dates, Article markup and sitemap dates must agree.
- Structured data must accurately describe visible, verifiable information. Do not add star ratings without a maintained, visible source. Keep FAQs useful for readers; Google's FAQ rich result was retired in May 2026, so do not promise FAQ search enhancements.
- Regenerate and run the commands above, review desktop and mobile layouts, and test changed controls and contextual links. Technical validation cannot assess originality, factual accuracy or whether an article actually solves the reader's task; those require editorial review. Keep credentials and raw analytics outside Git.

The validator checks crawlable reachability from the homepage, broken/retired internal URLs, empty or generic internal anchor text, fragment targets, canonical metadata and date consistency. It reports navigation depth without treating a particular click count as a Google ranking rule.

The Website SEO GitHub workflow runs the generators, validator and tests on pull requests and pushes to `master`. It also fails when regenerated output differs from the committed files. Editorial quality still requires human review.

After publication, inspect affected canonical URLs and compare equivalent Search Console periods once data is available. Check indexing, relevant impressions/clicks and available real-user Core Web Vitals; a passing build alone establishes none of those outcomes.

Primary references: [Google link guidance](https://developers.google.com/search/docs/crawling-indexing/links-crawlable), [helpful content guidance](https://developers.google.com/search/docs/fundamentals/creating-helpful-content), [structured data policies](https://developers.google.com/search/docs/appearance/structured-data/sd-policies), [sitemap dates](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap), and [FAQ feature retirement](https://developers.google.com/search/updates#may-2026).
