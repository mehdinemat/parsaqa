# SEO Phase 6 — Step 4B: Public Assets Recovery & Runtime Verification Report

## 1. Executive Summary

Step 4A had restored five build/i18n essentials and left 165 tracked `public/` files deleted. This step traced static asset references across the five public SEO route families, shared headers/footer, theme/global font declarations, SEO metadata, and PWA configuration. I restored **61 additional files**, each only after confirming an in-scope or shared runtime reference and byte-for-byte equality with the committed `HEAD` version using a verified local build snapshot. **104 tracked public files remain missing**; none of those are known direct dependencies of the five target route families, global theme fonts, or current SEO/PWA metadata after this recovery.

The Next.js 15.2.0 production build passed and the standalone output served all 15 fa/en/ar route variants with HTTP 200. All 61 recovered asset URLs and all 33 unique local image URLs found in those routes’ raw HTML returned HTTP 200. The browser checks found no broken images or horizontal overflow at 320, 375, 390, and 768 px. A pre-existing mobile header limitation remains: at narrow widths on About Us, the upper navigation links collapse to zero-area anchors and the logos become very narrow; this was documented, not changed.

## 2. Initial Repository State

- Branch: `develop`; Next.js 15.2.0; Pages Router; standalone output configured; existing Dockerfile copies `public/`, `.next/standalone`, and `.next/static` into the runner layout.
- Entry state after Step 4A: **165 tracked deletions** under `public/`; five previous Step 4A recoveries were present. Existing uncommitted application changes and untracked reports/tests were preserved.
- Step 4B recovery: **61 individual tracked files** restored from `/private/tmp/parsa-phase5.rFkxcp/public/`; all 61 matched `git show HEAD:<path>` byte-for-byte before copying. No existing target files were overwritten.
- Final missing count: **104** tracked public files.
- No application code, configuration, dependency, or backend files were changed for this step. Build output and server staging were kept in generated `.next/` and a temporary directory under `/private/tmp`.

## 3. Asset Dependency Audit

| Classification | Audit result |
|---|---|
| Required for the five public page families | Confirmed static illustrations, hero/background art, reference/source backgrounds, shared logos/icons, footer marks, and homepage carousel art were recovered. Raw HTML image URLs were checked. API-provided reference/source images and question avatars are response data, not local tracked assets. |
| Fonts and correct typography | Restored all 15 font files currently named by `components/base/global.js` and `components/theme/index.js`: Estedad/Estedadfd, Morabba Regular/Bold, nine IranSans weights, and Doran Regular/Bold. The remaining font files are extra weights or `font.css` with no current reference/import found in the checked app code. |
| SEO infrastructure | Restored `robots.txt` and `/parsaxl.png`, the production social-preview/JSON-LD logo referenced by `components/seo/siteMetadata.cjs`; the document’s explicit favicon logo `/headerparsalogo2.png` was also restored. |
| PWA behavior | Restored the linked `manifest.json`, globally registered `sw.js`, and the manifest’s three declared icon files `lpwa1.png`, `lpwa2.png`, and `lpwa3.png`. |
| Private/admin/account-only or unrelated authenticated routes | Remaining direct references include profile/account images, login art, admin dashboard imagery, and dashboard badges. These were not restored because they are outside the five public SEO families. |
| Other public routes, unused, or uncertain | Remaining references include the custom 404 illustration, search/list-page art, product/news assets, unreferenced template SVGs, duplicate slider variants, unused font extras, and unreferenced/uncertain files. They were not restored under the narrow route scope. |

**Recovered page and shared visual dependencies:** `aboutus.png`, `aboutus1.png`, `aboutus_list1.png`–`aboutus_list8.png`, `aboutusbg.jpg`, `aboutusbg2.jpg`, `bg2.jpg`, `bg3.jpg`, `homebg.jpg`, `referencebg.jpg`, `aistar.png`, `aistarb.png`, `ai_home/1.png`–`ai_home/8.png`, `features_slider2.png`, `features_slider3.png`, `features_slider4.png`, `features_slider5.png`, `h_1.png`, `headerparsalogo2.png`, `headerlogo2.png`, `headerpersonlogo.png`, `headerquestionlogo.png`, `headerparsalogo.png`, `menuheader.png`, `question.png`, and `parsaheader.png`.

**Shared typography and metadata/PWA dependencies:** all 15 active global/theme font files; `parsaxl.png`; `robots.txt`; `manifest.json`; `sw.js`; `lpwa1.png`; `lpwa2.png`; and `lpwa3.png`.

**Important route findings:** `/` renders the homepage hero, about section, feature slider and AI art; `/aboutus` uses the hero/background and eight feature illustrations; `/questions_filter` and `/source_reference` use `referencebg.jpg`; the question detail route uses the shared header/footer/favicon assets and response-backed question/avatar content. `components/home/headerSlider.js` uses five local carousel images, and the homepage AI section references eight local icons. No checked raw HTML image URL in the five target families pointed to one of the remaining missing local files.

