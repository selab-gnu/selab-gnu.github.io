# 콘텐츠 관리 안내 / Content guide

직접 수정하는 담당자와 AI를 사용하는 담당자 모두 같은 기준으로 작업합니다.
AI 작업 규칙은 루트 `AGENTS.md`, 파일별 위치는 `data/README.md`를 먼저 읽으세요.

## 먼저 알아둘 현재 구조

홈페이지 로그인과 온라인 관리자 화면은 종료했습니다. Firebase 공개 조회는 유지합니다. 논문·홈·멤버는 정적 자료를
먼저 보여주고 Firebase의 저장된 내용을 반영할 수 있습니다. 뉴스는 저장소 기사와
Firebase 게시물을 병합하며 같은 기사는 관리자 저장본을 우선합니다. 갤러리는
Firebase `galleryItems`, 개별 멤버는 `memberProfiles`에 저장됩니다.

따라서 GitHub 수정만으로 모든 최신 데이터가 바뀐다고 가정하지 마세요.
저장소 변경이 실제로 반영되는지 공개 화면까지 확인하세요. 클라우드가 우선하는 항목은 먼저 최신 데이터를 이관해야 합니다.
완전 정적 전환은 최신 데이터와 사진의 백업·이관 후 별도 작업으로 진행해야 합니다.

## 논문 추가·수정 / Publications

1. `data/논문_Publications.json`에서 제목과 DOI를 검색해 중복을 확인합니다.
2. 기존 `category` 네 가지를 유지합니다: International Journals,
   International Conference, Domestic Journals, Domestic Conferences.
3. 해당 그룹의 `items`에 기존과 같은 HTML 인용문 문자열을 추가합니다.
   저자 → 원제 → 저널/학회 → 권·호·쪽수 → 확인된 날짜 순서로 작성하되,
   자료에 없는 권·호·일자는 생략합니다. HTML 속성의 큰따옴표는 JSON에서 이스케이프합니다.
4. `data/논문분류_PublicationTags.json`의 `entries`에 **같은 `html` 문자열**,
   `tags`, `category`, `date`를 기록합니다. 날짜는 `2026`, `2026-11`, `2026-11-10`처럼
   확인한 범위까지만 기재합니다. 출처의 식별자가 있으면 `sourceId`를 보존합니다.
5. SE(소프트웨어공학), AI(인공지능), AERO(항공우주공학)는 근거가 있으면 복수 선택합니다.
   근거가 없으면 `tags: []`로 두고, DOI 숫자나 수상연도를 발행일로 사용하지 않습니다.
6. `python scripts/build.py`로 정렬·생성하고 논문 화면과 두 검색 화면을 확인합니다.

예시 구조(실제 논문을 확인한 뒤 값 교체):

```json
{"html":"저자, &quot;<a href=\"https://doi.org/확인된DOI\">논문 원제</a>&quot;, 게재지, 2026.","tags":["SE"],"category":"International Journals","date":"2026"}
```

`논문추가이력_PublicationImports.json`은 과거 클라우드 누락분을 보충하는 병합 자료입니다.
일반 논문 추가를 여기에만 기록하지 마세요. 관리자 원본과의 병합이 필요할 때 기존
삭제·수정 우선권을 이해한 뒤 함께 수정합니다. 임의 ID 재발급은 피합니다.

## 멤버 추가·수정 / Members

- 정적 소개 원본: `data/멤버와기존페이지_Sections.json`의 Members 항목.
  과거 페이지 자료도 있으므로 파일 전체를 멤버 목록으로 교체하지 마세요.
- 개별 공개 저장본: Firebase `memberProfiles`. 현재 사용 중인 개별 저장본이 있으면
  최신 데이터를 백업·이관해야 합니다. 기존 온라인 편집 화면은 종료했습니다. 오래된 정적 소개로 최신 프로필을 덮어쓰지 마세요.
- 이름·과정·자기소개·연구 주제·사진·공개 이메일을 확인합니다. 기존 ID는 유지합니다.
- 교수님 → 박사 → 석사 → 학부연구생 순서이며, 그룹 내 새 인원은 맨 아래입니다.
  졸업생·과거 구성원은 사진 공간 없는 간결한 목록으로 보존합니다.
- 사진은 `assets/people/`, 기본 사진 연결은 `member-updates.js`입니다. 새 로컬 사진은
  `content.js`의 허용 규칙도 확인합니다. 기존 사진 삭제·교체 선택을 되살리지 마세요.
- 이메일 보완 원본은 `data/멤버이메일_MemberEmails.json`입니다. 공개 이메일을 수정해도
  로그인 이메일이나 관리자 권한은 자동으로 바뀌지 않습니다.
- 한국어 표기는 `member-localization.js`, 영문 소개 보완은 `member-localization.js`와
  `member-updates.js` 등 실제 대상 처리 코드를 확인합니다. 고성진 이름은 그대로 유지합니다.

