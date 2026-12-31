# 문명 전략 (임시 이름)

하나의 세계가 계속 이어지는 오프라인 1인용 문명 전략 게임. 기준 기기는 아이폰 16 프로.

기획서와 설계 문서는 만드는 PC의 `docs` 폴더에만 있고 공개 저장소에는 올리지 않는다.

## 실행 (이 폴더에서)

| 명령 | 하는 일 |
|---|---|
| `npm.cmd install` | 처음 한 번 준비 |
| `npm.cmd run dev` | 개발용 실행 |
| `npm.cmd test` | 타입 검사와 시험 |
| `npm.cmd run build` | 배포할 파일을 `dist`에 만들기 |
| `npm.cmd run preview` | `dist`를 PC에서 확인 |
| `node tools/pace.ts` | 가상 플레이어로 성장 속도 재기 |
| `node tools/war.ts` | 전투 균형 재기 |
| `node tools/hunt.ts` | 사냥과 보스의 균형 재기 |

아이폰에서 홈 화면 앱으로 오프라인 실행하려면 `dist`를 https 주소(예: GitHub Pages)에 올려야 한다.

## 폴더

- `src/core`: 규칙과 저장 형식. 화면, 실제 시계, `Math.random`을 쓰지 않는다
- `src/content`: 게임 자료. 시대, 자원, 건물, 병종, 영웅, 도시는 여기에 더한다
- `src/app`: 시계, 자동 저장, 백업, 오프라인 실행
- `src/ui`: 화면

저장 형식을 바꾸면 `src/core/sim.ts`의 `SCHEMA`를 올리고 `src/core/save.ts`의 `MIGRATIONS`에 변환을 더한다.
