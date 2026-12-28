import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = {
  ...pageMetadata({
    title: "Terms and conditions",
    description: "Terms and conditions for usufdev.com.",
    path: "/terms",
  }),
  // a placeholder for now: remove this line once the text is written
  robots: { index: false, follow: true },
};

export default function Terms() {
  return (
    <main className="container-site pt-16 sm:pt-24">
      <h1 className="h-section">Terms and conditions</h1>
      <p className="lede mt-6">terms and conditions page. to be updated.</p>
    </main>
  );
}
