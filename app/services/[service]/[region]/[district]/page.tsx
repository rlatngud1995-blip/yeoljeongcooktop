import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SERVICES, SERVICE_MAP } from "../../../../../lib/services";
import { GUIDE_MAP } from "../../../../../lib/guides";
import { REGION_FULL, districtPath, findDistrict, nearbyDistricts } from "../../../../../lib/regions";
import { districtContent } from "../../../../../lib/content";
import { COMPANY, PHONE, SITE_URL } from "../../../../../lib/site";
import { CallBar, ContactButtons, Crumbs, CtaBox, JsonLd, SubFooter, SubHeader } from "../../../../../components/Chrome";

type Params = Promise<{ service: string; region: string; district: string }>;

// 한글 시·군·구 주소라 빌드 때 미리 만들지 않고, 처음 요청될 때 만든 뒤 하루 동안 저장해 둡니다.
export const revalidate = 86400;

function load(service: string, region: string, district: string) {
  const s = SERVICE_MAP[service];
  const found = findDistrict(region, district);
  if (!s || !found) return null;
  return { s, ...found, c: districtContent(s, found.region, found.district, found.local) };
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const p = await params;
  const data = load(p.service, p.region, p.district);
  if (!data) return {};
  const { s, region, district, c } = data;
  const url = `${SITE_URL}${districtPath(s.slug, region.slug, district)}`;
  return {
    title: { absolute: c.title },
    description: c.description,
    keywords: c.keywordLine,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      url,
      title: c.title,
      description: c.description,
      images: [{ url: s.photo.src, alt: `${district} ${s.name} - ${s.photo.alt}` }],
    },
  };
}

export default async function DistrictPage({ params }: { params: Params }) {
  const p = await params;
  const data = load(p.service, p.region, p.district);
  if (!data) notFound();
  const { s, region, district, local, c } = data;
  const fullRegion = `${region.name} ${district}`;
  const sms = `지역: ${fullRegion}\n서비스: ${s.name}`;
  const nearby = nearbyDistricts(region, district);
  const url = `${SITE_URL}${districtPath(s.slug, region.slug, district)}`;

  const serviceLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: `${fullRegion} ${s.name}`,
    serviceType: s.name,
    description: c.description,
    url,
    areaServed: {
      "@type": "AdministrativeArea",
      name: `${REGION_FULL[region.slug] ?? region.name} ${district}`,
    },
    provider: { "@type": "HomeAndConstructionBusiness", name: COMPANY, telephone: PHONE, "@id": `${SITE_URL}/#business` },
  };
  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: c.faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };

  const localBlock = (
    <section className="block" key="local">
      <div className="card">
        <span className="eyebrow">LOCAL</span>
        <h2>{c.localTitle}</h2>
        {c.localParas.map((t) => (
          <p key={t}>{t}</p>
        ))}
        <div className="chips">
          {c.keywordLine.map((k) => (
            <span key={k}>{k}</span>
          ))}
        </div>
      </div>
    </section>
  );
  const situBlock = (
    <section className="block" key="situ">
      <div className="card">
        <h2>{c.situTitle}</h2>
        <ul>
          {c.situations.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      </div>
    </section>
  );
  const checkBlock = (
    <section className="block" key="check">
      <div className="card">
        <h2>{c.checkTitle}</h2>
        <ol>
          {c.checklist.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ol>
        <p style={{ marginTop: 12 }}>
          작업 순서와 비용이 달라지는 요인은 <Link href={`/services/${s.slug}`}>{s.name} 안내</Link>에 정리해 두었습니다.
        </p>
      </div>
    </section>
  );
  const blocks = [
    [localBlock, situBlock, checkBlock],
    [situBlock, localBlock, checkBlock],
    [localBlock, checkBlock, situBlock],
  ][c.order];

  return (
    <main>
      <SubHeader />
      <section className="page-hero">
        <div className="wrap">
          <Crumbs
            items={[
              { name: s.name, href: `/services/${s.slug}` },
              { name: region.name, href: `/area/${region.slug}` },
              { name: district },
            ]}
          />
          <div className="page-hero-img">
            <img src={s.photo.src} alt={`${district} ${s.name} - ${s.photo.alt}`} />
          </div>
          <span className="badge">{fullRegion} 출장 상담</span>
          <p className="local-note">{c.localNote}</p>
          <h1>
            {c.h1}
            <small>{c.h1Sub}</small>
          </h1>
          <p className="lead">{c.lead}</p>
          <ContactButtons smsExtra={sms} />
        </div>
      </section>

      <div className="wrap">
        <section className="block">
          <div className="card">
            <span className="eyebrow">SUMMARY</span>
            <h2>
              {district} {s.name} 한눈에 보기
            </h2>
            <dl className="summary-list">
              {c.summary.map((it) => (
                <div key={it.k}>
                  <dt>{it.k}</dt>
                  <dd>{it.v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {blocks}

        <section className="block faq">
          <span className="eyebrow">FAQ</span>
          <h2>{district} {s.name} 자주 묻는 질문</h2>
          {c.faq.map((f) => (
            <details key={f.q}>
              <summary>{f.q}</summary>
              <p>{f.a}</p>
            </details>
          ))}
        </section>

        <section className="block">
          <h2>{district} 다른 시공</h2>
          <div className="svc-list">
            {SERVICES.filter((o) => o.slug !== s.slug).map((o) => (
              <Link key={o.slug} href={districtPath(o.slug, region.slug, district)}>
                <strong>
                  {district} {o.name}
                </strong>
                <span>{o.keywords.slice(1, 3).join(" · ")}</span>
              </Link>
            ))}
          </div>
        </section>

        <section className="block">
          <h2>
            {region.name} 인근 {s.name}
          </h2>
          <div className="link-grid">
            {nearby.map((d) => (
              <Link key={d} href={districtPath(s.slug, region.slug, d)}>
                {d}
              </Link>
            ))}
            <Link href={`/area/${region.slug}`}>{region.name} 전체</Link>
          </div>
        </section>

        <section className="block">
          <h2>도움이 되는 글</h2>
          <div className="svc-list">
            {s.guides.map((g) => (
              <Link key={g} href={`/guide/${g}`}>
                <strong>{GUIDE_MAP[g].title}</strong>
                <span>{GUIDE_MAP[g].description.slice(0, 60)}…</span>
              </Link>
            ))}
          </div>
        </section>

        <CtaBox smsExtra={sms} />
      </div>

      <SubFooter />
      <CallBar smsExtra={sms} />
      <JsonLd data={serviceLd} />
      <JsonLd data={faqLd} />
    </main>
  );
}
