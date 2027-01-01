// Open source contributions, from resume/open-source.json, most important first.
// The open source page lists them all; the résumé shows those marked for it.
import data from "../../resume/open-source.json";
import { openSourceSchema, type OpenSourceProject } from "./openSourceSchema";

export type { OpenSourceProject };

export const openSource = openSourceSchema.parse(data);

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
