export function Logo({ size = "large" }: { size?: "large" | "small" }) {
  return (
    <span className={`logo logo-${size}`} aria-label="Hemit">
      <span className="c-blue">H</span>
      <span className="c-red">e</span>
      <span className="c-yellow">m</span>
      <span className="c-blue">i</span>
      <span className="c-green">t</span>
    </span>
  );
}
