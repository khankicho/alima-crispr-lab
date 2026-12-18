import type { Metadata } from "next";
import { ReferencesFilterPage } from "@/lib/references-page";
import { referenceYears, verifiedReferences } from "@/lib/references";

export const dynamicParams = false;

export function generateStaticParams() {
  const refs = verifiedReferences();
  const values = referenceYears(refs).map(String);
  return values.length > 0 ? values.map((v) => ({ year: v })) : [{ year: "__none__" }];
}

export async function generateMetadata({ params }: { params: Promise<{ year: string }> }): Promise<Metadata> {
  const { year } = await params;
  return { title: year };
}

export default async function Page({ params }: { params: Promise<{ year: string }> }) {
  const { year } = await params;
  return <ReferencesFilterPage locale="en" kind="year" value={year} />;
}
