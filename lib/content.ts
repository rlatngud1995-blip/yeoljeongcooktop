import { COMPANY } from "./site";
import type { Service, Faq } from "./services";
import type { Region } from "./regions";
import type { LocalInfo } from "./local";

/* =====================================
   지역 페이지 문구 생성기 (2026-12 개편)
   - 같은 지역·서비스면 항상 같은 결과
   - 시·군·구의 주거 특징(신축/구축/빌라/펜션/섬 등)을 읽어
     그 동네에 맞는 설명 문단을 따로 만듭니다.
   - 제목·설명·도입·소제목·FAQ 모두 여러 틀 중 하나를 골라
     페이지끼리 문장이 겹치지 않게 합니다.
===================================== */

function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function gcd(a: number, b: number): number {
  return b === 0 ? a : gcd(b, a % b);
}

function pick<T>(arr: readonly T[], seed: number, count: number): T[] {
  const n = arr.length;
  if (n === 0) return [];
  if (n === 1) return [arr[0]];
  const out: T[] = [];
  let stride = (seed % (n - 1)) + 1;
  while (gcd(stride, n) !== 1) stride++;
  for (let i = 0; i < Math.min(count, n); i++) out.push(arr[(seed + i * stride) % n]);
  return out;
}

const one = <T,>(arr: readonly T[], seed: number) => arr[seed % arr.length];

/* ---------- 받침 따라 조사 고르기 ---------- */
function hasBatchim(word: string) {
  const ch = word.charCodeAt(word.length - 1);
  if (ch < 0xac00 || ch > 0xd7a3) return false;
  return (ch - 0xac00) % 28 !== 0;
}
const eun = (w: string) => w + (hasBatchim(w) ? "은" : "는");
const iga = (w: string) => w + (hasBatchim(w) ? "이" : "가");
const eul = (w: string) => w + (hasBatchim(w) ? "을" : "를");
const wa = (w: string) => w + (hasBatchim(w) ? "과" : "와");

/* ---------- 동네 주거 특징 읽기 ---------- */
type Tag = "new" | "old" | "small" | "leisure" | "remote" | "housing" | "premium" | "tower" | "house";

const TAG_RULES: [Tag, RegExp][] = [
  ["new", /신축|신도시|택지|혁신도시|뉴타운|재개발|재건축|지구 아파트|국제도시|계획도시/],
  ["old", /구축|1980|1990|30년|오래된|원도심|구도심|노후|연식/],
  ["small", /빌라|다세대|원룸|오피스텔|대학가|소형/],
  ["leisure", /펜션|리조트|숙박|콘도|세컨드하우스/],
  ["remote", /섬|배편|일정 조율|산간/],
  ["housing", /사택|관사/],
  ["premium", /고급|수입/],
  ["tower", /고층|주상복합|대단지|헬리오/],
  ["house", /단독주택|전원주택|주택가|한옥|타운하우스/],
];

function readTags(note: string): Tag[] {
  const tags = TAG_RULES.filter(([, re]) => re.test(note)).map(([t]) => t);
  return tags.length ? tags : ["house"];
}

