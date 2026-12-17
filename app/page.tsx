import { CnTower } from "@/components/cn-tower";

const writings = [
  {
    title:
      "How the Entry-Level Worker Survives in an AI-enabled Economy: The Apprenticeship Model",
    href: "https://x.com/hemitoncode/status/2126701234279084514",
  },
  {
    title: "Profit vs. Cost Centres: How AI Reshapes the Economics of Work",
    href: "https://x.com/i/article/2125220660267900928",
  },
  {
    title: "Self-Attention Multiplied: Multi-Head Attention",
    href: "https://x.com/hemitoncode/status/2126062044814131645",
  },
  {
    title: "Code is Cheap, Correctness is Expensive",
    href: "https://x.com/hemitoncode/status/2126061521897938985",
  },
  {
    title: "The Cost of the Speed From AI",
    href: "https://x.com/hemitoncode/status/2126060940420387184",
  },
];

export default function Home() {
  return (
    <>
      <CnTower />
      <div className="veil" aria-hidden="true" />
      <div className="spine" aria-hidden="true" />
      <main>
        <p className="kicker">Toronto</p>
        <h1>Hemit Patel</h1>
        <p>
          Engineering at Ascendance Foundry. Previously software engineering at
          Miniswap (YC F25), and growth at Magic Hour (YC W24).
        </p>
        <p>
          I write about AI and the work around it, and I build software for
          students.
        </p>

        <h2>Writing</h2>
        <ol className="writing">
          {writings.map((piece, index) => (
            <li key={piece.href}>
              <a href={piece.href}>
                <span>{String(index + 1).padStart(2, "0")}</span>
                {piece.title}
              </a>
            </li>
          ))}
        </ol>

        <h2>Projects</h2>
        <p>
          <a href="https://dailysat.tech">DailySAT</a> is a free SAT prep app with a
          question bank, an AI study plan from your target score, and streaks and
          coins that keep people practicing.
          <span className="stat">100,000 visitors</span>
        </p>
        <p>
          <a href="https://talem.org">Talem</a> is a directory of high-school
          competitions, research programs, clubs, and internships. I built the
          chatbot that answers questions about college programs, and the tools that
          keep its knowledge base current.
          <span className="stat">200,000 visitors</span>
        </p>

        <h2>Contact</h2>
        <p className="contact">
          <a href="https://github.com/hemitoncode">GitHub</a>
          <a href="https://www.linkedin.com/in/hemitvpatel/">LinkedIn</a>
          <a href="https://x.com/hemitoncode">X</a>
        </p>
      </main>
    </>
  );
}
