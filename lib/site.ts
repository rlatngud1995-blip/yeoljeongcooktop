/* =====================================
   열정쿡탑 기본 정보 — 여기만 고치면 사이트 전체에 반영됩니다.
===================================== */

export const SITE_URL = "https://www.yeoljeongcooktop.com";
export const COMPANY = "열정쿡탑";
export const PHONE = "01094134686";
export const PHONE_DISPLAY = "010-9413-4686";
export const LOGO_IMAGE = "/4B9CECF0-6F95-44F2-8A80-8D754551CD89.png";

/** 문자로 사진 보내기 버튼에 미리 채워지는 내용 */
export const SMS_BODY =
  "[열정쿡탑 사진 견적]\n지역(동까지):\n교체할 제품(쿡탑/인덕션/가스레인지):\n기존 제품 모델명:\n※ 기존 제품 정면 사진, 상판 사진, 하부장 안쪽 사진을 함께 보내주세요.";

export function smsHref(extra = "") {
  const body = extra ? `${SMS_BODY}\n${extra}` : SMS_BODY;
  return `sms:${PHONE}?&body=${encodeURIComponent(body)}`;
}

/** 사이트 전체 대표 키워드 (네이버에서 실제로 많이 찾는 표현 위주) */
export const SITE_KEYWORDS = [
  "열정쿡탑",
  "쿡탑교체",
  "빌트인쿡탑교체",
  "가스쿡탑교체",
  "인덕션교체",
  "인덕션설치",
  "전기레인지교체",
  "하이라이트교체",
  "가스레인지교체",
  "가스레인지설치",
  "빌트인가스레인지교체",
  "하이브리드쿡탑",
  "쿡탑타공",
  "인덕션타공",
  "상판타공",
  "가스구멍타공",
  "가스레인지 인덕션 교체",
];

/* =====================================
   시공 사진 — alt 문구는 사진에 실제로 보이는 내용입니다.
===================================== */

export const PHOTOS = {
  builtinSteel: { src: "/IMG_1338.jpeg", alt: "스테인리스 3구 빌트인 가스쿡탑 교체 설치 완료" },
  blackGlass: { src: "/IMG_1335.jpeg", alt: "블랙 강화유리 3구 가스쿡탑 교체 설치" },
  rinnaiLit: { src: "/IMG_1337.jpeg", alt: "3구 가스레인지 교체 후 점화 확인" },
  steel3: { src: "/IMG_1336.jpeg", alt: "스테인리스 3구 가스레인지 교체 시공" },
  highlight: { src: "/IMG_1334.jpeg", alt: "2구 하이라이트 전기레인지 설치 후 작동 확인" },
  cutout: { src: "/IMG_1333.jpeg", alt: "쿡탑 교체를 위한 주방 상판 타공 작업" },
  newCooktop: { src: "/IMG_1340.jpeg", alt: "가스 밸브 옆 신규 쿡탑 설치 직후 모습" },
} as const;

export type Photo = (typeof PHOTOS)[keyof typeof PHOTOS];

export const GALLERY: Photo[] = [
  PHOTOS.builtinSteel,
  PHOTOS.blackGlass,
  PHOTOS.rinnaiLit,
  PHOTOS.highlight,
  PHOTOS.cutout,
  PHOTOS.newCooktop,
];