/* ---------- 서비스별 핵심 확인 포인트 ---------- */
type Angle = { focus: string; risk: string; photo: string; result: string };
type AngleSet = { focus: string[]; risk: string[]; photo: string[]; result: string[] };
const ANGLE: Record<string, AngleSet> = {
  "built-in-cooktop": {
    focus: ["기존 상판 구멍 치수", "매립된 쿡탑의 가로·세로 타공 크기", "지금 달린 빌트인 모델의 설치 치수"],
    risk: ["새 제품이 구멍보다 몇 밀리 커서 그대로 안 들어가는 경우", "같은 3구인데 제조사가 달라 고정 클립 위치가 안 맞는 경우", "철거 후에야 상판 안쪽 보강목이 걸리는 것을 아는 경우"],
    photo: ["쿡탑 라벨과 상판 전체", "하부장 안쪽 모델명 스티커", "줄자를 댄 쿡탑 윗면"],
    result: ["상판은 그대로 두고 빌트인 쿡탑만 새것으로", "기존 자리에 꼭 맞는 새 빌트인 제품으로", "주방 공사 없이 쿡탑만 새 제품으로"],
  },
  cooktop: {
    focus: ["가스 종류(도시가스·LPG)와 화구 수", "지금 쓰는 쿡탑의 크기와 가스 규격", "점화 방식과 화구 배치"],
    risk: ["LPG 집에 도시가스용 제품을 사 오는 경우", "2구 자리에 3구 제품을 사서 폭이 모자란 경우", "점화 불량을 건전지 문제로만 생각하고 미루는 경우"],
    photo: ["쿡탑 정면과 하부장 가스 밸브", "쿡탑 옆면 라벨", "불꽃이 약한 화구"],
    result: ["점화가 바로 되는 새 가스쿡탑으로", "불꽃이 고른 새 쿡탑으로", "원하는 구수의 새 쿡탑으로"],
  },
  induction: {
    focus: ["전기 용량과 인덕션 타공 치수", "분전반 차단기 용량과 콘센트 위치", "새 인덕션 설명서의 설치 치수"],
    risk: ["3구 인덕션을 일반 콘센트에 꽂아 차단기가 내려가는 경우", "가스쿡탑 구멍이 둥글어 사각 인덕션이 걸리는 경우", "인덕션 아래 서랍이 있어 환기 공간이 모자란 경우"],
    photo: ["분전반과 하부장 콘센트", "새 인덕션 설명서의 타공 그림", "지금 상판 구멍"],
    result: ["가스 대신 인덕션으로", "불 없는 인덕션 주방으로", "전용 회로를 갖춘 인덕션으로"],
  },
  "gas-range": {
    focus: ["가스 호스 상태와 제품 형태(빌트인·올려 쓰는 형)", "도시가스·LPG 구분과 밸브 위치", "기존 가스레인지 폭과 놓일 자리"],
    risk: ["딱딱하게 굳은 오래된 호스를 그대로 다시 쓰는 경우", "이사 간 집 가스 종류가 달라 노즐이 안 맞는 경우", "빌트인 자리에 일반형을 올려 틈이 생기는 경우"],
    photo: ["가스레인지와 호스·밸브", "가스레인지가 놓인 자리 전체", "가스 계량기나 LPG 통"],
    result: ["새 가스레인지로", "안전하게 연결된 새 가스레인지로", "점화가 확실한 새 제품으로"],
  },
  "cooktop-cutting": {
    focus: ["상판 재질과 넓혀야 할 길이", "새 제품 타공 치수와 지금 구멍의 차이", "하부장 서랍·배관 간섭"],
    risk: ["엔지니어드 스톤 모서리를 무리하게 잘라 금이 가는 경우", "구멍을 넓혔는데 아래 서랍이 걸리는 경우", "치수를 반대로 재서 앞뒤 여유가 모자란 경우"],
    photo: ["줄자를 댄 상판 구멍", "설명서의 타공 치수 그림", "하부장 안쪽"],
    result: ["새 제품 치수에 딱 맞는 구멍으로", "금 가지 않게 다듬은 새 타공으로", "바로 설치할 수 있는 상판으로"],
  },
};
const angleOf = (s: Service, seed: number): Angle => {
  const a = ANGLE[s.slug] ?? ANGLE.cooktop;
  return { focus: one(a.focus, seed), risk: one(a.risk, seed >>> 2), photo: one(a.photo, seed >>> 4), result: one(a.result, seed >>> 6) };
};

