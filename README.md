# 열정쿡탑 (yeoljeongcooktop.com)

Next.js 사이트입니다.

## 내용 수정하는 곳
- `lib/site.ts` — 전화번호, 대표 키워드, 시공 사진과 사진 설명(alt)
- `lib/services.ts` — 서비스 5개 문구, 키워드, 작업 순서, 자주 묻는 질문
- `lib/local.ts` — 시·군·구별 대표 동네와 지역 설명 (지역 페이지가 서로 겹치지 않게 하는 재료)
- `lib/guides.ts` — 가이드 글
- `app/data/regions.ts` — 출장 지역 목록 (지역을 추가하면 `lib/local.ts` 에도 한 줄 추가)

## 서비스 (5개)
| 주소 | 서비스 |
|---|---|
| /services/built-in-cooktop | 빌트인 쿡탑 교체 |
| /services/cooktop | 쿡탑 교체 (가스쿡탑 포함) |
| /services/induction | 인덕션 교체 (전기레인지·하이라이트 포함) |
| /services/gas-range | 가스레인지 교체 |
| /services/cooktop-cutting | 상판 타공 (쿡탑 타공 + 가스 구멍 타공) |

예전 주소 `/services/gas-cooktop/...` 와 `/services/gas-hole-cutting/...` 는 `next.config.mjs` 에서 새 주소로 영구 이동(301/308)됩니다.
