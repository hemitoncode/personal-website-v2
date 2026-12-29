import Link from "next/link";
import { Logo } from "./logo";
import { SearchBox } from "./search-box";

export function HomePage() {
  return (
    <div className="google-home">
      <header className="home-header">
        <nav>
          <Link href="/search?q=Hemit+Patel">About</Link>
          <Link href="/search?q=writing">Writing</Link>
        </nav>
        <nav>
          <a href="https://github.com/hemitoncode" target="_blank" rel="noreferrer">
            GitHub
          </a>
          <Link href="/search?q=projects" className="apps" aria-label="Projects">
            <span />
            <span />
            <span />
            <span />
            <span />
            <span />
            <span />
            <span />
            <span />
          </Link>
          <a
            className="avatar"
            href="https://x.com/hemitoncode"
            aria-label="X"
            target="_blank"
            rel="noreferrer"
          >
            H
          </a>
        </nav>
      </header>

      <main className="home-main">
        <Logo />
        <SearchBox showHomeActions />
        <p className="home-offer">
          Search <Link href="/search?q=writing">writing</Link>,{" "}
          <Link href="/search?q=DailySAT">DailySAT</Link>, or{" "}
          <Link href="/search?q=Talem">Talem</Link>
        </p>
      </main>

      <footer className="home-footer">
        <div>Toronto</div>
        <div className="footer-links">
          <a
            href="https://www.linkedin.com/in/hemitvpatel/"
            target="_blank"
            rel="noreferrer"
          >
            LinkedIn
          </a>
          <a href="https://x.com/hemitoncode" target="_blank" rel="noreferrer">
            X
          </a>
          <span>2026 Hemit Patel</span>
        </div>
      </footer>
    </div>
  );
}
