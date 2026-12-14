import type { Metadata } from "next";
import "./globals.css";

const title = "Krish Sahu — Software Engineer & Full-Stack Developer";
const description = "Explore Krish Sahu’s software engineering portfolio, projects, skills, and résumé.";

export const metadata: Metadata = {
  metadataBase: new URL("https://krish-sahu.iitkgp-7635.chatgpt.site"),
  title,
  description,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    title,
    description,
    images: [{ url: "/portrait.jpg", width: 1254, height: 1254, alt: "Portrait of Krish Sahu" }],
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