## 4. Files Recovered

All paths below were confirmed missing, confirmed used by the target route families or shared SEO/PWA/runtime infrastructure, checked against `HEAD`, then restored individually. Each file served HTTP 200 in the final standalone asset sweep.

### Images (43)

- `public/aboutus.png`
- `public/aboutus1.png`
- `public/aboutus_list1.png`
- `public/aboutus_list2.png`
- `public/aboutus_list3.png`
- `public/aboutus_list4.png`
- `public/aboutus_list5.png`
- `public/aboutus_list6.png`
- `public/aboutus_list7.png`
- `public/aboutus_list8.png`
- `public/aboutusbg.jpg`
- `public/aboutusbg2.jpg`
- `public/ai_home/1.png`
- `public/ai_home/2.png`
- `public/ai_home/3.png`
- `public/ai_home/4.png`
- `public/ai_home/5.png`
- `public/ai_home/6.png`
- `public/ai_home/7.png`
- `public/ai_home/8.png`
- `public/aistar.png`
- `public/aistarb.png`
- `public/bg2.jpg`
- `public/bg3.jpg`
- `public/features_slider2.png`
- `public/features_slider3.png`
- `public/features_slider4.png`
- `public/features_slider5.png`
- `public/h_1.png`
- `public/headerlogo2.png`
- `public/headerparsalogo.png`
- `public/headerparsalogo2.png`
- `public/headerpersonlogo.png`
- `public/headerquestionlogo.png`
- `public/homebg.jpg`
- `public/lpwa1.png`
- `public/lpwa2.png`
- `public/lpwa3.png`
- `public/menuheader.png`
- `public/parsaheader.png`
- `public/parsaxl.png`
- `public/question.png`
- `public/referencebg.jpg`

### Fonts (15)

- `public/fonts/doran/Doran-Bold.otf`
- `public/fonts/doran/Doran-Regular.otf`
- `public/fonts/estedad.woff2`
- `public/fonts/estedadfd.woff2`
- `public/fonts/iransans/IRANSansXFaNum-Black.otf`
- `public/fonts/iransans/IRANSansXFaNum-Bold.otf`
- `public/fonts/iransans/IRANSansXFaNum-DemiBold.otf`
- `public/fonts/iransans/IRANSansXFaNum-ExtraBold.otf`
- `public/fonts/iransans/IRANSansXFaNum-Light.otf`
- `public/fonts/iransans/IRANSansXFaNum-Medium.otf`
- `public/fonts/iransans/IRANSansXFaNum-Regular.otf`
- `public/fonts/iransans/IRANSansXFaNum-Thin.otf`
- `public/fonts/iransans/IRANSansXFaNum-UltraLight.otf`
- `public/fonts/moraba/Morabba-Bold.ttf`
- `public/fonts/moraba/Morabba-Regular.ttf`

### Other public assets (3)

- `public/manifest.json`
- `public/robots.txt`
- `public/sw.js`

## 5. Files Left Missing

`git ls-files --deleted` reports **104** paths after recovery. They remain absent; no broad restoration was used. Direct usage review placed them outside the five target route families or found no current in-scope reference. Full inventory:

### Images (84)

- `public/11.png`
- `public/Device.png`
- `public/Ellipse-Chat.png`
- `public/aboutusicon.png`
- `public/activity1.png`
- `public/adduserheader.png`
- `public/adduserheaderBlue.png`
- `public/aistar2.png`
- `public/avatar-1.png`
- `public/avatar-2.jpg`
- `public/avatar.png`
- `public/bg_admin_dashboard.png`
- `public/bgaboutus.png`
- `public/bghadith.png`
- `public/bghadith2.png`
- `public/bgsubaboutus.png`
- `public/dashboard/ellipse.png`
- `public/dashboard/mohr.png`
- `public/dashboard/parsa_logo_admin.png`
- `public/dashboard/tasbih.png`
- `public/favicon.ico`
- `public/features_slider2 2.png`
- `public/features_slider3 2.png`
- `public/first4.png`
- `public/friends1.png`
- `public/headermenu.png`
- `public/headerslider.png`
- `public/homeheader.jpg`
- `public/imageskelete.png`
- `public/iran-flag.png`
- `public/loginbg.png`
- `public/loginlogo.png`
- `public/loginlogo1.jpg`
- `public/loginlogoqu.png`
- `public/loginquestion.png`
- `public/loginsubtitle.png`
- `public/medal.png`
- `public/mingrayquestion.png`
- `public/minquestion.png`
- `public/mobile/box.png`
- `public/mobile/folder.png`
- `public/mobile/globe.png`
- `public/mobile/inbox.png`
- `public/mobile/question.png`
- `public/mobile/tag.png`
- `public/mobile/user.png`
- `public/mobile/users.png`
- `public/navigate.png`
- `public/navigate2.png`
- `public/newphoto.png`
- `public/newsphoto.png`
- `public/newsslider.png`
- `public/noquestion-2.png`
- `public/noquestion.png`
- `public/orange_star.png`
- `public/p1.png`
- `public/p2.png`
- `public/p3.png`
- `public/p4.png`
- `public/p5.png`
- `public/p6.png`
- `public/p7.png`
- `public/parsaoutline.png`
- `public/parsaw.png`
- `public/producttest.png`
- `public/questiongreen.png`
- `public/questionlogo.png`
- `public/referencebg2.jpg`
- `public/second4.png`
- `public/star.png`
- `public/start.png`
- `public/startoutline.png`
- `public/suggestphoto.png`
- `public/tasbihimage.png`
- `public/thinking.png`
- `public/users.png`
- `public/vec.png`
- `public/vec1.png`
- `public/vector.png`
- `public/vector2.png`
- `public/vector3.png`
- `public/vector4.png`
- `public/verify.png`
- `public/zero.png`

