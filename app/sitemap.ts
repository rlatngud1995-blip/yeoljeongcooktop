import type { MetadataRoute } from "next";
import { SERVICES } from "../lib/services";
import { GUIDES } from "../lib/guides";
import { REGIONS, districtPath } from "../lib/regions";
import { SITE_URL } from "../lib/site";

/** 내용을 크게 고친 날짜 — 페이지를 다시 손보면 이 날짜도 바꿔 주세요. */
const UPDATED = new Date("2026-12-02");

export default function sitemap(): MetadataRoute.Sitemap {
  const urls: MetadataRoute.Sitemap = [
    { url: SITE_URL, lastModified: UPDATED, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}/area`, lastModified: UPDATED, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_URL}/guide`, lastModified: UPDATED, changeFrequency: "monthly", priority: 0.7 },
  ];

  for (const s of SERVICES) {
    urls.push({ url: `${SITE_URL}/services/${s.slug}`, lastModified: UPDATED, changeFrequency: "weekly", priority: 0.9 });
  }
  for (const g of GUIDES) {
    urls.push({ url: `${SITE_URL}/guide/${g.slug}`, lastModified: UPDATED, changeFrequency: "monthly", priority: 0.8 });
  }
  for (const r of REGIONS) {
    urls.push({ url: `${SITE_URL}/area/${r.slug}`, lastModified: UPDATED, changeFrequency: "monthly", priority: 0.7 });
  }
  for (const s of SERVICES) {
    for (const r of REGIONS) {
      for (const d of r.districts) {
        urls.push({ url: `${SITE_URL}${districtPath(s.slug, r.slug, d)}`, lastModified: UPDATED, changeFrequency: "monthly", priority: 0.6 });
      }
    }
  }
  return urls;
}
