import type { Metadata } from "next";
import Link from "next/link";
import { REGIONS, REGION_FULL } from "../../lib/regions";
import { COMPANY, SITE_URL } from "../../lib/site";
import { CallBar, ContactButtons, Crumbs, CtaBox, SubFooter, SubHeader } from "../../components/Chrome";

export const metadata: Metadata = {
  title: { absolute: `전국 출장지역 — 쿡탑·인덕션·가스레인지 교체 | ${COMPANY}` },
  description: "서울·경기·인천부터 제주까지 전국 17개 시·도 시·군·구별 쿡탑 교체, 인덕션 교체, 가스레인지 교체, 상판 타공 출장 안내.",
  alternates: { canonical: `${SITE_URL}/area` },
};

export default function AreaIndex() {
  return (
    <main>
      <SubHeader />
      <section className="page-hero">
        <div className="wrap">
          <Crumbs items={[{ name: "출장지역" }]} />
          <h1 style={{ marginTop: 18 }}>
            전국 출장지역
            <small>17개 시·도 시·군·구별 안내</small>
          </h1>
          <ContactButtons />
        </div>
      </section>
      <div className="wrap">
        <section className="block">
          {REGIONS.map((r) => (
            <div className="region-card" key={r.slug}>
              <h3>
                <Link href={`/area/${r.slug}`}>
                  {REGION_FULL[r.slug]} ({r.districts.length})
                </Link>
              </h3>
              <p className="meta">{r.districts.join(" · ")}</p>
            </div>
          ))}
        </section>
        <CtaBox />
      </div>
      <SubFooter />
      <CallBar />
    </main>
  );
}
