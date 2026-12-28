// the site icon's dots (app/icon.svg) as [x, y, radius] on its 64-unit grid
const DOTS = [
  [16, 9.6, 1.4],
  [22.4, 9.6, 0.88],
  [41.6, 9.6, 0.88],
  [48, 9.6, 1.4],
  [16, 16, 2.29],
  [22.4, 16, 2.1],
  [41.6, 16, 2.1],
  [48, 16, 2.29],
  [16, 22.4, 2.41],
  [22.4, 22.4, 2.22],
  [41.6, 22.4, 2.22],
  [48, 22.4, 2.41],
  [16, 28.8, 2.53],
  [22.4, 28.8, 2.33],
  [41.6, 28.8, 2.33],
  [48, 28.8, 2.53],
  [16, 35.2, 2.65],
  [22.4, 35.2, 2.48],
  [41.6, 35.2, 2.48],
  [48, 35.2, 2.65],
  [16, 41.6, 2.77],
  [22.4, 41.6, 2.77],
  [28.8, 41.6, 1.8],
  [35.2, 41.6, 1.8],
  [41.6, 41.6, 2.77],
  [48, 41.6, 2.77],
  [16, 48, 1.01],
  [22.4, 48, 2.9],
  [28.8, 48, 2.9],
  [35.2, 48, 2.9],
  [41.6, 48, 2.9],
  [48, 48, 1.01],
  [28.8, 54.4, 1.42],
  [35.2, 54.4, 1.42],
];

const grow =
  "origin-center scale-0 [transform-box:fill-box] group-hover:scale-100 group-focus-visible:scale-100 group-data-lit:scale-100 motion-reduce:transition-none";

/**
 * The site's icon taking over whatever it covers when the surrounding
 * `group` is hovered: a black disc grows, then the u fills up dot by dot
 * from the bottom. A click (`data-lit` on the group) sends orange up
 * the same way, and it keeps rippling. Leaving takes it all away at once.
 */
export const IconTakeover = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 64 64" aria-hidden className={className}>
    {/* reaches past the corners, so no edge of the photo shows around it; the
        parent's round crop shapes it */}
    <circle
      cx="32"
      cy="32"
      r="46"
      fill="#0b0b0c"
      className={`${grow} transition-[scale] duration-300 ease-[cubic-bezier(0.2,0,0,1)]`}
    />
    {DOTS.map(([x, y, r]) => (
      <circle
        key={`${x}-${y}`}
        cx={x}
        cy={y}
        r={r}
        style={
          {
            "--wait": `${Math.round(90 + (56 - y) * 6 + Math.abs(x - 32) * 2)}ms`,
            // pages change at once, so a click climbs the u in about 0.1s
            "--quick": `${Math.round((56 - y) * 2 + Math.abs(x - 32) * 0.5)}ms`,
          } as React.CSSProperties
        }
        className={`${grow} fill-white transition-[scale,fill] duration-150 ease-out group-data-lit:animate-ember group-data-lit:fill-[#ff5c24] group-data-lit:[animation-delay:var(--quick)] group-data-lit:delay-(--quick)! group-data-lit:duration-100! motion-reduce:animate-none! group-hover:delay-(--wait) group-hover:duration-300 group-hover:ease-[cubic-bezier(0.34,1.56,0.64,1)]`}
      />
    ))}
  </svg>
);
