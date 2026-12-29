import Link from "next/link";
import { Logo } from "@/components/google/logo";

export default function NotFound() {
  return (
    <div className="google-home">
      <header className="home-header">
        <nav>
          <Link href="/">Home</Link>
        </nav>
      </header>
      <main className="home-main">
        <Logo />
        <div className="no-results not-found">
          <p>
            <strong>404.</strong> That page could not be found.
          </p>
          <p>
            Try searching from the <Link href="/">homepage</Link>, or go to{" "}
            <Link href="/search?q=Hemit+Patel">Hemit Patel</Link>.
          </p>
        </div>
      </main>
    </div>
  );
}
