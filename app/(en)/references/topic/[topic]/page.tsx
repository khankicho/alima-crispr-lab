import type { Metadata } from "next";
import { ReferencesFilterPage, topicLabel } from "@/lib/references-page";
import { referenceTopics, verifiedReferences } from "@/lib/references";

export const dynamicParams = false;

export function generateStaticParams() {
  const refs = verifiedReferences();
  const values = referenceTopics(refs);
  return values.length > 0 ? values.map((v) => ({ topic: v })) : [{ topic: "__none__" }];
}

export async function generateMetadata({ params }: { params: Promise<{ topic: string }> }): Promise<Metadata> {
  const { topic } = await params;
  return { title: topicLabel(topic, "en") };
}

export default async function Page({ params }: { params: Promise<{ topic: string }> }) {
  const { topic } = await params;
  return <ReferencesFilterPage locale="en" kind="topic" value={topic} />;
}
