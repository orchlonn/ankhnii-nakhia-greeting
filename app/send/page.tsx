import type { Metadata } from "next";
import { LinkSender } from "@/components/sender/link-sender";

export const metadata: Metadata = {
  title: "New Year card links",
  description: "Enter a company name and copy its New Year card link.",
  robots: { index: false },
};

export default function SendPage() {
  return <LinkSender />;
}
