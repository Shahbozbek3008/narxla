import type { MasterSummary } from "@e-master/api";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { getApi } from "@/server/api";
import { requestTime } from "@/server/clock";
import { readRegion } from "@/server/region";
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
  const [api, region] = await Promise.all([getApi(), readRegion()]);
  const [masters, jobs] = await Promise.all([
    api.masters.list({ region }),
    api.jobs.list({ region }),
  ]);
  // The hero scene is a showcase, not a listing: a region with no data yet borrows from the whole country.
  const [heroMasters, heroJobs] = await Promise.all([
    masters.items.length ? masters : api.masters.list({}),
    jobs.items.length ? jobs : api.jobs.list({}),
  ]);

  return (
    <div>
      {/* The best-rated master + the newest job make the hero scene real, clickable data. */}
      <HomeHero
        master={featuredMaster(heroMasters.items)}
        job={heroJobs.items[0]}
        now={requestTime()}
      />
      <RoleCards />
      <HomeCategories />
      <HomeJobsMap jobs={jobs.items} now={requestTime()} />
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
