import type { Metadata } from "next";
import Link from "next/link";
import { GUIDES } from "../../lib/guides";
import { COMPANY, SITE_URL } from "../../lib/site";
import { CallBar, Crumbs, CtaBox, SubFooter, SubHeader } from "../../components/Chrome";

export const metadata: Metadata = {
  title: { absolute: `쿡탑·인덕션·가스레인지 교체 가이드 | ${COMPANY}` },
  description: "쿡탑 타공 치수 재는 법, 가스레인지에서 인덕션으로 바꿀 때 확인할 것, 빌트인 쿡탑 교체 순서 등 교체 전에 알아두면 좋은 내용.",
  alternates: { canonical: `${SITE_URL}/guide` },
};

export default function GuideIndex() {
  return (
    <main>
      <SubHeader />
      <section className="page-hero">
        <div className="wrap">
          <Crumbs items={[{ name: "가이드" }]} />
          <h1 style={{ marginTop: 18 }}>
            교체 전에 읽어 보세요
            <small>쿡탑 · 인덕션 · 가스레인지 가이드</small>
          </h1>
        </div>
      </section>
      <div className="wrap">
        <section className="block">
          <div className="svc-list">
            {GUIDES.map((g) => (
              <Link key={g.slug} href={`/guide/${g.slug}`}>
                <strong>{g.title}</strong>
                <span>{g.description}</span>
              </Link>
            ))}
          </div>
        </section>
        <CtaBox />
      </div>
      <SubFooter />
      <CallBar />
    </main>
  );
}