/* ---------- 주거 특징별 안내 문단 (서비스 관점이 함께 들어갑니다) ---------- */
type Ctx = { d: string; a: string; b: string; c: string; svc: string; ang: Angle; region: string };
const TAG_TEXT: Record<Tag, ((x: Ctx) => string)[]> = {
  new: [
    (x) => `${x.a}·${x.b}처럼 새로 입주한 단지는 옵션으로 들어간 제품이 대부분 같은 모델이라, 한 집에서 확인한 치수가 이웃 세대에도 그대로 맞는 경우가 많습니다. 그래서 ${x.svc} 상담 때 동·호수보다 단지 이름을 먼저 여쭙니다.`,
    (x) => `입주 몇 년 안 된 ${x.a} 쪽 아파트는 하자보수 기간이 남아 있을 수 있습니다. ${x.svc} 전에 관리사무소 규정을 한 번 확인해 두시면 작업 날 엘리베이터 사용과 보양 문제로 시간을 뺏기지 않습니다.`,
    (x) => `${x.b} 신축 세대에서 많이 하는 질문은 "멀쩡한 옵션 제품을 바꿔도 되나"입니다. 쓰던 제품은 떼어 보관할 수 있게 포장해 드리고, ${x.ang.focus}만 맞으면 ${x.ang.result} 바꾸는 데 큰 공사는 필요 없습니다.`,
  ],
  old: [
    (x) => `${x.a}·${x.c} 일대처럼 입주 20년이 넘은 집은 당시 쓰던 쿡탑 규격이 지금 제품과 다른 경우가 흔합니다. ${x.ang.focus}부터 맞춰 보고, 부족하면 상판을 조금 다듬어 ${x.ang.result} 바꿉니다.`,
    (x) => `오래된 ${x.b} 아파트는 하부장 안쪽 가스 밸브와 호스가 처음 그대로인 집이 많습니다. ${x.svc}하는 김에 연결부 상태를 같이 봐 드리고, 교체가 필요하면 현장에서 먼저 말씀드립니다.`,
    (x) => `${x.d} 구축 단지에서는 단종된 모델이 달려 있어 같은 제품을 못 찾는 일이 잦습니다. 이럴 땐 남아 있는 구멍 크기를 기준으로 지금 살 수 있는 제품을 골라 드립니다.`,
  ],
  small: [
    (x) => `${x.b} 주변 빌라·원룸은 주방이 좁아 2구 제품이 많고, 상판 폭이 60cm가 안 되는 곳도 있습니다. ${x.svc} 전에 상판 앞뒤 길이를 한 번만 재서 보내 주시면 들어갈 수 있는 제품 범위를 바로 좁혀 드립니다.`,
    (x) => `${x.a} 오피스텔·다세대는 집주인과 세입자가 다른 경우가 많아, 누가 비용을 부담하는지 먼저 정해 두시면 일정 잡기가 수월합니다. 견적은 문자로 남겨 드려 공유하기 편하게 해 드립니다.`,
    (x) => `계단만 있는 ${x.c} 쪽 다세대 주택도 방문합니다. 제품 크기가 크지 않아 운반은 어렵지 않지만, 주차가 까다로운 골목이라면 가까운 주차 위치를 미리 알려 주세요.`,
  ],
  leisure: [
    (x) => `${x.c} 쪽 펜션·숙박시설은 손님이 쓰는 주방이라 고장 나면 바로 영업에 영향을 줍니다. 비수기 평일이나 체크아웃 직후로 일정을 잡아 ${eul(x.svc)} 한 번에 끝내 드립니다.`,
    (x) => `객실이 여러 개인 ${x.d} 펜션은 같은 모델로 통일하면 이후 관리가 쉽습니다. 객실 수만큼 ${x.ang.photo} 사진을 모아 보내 주시면 한 번 방문으로 묶어 진행합니다.`,
    (x) => `${x.b} 일대 세컨드하우스는 몇 달씩 비워 두는 집이라 가스 밸브와 점화 상태를 오랜만에 확인하게 됩니다. ${x.svc} 후 사용법과 장기간 비울 때 잠가 둘 곳을 같이 알려 드립니다.`,
  ],
  remote: [
    (x) => `${x.d}${x.d.endsWith("군") ? "" : " 일부"} 지역은 배편이나 장거리 이동이 필요해 다른 지역보다 일정을 먼저 맞춰야 합니다. 사진으로 ${eul(x.ang.focus)} 미리 확인해 두면 한 번 방문으로 끝낼 수 있습니다.`,
    (x) => `${x.a}·${x.b}처럼 이동 시간이 긴 곳은 같은 날 근처 다른 현장과 묶어 방문하는 경우가 많습니다. 원하시는 날짜를 두세 개 알려 주시면 가장 빠른 날로 맞춰 드립니다.`,
  ],
  housing: [
    (x) => `${x.c} 사택·관사처럼 관리 주체가 따로 있는 집은 교체 전에 관리 부서 승인이 필요한 경우가 있습니다. 필요하면 작업 내용과 제품 정보를 문서로 정리해 드립니다.`,
    (x) => `${x.d} 사택은 같은 동에 같은 제품이 들어가 있는 경우가 많아, 이웃 세대와 함께 신청하시면 일정과 비용을 맞추기 좋습니다.`,
  ],
  premium: [
    (x) => `${x.a}·${x.b} 쪽에는 수입 쿡탑이 달린 집이 많습니다. 수입 제품은 타공 치수와 전원 규격이 국산과 달라 ${eul(x.ang.focus)} 특히 꼼꼼히 확인한 뒤 진행합니다.`,
    (x) => `고급 주방은 상판이 엔지니어드 스톤이나 세라믹인 경우가 많아, ${x.d}에서는 상판 보양에 시간을 더 씁니다. 모서리 하나 깨지지 않게 하는 것이 ${x.svc}만큼 중요합니다.`,
  ],
  tower: [
    (x) => `${x.a} 고층 단지는 이사·공사용 엘리베이터 예약이 필요한 곳이 있습니다. 관리사무소에 작업 신고가 필요한지 확인해 주시면 그 시간에 맞춰 방문합니다.`,
    (x) => `세대 수가 많은 ${x.b} 대단지는 같은 평형이면 주방 구조도 같습니다. 이미 같은 단지에서 작업한 평형이라면 ${eul(x.ang.focus)} 바로 안내해 드릴 수 있습니다.`,
  ],
  house: [
    (x) => `${x.c} 단독·전원주택은 LPG를 쓰는 집이 많아 ${x.svc} 전 가스 종류 확인이 가장 먼저입니다. 집 밖 가스통이나 계량기 사진 한 장이면 충분합니다.`,
    (x) => `${x.a} 주택가는 주방을 직접 꾸민 집이 많아 상판 재질과 높이가 제각각입니다. 그래서 ${x.ang.photo} 사진을 받아 본 뒤 필요한 공구를 챙겨 방문합니다.`,
    (x) => `${x.b} 쪽 주택은 주방 리모델링 없이 쿡탑만 바꾸려는 문의가 많습니다. 상판 상태가 괜찮다면 ${x.ang.result} 바꾸는 것만으로 주방이 꽤 달라집니다.`,
  ],
};

