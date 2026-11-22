import { COMPANY } from "./site";
import type { Service, Faq } from "./services";
import type { Region } from "./regions";
import type { LocalInfo } from "./local";

/* =====================================
   지역 페이지 문구 생성기
   같은 지역·서비스면 항상 같은 결과가 나오고,
   지역·서비스가 다르면 제목·설명·본문 조합이 달라집니다.
===================================== */

function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function pick<T>(arr: readonly T[], seed: number, count: number): T[] {
  const n = arr.length;
  const out: T[] = [];
  // n 과 서로소인 간격으로 건너뛰며 고르면 겹치지 않습니다.
  let stride = (seed % (n - 1)) + 1;
  while (gcd(stride, n) !== 1) stride++;
  for (let i = 0; i < Math.min(count, n); i++) out.push(arr[(seed + i * stride) % n]);
  return out;
}

function gcd(a: number, b: number): number {
  return b === 0 ? a : gcd(b, a % b);
}

export type DistrictContent = {
  title: string;
  description: string;
  h1: string;
  h1Sub: string;
  lead: string;
  localNote: string;
  situations: string[];
  checklist: string[];
  faq: Faq[];
  keywordLine: string[];
};

export function districtContent(service: Service, region: Region, district: string, local: LocalInfo): DistrictContent {
  const seed = hash(`${service.slug}|${region.slug}|${district}`);
  const [d1, d2, d3, note] = local;
  const dongs = [d1, d2, d3];
  const fill = (t: string, dong = d1) => t.replaceAll("{d}", district).replaceAll("{dong}", dong);

  const sub = service.titleSubs[seed % service.titleSubs.length];
  const hook = service.descHooks[(seed >>> 3) % service.descHooks.length];
  const intro = service.intro[(seed >>> 5) % service.intro.length];

  const situations = pick(service.situations, seed >>> 7, 3).map((t, i) => fill(t, dongs[i]));
  const checklist = pick(service.checklist, seed >>> 9, 4);
  const faq = pick(service.faq, seed >>> 11, 3);
  const keywordLine = pick(service.keywords, seed >>> 13, 4).map((k) => `${district} ${k}`);

  return {
    title: `${region.name} ${district} ${service.name} · ${sub} | ${COMPANY}`,
    description: `${region.name} ${district}(${dongs.join("·")}) ${service.name} 출장 상담. ${hook} 사진을 문자로 보내 주시면 먼저 확인해 드립니다.`,
    h1: `${district} ${service.name}`,
    h1Sub: sub,
    lead: fill(intro),
    localNote: note,
    situations,
    checklist,
    faq,
    keywordLine,
  };
}
