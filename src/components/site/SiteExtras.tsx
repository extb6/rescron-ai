import { getPublicConfig } from "@/lib/site-config";
import { getFaqs, getPublishedPosts } from "@/lib/blog";
import { FaqSection } from "./FaqSection";
import { BlogSlider } from "./BlogSlider";
import { CookieBanner } from "./CookieBanner";

/**
 * Shared public-page extras: FAQ accordion, infinite blog slider and cookie banner.
 * Rendered directly above the footer on every public page.
 */
export async function SiteExtras({ showFaq = true }: { showFaq?: boolean }) {
  const [config, faqs, posts] = await Promise.all([
    getPublicConfig().catch(() => null),
    showFaq ? getFaqs({ siteOnly: true, limit: 8 }).catch(() => []) : Promise.resolve([]),
    getPublishedPosts(10).catch(() => []),
  ]);

  return (
    <>
      {showFaq && faqs.length > 0 && <FaqSection faqs={faqs} />}
      <BlogSlider posts={posts} />
      <CookieBanner
        enabled={config?.cookies.enabled !== false}
        title={config?.cookies.title}
        message={config?.cookies.message}
        acceptLabel={config?.cookies.acceptLabel}
        declineLabel={config?.cookies.declineLabel}
        policyUrl={config?.cookies.policyUrl}
      />
    </>
  );
}
