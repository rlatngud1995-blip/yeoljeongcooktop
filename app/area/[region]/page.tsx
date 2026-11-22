import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SERVICES } from "../../../lib/services";
import { REGIONS, REGION_FULL, districtPath, findRegion, getLocal } from "../../../lib/regions";
import { COMPANY, SITE_URL } from "../../../lib/site";
import { CallBar, ContactButtons, Crumbs, CtaBox, SubFooter, SubHeader } from "../../../components/Chrome";

export const dynamicParams = false;

export function generateStaticParams() {
  return REGIONS.map((r) => ({ region: r.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ region: string }> }): Promise<Metadata> {
  const { region } = await params;
  const r = findRegion(region);
  if (!r) return {};
  const title = `${r.name} 쿡탑교체·인덕션교체·가스레인지교체 출장 (${r.districts.length}개 시군구) | ${COMPANY}`;
  const url = `${SITE_URL}/area/${r.slug}`;
  return {
    title: { absolute: title },
    description: `${REGION_FULL[r.slug]} ${r.districts.slice(0, 5).join("·")} 등 ${r.districts.length}개 시·군·구 빌트인 쿡탑, 쿡탑, 인덕션, 가스레인지 교체와 상판 타공 출장 상담.`,
    alternates: { canonical: url },
    openGraph: { type: "website", url, title },
  };
}

export default async function AreaPage({ params }: { params: Promise<{ region: string }> }) {
  const { region } = await params;
  const r = findRegion(region);
  if (!r) notFound();

  return (
    <main>
      <SubHeader />
      <section className="page-hero">
        <div className="wrap">
          <Crumbs items={[{ name: "출장지역", href: "/area" }, { name: r.name }]} />
          <span className="badge" style={{ marginTop: 18 }}>
            {REGION_FULL[r.slug]} 출장
          </span>
          <h1>
            {r.name} 쿡탑 교체 출장
            <small>빌트인 쿡탑 · 인덕션 · 가스레인지 · 상판 타공</small>
          </h1>
          <p className="lead">
            {REGION_FULL[r.slug]} {r.districts.length}개 시·군·구에서 쿡탑·인덕션·가스레인지 교체와 상판 타공을 상담합니다. 아래에서 동네와 필요한 작업을 골라 보세요.
          </p>
          <ContactButtons smsExtra={`지역: ${r.name}`} />
        </div>
      </section>

      <div className="wrap">
        <section className="block">
          {r.districts.map((d) => {
            const [a, b, c, note] = getLocal(r.slug, d);
            return (
              <div className="region-card" key={d}>
                <h3>
                  {r.name} {d}
                </h3>
                <p className="meta">
                  {a} · {b} · {c} — {note}
                </p>
                <div className="link-grid">
                  {SERVICES.map((s) => (
                    <Link key={s.slug} href={districtPath(s.slug, r.slug, d)}>
                      {s.menu}
                    </Link>
                  ))}
                </div>
              </div>
            );
          })}
        </section>

        <section className="block">
          <h2>다른 지역</h2>
          <div className="link-grid">
            {REGIONS.filter((o) => o.slug !== r.slug).map((o) => (
              <Link key={o.slug} href={`/area/${o.slug}`}>
                {o.name}
              </Link>
            ))}
          </div>
        </section>

        <CtaBox smsExtra={`지역: ${r.name}`} />
      </div>
      <SubFooter />
      <CallBar smsExtra={`지역: ${r.name}`} />
    </main>
  );
}
