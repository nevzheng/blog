// Open source contributions, from resume/open-source.json, most important first.
// The open source page lists them all; the résumé shows those marked for it.
import { z } from "astro/zod";
import data from "../../resume/open-source.json";

// Strict, so a typo in the JSON fails the build instead of hiding an entry.
const projectSchema = z.strictObject({
  name: z.string(),
  url: z.string(),
  role: z.string(),
  startDate: z.string(),
  endDate: z.string().optional(),
  /** Shown after the role, e.g. a search for every PR in the project. */
  links: z
    .array(z.strictObject({ label: z.string(), url: z.string() }))
    .default([]),
  contributions: z.array(
    z.strictObject({
      /** May contain [label](url) links. */
      text: z.string(),
      /** Also show on the résumé. */
      resume: z.boolean().default(false),
    })
  ),
});

export type OpenSourceProject = z.infer<typeof projectSchema>;

export const openSource = z.array(projectSchema).parse(data);

/** Projects with only their résumé contributions; empty ones drop out. */
export const resumeOpenSource = openSource
  .map(p => ({ ...p, contributions: p.contributions.filter(c => c.resume) }))
  .filter(p => p.contributions.length > 0);