### Fonts (14)

- `public/fonts/doran/Doran-ExtraBold.otf`
- `public/fonts/doran/Doran-Light.otf`
- `public/fonts/doran/Doran-Medium.otf`
- `public/fonts/doran/Doran-Thin.otf`
- `public/fonts/estedad.ttf`
- `public/fonts/font.css`
- `public/fonts/moraba/Morabba-Black.ttf`
- `public/fonts/moraba/Morabba-ExtraBold.ttf`
- `public/fonts/moraba/Morabba-Heavy.ttf`
- `public/fonts/moraba/Morabba-Light.ttf`
- `public/fonts/moraba/Morabba-Medium.ttf`
- `public/fonts/moraba/Morabba-SemiBold.ttf`
- `public/fonts/moraba/Morabba-UltraLight.ttf`
- `public/fonts/moraba/MorabbaVF.ttf`

### Animations (1)

- `public/loginanimation.json`

### Other public assets (5)

- `public/file.svg`
- `public/globe.svg`
- `public/next.svg`
- `public/vercel.svg`
- `public/window.svg`

### Classification notes

- No remaining file is a known direct dependency of the five target route families, active global font declarations, current SEO social image, robots file, or manifest/service-worker paths.
- **Private/admin/account references:** `Ellipse-Chat.png`, `activity1.png`, `aistar2.png`, `avatar-1.png`, `avatar-2.jpg`, `avatar.png`, `bg_admin_dashboard.png`, `dashboard/ellipse.png`, `dashboard/mohr.png`, `dashboard/parsa_logo_admin.png`, `dashboard/tasbih.png`, `friends1.png`, the `login*` files, `medal.png`, `orange_star.png`, `p1.png`–`p7.png`, `parsaw.png`, `questiongreen.png`, `start.png`, `startoutline.png`, `tasbihimage.png`, `users.png`, and `verify.png` are referenced from account, login, dashboard, or admin components/pages. These were left missing.
- **Other routes/uncertain:** `first4.png`, `second4.png`, and `zero.png` support the custom 404 page; `imageskelete.png` is used on the `/question_answer` listing (not the detail route); `noquestion-2.png` and `thinking.png` are used by result search; product/news files (`headerslider.png`, `homeheader.jpg`, `newsphoto.png`, `newsslider.png`, `newphoto.png`, `producttest.png`, `questionlogo.png`, `suggestphoto.png`) are outside scope. `minquestion.png` appears only in commented card markup. Several remaining files have no active source reference in the inspected code, including duplicate slider files, `referencebg2.jpg`, template SVGs, and extra font files.
- The public manifest’s three icon files are no longer missing. `robots.txt` currently allows all crawlers and names `https://parsaqa.com/sitemap.xml`.

## 6. Standalone Runtime Results

- `npm run build`: **passed** after all selected recoveries; static generation completed **137/137** and route optimization/trace collection completed.
- Standalone server was launched from the project’s Dockerfile-equivalent layout in `/private/tmp`, with `.next/standalone`, `.next/static`, and `public/` copied without overwriting any existing staged file. Server started successfully on `127.0.0.1:3187` and was stopped after checks.
- All 15 routes returned HTTP 200: `/`, `/en`, `/ar`; About Us, Questions Filter and Source Reference in fa/en/ar; and `/question_answer/266567` in fa/en/ar.
- The valid question detail ID `266567` returned localized page content in all three locales. Questions Filter continues its existing client-rendered initial shell; this step did not change its SSR behavior.
- Static verification: **61/61** recovered URLs returned HTTP 200, including all 15 active font URLs, all route graphics, `robots.txt`, `manifest.json`, `sw.js`, and all three manifest icons. **33/33** unique local image URLs extracted from the 15 routes’ raw HTML returned HTTP 200.
- `robots.txt` response: HTTP 200, `User-agent: *`, `Allow: /`, and `Sitemap: https://parsaqa.com/sitemap.xml`. `manifest.json` HTTP 200; `sw.js` HTTP 200; manifest icon URLs each HTTP 200.
- `sitemap-static.xml` returned HTTP 200. `/sitemap.xml` timed out on a 12-second request in this local run, so dynamic sitemap delivery remains unverified here; no sitemap implementation was changed.
- Browser console check on the standalone app reported no errors or warnings. No broken image elements were present on the tested homepage, About Us and question detail views.

