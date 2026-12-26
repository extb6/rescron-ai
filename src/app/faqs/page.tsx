import { Navbar } from "@/components/site/Navbar";
import { pageMetadata } from "@/lib/seo";
import { Footer } from "@/components/site/Footer";
import { FaqSection } from "@/components/site/FaqSection";
import { BlogSlider } from "@/components/site/BlogSlider";
import { CookieBanner } from "@/components/site/CookieBanner";
import { getSessionUser } from "@/lib/auth";
import { getPublicConfig, getNavSectors } from "@/lib/site-config";
import { getFaqs, getPublishedPosts } from "@/lib/blog";
import { JsonLd } from "@/components/site/JsonLd";
import { breadcrumbJsonLd, absoluteUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";
export const metadata = pageMetadata({
  title: "Frequently Asked Questions",
  description: "Comprehensive answers about accounts, deposits, withdrawals, plans, SpotGride Bots, Trade Portfolio, KYC, fund recovery, security, troubleshooting and new feature releases.",
  path: "/faqs",
  keywords: ["VornexChain FAQ", "withdrawal help", "KYC verification", "fund recovery", "account security"],
});

export default async function FaqsPage() {
  const [user, config, sectors, faqs, posts] = await Promise.all([
    getSessionUser().catch(() => null),
    getPublicConfig().catch(() => null),
    getNavSectors().catch(() => []),
    getFaqs({ limit: 300 }).catch(() => []),
    getPublishedPosts(10).catch(() => []),
  ]);

  return (
    <div className="min-h-screen bg-ink-950 text-white">
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "FAQs", path: "/faqs" },
          ]),
          {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            "@id": `${absoluteUrl("/faqs")}#faq`,
            mainEntity: faqs.slice(0, 120).map((f) => ({
              "@type": "Question",
              name: f.question,
              acceptedAnswer: { "@type": "Answer", text: f.answer },
            })),
          },
        ]}
      />
      <Navbar loggedIn={Boolean(user)} isAdmin={user?.role === "admin"} logo={config?.favicon || "/icon.png"} companyName={config?.companyName} sectors={sectors} />

      <section className="border-b border-white/[0.06] px-4 py-14 sm:px-6 sm:py-16">
        <div className="mx-auto max-w-4xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-vx-primary/25 bg-vx-primary/10 px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-vx-primary">
            Help centre
          </span>
          <h1 className="mt-4 text-3xl font-black tracking-tight text-white sm:text-5xl">
            Frequently asked <span className="bg-gradient-to-r from-vx-primary to-vx-accent bg-clip-text text-transparent">questions</span>
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-vx-mutedfg sm:text-base">
            Answers to every question about accounts, plans, the Trade Portfolio terminals, KYC verification, fund recovery, troubleshooting and new feature releases.
          </p>
        </div>
      </section>

      <FaqSection
        faqs={faqs}
        limit={300}
        filterable
        hideAllLink
        title="Browse all answers"
        subtitle="Search by keyword or category to find answers about accounts, deposits, withdrawals, plans, trade accounts, KYC, recovery, new features and troubleshooting. Can't find what you're looking for? Our live chat team is available 24/7."
      />

      <BlogSlider posts={posts} />
      <CookieBanner
        enabled={config?.cookies.enabled !== false}
        title={config?.cookies.title}
        message={config?.cookies.message}
        acceptLabel={config?.cookies.acceptLabel}
        declineLabel={config?.cookies.declineLabel}
        policyUrl={config?.cookies.policyUrl}
      />
      <Footer companyName={config?.companyName} logo={config?.favicon || "/icon.png"} description={config?.description} socials={config?.socials} email={config?.email} />
    </div>
  );
}
