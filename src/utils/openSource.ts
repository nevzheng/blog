// Open source contributions, from resume/open-source.json, most important first.
// The open source page lists them all; the résumé shows those marked for it.
import { z } from "astro/zod";
import data from "../../resume/open-source.json";

// Strict, so a typo in the JSON fails the build instead of hiding an entry.
const contributionSchema = z.strictObject({
  text: z.string(),
  prs: z.array(z.number()).min(1),
  /** Overrides the project's repo, e.g. for apache/iceberg-rust under Iceberg. */
  repo: z.string().optional(),
  /** Also show on the résumé. */
  resume: z.boolean().default(false),
});

const projectSchema = z.strictObject({
  name: z.string(),
  url: z.string(),
  /** GitHub owner/name that the PR numbers belong to. */
  repo: z.string(),
  role: z.string().optional(),
  summary: z.string().optional(),
  contributions: z.array(contributionSchema),
});

type Contribution = z.infer<typeof contributionSchema>;

export const openSource = z.array(projectSchema).parse(data);

/** Projects with only their résumé contributions; empty ones drop out. */
export const resumeOpenSource = openSource
  .map(p => ({ ...p, contributions: p.contributions.filter(c => c.resume) }))
  .filter(p => p.contributions.length > 0);

/** Text field for a contribution, with its PRs as [#n](url) links. */
export function contributionText(repo: string, c: Contribution): string {
  const links = c.prs.map(
    n => `[#${n}](https://github.com/${c.repo ?? repo}/pull/${n})`
  );
  return `${c.text} (${links.join(", ")}).`;
}
