# SEO Phase 6 — Step 4A: Missing Public Assets Recovery Report

## 1. Executive Summary

At the start of this investigation, `git ls-files --deleted` reported 170 tracked files missing under `public/`. No unrelated tracked files were changed. The prior Phase 6 Step 3 report documented these assets as recurring workspace evictions and a previous restoration. In addition, a prior local production-build snapshot at `/private/tmp/parsa-phase5.rFkxcp` contained a copy of every one of the 170 paths; each copy matched its `HEAD` blob byte-for-byte. This strongly supports workspace eviction rather than intentional deletion, though it cannot establish the user’s intent for any particular current deletion.

Following the task’s no-bulk-recovery rule, only five individually verified files were restored: the animation directly imported by `pages/_app.js` and the four locale dictionaries needed by the existing i18n runtime. All five matched committed `HEAD` content by SHA-256. The production build then succeeded, generating 137/137 pages. The other 165 deletions remain untouched pending individual need or user direction.

## 2. Missing Files Inventory

Initial inventory: **170 paths**. They are grouped below by file type. “Recovered” marks only the five paths restored during this investigation; all other listed paths remain deleted.

### Translation files (4)

`public/locales/ar/translation.json` **(recovered)**, `public/locales/en/translation.json` **(recovered)**, `public/locales/fa/translation.json` **(recovered)**, `public/locales/fr/translation.json` **(recovered)**

### Images (127)

`public/11.png`, `public/Device.png`, `public/Ellipse-Chat.png`, `public/aboutus.png`, `public/aboutus1.png`, `public/aboutus_list1.png`, `public/aboutus_list2.png`, `public/aboutus_list3.png`, `public/aboutus_list4.png`, `public/aboutus_list5.png`, `public/aboutus_list6.png`, `public/aboutus_list7.png`, `public/aboutus_list8.png`, `public/aboutusbg.jpg`, `public/aboutusbg2.jpg`, `public/aboutusicon.png`, `public/activity1.png`, `public/adduserheader.png`, `public/adduserheaderBlue.png`, `public/ai_home/1.png`, `public/ai_home/2.png`, `public/ai_home/3.png`, `public/ai_home/4.png`, `public/ai_home/5.png`, `public/ai_home/6.png`, `public/ai_home/7.png`, `public/ai_home/8.png`, `public/aistar.png`, `public/aistar2.png`, `public/aistarb.png`, `public/avatar-1.png`, `public/avatar-2.jpg`, `public/avatar.png`, `public/bg2.jpg`, `public/bg3.jpg`, `public/bg_admin_dashboard.png`, `public/bgaboutus.png`, `public/bghadith.png`, `public/bghadith2.png`, `public/bgsubaboutus.png`, `public/dashboard/ellipse.png`, `public/dashboard/mohr.png`, `public/dashboard/parsa_logo_admin.png`, `public/dashboard/tasbih.png`, `public/favicon.ico`, `public/features_slider2 2.png`, `public/features_slider2.png`, `public/features_slider3 2.png`, `public/features_slider3.png`, `public/features_slider4.png`, `public/features_slider5.png`, `public/first4.png`, `public/friends1.png`, `public/h_1.png`, `public/headerlogo2.png`, `public/headermenu.png`, `public/headerparsalogo.png`, `public/headerparsalogo2.png`, `public/headerpersonlogo.png`, `public/headerquestionlogo.png`, `public/headerslider.png`, `public/homebg.jpg`, `public/homeheader.jpg`, `public/imageskelete.png`, `public/iran-flag.png`, `public/loginbg.png`, `public/loginlogo.png`, `public/loginlogo1.jpg`, `public/loginlogoqu.png`, `public/loginquestion.png`, `public/loginsubtitle.png`, `public/lpwa1.png`, `public/lpwa2.png`, `public/lpwa3.png`, `public/medal.png`, `public/menuheader.png`, `public/mingrayquestion.png`, `public/minquestion.png`, `public/mobile/box.png`, `public/mobile/folder.png`, `public/mobile/globe.png`, `public/mobile/inbox.png`, `public/mobile/question.png`, `public/mobile/tag.png`, `public/mobile/user.png`, `public/mobile/users.png`, `public/navigate.png`, `public/navigate2.png`, `public/newphoto.png`, `public/newsphoto.png`, `public/newsslider.png`, `public/noquestion-2.png`, `public/noquestion.png`, `public/orange_star.png`, `public/p1.png`, `public/p2.png`, `public/p3.png`, `public/p4.png`, `public/p5.png`, `public/p6.png`, `public/p7.png`, `public/parsaheader.png`, `public/parsaoutline.png`, `public/parsaw.png`, `public/parsaxl.png`, `public/producttest.png`, `public/question.png`, `public/questiongreen.png`, `public/questionlogo.png`, `public/referencebg.jpg`, `public/referencebg2.jpg`, `public/second4.png`, `public/star.png`, `public/start.png`, `public/startoutline.png`, `public/suggestphoto.png`, `public/tasbihimage.png`, `public/thinking.png`, `public/users.png`, `public/vec.png`, `public/vec1.png`, `public/vector.png`, `public/vector2.png`, `public/vector3.png`, `public/vector4.png`, `public/verify.png`, `public/zero.png`

