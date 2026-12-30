import type { Metadata, Viewport } from "next";
import { EB_Garamond, Forum } from "next/font/google";
import "./globals.css";

const garamond = EB_Garamond({
  variable: "--font-garamond",
  subsets: ["latin"],
  weight: "500",
  style: ["normal", "italic"],
});

const forum = Forum({
  variable: "--font-forum",
  subsets: ["latin"],
  weight: "400",
});

export const metadata: Metadata = {
  title: "Happy New Year 2027",
  description: "A sealed letter with New Year wishes. Tap the seal to open it.",
};

export const viewport: Viewport = {
  themeColor: "#060b26",
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${garamond.variable} ${forum.variable} antialiased`}>
      <body>{children}</body>
    </html>
  );
}
