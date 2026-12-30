import type { Metadata } from "next";
import { Suspense } from "react";
import { CardMaker } from "@/components/maker/card-maker";
import { readGreeting } from "@/lib/greeting";

export const metadata: Metadata = {
  title: "Make a New Year card",
  description: "Write a New Year card for a partner and copy its link.",
  robots: { index: false },
};

export default function MakePage({ searchParams }: PageProps<"/make">) {
  return (
    <Suspense>
      <Maker searchParams={searchParams} />
    </Suspense>
  );
}

async function Maker({ searchParams }: Pick<PageProps<"/make">, "searchParams">) {
  return <CardMaker initial={readGreeting(await searchParams)} />;
}
