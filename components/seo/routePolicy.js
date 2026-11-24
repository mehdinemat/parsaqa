// Centralized indexing policy for the Pages Router.
//
// Matching is done against `router.pathname`, which is Next.js route *pattern*
// (e.g. "/question_answer/[id]") without the locale prefix — so localized
// variants (/en/login, /ar/login, /fr/login, ...) automatically follow the
// same policy as their default-locale counterpart.
//
// Indexable public routes (see docs/SEO-PHASE-1-REPORT.md):
//   /            /aboutus            /questions_filter
//   /question_answer/[id]            /source_reference
//
// Everything else below must emit "noindex, nofollow".

// Routes that must never be indexed (exact match on the route pattern).
const NOINDEX_EXACT = new Set([
  "/login",
  "/login/reset_password",
  "/register",
  "/forget_password",
  "/two_step_login",
  "/two_step_login/verify_code",
  "/profile",
  "/new_question",
  "/assistant",
  "/connection",
  "/result_search",
  // Query-param version of a question (?id=...). The canonical
  // /question_answer/[id] path form stays indexable, so this is an exact
  // match only — never a prefix match.
  "/question_answer",
]);

// Route prefixes whose entire subtree is private.
// Covers /admin_dashboard/login, /admin_dashboard/dashboard, ... and any
// future sub-route under the admin area.
const NOINDEX_PREFIXES = ["/admin_dashboard"];

/**
 * Returns true when the given route pattern must be rendered with
 * "noindex, nofollow" robots directives.
 *
 * Fails closed: an unknown/empty route pattern is treated as noindex, so a
 * future route can never accidentally become indexable by omission.
 */
export function isNoindexRoute(pathname) {
  if (typeof pathname !== "string" || pathname.length === 0) return true;

  if (NOINDEX_EXACT.has(pathname)) return true;

  return NOINDEX_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}
