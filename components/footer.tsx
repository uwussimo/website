import { PAGES, socialLinks } from "@/lib/site";
import type { Settings } from "@/lib/settings";
import HalftoneWordmarkFooter from "@/components/ui/halftone-wordmark-footer";

/** The site footer: link columns over "usufdev" printed in halftone dots. */
const Footer = ({
  profile,
  footer,
}: {
  profile: Settings["profile"];
  footer: Settings["footer"];
}) => (
  <HalftoneWordmarkFooter
    className="mt-28"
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
    height="clamp(360px, 40vw, 480px)"
    // near-black, the word in dim grey dots that warm to orange where
    // the pointer pushes them
    palette={{ background: "#111111", ink: "#ffffff", warm: "#e9762b" }}
    dotColor="#3a3a3a"
    grain={0}
  />
);

export { Footer };