/* ---------- 제목·설명 틀 ---------- */
const TITLE_TPL: ((r: string, d: string, s: string, sub: string, a: string) => string)[] = [
  (r, d, s, sub) => `${d} ${s} 출장 | ${sub} - ${COMPANY}`,
  (r, d, s, sub, a) => `${r} ${d} ${s}, ${a} 방문 상담 | ${COMPANY}`,
  (r, d, s, sub) => `${d} ${sub} · ${s} 전문 ${COMPANY}`,
  (r, d, s, sub, a) => `${s} ${d}(${a}) 사진 견적 | ${COMPANY}`,
  (r, d, s, sub) => `${r} ${d} ${sub} 출장 시공 - ${COMPANY}`,
  (r, d, s, sub, a) => `${a}·${d} ${s} 당일 상담 | ${COMPANY}`,
  (r, d, s, sub) => `${d} ${s} 비용·순서 안내 | ${COMPANY}`,
  (r, d, s, sub) => `${COMPANY} ${d} ${s} - ${sub}`,
];

const DESC_TPL: ((x: Ctx, hook: string, region: string) => string)[] = [
  (x, hook, r) => `${r} ${x.d} ${x.a}·${x.b}·${x.c} ${x.svc} 출장. ${hook} ${x.ang.photo} 사진을 문자로 보내 주시면 먼저 확인해 드립니다.`,
  (x, hook) => `${x.d}에서 ${eul(x.svc)} 알아보신다면 ${x.ang.focus}부터 확인하세요. ${hook} ${x.a}, ${x.b} 등 ${x.d} 전 지역 방문.`,
  (x, hook) => `${x.a}·${x.b} 포함 ${x.d} ${x.svc} 상담. ${x.ang.risk}가 가장 흔한 실수입니다. ${hook}`,
  (x, hook, r) => `${hook} ${r} ${x.d}(${x.c} 등) ${x.svc}, 사진 한 장으로 가능 여부와 작업 범위를 먼저 알려 드립니다.`,
  (x, hook) => `${x.d} ${x.svc} — ${x.ang.focus} 확인부터 철거·설치·점검까지 한 번 방문으로. ${hook}`,
];

