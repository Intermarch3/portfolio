import { BlogList } from "@/components/BlogList";
import { Contact } from "@/components/Contact";
import { Hero } from "@/components/Hero";
import { LedgerList } from "@/components/LedgerList";
import { LedgerMotion } from "@/components/LedgerMotion";
import { getPosts } from "@/lib/blog";
import { experience, work } from "@/lib/content";

export default function Home() {
  return (
    <>
      <main id="top">
        <Hero />
        <div className="sheet">
          <LedgerList ledger={work} />
          <LedgerList ledger={experience} />
          <BlogList posts={getPosts()} />
          <Contact />
        </div>
      </main>
      <LedgerMotion />
    </>
  );
}
