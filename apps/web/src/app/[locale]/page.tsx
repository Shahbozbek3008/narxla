import type { MasterSummary } from "@e-master/api";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { getApi } from "@/server/api";
import { requestTime } from "@/server/clock";
import { Faq } from "@/widgets/home/faq";
import { HomeCategories } from "@/widgets/home/home-categories";
import { HomeHero } from "@/widgets/home/home-hero";
import { HomeJobsMap } from "@/widgets/home/home-jobs-map";
import { HomeMasters } from "@/widgets/home/home-masters";
import { HowItWorks } from "@/widgets/home/how-it-works";
import { JoinCta } from "@/widgets/home/join-cta";
import { RoleCards } from "@/widgets/home/role-cards";
import { TrustGrid } from "@/widgets/home/trust-grid";

const HOME_MASTERS = 4;

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("meta");
  return { title: { absolute: t("title") }, description: t("description") };
}

export default async function HomePage() {
  const api = await getApi();
  const [masters, jobs] = await Promise.all([
    api.masters.list({}),
    api.jobs.list({}),
  ]);

  return (
    <div>
      {/* The best-rated master + the newest job make the hero scene real, clickable data. */}
      <HomeHero
        master={featuredMaster(masters.items)}
        job={jobs.items[0]}
        now={requestTime()}
      />
      <RoleCards />
      <HomeCategories />
      <HomeJobsMap jobs={jobs.items} />
      <HomeMasters masters={masters.items.slice(0, HOME_MASTERS)} />
      <HowItWorks />
      <TrustGrid />
      <JoinCta />
      <Faq />
    </div>
  );
}

function featuredMaster(masters: MasterSummary[]) {
  return [...masters].sort(
    (a, b) => (b.rating?.average ?? 0) - (a.rating?.average ?? 0),
  )[0];
}
