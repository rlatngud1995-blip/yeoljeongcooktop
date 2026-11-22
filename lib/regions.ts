import { nationwideRegions } from "../app/data/regions";
import { LOCAL, type LocalInfo } from "./local";

export type Region = { slug: string; name: string; districts: readonly string[] };

export const REGIONS: Region[] = nationwideRegions as unknown as Region[];

export const REGION_FULL: Record<string, string> = {
  seoul: "서울특별시",
  gyeonggi: "경기도",
  incheon: "인천광역시",
  busan: "부산광역시",
  daegu: "대구광역시",
  gwangju: "광주광역시",
  daejeon: "대전광역시",
  ulsan: "울산광역시",
  sejong: "세종특별자치시",
  gangwon: "강원특별자치도",
  chungbuk: "충청북도",
  chungnam: "충청남도",
  jeonbuk: "전북특별자치도",
  jeonnam: "전라남도",
  gyeongbuk: "경상북도",
  gyeongnam: "경상남도",
  jeju: "제주특별자치도",
};

export function safeDecode(v: string) {
  try {
    return decodeURIComponent(v);
  } catch {
    return v;
  }
}

export function findRegion(slug: string) {
  return REGIONS.find((r) => r.slug === slug) ?? null;
}

export function findDistrict(regionSlug: string, district: string) {
  const region = findRegion(regionSlug);
  if (!region) return null;
  const name = safeDecode(district);
  if (!region.districts.includes(name)) return null;
  return { region, district: name, local: getLocal(regionSlug, name) };
}

export function getLocal(regionSlug: string, district: string): LocalInfo {
  return (
    LOCAL[`${regionSlug}/${district}`] ?? [district, district, district, `${district} 지역 아파트와 주택 주방의 쿡탑 교체를 상담합니다.`]
  );
}

/** 같은 시·도 안에서 목록상 가까운 시·군·구 */
export function nearbyDistricts(region: Region, district: string, count = 6) {
  const list = region.districts;
  const i = list.indexOf(district);
  const out: string[] = [];
  for (let step = 1; out.length < count && step < list.length; step++) {
    if (i + step < list.length) out.push(list[i + step]);
    if (out.length < count && i - step >= 0) out.push(list[i - step]);
  }
  return out;
}

export function districtPath(service: string, regionSlug: string, district: string) {
  return `/services/${service}/${regionSlug}/${encodeURIComponent(district)}`;
}
