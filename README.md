# CHEER FAMILY AI OFFICE · 설치형(PWA) 뷰어

치어킹코리아 AI 통합 사무실 화면을 **휴대폰 홈 화면에 앱으로 설치해** 여는 판입니다.
GitHub Pages(정적 호스팅)에 올라가므로 서버가 없고, 그래서 **보기 전용 뷰어 모드**로 동작합니다.

- 주소: <https://gkswornjs-cheerking.github.io/cheerking-office/>
- 설치: 휴대폰 브라우저로 위 주소를 연 뒤 **홈 화면에 추가**

## 무엇이 들어 있나

| 방 | 내용 |
| --- | --- |
| ① 대표이사실 | 오늘 일정·진행·승인 대기·팀 문서 요약 |
| ② 치비서실 | ChatGPT 앱 바로 열기 · Gemini 앱 바로 열기 · 지시문 저장 |
| ③ 치부장실 | Muse 앱 바로 열기(안드로이드 intent) · 릴스·쇼츠 지시문 |
| ④ 치킹이실 | 대표 비서(피클) 지시문 |
| ⑤ 중앙회의실 | 풀스크린 카톡방 · 4인 캐릭터 얼굴 · ⏳ 결정 대기 · 회의 끝 3줄 요약 |
| ⑥ 업무상황실 | 치어킹 AI팀 회의실과 같은 화면(보고·아이디어·할 일) |
| ⑦ 인사관리실 · ⑧ 공동자료실 · ⑨ 대표님 일정실 · ⑩ 콘텐츠 스튜디오 · ⑪ 휴게실 | 명단·문서·일정·소재·메모 |
| 옥상 정원 | 3D 도면 위 장식 |

## 뷰어 모드에서 되는 것 / 안 되는 것

- **되는 것**: 화면 열기, 방 이동, 3D 도면, 지시문·메모·직원 명단 저장(이 기기), 앱 바로 열기, 오프라인 실행
- **안 되는 것**: 회의에 말 걸기, 결정 남기기, 사진 올리기, 회의록 쓰기 — 서버가 필요한 기능입니다.
  누르면 “피클 앱의 치어킹사옥에서 해 주세요” 안내가 뜹니다.
- 이 저장소의 `data/load.json`·`data/meeting.json` 은 **공개용 뼈대**입니다.
  개인 일정, 보고 본문, 회의 대화, 비공개 드라이브 문서 ID 는 들어 있지 않습니다.

## 앱 바로 열기 (안드로이드)

| 방 | 앱 | 방식 |
| --- | --- | --- |
| 치부장실 | Muse | `intent://#Intent;package=com.facebook.hatch;S.browser_fallback_url=https%3A%2F%2Fmuse.ai;end` (안드로이드) / `hatch://` → 1.5초 뒤 <https://muse.ai> |
| 치비서실 | ChatGPT | <https://chatgpt.com/dots> (앱이 깔려 있으면 앱으로) |
| 치비서실 | Gemini | `intent://#Intent;package=com.google.android.apps.bard;S.browser_fallback_url=https%3A%2F%2Fgemini.google.com;end` |

## 갱신하는 법

원본은 피클 미니앱 `치어킹사옥`(`mini-apps/cheer-family-office/`)입니다.
디자인을 고친 뒤 아래 한 줄로 이 저장소까지 다시 올립니다.

```sh
sh work/cfo-pwa-build/rebuild_and_deploy.sh
```

1. `refresh_snapshots.py` — 미니앱 백엔드에서 최신 `api/load`·`api/meeting` 스냅샷을 받아 옴
2. `build_pwa.py` — 원본을 복사·패치하고, 개인정보를 걷어낸 `data/*.json` 을 만들고, 민감정보를 점검
3. 커밋 → 푸시 → GitHub Pages 반영 확인

## 구성

```
index.html  office.css  ops.css  scene.js  ops.js  app.js   — 미니앱 원본(패치 최소)
pwa-static.js  pwa.css                                     — 정적 호스팅용 껍데기
manifest.json  sw.js  icon-*.png                           — 설치형 앱
data/load.json  data/meeting.json                          — 공개용 화면 뼈대
```