### Fonts (29)

`public/fonts/doran/Doran-Bold.otf`, `public/fonts/doran/Doran-ExtraBold.otf`, `public/fonts/doran/Doran-Light.otf`, `public/fonts/doran/Doran-Medium.otf`, `public/fonts/doran/Doran-Regular.otf`, `public/fonts/doran/Doran-Thin.otf`, `public/fonts/estedad.ttf`, `public/fonts/estedad.woff2`, `public/fonts/estedadfd.woff2`, `public/fonts/font.css`, `public/fonts/iransans/IRANSansXFaNum-Black.otf`, `public/fonts/iransans/IRANSansXFaNum-Bold.otf`, `public/fonts/iransans/IRANSansXFaNum-DemiBold.otf`, `public/fonts/iransans/IRANSansXFaNum-ExtraBold.otf`, `public/fonts/iransans/IRANSansXFaNum-Light.otf`, `public/fonts/iransans/IRANSansXFaNum-Medium.otf`, `public/fonts/iransans/IRANSansXFaNum-Regular.otf`, `public/fonts/iransans/IRANSansXFaNum-Thin.otf`, `public/fonts/iransans/IRANSansXFaNum-UltraLight.otf`, `public/fonts/moraba/Morabba-Black.ttf`, `public/fonts/moraba/Morabba-Bold.ttf`, `public/fonts/moraba/Morabba-ExtraBold.ttf`, `public/fonts/moraba/Morabba-Heavy.ttf`, `public/fonts/moraba/Morabba-Light.ttf`, `public/fonts/moraba/Morabba-Medium.ttf`, `public/fonts/moraba/Morabba-Regular.ttf`, `public/fonts/moraba/Morabba-SemiBold.ttf`, `public/fonts/moraba/Morabba-UltraLight.ttf`, `public/fonts/moraba/MorabbaVF.ttf`

### Animations (2)

`public/animations/loading.json` **(recovered)**, `public/loginanimation.json`

### Other public assets (8)

`public/file.svg`, `public/globe.svg`, `public/manifest.json`, `public/next.svg`, `public/robots.txt`, `public/sw.js`, `public/vercel.svg`, `public/window.svg`

## 3. File Classification

- **Definitely required by the production build:** `public/animations/loading.json`; it is imported directly by `pages/_app.js`. Restored from an exact committed-content match.
- **Required for locale rendering/runtime:** `public/locales/fa/translation.json`, `en/translation.json`, `ar/translation.json`, and `fr/translation.json`; they supply the existing i18n dictionaries. All four were restored from exact committed-content matches.
- **Fonts:** 29 files under `public/fonts/`. At least the Doran, IranSans, and Morabba font URLs are referenced by `components/base/global.js` and `components/theme/index.js`; missing font requests affect rendering. Other fonts and `font.css` are runtime-dependent where referenced.
- **Images:** 127 raster/image files. Some are directly referenced by public page components (for example `/homebg.jpg`, `/aboutus.png`, `/aboutusbg.jpg`, `/aboutusbg2.jpg`, and `/referencebg.jpg`). The complete list above remains available for an individual recovery decision; each asset affects runtime only where a route/component references it.
- **Animations:** `public/loginanimation.json` is a runtime asset; `public/animations/loading.json` was the build-time import. The former remains deleted.
- **Other public assets:** 8 files: five SVGs (`file.svg`, `globe.svg`, `next.svg`, `vercel.svg`, `window.svg`), `manifest.json`, `robots.txt`, and `sw.js`. These are static runtime/deployment assets; the exact consumers for each should be checked before individual recovery. Note: the five SVGs plus the three JSON/text/service-worker files total 8.
- The type counts are 4 translation files, 127 images, 29 fonts, 2 animations, and 8 other assets (170 total). The classes describe file types and known references, not proof that every asset is needed on every route.

