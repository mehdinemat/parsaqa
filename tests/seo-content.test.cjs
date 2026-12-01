const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.resolve(__dirname, "..");
const read = (file) => fs.readFileSync(path.join(ROOT, file), "utf8");

test("each public page renders its existing visible title as a single semantic H1", () => {
  const cases = [
    ["components/home/header.js", /home_parsa_header_title[\s\S]{0,1200}as="h1"|as="h1"[\s\S]{0,1200}home_parsa_header_title/],
    ["components/aboutus/header.js", /as="h1"[\s\S]{0,300}about_page|about_page[\s\S]{0,1200}as="h1"/],
    ["pages/source_reference/index.js", /as="h1"[\s\S]{0,400}menu_resources/],
    ["pages/questions_filter/index.js", /as="h1"[\s\S]{0,300}filter_questions/],
    ["pages/question_answer/[id]/index.js", /as="h1"[\s\S]{0,400}other_contents/],
  ];

  for (const [file, pattern] of cases) {
    assert.match(read(file), pattern, `${file} should render its existing title as H1`);
  }
});

test("page section titles use semantic H2 headings", () => {
  const cases = [
    ["pages/index.js", /as="h2"/g],
    ["pages/aboutus/index.js", /as="h2"/g],
    ["pages/source_reference/index.js", /as="h2"/g],
    ["pages/question_answer/[id]/index.js", /as="h2"/g],
  ];

  for (const [file, pattern] of cases) {
    const matches = read(file).match(pattern);
    assert.ok(matches && matches.length >= 1, `${file} should use at least one H2`);
  }
});

test("shared public navigation uses locale-aware links and excludes private or obsolete destinations", () => {
  const header = read("components/home/sideHeader.js");
  const footer = read("components/home/footer.js");

  assert.match(header, /<Link[\s\S]{0,100}as=\{NextLink\}/);
  assert.match(header, /path: "\/source_reference"/);
  assert.match(header, /item\.path === "\/profile"/);
  assert.match(footer, /<Link as={NextLink} href="\/source_reference">/);
  assert.match(footer, /<Link as={NextLink} href="\/aboutus">/);
  assert.match(footer, /<Link as={NextLink} href="\/">/);
  assert.doesNotMatch(footer, /<Link as={NextLink} href="\/(?:news|users|references)">/);
});

test("related question items use native locale-aware links without changing their five-item bound", () => {
  const detail = read("pages/question_answer/[id]/index.js");
  assert.match(detail, /import NextLink from "next\/link"/);
  assert.match(detail, /<NextLink[\s\S]{0,300}href=\{`\/question_answer\/\$\{item\?\.id\}`\}/);
  assert.match(detail, /\.slice\(5, 10\)/);
});

test("informative and decorative page images declare alt text", () => {
  const aboutHeader = read("components/aboutus/header.js");
  const aboutPage = read("pages/aboutus/index.js");
  const homePage = read("pages/index.js");
  const sourcePage = read("pages/source_reference/index.js");
  const footer = read("components/home/footer.js");

  assert.match(aboutHeader, /alt=""[\s\S]{0,50}aria-hidden=\{true\}/);
  assert.match(aboutPage, /alt=""/);
  assert.match(homePage, /alt=""/);
  assert.match(footer, /alt=""[\s\S]{0,50}aria-hidden=\{true\}/);
  assert.match(sourcePage, /alt=\{title\}/);
});