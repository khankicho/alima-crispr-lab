import { compile, run } from "@mdx-js/mdx";
import fs from "node:fs";
import matter from "gray-matter";
import * as runtime from "react/jsx-runtime";
import remarkFrontmatter from "remark-frontmatter";
import remarkGfm from "remark-gfm";
import { useMDXComponents as getMDXComponents } from "@/mdx-components";
import { docPath, type Locale, type Section } from "@/lib/content";

export async function loadDoc(section: Section, locale: Locale, slug: string) {
  const source = fs.readFileSync(docPath(section, locale, slug), "utf8");
  const { content: raw, data } = matter(source);
  // MDX does not accept HTML comments; keep <!-- NEEDS-SOURCE: ... --> markers working by converting them.
  const content = raw.replace(/<!--([\s\S]*?)-->/g, (_m, body: string) =>
    `{/*${body.replace(/\*\//g, "* /")}*/}`,
  );
  const compiled = await compile(content, {
    outputFormat: "function-body",
    remarkPlugins: [remarkFrontmatter, remarkGfm],
  });
  const { default: Content } = await run(String(compiled), {
    ...runtime,
    baseUrl: import.meta.url,
  });
  const components = getMDXComponents();
  return {
    data,
    Content: () => <Content components={components} />,
  };
}
