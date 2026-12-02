// Meta-text normalization shared by server (SSR/SSG) and browser metadata.
//
// Extracted from components/seo/questionAnswerSsr.cjs in Phase 5 so the same
// sanitization/truncation rules can be used by the client-side pages without
// pulling node:fs (via questionAnswerSsr.cjs → ssrTranslations.cjs) into the
// web bundle. questionAnswerSsr.cjs re-exports these functions, so its
// existing tests and callers keep working unchanged.

const MAX_DESCRIPTION_LENGTH = 160;

const HTML_ENTITY_MAP = {
  nbsp: " ",
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  ldquo: "\u201C",
  rdquo: "\u201D",
  lsquo: "\u2018",
  rsquo: "\u2019",
  laquo: "\u00AB",
  raquo: "\u00BB",
  mdash: "\u2014",
  ndash: "\u2013",
  hellip: "\u2026",
};

function decodeHtmlEntities(str) {
  return str
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => {
      const code = parseInt(hex, 16);
      return code > 0 && code <= 0x10ffff
        ? String.fromCodePoint(code)
        : " ";
    })
    .replace(/&#(\d+);/g, (_, dec) => {
      const code = parseInt(dec, 10);
      return code > 0 && code <= 0x10ffff
        ? String.fromCodePoint(code)
        : " ";
    })
    .replace(/&([a-zA-Z]+);/g, (match, name) => {
      const known = HTML_ENTITY_MAP[name.toLowerCase()];
      return known !== undefined ? known : match;
    });
}

// Strip HTML markup, decode entities, collapse all whitespace runs to single
// spaces. Order matters: tags are removed BEFORE entities are decoded, so an
// escaped `&lt;b&gt;` (data, not markup) survives as the literal text "<b>".
function sanitizeForMeta(input) {
  if (input === null || input === undefined) return "";
  const withoutTags = String(input).replace(/<[^>]*>/g, " ");
  const decoded = decodeHtmlEntities(withoutTags);
  return decoded.replace(/\s+/g, " ").trim();
}

function truncateForMeta(text, maxLength = MAX_DESCRIPTION_LENGTH) {
  if (!text) return "";
  if (text.length <= maxLength) return text;
  let cut = text.slice(0, maxLength - 1);
  const lastSpace = cut.lastIndexOf(" ");
  if (lastSpace > Math.floor(maxLength / 2)) {
    cut = cut.slice(0, lastSpace);
  }
  return cut.replace(/[\s.,;:!?\-]+$/, "") + "\u2026";
}

function buildDescription(answerContent, fallbackText) {
  const base =
    sanitizeForMeta(answerContent) || sanitizeForMeta(fallbackText);
  return truncateForMeta(base);
}

module.exports = {
  MAX_DESCRIPTION_LENGTH,
  decodeHtmlEntities,
  sanitizeForMeta,
  truncateForMeta,
  buildDescription,
};
