import Link from "next/link";
import { COMPANY, PHONE, PHONE_DISPLAY, SITE_URL, smsHref } from "../lib/site";
import { SERVICES } from "../lib/services";
import { GUIDES } from "../lib/guides";

/* =====================================
   하위 페이지 공통 머리·꼬리·하단 전화 버튼
===================================== */

export function SubHeader() {
  return (
    <header className="sub-header">
      <div className="sub-header-inner">
        <Link href="/" className="sub-logo">
          🔥 {COMPANY}
        </Link>
        <nav className="sub-nav" aria-label="주요 메뉴">
          <Link href="/#services">서비스</Link>
          <Link href="/area">출장지역</Link>
          <Link href="/guide">가이드</Link>
          <a href={`tel:${PHONE}`} className="sub-call">
            ☎ 전화상담
          </a>
        </nav>
      </div>
    </header>
  );
}

export function Crumbs({ items }: { items: { name: string; href?: string }[] }) {
  const all = [{ name: "홈", href: "/" }, ...items];
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: all.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      ...(it.href ? { item: `${SITE_URL}${it.href}` } : {}),
    })),
  };
  return (
    <>
      <nav className="crumbs" aria-label="현재 위치">
        {all.map((it, i) => (
          <span key={i}>
            {it.href && i < all.length - 1 ? <Link href={it.href}>{it.name}</Link> : it.name}
            {i < all.length - 1 ? " ›" : ""}
          </span>
        ))}
      </nav>
      <JsonLd data={jsonLd} />
    </>
  );
}

export function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />;
}

export function ContactButtons({ smsExtra = "" }: { smsExtra?: string }) {
  return (
    <div className="btn-row">
      <a href={`tel:${PHONE}`} className="btn btn-call">
        ☎ {PHONE_DISPLAY}
      </a>
      <a href={smsHref(smsExtra)} className="btn btn-sms">
        📷 문자로 사진 견적
      </a>
    </div>
  );
}

export function CtaBox({ smsExtra = "" }: { smsExtra?: string }) {
  return (
    <section className="cta-box">
      <h2>사진 세 장이면 먼저 확인해 드려요</h2>
      <p>기존 제품 정면, 상판 전체, 하부장 안쪽 사진과 교체할 제품 모델명을 문자로 보내 주세요. 새 제품이 그대로 들어가는지, 타공이 필요한지 방문 전에 안내해 드립니다.</p>
      <ContactButtons smsExtra={smsExtra} />
    </section>
  );
}

export function SubFooter() {
  return (
    <footer className="sub-footer">
      <div className="wrap">
        <strong>🔥 {COMPANY}</strong>
        <p>전국 빌트인 쿡탑 · 쿡탑 · 인덕션 · 가스레인지 교체와 주방 상판 타공</p>
        <p>
          {SERVICES.map((s) => (
            <Link key={s.slug} href={`/services/${s.slug}`}>
              {s.name}
            </Link>
          ))}
        </p>
        <p>
          {GUIDES.map((g) => (
            <Link key={g.slug} href={`/guide/${g.slug}`}>
              {g.title.split(" (")[0]}
            </Link>
          ))}
        </p>
        <p>전화상담 {PHONE_DISPLAY}</p>
        <p>© {new Date().getFullYear()} {COMPANY}</p>
      </div>
    </footer>
  );
}

export function CallBar({ smsExtra = "" }: { smsExtra?: string }) {
  return (
    <div className="call-bar">
      <a href={`tel:${PHONE}`} className="c1">
        ☎ 전화상담
      </a>
      <a href={smsHref(smsExtra)} className="c2">
        📷 사진 견적
      </a>
    </div>
  );
}
