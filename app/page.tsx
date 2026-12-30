import type { Metadata } from "next";
import { Suspense } from "react";
import { GreetingCard } from "@/components/greeting/greeting-card";
import { readGreeting } from "@/lib/greeting";

export async function generateMetadata({ searchParams }: PageProps<"/">): Promise<Metadata> {
  const { from } = readGreeting(await searchParams);
  return { title: from ? `Happy New Year 2027 from ${from}` : "Happy New Year 2027" };
}

export default function Home({ searchParams }: PageProps<"/">) {
  return (
    // While the words arrive, the page shows its evening sky and nothing else.
    <Suspense>
      <Card searchParams={searchParams} />
    </Suspense>
  );
}

async function Card({ searchParams }: Pick<PageProps<"/">, "searchParams">) {
  return <GreetingCard greeting={readGreeting(await searchParams)} />;
}