## 뉴스 추가·수정 / News

`data/뉴스_News.json`의 `entries`에서 기존 항목을 복사해 편집합니다.
`id`는 중복되지 않는 값, `date`는 확인된 YYYY-MM-DD,
`title`/`body`는 각각 `{ "ko": "…", "en": "…" }` 형식입니다.
`source`와 `sourceName`, 필요한 경우 `sources`에 근거 링크를 기재합니다.
`dateKind`는 기존 표시 규칙에 맞춰 event/publication/video를 구분하고,
상단 `updatedAt`은 실제 수정일로 갱신합니다. 출처 문서명은 근거가 바뀔 때만 바꿉니다.
기사 날짜가 불명확하면 임의의 1월 1일을 만들지 말고 담당자에게 확인합니다.
Firebase의 같은 기사 저장본이 우선할 수 있으므로 공개 검색에서도 확인하세요.

## 갤러리 추가 / Gallery

사용자가 제공한 행사 사진은 `data/갤러리_Gallery.json`의 entries와 `assets/gallery/`에서 관리합니다.
사진별 id/title/titleEn/date/caption/captionEn/image/revision을 기존 형식대로 기재합니다.
image 경로는 `assets/gallery/행사슬러그/photo-01.jpg` 형식입니다. 원본 JPEG는 변경 없이 복사합니다.
sourceFile과 sha256은 원본 추적용이며 사용자가 확인한 행사명·날짜를 사용합니다.
같은 제목·날짜가 하나의 앨범이고 ID순 첫 사진이 대표 사진입니다.
기존 Firebase 앨범은 병합해 유지합니다. 새 자료는 DB에 저장하지 않습니다.
행사명·촬영일이 확인되지 않은 사진은 담당자 확인 전 게시하지 마세요.
`node scripts/test-gallery-supplied.cjs`로 원본 해시·앨범·한영 표시·확대·키보드를 점검합니다.

## 미리보기·점검·배포

저장소 루트에서 다음 명령을 실행합니다. 빌드는 Python 3 표준 라이브러리만 사용합니다.

```text
python scripts/build.py
python -m http.server 8000
```

브라우저에서 `http://localhost:8000`을 열고 `?lang=ko`와 `?lang=en`을 확인합니다.
로컬 화면도 실제 Firebase 공개 자료를 읽을 수 있습니다. 실제 데이터에 테스트 게시물을 만들지 마세요. 온라인 관리자 관련 소스 설명은 과거 구조 참고용입니다.

브라우저 자동 점검은 Node.js·Playwright·Chrome이 필요하며 설치 환경에 맞게
`NODE_PATH`, `TEST_BROWSER_PATH`를 지정합니다. 없는 도구를 있는 것처럼 보고하지 마세요.

| 변경 | 기존 점검 명령 |
|---|---|
| 논문 | `node scripts/test-search.cjs`, `node scripts/test-publication-imports.cjs` |
| 멤버 | `node scripts/test-site-languages.cjs` |
| 뉴스 | `node scripts/test-news-content.cjs` |
| 갤러리 검색 | `node scripts/test-unified-search.cjs` |
| 통합검색 | `node scripts/test-unified-search.cjs` |
| 소개·공통 디자인 | `node scripts/test-openlab.cjs` |

변경 내용과 관련된 점검만 선택해 실행합니다.

GitHub Desktop에서 Changes 확인 → 관련 변경만 커밋 → Push origin → GitHub Actions에서
Pages 성공 확인 → 공개 화면 확인 순서로 진행합니다. 생성된 HTML도 함께 커밋합니다.
목록이 안 바뀌면 실제 Firebase 저장본, 언어, 검색 조건, 캐시를 순서대로 확인합니다.

## 복구와 AI 요청 예시

공유한 Git 이력은 강제로 되감지 말고 해당 커밋을 revert하는 복구 커밋을 만듭니다.
Git revert는 Firebase 내용을 복구하지 못합니다. 실제 DB 수정 전에는 별도 백업이 필요합니다.
비밀키·개인 계정 비밀번호·학생 원본 명부는 저장소나 안내서에 넣지 않습니다.

> AGENTS.md와 콘텐츠 관리 안내를 먼저 읽고, 첨부한 논문을 기존 양식으로 추가해줘.
> 제목과 DOI 중복, 게재 유형, 연구 분야, 날짜를 확인하고 기존 항목을 유지해줘.
> 한·영 화면과 검색을 점검한 뒤 변경 내용과 공개 반영 여부를 알려줘.

> [이름]의 [과정/연구 주제/사진]만 수정해줘. 기존 ID·이메일·다른 멤버 순서는 유지하고,
> 실제 저장 위치가 GitHub인지 Firebase인지 먼저 확인해줘. 배포는 내가 요청하면 진행해줘.
