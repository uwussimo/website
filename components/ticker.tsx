import { cn } from "@/lib/utils";

/**
 * A row that scrolls sideways forever. The children are rendered twice so
 * the loop is seamless; pass them with stable keys.
 */
export function Ticker({
  children,
  duration = 40,
  gap = 16,
  reverse = false,
  fade = 10,
  className,
}: {
  children: React.ReactNode;
  duration?: number;
  /** space between items, in pixels; also the seam between the two copies */
  gap?: number;
  /** scroll left to right instead */
  reverse?: boolean;
  /** how far in from each edge the fade reaches, in percent */
  fade?: number;
  className?: string;
}) {
  return (
    <div
      className={cn("overflow-hidden", className)}
      style={{
        maskImage: `linear-gradient(to right, transparent, black ${fade}%, black ${100 - fade}%, transparent)`,
      }}
      data-marquee
    >
      <div
        className="flex w-max animate-marquee"
        style={
          {
            "--marquee-duration": `${duration}s`,
            animationDirection: reverse ? "reverse" : "normal",
          } as React.CSSProperties
        }
      >
        {[0, 1].map((copy) => (
          <div
            key={copy}
            className="flex shrink-0 items-center"
            style={{ gap, paddingRight: gap }}
            aria-hidden={copy === 1}
            // the copy is only there for the loop; keep its links out of tab order
            inert={copy === 1}
          >
            {children}
          </div>
        ))}
      </div>
    </div>
  );
}
