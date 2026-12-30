import type { Metadata } from "next";
import { Suspense } from "react";
import { GreetingCard } from "@/components/greeting/greeting-card";
import { readCompany, readGreeting } from "@/lib/greeting";

type Props = PageProps<"/[company]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const company = readCompany((await params).company);
  return {
    title: `Happy New Year 2027, ${company}`,
    robots: { index: false },
  };
}

export default function CompanyPage(props: Props) {
  return (
    <Suspense>
      <Card {...props} />
    </Suspense>
  );
}

async function Card({ params, searchParams }: Props) {
  const to = readCompany((await params).company);
  return <GreetingCard greeting={{ ...readGreeting(await searchParams), to }} />;
}
