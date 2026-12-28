import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = {
  ...pageMetadata({
    title: "Privacy policy",
    description: "Privacy policy for usufdev.com.",
    path: "/privacy",
  }),
  // a placeholder for now: remove this line once the text is written
  robots: { index: false, follow: true },
};

export default function Privacy() {
  return (
    <main className="container-site pt-16 sm:pt-24">
      <h1 className="h-section">Privacy policy</h1>
      <p className="lede mt-6">privacy policy page. to be updated.</p>
    </main>
  );
}
