import { createFileRoute } from "@tanstack/react-router";
import { Features } from "@/components/landing/Features";
import { FinalCta, SiteFooter } from "@/components/landing/FinalCta";
import { Hero } from "@/components/landing/Hero";
import { HowItWorks } from "@/components/landing/HowItWorks";
import { SectionsBackdrop } from "@/components/landing/SectionsBackdrop";
import { SiteNav } from "@/components/landing/SiteNav";
import { Story } from "@/components/landing/Story";

const TITLE = "Everpine — Make this Christmas unforgettable";
const DESCRIPTION =
  "Create a Christmas tree filled with love, memories, and wishes from the people who matter most. Share it, and collect their ornaments and messages.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <div className="landing">
      <SiteNav />
      <main>
        <Hero />
        <SectionsBackdrop>
          <HowItWorks />
          <Features />
          <Story />
        </SectionsBackdrop>
        <FinalCta />
      </main>
      <SiteFooter />
    </div>
  );
}
