// Open source contributions, from resume/open-source.json, most important first.
// The open source page lists them all; the résumé shows those marked for it.
import { z } from "astro/zod";
import data from "../../resume/open-source.json";

// Strict, so a typo in the JSON fails the build instead of hiding an entry.
const linksSchema = z
  .array(z.strictObject({ label: z.string(), url: z.string() }))
  .default([]);

const contributionsSchema = z.array(
  z.strictObject({
    /** May contain [label](url) links. */
    text: z.string(),
    /** Also show on the résumé. */
    resume: z.boolean().default(false),
  })
);

const projectSchema = z.strictObject({
  name: z.string(),
  url: z.string(),
  role: z.string(),
  startDate: z.string(),
  endDate: z.string().optional(),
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
});

export type OpenSourceProject = z.infer<typeof projectSchema>;

export const openSource = z.array(projectSchema).parse(data);

const forResume = <T extends Pick<OpenSourceProject, "contributions">>(
  x: T
) => ({
  ...x,
  contributions: x.contributions.filter(c => c.resume),
});

/** Only the résumé's contributions; projects left with none drop out. */
export const resumeOpenSource = openSource
  .map(p => ({
    ...forResume(p),
    subprojects: p.subprojects
      .map(forResume)
      .filter(s => s.contributions.length > 0),
  }))
  .filter(p => p.contributions.length + p.subprojects.length > 0);
