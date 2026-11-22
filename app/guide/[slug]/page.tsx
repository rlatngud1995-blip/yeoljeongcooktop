import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { GUIDES, GUIDE_MAP } from "../../../lib/guides";
import { SERVICE_MAP } from "../../../lib/services";
import { COMPANY, LOGO_IMAGE, SITE_URL } from "../../../lib/site";
import { CallBar, Crumbs, CtaBox, JsonLd, SubFooter, SubHeader } from "../../../components/Chrome";

export const dynamicParams = false;

export function generateStaticParams() {
  return GUIDES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const g = GUIDE_MAP[slug];
  if (!g) return {};
  const url = `${SITE_URL}/guide/${g.slug}`;
  return {
    title: { absolute: `${g.title} | ${COMPANY}` },
    description: g.description,
    keywords: g.keywords,
    alternates: { canonical: url },
    openGraph: { type: "article", url, title: g.title, description: g.description },
  };
}

export default async function GuidePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const g = GUIDE_MAP[slug];
  if (!g) notFound();

  const articleLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: g.title,
    description: g.description,
    mainEntityOfPage: `${SITE_URL}/guide/${g.slug}`,
    author: { "@type": "Organization", name: COMPANY },
    publisher: { "@type": "Organization", name: COMPANY, logo: { "@type": "ImageObject", url: `${SITE_URL}${LOGO_IMAGE}` } },
  };

  return (
    <main>
      <SubHeader />
      <section className="page-hero">
        <div className="wrap">
          <Crumbs items={[{ name: "가이드", href: "/guide" }, { name: g.title }]} />
          <h1 style={{ marginTop: 18 }}>{g.title}</h1>
          <p className="lead">{g.description}</p>
        </div>
      </section>
      <div className="wrap">
        <article className="block">
          {g.sections.map((sec) => (
            <div className="card" key={sec.h}>
              <h2>{sec.h}</h2>
              {sec.p.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
              {sec.list && (
                <ul>
                  {sec.list.map((li) => (
                    <li key={li}>{li}</li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </article>
        <section className="block">
          <h2>관련 서비스</h2>
          <div className="svc-list">
            {g.services.map((s) => (
              <Link key={s} href={`/services/${s}`}>
                <strong>{SERVICE_MAP[s].name}</strong>
                <span>{SERVICE_MAP[s].keywords.slice(1, 3).join(" · ")}</span>
              </Link>
            ))}
          </div>
        </section>
        <CtaBox />
      </div>
      <SubFooter />
      <CallBar />
      <JsonLd data={articleLd} />
    </main>
  );
}
