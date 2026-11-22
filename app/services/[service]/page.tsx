import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SERVICES, SERVICE_MAP } from "../../../lib/services";
import { GUIDE_MAP } from "../../../lib/guides";
import { REGIONS, districtPath } from "../../../lib/regions";
import { COMPANY, PHONE, SITE_URL } from "../../../lib/site";
import { CallBar, ContactButtons, Crumbs, CtaBox, JsonLd, SubFooter, SubHeader } from "../../../components/Chrome";

export const dynamicParams = false;

export function generateStaticParams() {
  return SERVICES.map((s) => ({ service: s.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ service: string }> }): Promise<Metadata> {
  const { service } = await params;
  const s = SERVICE_MAP[service];
  if (!s) return {};
  const url = `${SITE_URL}/services/${s.slug}`;
  const title = `${s.name} 전국 출장 · ${s.keywords[1]} · ${s.keywords[2]} | ${COMPANY}`;
  return {
    title: { absolute: title },
    description: `${s.summary} 사진으로 먼저 확인해 드립니다.`,
    keywords: s.keywords,
    alternates: { canonical: url },
    openGraph: { type: "website", url, title, description: s.summary, images: [{ url: s.photo.src, alt: s.photo.alt }] },
  };
}

export default async function ServicePage({ params }: { params: Promise<{ service: string }> }) {
  const { service } = await params;
  const s = SERVICE_MAP[service];
  if (!s) notFound();

  const serviceLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: s.name,
    serviceType: s.name,
    description: s.summary,
    url: `${SITE_URL}/services/${s.slug}`,
    areaServed: { "@type": "Country", name: "대한민국" },
    provider: { "@type": "HomeAndConstructionBusiness", name: COMPANY, telephone: PHONE, "@id": `${SITE_URL}/#business` },
  };
  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: s.faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };

  return (
    <main>
      <SubHeader />
      <section className="page-hero">
        <div className="wrap">
          <Crumbs items={[{ name: s.name }]} />
          <div className="page-hero-img">
            <img src={s.photo.src} alt={s.photo.alt} />
          </div>
          <span className="badge">전국 출장 · 사진 상담</span>
          <h1>
            {s.name}
            <small>{s.keywords.slice(1, 4).join(" · ")}</small>
          </h1>
          <p className="lead">{s.summary}</p>
          <ContactButtons smsExtra={`서비스: ${s.name}`} />
        </div>
      </section>

      <div className="wrap">
        <section className="block">
          <div className="card">
            <span className="eyebrow">ABOUT</span>
            <h2>{s.name}, 이렇게 진행합니다</h2>
            {s.hubBody.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
        </section>

        <section className="block">
          <span className="eyebrow">PROCESS</span>
          <h2>{s.name} 작업 순서</h2>
          <div className="steps">
            {s.process.map((st, i) => (
              <div className="step" key={st.t}>
                <b>{String(i + 1).padStart(2, "0")}</b>
                <h3>{st.t}</h3>
                <p>{st.d}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="block two">
          <div className="card">
            <h2>비용이 달라지는 요인</h2>
            <ul>
              {s.costFactors.map((c) => (
                <li key={c.t}>
                  <strong>{c.t}</strong> — {c.d}
                </li>
              ))}
            </ul>
          </div>
          <div className="card">
            <h2>상담 전 준비해 주세요</h2>
            <ol>
              {s.checklist.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ol>
          </div>
        </section>

        <section className="block">
          <span className="eyebrow">PHOTO</span>
          <h2>시공 사진</h2>
          <div className="gallery">
            {[s.photo, s.photo2].map((p) => (
              <figure key={p.src}>
                <img src={p.src} alt={p.alt} loading="lazy" />
                <figcaption>{p.alt}</figcaption>
              </figure>
            ))}
          </div>
        </section>

        <section className="block faq">
          <span className="eyebrow">FAQ</span>
          <h2>{s.name} 자주 묻는 질문</h2>
          {s.faq.map((f) => (
            <details key={f.q}>
              <summary>{f.q}</summary>
              <p>{f.a}</p>
            </details>
          ))}
        </section>

        <section className="block">
          <h2>함께 보면 좋은 글</h2>
          <div className="svc-list">
            {s.guides.map((g) => (
              <Link key={g} href={`/guide/${g}`}>
                <strong>{GUIDE_MAP[g].title}</strong>
                <span>{GUIDE_MAP[g].description.slice(0, 60)}…</span>
              </Link>
            ))}
          </div>
        </section>

        <section className="block">
          <span className="eyebrow">NATIONWIDE</span>
          <h2>지역별 {s.name}</h2>
          <p>시·군·구를 누르면 그 지역 {s.name} 안내 페이지로 이동합니다.</p>
          {REGIONS.map((r) => (
            <div className="region-card" key={r.slug}>
              <h3>
                <Link href={`/area/${r.slug}`}>{r.name}</Link>
              </h3>
              <div className="link-grid">
                {r.districts.map((d) => (
                  <Link key={d} href={districtPath(s.slug, r.slug, d)}>
                    {d}
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </section>

        <section className="block">
          <h2>다른 서비스</h2>
          <div className="svc-list">
            {SERVICES.filter((o) => o.slug !== s.slug).map((o) => (
              <Link key={o.slug} href={`/services/${o.slug}`}>
                <strong>{o.name}</strong>
                <span>{o.keywords.slice(1, 3).join(" · ")}</span>
              </Link>
            ))}
          </div>
        </section>

        <CtaBox smsExtra={`서비스: ${s.name}`} />
      </div>

      <SubFooter />
      <CallBar smsExtra={`서비스: ${s.name}`} />
      <JsonLd data={serviceLd} />
      <JsonLd data={faqLd} />
    </main>
  );
}