## 7. Mobile Verification Results

- Browser automation was available through the in-app browser. Homepage and About Us were inspected at 320, 375, 390, and 768 px; all had `document.documentElement.scrollWidth === innerWidth` (no page-level horizontal overflow). About Us and the homepage showed no broken image elements at inspected widths.
- Question detail at 320 px had no horizontal overflow, no broken image elements, and five related-question links in the rendered page.
- At 390 px, the homepage carousel’s Next control advanced from `/features_slider4.png` to `/features_slider2.png`.
- Header/footer content and locale-aware links were visible in the accessibility tree. A narrow-width issue remains on `/en/aboutus`: upper header navigation links collapse to zero-area anchors at the tested mobile widths, and logo link widths are severely compressed at 320–390 px. This is pre-existing UI behavior and was not changed during asset recovery. Footer links remain rendered.
- Fine-grained text clipping/tap-target audit and logged-in/mobile drawer testing were not performed. No claim is made for those interactions.

## 8. Performance Measurements

- Measured local loopback time to response headers, three samples per route (milliseconds; median): `/` **1.7**, `/en` **1.1**, `/ar` **1.3**, `/aboutus` **0.9**, `/questions_filter` **0.5**, `/source_reference` **0.8**, `/question_answer/266567` **2326.3**.
- These are local server response-header timings, not production network TTFB or user-experience scores. The dynamic question route includes server-side upstream API work and was substantially slower in this sample.
- FCP, LCP, CLS and INP were **not measured**. The browser inspection environment exposed DOM/layout checks and console logs but did not expose `window.performance`/PerformanceObserver to the page-evaluation scope. No values are estimated or inferred.

## 9. SEO Regression Results

- Raw HTML for fa/en/ar homepage, About Us, Questions Filter, Source Reference and valid question detail routes returned localized titles/descriptions and correct root `lang`/`dir` (`fa=rtl`, `en=ltr`, `ar=rtl`).
- Each checked localized public response contained one canonical, four alternate links (fa/en/ar plus x-default), one JSON-LD block and one meta description; no French alternate appeared. Question detail data was localized for ID `266567`.
- Questions Filter’s current initial HTML has no H1/H2 because its SSR is deferred; unchanged from the approved scope decision. Other tested pages exposed their expected headings.
- Private `/profile`, `/login`, and `/question_answer` returned HTTP 200 with `noindex, nofollow` intact.
- `node --test tests/seo-metadata.test.cjs tests/seo-content.test.cjs tests/question-answer-ssr.test.cjs`: **48/48 passed**. This covered metadata rules, safe JSON-LD serialization, semantic headings/links/alt contracts, and Question Answer SSR behavior.
- `robots.txt` and static sitemap checks are noted above. The dynamic sitemap timeout is the only failed/unfinished SEO-adjacent HTTP check; metadata and route policy code were not modified.

## 10. Remaining Limitations

- 104 tracked public assets remain missing. They include out-of-scope account/admin and other route assets plus unreferenced/uncertain files; their absence may affect those pages or the 404 route.
- Mobile upper navigation/logo compression on the About Us page needs a separate UI task if it is considered unacceptable; no UI code was changed here.
- The dynamic sitemap request timed out during local verification and requires a separate runtime check under a network environment that can reach its upstream data source.
- Browser rendering checks were local and limited to tested routes/sizes. API-hosted media and full user flows such as login, microphone recording, and logged-in drawer behavior were not tested.
- Local response timings do not represent production performance. FCP/LCP/CLS/INP are unavailable from this run.

## 11. Final Assessment

The public SEO route families, active fonts, metadata image, robots file, PWA manifest, service worker and manifest icons now have the local tracked assets they directly reference. Every selected file was individually verified against committed content before recovery. The production build passes, all 15 localized route checks succeeded, and the tested local asset requests returned HTTP 200. The workspace still has 104 tracked `public/` deletions; they were preserved because they are outside the defined target dependencies or uncertain. No application files, dependencies, backend code, SEO architecture, or completed SSR behavior were changed. No commit or push was made.
