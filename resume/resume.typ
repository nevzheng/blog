// Résumé PDF, rendered from resume.json (JSON Resume schema) and open-source.json.
// Edit content in those files; tune layout in the settings block below.
// Build: npm run resume:pdf  (writes public/resume.pdf)

// ---------- Layout settings ----------
#let cfg = (
  font: "IBM Plex Sans",    // body and headings
  heading-font: "IBM Plex Sans SmBld", // name + section headings (SemiBold); use cfg.font for Regular
  body-size: 11pt,
  name-size: 23pt,
  heading-size: 13pt,
  margin: 0.5in,
  rule-color: luma(160),
  link-color: rgb("#1155cc"),
  line-gap: 0.45em,         // leading inside a paragraph
  bullet-gap: 0.75em,       // space between bullets
  job-gap: 1.0em,           // space above each job
  section-gap: 1.0em,       // space above each section rule
  break-before-projects: false, // true = always start Projects on page 2
)
// --------------------------------------

#let r = json("resume.json")
#let b = r.basics

#set document(title: b.name + " - Résumé", author: b.name)
#set page(paper: "us-letter", margin: cfg.margin)
#set text(font: cfg.font, size: cfg.body-size, stretch: 100%, lang: "en")
#set par(leading: cfg.line-gap, spacing: 0.75em, justify: false)
#set list(indent: 0.3in, body-indent: 0.15in, spacing: cfg.bullet-gap)
#show link: it => text(fill: cfg.link-color, underline(it))

#let months = ("Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec")
#let fmt-date(d) = {
  if d == none { return "Present" }
  let p = d.split("-")
  if p.len() >= 2 { months.at(int(p.at(1)) - 1) + " " + p.at(0) } else { p.at(0) }
}
#let dates(e) = fmt-date(e.at("startDate", default: none)) + " – " + fmt-date(e.at("endDate", default: none))

// A section never splits across pages: its rule, heading and content move together.
// No rule when a section starts at the top of a page.
#let rule() = context {
  if here().position().y > cfg.margin + 2pt {
    line(length: 100%, stroke: 0.5pt + cfg.rule-color)
    v(0.5em)
  }
}
#let section(title, body) = block(breakable: false, width: 100%, above: cfg.section-gap, {
  rule()
  text(size: cfg.heading-size, font: cfg.heading-font, title)
  v(0.15em)
  body
})

// Text fields may contain Markdown-style links: [label](https://...)
#let rich(s) = {
  let pos = 0
  for m in s.matches(regex("\\[([^\\]]+)\\]\\((https?://[^)\\s]+)\\)")) {
    s.slice(pos, m.start)
    link(m.captures.at(1), m.captures.at(0))
    pos = m.end
  }
  s.slice(pos)
}

#let bullets(items) = list(..items.map(i => rich(i)))

// ---------- Header ----------
#text(size: cfg.name-size, font: cfg.heading-font, b.name)
#v(-0.3em)
#{
  let parts = (b.location.city + ", " + b.location.region,)
  if "phone" in b { parts.push(b.phone) }
  parts.push(b.email)
  for p in b.profiles { parts.push(link(p.url, p.url.replace("https://", ""))) }
  text(size: 0.95em, parts.join(" | "))
}

// ---------- Summary ----------
#section("Summary", rich(b.summary))

// ---------- Experience ----------
#block(above: cfg.section-gap, {
  rule()
  text(size: cfg.heading-size, font: cfg.heading-font, "Professional Experience")
  v(0.15em)
})
// Each job stays on one page.
#for w in r.work { block(breakable: false, above: cfg.job-gap, {
  [*#w.name | #w.position* | #w.location | #dates(w)]
  parbreak()
  if "summary" in w { emph(rich(w.summary)); parbreak() }
  if "x-groups" in w {
    for g in w.at("x-groups") {
      emph(g.title)
      bullets(g.highlights.map(i => w.highlights.at(i)))
    }
  } else {
    bullets(w.highlights)
  }
}) }

#if cfg.break-before-projects { pagebreak(weak: true) }

// ---------- Projects ----------
#section("Projects", list(..r.projects.map(p => {
  if "url" in p { link(p.url, p.name) } else { p.name }
  " (" + p.keywords.join(", ") + "): "
  rich(p.description)
})))

// ---------- Skills ----------
#section("Technical Skills", bullets(r.skills.map(s => s.name + ": " + s.keywords.join(", "))))

// ---------- Education ----------
#section("Education", for e in r.education {
  [#e.institution | #e.studyType, #e.area | #e.startDate – #e.endDate]
  parbreak()
  if "x-note" in e { emph(e.at("x-note")); parbreak() }
})

// ---------- Open source ----------
// Only what is marked for the résumé; the site's open source page lists the rest.
#let for-resume(x) = x.at("contributions", default: ()).filter(c => c.at("resume", default: false))
#let open-source = json("open-source.json").map(p => {
  p.contributions = for-resume(p)
  p.subprojects = p.at("subprojects", default: ()).map(s => {
    s.contributions = for-resume(s)
    s
  }).filter(s => s.contributions.len() > 0)
  p
}).filter(p => p.contributions.len() + p.subprojects.len() > 0)
#let links(x) = x.at("links", default: ()).map(l => link(l.url, l.label))
#if open-source.len() > 0 {
  section("Open Source", for p in open-source {
    block(above: cfg.job-gap, {
      (strong(link(p.url, p.name)), p.role, ..links(p), dates(p)).join(" | ")
      if p.contributions.len() > 0 { bullets(p.contributions.map(c => c.text)) }
      for s in p.subprojects {
        parbreak()
        (emph(s.name), ..links(s)).join(" | ")
        bullets(s.contributions.map(c => c.text))
      }
    })
  } + block(above: cfg.job-gap, link("https://n8z.dev/open-source/", "All open source contributions")))
}

// Page count, for CI: typst query ... "<page-count>" --field value --one
#context [#metadata(counter(page).final().first()) <page-count>]
