import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PostView } from "@/components/PostView";
import { getPost, getPosts } from "@/lib/blog";
import { site } from "@/lib/content";

// Only the folders found in public/blog/ exist; anything else is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return getPosts().map((post) => ({ slug: post.slug }));
}

export async function generateMetadata(props: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const post = await getPost(slug);
  if (!post) return {};
  const description = post.summary ?? site.description;
  return {
    title: post.title,
    description,
    openGraph: {
      type: "article",
      title: post.title,
      description,
      publishedTime: post.date,
      tags: post.tag.split(", "),
      url: `/blog/${post.slug}`,
    },
    twitter: { card: "summary_large_image", title: post.title, description },
  };
}

export default async function BlogPost(props: PageProps<"/blog/[slug]">) {
  const { slug } = await props.params;
  const post = await getPost(slug);
  if (!post) notFound();
  return (
    <main id="top">
      <PostView post={post} />
    </main>
  );
}