const H_LOCAL = [
  (d: string) => `${d} 현장 이야기`,
  (d: string) => `${d} 주방, 이런 점을 먼저 봅니다`,
  (d: string) => `${d}에서 작업할 때 알아 둘 것`,
  (d: string) => `${d} 집 구조로 본 교체 포인트`,
];
const H_SITU = [
  (d: string, s: string) => `${d}에서 이런 ${s} 문의가 많아요`,
  (d: string, s: string) => `이럴 때 ${d} ${s} 상담하세요`,
  (d: string, s: string) => `${d} 고객님들이 자주 말씀하시는 증상`,
];
const H_CHECK = [
  () => "상담 전 준비해 주세요",
  () => "사진은 이렇게 보내 주세요",
  (d: string) => `${d} 방문 전 확인할 것`,
];

const DUP_DISTRICTS = new Set(["중구", "동구", "서구", "남구", "북구", "강서구", "고성군"]);

export type DistrictContent = {
  title: string;
  description: string;
  h1: string;
  h1Sub: string;
  lead: string;
  localNote: string;
  localTitle: string;
  localParas: string[];
  summary: { k: string; v: string }[];
  situTitle: string;
  situations: string[];
  checkTitle: string;
  checklist: string[];
  faq: Faq[];
  keywordLine: string[];
  order: number; // 본문 블록 순서 변형 (0~2)
};

