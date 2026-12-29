import art from "@/data/glyph-paths.json";

const { width, height, glyphs } = art;
const gap = 34;

function Glyphs({ face, inlay, slash }: { face: string; inlay: string; slash: string }) {
  return glyphs.map((g) => (
    <g key={g.name} transform={`translate(${g.x})`} fillRule="evenodd">
      <path d={g.body} transform="translate(-20 -14)" fill="#33343c" />
      <path d={g.body} transform="translate(-10 -7)" fill="#85817a" />
      <path d={g.body} fill={face} />
      <path d={g.inlay} fill={inlay} />
      {g.slash && <path d={g.slash} fill={slash} />}
    </g>
  ));
}

/** Drawn from the same outlines as the 3D model, for reduced motion, weak devices and no JavaScript. */
export function RigFallback() {
  return (
    <svg
      viewBox={`-50 -40 ${width + 100} ${height * 2 + gap + 70}`}
      role="img"
      aria-label="The characters 0d4y in red, joined by a glass bridge to a mirrored copy in bone white"
      className="drawing"
    >
      <Glyphs face="var(--red)" inlay="var(--brass)" slash="var(--brass)" />
      <g transform={`translate(0 ${height * 2 + gap}) scale(1 -1)`}>
        <Glyphs face="var(--bone)" inlay="var(--ink-2)" slash="var(--red)" />
      </g>
      <path d={`M-46 ${height + gap / 2 - 7}H${width + 26}l20 14H-26Z`} fill="var(--bone)" opacity=".35" />
    </svg>
  );
}
