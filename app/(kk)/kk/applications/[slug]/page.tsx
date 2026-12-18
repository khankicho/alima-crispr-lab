import type { Metadata } from "next";
import { DocPage, docParams, docTitle } from "@/lib/pages";

export const dynamicParams = false;

export function generateStaticParams() {
  return docParams("applications", "kk");
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  return { title: docTitle("applications", "kk", slug) };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <DocPage section="applications" locale="kk" slug={slug} />;
}
