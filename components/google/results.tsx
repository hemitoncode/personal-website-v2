import Link from "next/link";
import { experience, profile, projects, writings } from "@/lib/content";
import { activeTab, isProfileQuery, searchHits } from "@/lib/search";
import { Logo } from "./logo";
import { SearchBox } from "./search-box";

const externalLink = { target: "_blank", rel: "noreferrer" } as const;

export function ResultsPage({ query }: { query: string }) {
  const q = query.trim() || "Hemit Patel";
  const hits = searchHits(q);
  const showPanel = isProfileQuery(q);
  const tab = activeTab(q);

  return (
    <div className="google-results">
      <header className="results-header">
        <Link href="/" className="results-logo">
          <Logo size="small" />
        </Link>
        <SearchBox key={q} initialQuery={q} compact />
        <nav className="results-header-links">
          <a href={profile.links.github} {...externalLink}>
            GitHub
          </a>
          <a
            className="avatar"
            href={profile.links.x}
            aria-label="X"
            {...externalLink}
          >
            H
          </a>
        </nav>
      </header>

      <div className="results-tabs">
        <Link
          href="/search?q=Hemit+Patel"
          className={tab === "all" ? "active" : ""}
        >
          All
        </Link>
        <Link
          href="/search?q=writing"
          className={tab === "writing" ? "active" : ""}
        >
          Writing
        </Link>
        <Link
          href="/search?q=projects"
          className={tab === "projects" ? "active" : ""}
        >
          Projects
        </Link>
        <Link
          href="/search?q=contact"
          className={tab === "contact" ? "active" : ""}
        >
          Contact
        </Link>
      </div>

      <main className="results-main">
        <p className="results-stats">
          About {hits.length} result{hits.length === 1 ? "" : "s"} (0.28 seconds)
        </p>

        <div className={`results-layout ${showPanel ? "with-panel" : ""}`}>
          <div className="results-list">
            {hits.length === 0 ? (
              <div className="no-results">
                <p>
                  Your search - <strong>{q}</strong> - did not match any
                  documents.
                </p>
                <p>Suggestions:</p>
                <ul>
                  <li>Make sure all words are spelled correctly.</li>
                  <li>Try different keywords.</li>
                  <li>Try more general keywords.</li>
                  <li>Try searching for something about Hemit Patel.</li>
                </ul>
                <p>Try searching for</p>
                <div className="try-chips">
                  <Link href="/search?q=Hemit+Patel">Hemit Patel</Link>
                  <Link href="/search?q=writing">writing</Link>
                  <Link href="/search?q=projects">projects</Link>
                </div>
              </div>
            ) : (
              hits.map((hit) => (
                <article className="result" key={`${hit.href}-${hit.title}`}>
                  <a
                    className="result-url"
                    href={hit.href}
                    {...(hit.external ? externalLink : {})}
                  >
                    {hit.displayUrl}
                  </a>
                  <h2>
                    <a href={hit.href} {...(hit.external ? externalLink : {})}>
                      {hit.title}
                    </a>
                  </h2>
                  <p>{hit.snippet}</p>
                  {hit.sitelinks && (
                    <ul className="sitelinks">
                      {hit.sitelinks.map((link) => (
                        <li key={link.href}>
                          <a
                            href={link.href}
                            {...(link.href.startsWith("http")
                              ? externalLink
                              : {})}
                          >
                            {link.label}
                          </a>
                        </li>
                      ))}
                    </ul>
                  )}
                </article>
              ))
            )}
          </div>

          {showPanel && (
            <aside className="knowledge" id="about">
              <div className="knowledge-hero">
                <span>HP</span>
              </div>
              <h2>{profile.name}</h2>
              <p className="knowledge-role">
                Engineer · {profile.location}
              </p>
              {profile.bio.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
              <dl>
                <div>
                  <dt>Now</dt>
                  <dd>Ascendance Foundry</dd>
                </div>
                <div>
                  <dt>Previously</dt>
                  <dd>Miniswap, Magic Hour</dd>
                </div>
                <div>
                  <dt>Projects</dt>
                  <dd>{projects.map((project) => project.name).join(", ")}</dd>
                </div>
              </dl>
              <div className="knowledge-links">
                <a href={profile.links.github} {...externalLink}>
                  GitHub
                </a>
                <a href={profile.links.linkedin} {...externalLink}>
                  LinkedIn
                </a>
                <a href={profile.links.x} {...externalLink}>
                  X
                </a>
              </div>
              <div className="knowledge-writing">
                <h3>Writing</h3>
                {writings.slice(0, 3).map((piece) => (
                  <a key={piece.href} href={piece.href} {...externalLink}>
                    {piece.title}
                  </a>
                ))}
              </div>
              <div className="knowledge-writing">
                <h3>Experience</h3>
                {experience.map((item) => (
                  <p key={item.org}>
                    {item.org} · {item.role}
                  </p>
                ))}
              </div>
            </aside>
          )}
        </div>
      </main>
    </div>
  );
}
