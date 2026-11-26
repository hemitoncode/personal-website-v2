import Link from "next/link";
import {
  bioParagraphs,
  elsewhere,
  essays,
  notes,
  siteName,
  type InlinePart,
  type SiteLink,
} from "@/content/site";

function renderBioParts(parts: InlinePart[]) {
  return parts.map((part, index) => {
    if (part.kind === "link") {
      return (
        <a key={index} href={part.href}>
          {part.value}
        </a>
      );
    }
    return <span key={index}>{part.value}</span>;
  });
}

function LinkList({ items }: { items: SiteLink[] }) {
  return (
    <ul className="link-list">
      {items.map((item) => (
        <li key={item.href + item.title}>
          <a href={item.href}>{item.title}</a>
          {item.note ? <span className="link-note">{item.note}</span> : null}
        </li>
      ))}
    </ul>
  );
}

export default function Home() {
  return (
    <div className="sheet">
      <main className="page">
        <header className="page-header">
          <h1 className="site-title">
            <Link href="/">{siteName}</Link>
          </h1>
        </header>

        <div className="bio">
          {bioParagraphs.map((paragraph, index) => (
            <p key={index}>{renderBioParts(paragraph)}</p>
          ))}
        </div>

        <section className="section" id="essays" aria-labelledby="essays-heading">
          <h2 id="essays-heading" className="section-title">
            Essays
          </h2>
          <LinkList items={essays} />
        </section>

        <section className="section" id="notes" aria-labelledby="notes-heading">
          <h2 id="notes-heading" className="section-title">
            Notes
          </h2>
          <LinkList items={notes} />
        </section>

        <section className="section" id="elsewhere" aria-labelledby="elsewhere-heading">
          <h2 id="elsewhere-heading" className="section-title">
            Elsewhere
          </h2>
          <LinkList items={elsewhere} />
        </section>
      </main>
    </div>
  );
}