// Checks resume/open-source.json and that the résumé PDF fits in 2 pages.
// Run with `pnpm check:resume` (needs Typst); CI and the deploy run it too.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { z } from "astro/zod";
import { openSourceSchema } from "../src/utils/openSourceSchema.ts";

const DATA = "resume/open-source.json";
const MAX_PAGES = 2;

function fail(message) {
  // eslint-disable-next-line no-console
  console.error(message);
  process.exit(1);
}

const result = openSourceSchema.safeParse(
  JSON.parse(readFileSync(DATA, "utf8"))
);
if (!result.success) fail(`${DATA}:\n${z.prettifyError(result.error)}`);

const pages = Number(
  execFileSync(
    "typst",
    [
      "query",
      "--ignore-system-fonts",
      "--font-path=resume/fonts",
      "resume/resume.typ",
      "<page-count>",
      "--field=value",
      "--one",
    ],
    { encoding: "utf8" }
  )
);
if (!(pages <= MAX_PAGES))
  fail(`Résumé PDF is ${pages} pages (limit ${MAX_PAGES})`);

// eslint-disable-next-line no-console
console.log(`Résumé OK: ${DATA} is valid, PDF is ${pages} pages`);
