import { PAGES, socialLinks } from "@/lib/site";
import type { Settings } from "@/lib/settings";
import { OverscrollColor } from "@/components/overscroll-color";
import HalftoneWordmarkFooter from "@/components/ui/halftone-wordmark-footer";

const BACKGROUND = "#111111";

/** The site footer: link columns over "usufdev" printed in halftone dots. */
const Footer = ({
  profile,
  footer,
}: {
  profile: Settings["profile"];
  footer: Settings["footer"];
}) => (
  <>
    <HalftoneWordmarkFooter
      className="mt-20 overflow-hidden [--footer-height:calc(395px+19vw)] min-[721px]:[--footer-height:352px]"
      wordmark="usufdev"
      label={footer.copyright}
      meta={`© ${new Date().getFullYear()} · usufdev.com`}
      columns={[
        {
          title: "Pages",
          links: PAGES.map(({ label, href }) => ({ label, href })),
        },
        {
          title: "Socials",
          links: socialLinks(profile).map(({ label, href }) => ({
            label,
            href,
            external: true,
          })),
        },
        {
          title: "Now",
          links: [footer.line1, footer.line2, footer.line3]
            .filter(Boolean)
            .map((label) => ({ label })),
        },
      ]}
      fontFamily="inherit"
      plainType
      // the whole word shows, standing on the bottom edge
      height="var(--footer-height)"
      crop={0}
      // as wide as the page column, in finer dots to suit the size
      maxWordWidth={760}
      dotGap={4.5}
      radius={48}
      // near-black, the word in dim grey dots that warm to orange where
      // the pointer pushes them
      palette={{ background: BACKGROUND, ink: "#ffffff", warm: "#e9762b" }}
      dotColor="#3a3a3a"
      grain={0}
    />
    <OverscrollColor color={BACKGROUND} />
  </>
);

export { Footer };
