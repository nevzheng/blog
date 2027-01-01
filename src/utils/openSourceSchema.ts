// Rules for resume/open-source.json, shared by the site build and
// scripts/check-resume.mjs. Plain Node loads this file, so imports need their
// extension and can't use the "@/" alias.
import { z } from "astro/zod";
import { LINK } from "./links.ts";

const url = z.url({
  protocol: /^https?$/,
  error: "must be a full http(s) URL",
});

const month = z
  .string()
  .regex(/^\d{4}-(0[1-9]|1[0-2])$/, "must be YYYY-MM, e.g. 2026-07");

/** May contain [label](url) links. */
const richText = z
  .string()
  .refine(t => t.trim() !== "", "must not be empty")
  .refine(
    t => !t.replace(LINK, "").includes("]("),
    "has a broken link; use [label](https://...) with no brackets in the label or parentheses in the URL"
  );

// Strict, so a typo in the JSON fails the build instead of hiding an entry.
const linksSchema = z
  .array(z.strictObject({ label: z.string(), url }))
  .default([]);

const contributionsSchema = z.array(
  z.strictObject({
    text: richText,
    /** Also show on the résumé. */
    resume: z.boolean().default(false),
  })
);

const projectSchema = z
  .strictObject({
    name: z.string(),
    url,
    role: z.string(),
    startDate: month,
    endDate: month.optional(),
    /** Shown after the name, e.g. a search for every PR in the project. */
    links: linksSchema,
    contributions: contributionsSchema.default([]),
    /** Listed after the project's own contributions. */
    subprojects: z
      .array(
        z.strictObject({
          name: z.string(),
          links: linksSchema,
          contributions: contributionsSchema,
        })
      )
      .default([]),
  })
  .refine(p => !p.endDate || p.endDate >= p.startDate, {
    path: ["endDate"],
    error: "is before startDate",
  });

export type OpenSourceProject = z.infer<typeof projectSchema>;

export const openSourceSchema = z.array(projectSchema);