export function districtContent(service: Service, region: Region, district: string, local: LocalInfo): DistrictContent {
  const seed = hash(`${service.slug}|${region.slug}|${district}`);
  const s2 = hash(`${district}#${service.slug}#v2`);
  const [d1, d2, d3, note] = local;
  const dongs = [d1, d2, d3];
  const ang = angleOf(service, hash(`${region.slug}/${district}/${service.slug}/a`));
  const x: Ctx = { d: district, a: d1, b: d2, c: d3, svc: service.name, ang, region: region.name };
  const fill = (t: string, dong = d1) => t.replaceAll("{d}", district).replaceAll("{dong}", dong);

  const sub = one(service.titleSubs, seed);
  const hook = one(service.descHooks, seed >>> 3);
  const s3 = hash(`${service.slug}~${district}~${region.slug}`);
  const base = fill(one(service.intro, seed >>> 5));
  const sentences = base.split(/(?<=다\.)\s+/);
  // 서비스 공통 도입문은 한 문장만 쓰고, 나머지는 동네·관점 문장으로 채웁니다.
  const intro = [
    sentences[s3 % sentences.length],
    one(
      [
        `${district}에서 ${eul(service.name)} 맡기실 때 저희가 제일 먼저 보는 건 ${ang.focus}입니다.`,
        `${d1}·${d2} 현장에서 가장 많이 겪는 일은 ${ang.risk}입니다.`,
        `${d3} 고객님들께는 상담 첫 단계로 ${ang.photo} 사진을 부탁드립니다.`,
        `치수와 규격이 애매하면 ${eul(ang.focus)} 현장에서 한 번 더 재고 시작합니다.`,
        `${region.name} ${district} 방문은 ${d1}부터 ${d3}까지 같은 기준으로 진행합니다.`,
        `처음 상담하실 때는 ${ang.photo} 사진만 있어도 됩니다.`,
      ],
      s3 >>> 3,
    ),
  ].join(" ");

  /* 동네 특징 문단: 태그마다 서비스·지역에 따라 다른 문장을 고릅니다 */
  const tags = readTags(note);
  const localParas = pick(tags, s2, 2).map((t, i) => one(TAG_TEXT[t], (s2 >>> (4 + i * 3)) + i)(x));

  /* 도입 문단: 서비스 공통 문장 + 동네 연결 문장 */
  const bridge = one(
    [
      `${note} 그래서 ${district}에서는 ${eul(ang.focus)} 가장 먼저 확인합니다.`,
      `${d2}, ${d3}에서도 같은 방식으로 진행하며, ${ang.photo} 사진이 있으면 상담이 훨씬 빨라집니다.`,
      `특히 ${d1} 쪽에서는 ${ang.risk}가 종종 있어 미리 짚어 드립니다.`,
      `${d3}까지 ${district} 어디든 방문하며, 대부분 한 번 방문으로 ${ang.result} 바꿔 드립니다.`,
    ],
    s2 >>> 9,
  );
  const lead = (s2 >>> 2) % 2 ? `${intro} ${bridge}` : `${bridge} ${intro}`;

  const summary = [
    { k: "방문 지역", v: `${region.name} ${district} — ${d1}, ${d2}, ${d3} 등 전 지역` },
    { k: "작업 범위", v: one([service.summary, `${service.name}: 기존 제품 철거 → ${ang.focus} 확인 → 설치 → 점검`], s2 >>> 6) },
    { k: "먼저 확인할 것", v: ang.focus },
    { k: "흔한 실수", v: ang.risk },
    { k: "상담 방법", v: `${ang.photo} 사진을 문자로 보내면 가능 여부와 예상 작업을 먼저 안내` },
  ];
  const summaryPicked = pick(summary, s2 >>> 12, 4);

  const HOME: Record<Tag, string[]> = {
    new: ["신축 단지", "입주 3년 차 아파트", "새 아파트"],
    old: ["입주 20년 넘은 아파트", "구축 단지", "오래된 아파트"],
    small: ["빌라", "오피스텔", "다세대 주택"],
    leisure: ["펜션", "세컨드하우스", "숙박시설"],
    remote: ["섬 지역 주택", "외곽 주택"],
    housing: ["사택", "관사"],
    premium: ["고급 빌라", "수입 주방 가구 집"],
    tower: ["고층 아파트", "대단지 아파트", "주상복합"],
    house: ["단독주택", "주택", "전원주택"],
  };
  const situations = pick(service.situations, seed >>> 7, 3).map((t, i) => {
    const home = one(HOME[tags[i % tags.length]], (s3 >>> (5 + i)) + i);
    return fill(t, dongs[i]).replace(new RegExp(`^${dongs[i]}(에서| )`), `${dongs[i]} ${home}에서 `).replace(/에서 에서 /, "에서 ").replace(/\s{2,}/g, " ");
  });
  const checklist = pick(service.checklist, seed >>> 9, 3);

  /* FAQ: 서비스 FAQ 2개 + 이 동네 전용 질문 2개 */
  const v = (arr: string[], k: number) => one(arr, (s3 >>> k) + k);
  const localFaq: Faq[] = [
    {
      q: v([`${d1}에서도 ${service.name} 방문이 되나요?`, `${d1} 쪽인데 ${service.name} 출장 오시나요?`, `${district} ${d1}도 방문 지역인가요?`], 1),
      a: v([
        `네, ${d1}을 포함해 ${d2}, ${d3} 등 ${district} 전 지역을 방문합니다. ${ang.photo} 사진을 먼저 보내 주시면 일정과 작업 범위를 함께 알려 드립니다.`,
        `${d1}은 물론 ${d3}까지 방문합니다. 주소는 동까지만 알려 주셔도 상담이 되고, 정확한 주소는 일정이 정해진 뒤 받습니다.`,
        `방문합니다. ${district}처럼 ${eun(d2)} 물론 ${d1} 쪽 문의도 꾸준해서, 근처 일정과 묶으면 날짜를 더 빨리 잡을 수 있습니다.`,
      ], 1),
    },
    {
      q: v([`${district} ${service.name} 비용은 어떻게 정해지나요?`, `${district}에서 ${service.name} 견적은 어떻게 받나요?`, `${service.name} 비용, ${district}도 다른 지역과 같나요?`], 3),
      a: v([
        `제품을 직접 구입하셨는지, ${iga(ang.focus)} 맞는지, 상판 재질과 추가 작업이 있는지에 따라 달라집니다. 사진을 보고 예상 범위를 먼저 말씀드립니다.`,
        `사진 견적이 가장 빠릅니다. ${ang.photo} 사진을 받으면 기본 작업인지, 추가 작업이 붙는지 구분해서 알려 드리고 현장에서 바뀌는 부분은 작업 전에 확인받습니다.`,
        `기본 기준은 같고, 이동 거리가 먼 일부 지역만 일정과 함께 따로 안내합니다. 금액을 좌우하는 건 대부분 ${ang.focus} 쪽입니다.`,
      ], 3),
    },
    {
      q: v([`${district}에서 ${ang.risk}엔 어떻게 하나요?`, `${ang.risk}에도 설치가 되나요?`], 5),
      a: v([
        `현장에서도 자주 있는 일입니다. 설치 전에 치수와 규격을 확인해 맞지 않으면 다른 방법을 먼저 안내하고, 필요하면 상판 보정이나 부품 교체를 함께 진행합니다.`,
        `그래서 사진 상담을 먼저 합니다. 미리 알면 맞는 제품을 고르거나 필요한 공구를 챙겨 가서 한 번에 끝낼 수 있습니다.`,
        `당황하지 않으셔도 됩니다. 대부분은 보강판, 타공 보정, 부품 교체 중 하나로 해결되고, 어떤 방법이 맞는지 작업 전에 설명드립니다.`,
      ], 5),
    },
    {
      q: v([`${d2} 주변은 일정이 얼마나 걸리나요?`, `${d2}에 사는데 언제 방문 가능한가요?`, `${district} 주말 방문도 되나요?`], 7),
      a: v([
        `상담 순서와 이동 거리에 따라 달라집니다. 원하시는 날짜를 두세 개 알려 주시면 가장 빠른 날로 맞춰 드리고, 급한 고장은 따로 말씀해 주세요.`,
        `가능한 요일과 시간대를 알려 주시면 맞춰 봅니다. 불이 아예 안 켜지는 고장이라면 우선순위를 높여 잡아 드립니다.`,
        `주말도 일정이 맞으면 방문합니다. 일정은 문자로 조율하고, 제품이 이미 준비돼 있으면 더 빨리 잡히고, 제품을 함께 준비해야 하면 입고 일정에 맞춥니다.`,
      ], 7),
    },
  ];
  const faq = [...pick(service.faq, seed >>> 11, 1), ...pick(localFaq, s2 >>> 14, 2)];

  const keywordLine = pick(service.keywords, seed >>> 13, 3).map((k) => `${district} ${k}`);
  const tTpl = one(TITLE_TPL, s2 >>> 1);
  const label = DUP_DISTRICTS.has(district) ? `${region.name} ${district}` : district;
  const dTpl = one(DESC_TPL, s2 >>> 5);

  return {
    title: tTpl(region.name, label, service.name, sub, d1).replace(`${region.name} ${region.name} `, `${region.name} `),
    description: dTpl(x, hook, region.name).slice(0, 155),
    h1: `${district} ${service.name}`,
    h1Sub: one([sub, `${d1}·${d2} ${sub}`, `${region.name} ${district} ${sub}`], s2 >>> 3),
    lead,
    localNote: note,
    localTitle: one(H_LOCAL, s2 >>> 7)(district),
    localParas,
    summary: summaryPicked,
    situTitle: one(H_SITU, s2 >>> 8)(district, service.name),
    situations,
    checkTitle: one(H_CHECK, s2 >>> 10)(district),
    checklist,
    faq,
    keywordLine,
    order: (s2 >>> 15) % 3,
  };
}

export { iga, wa };
