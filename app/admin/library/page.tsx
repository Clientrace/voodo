import type { Metadata } from "next";
import { notFound } from "next/navigation";
import LibraryBrowser from "./library-browser";

/**
 * Metadata is generated rather than static so that nothing describing this
 * route — not even a title — is emitted into a production build.
 */
export const generateMetadata = (): Metadata => {
  if (process.env.NODE_ENV === "production") return {};
  return {
    title: "Component Library — Voodo",
    description:
      "Every sanctioned UI pattern, with the class string to reproduce it.",
    robots: { index: false, follow: false },
  };
};

/**
 * Development-only route. In a production build this segment 404s, so the
 * library never ships to users. The gate is the environment, not the user —
 * see specs/component_library.spec.md §2.3.
 *
 * This is a Server Component purely so the check runs before any client
 * bundle is reached; the interactive browser lives in ./library-browser.
 */
const Page = () => {
  if (process.env.NODE_ENV === "production") {
    notFound();
  }

  return <LibraryBrowser />;
};

export default Page;
