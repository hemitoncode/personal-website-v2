import { HomePage } from "@/components/google/home";
import { profile, projects, writings } from "@/lib/content";

export default function Home() {
  return (
    <>
      <HomePage />
      <article className="sr-only" aria-hidden="true">
        <h1>{profile.name}</h1>
        {profile.bio.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
        <ul>
          {writings.map((piece) => (
            <li key={piece.href}>
              <a href={piece.href} tabIndex={-1}>
                {piece.title}
              </a>
            </li>
          ))}
        </ul>
        {projects.map((project) => (
          <p key={project.href}>
            <a href={project.href} tabIndex={-1}>
              {project.name}
            </a>{" "}
            {project.blurb}
          </p>
        ))}
      </article>
    </>
  );
}
