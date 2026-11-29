// Client-safe half of the /question_answer/[id] SSR contract (Phase 4,
// Step 4).
//
// This file is imported from the page's CLIENT-side code, so it must stay
// free of Node builtins and server-only dependencies. Next.js's next_ssg
// transform tree-shakes import specifiers that are used only inside
// getServerSideProps, but any other specifier keeps its whole CommonJS
// module — with all of its requires — in the client bundle.
// questionAnswerSsr.cjs requires ssrTranslations.cjs (node:fs / node:path),
// which the client (web) webpack compilation cannot build
// (UnhandledSchemeError), so that module must never be imported from
// client code.
//
// The contract (why the value is conditional; verified against swr@2.3.3,
// dist/index/index.mjs):
// - An explicit `revalidateOnMount` overrides SWR's default "no stale data
//   → must fetch on mount" rule on the initial mount.
// - `ssrFallback` values are initial render data only — they are NOT written
//   to the SWR cache.
// So with a fixed `revalidateOnMount: false`, a 502 page (empty props, no
// fallback) would never fetch the question on the client — and with a fixed
// `true`, a successful SSR page would re-fetch the view_count-incrementing
// GET on every mount (double counting). The prop tells the page which side
// of that split it is on:
//   hasSsrQuestion true   → question fallback seeded → skip the mount fetch.
//   hasSsrQuestion absent → no question data at all  → normal client fetch.
//
// The page renders:
//   useSWR(questionKey, null, { revalidateOnMount: questionRevalidateOnMount(hasSsrQuestion) })
function questionRevalidateOnMount(hasSsrQuestion) {
  return !hasSsrQuestion;
}

module.exports = { questionRevalidateOnMount };