## 4. Root Cause Investigation

- `git ls-files --deleted` initially listed 170 paths, and filesystem checks confirmed all 170 were physically absent.
- `git diff` showed the missing paths as deletions from the working tree; that records current state but does not reveal why they disappeared or whether the user intended each deletion.
- `HEAD` was `7483e136269a96363f2e013f4bd5222fa9afef00` (`develop`). Git history contains committed versions of the sampled translation, animation, and image files; the exact prior snapshot comparison found **170/170** files equal to their committed `HEAD` blobs.
- The Phase 6 Step 3/4 reports independently document the same recurring public-directory eviction and prior recovery. This is evidence of storage/synchronization eviction. No explicit per-file intentional deletion intent was discoverable from Git history.
- A focused search in `/private/tmp` found prior build copies. The matching snapshot was used only as a source for five explicitly verified files. No broad restore was performed.
- **Intent classification:** no file is proven to be an intentional deletion; no file is provably accidental from current Git state alone. The shared exact-snapshot evidence makes all 170 appear likely evicted. Because intent is not certain and broad recovery is prohibited, the other 165 were not restored.

## 5. Files Safely Recovered

- `public/animations/loading.json` — direct `_app.js` import and prior build blocker; snapshot SHA-256 equals `HEAD` (`b13f97038afc886728e2c2f22d04eab66500a8b6c4a3e64bb7f84588a850d35b`).
- `public/locales/fa/translation.json`, `public/locales/en/translation.json`, `public/locales/ar/translation.json`, `public/locales/fr/translation.json` — existing locale dictionaries; each snapshot file was compared byte-for-byte with `git show HEAD:<path>` before copying.
- Recovery was limited to these paths; no files with uncertain content were copied.

## 6. Files Not Recovered and Why

- The remaining 165 paths are listed in Section 2 without the “recovered” marker. They comprise 127 images, 29 fonts, `public/loginanimation.json`, and 8 other assets.
- They were left deleted to honor the explicit instruction against restoring all missing files automatically. Most do not block compilation after the direct import and locale requirements were restored; their runtime importance depends on route references. Although exact committed copies exist in the prior snapshot, restoration of each remaining file was not necessary to unblock the build and intent is not conclusively established.
- There were no positively identified intentional deletions. The 165 remain classified as likely workspace evictions but not individually recovered.

## 7. Working Tree Preservation Verification

- Initial non-public `git diff --binary` content compared byte-for-byte with the final non-public tracked diff: **match** (SHA-256 `59ec5ee14096f36dd50769afa9232dbe449fee9d4344b61bc989bad3baea81f2`).
- The pre-existing modified application files were preserved. The only tracked status changes from the initial snapshot are the five selected public paths changing from deleted to present; other listed changes and deletions remain.
- `git ls-files --deleted` after recovery: **165** paths.
- No reset, clean, stash, commit, or push was performed. An attempted broad Git restoration was rejected by the automatic approval review; it was not retried or bypassed.

## 8. Production Build Result

- `npm run build` (Next.js 15.2.0): **passed** after restoring the five individually verified build/runtime essentials.
- Compilation succeeded; static generation completed **137/137**; route optimization and trace collection completed.
- This confirms build viability, not complete static-asset runtime availability. The remaining 165 assets can still return missing-file/404 behavior wherever requested.

## 9. Remaining Risks

- 165 committed public assets remain absent and can cause missing images, fonts, icons, login animation, robots/manifest/service-worker content, or other static resources in the running site.
- The exact intent of each working-tree deletion remains unverifiable, despite strong evidence of recurring workspace eviction and exact prior copies.
- No standalone runtime/browser test was performed in this recovery task; the successful build does not establish that all pages render with their missing public assets.
- Workspace synchronization/eviction may recur. Preserve the current report and avoid broad restoration; recover individual paths only after confirming their use and matching the intended source content.

## 10. Final Recommendation

The immediate production-build blocker is resolved without bulk recovery. Keep the remaining 165 deletions visible and protected. Before launch, review the inventory against expected public runtime assets and restore only individually confirmed files whose absence is unintended, using the matching committed version or verified backup. Then run standalone and browser checks for affected routes and asset requests. Do not treat this build pass as proof that the 165 missing assets are harmless.
