# 콘텐츠 파일 위치 / Content files

아래 한글·영문 파일이 편집 원본입니다. JSON은 주석을 지원하지 않으므로 설명은
이 문서와 [콘텐츠 관리 안내](../docs/콘텐츠관리_ContentGuide.md)에 둡니다.

| 편집 원본 | 역할 | 구 영문 경로: 직접 수정 금지 |
|---|---|---|
| `홈소개_Home.html` | 홈 소개 본문 | `home.html` |
| `논문_Publications.json` | 유형별 논문 인용문 | `publications.json` |
| `논문분류_PublicationTags.json` | 날짜·분야·유형·근거 | `publication-tags.json` |
| `논문추가이력_PublicationImports.json` | 과거 클라우드 누락분 보충 | `publication-imports.json` |
| `멤버와기존페이지_Sections.json` | 정적 멤버·이전 페이지 원문 | `sections.json` |
| `멤버이메일_MemberEmails.json` | 확인된 공개 이메일 보완 | `member-emails.json` |
| `뉴스_News.json` | 한·영 뉴스와 출처 | `news-curated.json` |
| `갤러리_Gallery.json` | 제공된 행사 사진과 한·영 앨범 정보 | 해당 없음 |
| `연구실소개_OpenLab.json` | 연구 분야·연혁·수상·진출 사례 | `openlab.json` |

기존 브라우저 캐시와 공유 경로를 보존하기 위해 빌드가 구 영문 경로에도 같은 내용을 복사합니다.
구 영문 파일은 독립된 데이터가 아니며 직접 수정해도 다음 빌드에서 덮어써집니다.
한글·영문 원본 수정 후 `python scripts/build.py`를 실행하세요.

최신 개별 멤버는 Firebase `memberProfiles`, 관리자 뉴스는 `newsItems`, 갤러리는
`galleryItems`에 있을 수 있습니다. 이 폴더를 최신 Firebase 백업으로 간주하지 마세요.
갤러리는 저장소 사진과 기존 Firebase 사진을 함께 보여줍니다. 새 사진은 `갤러리_Gallery.json`의
entries에 기존 형식으로 추가하고 `assets/gallery/행사슬러그/photo-01.jpg` 형태로 보관합니다.
같은 title/date가 하나의 앨범이며 ID 순서의 첫 사진이 대표 사진입니다.
date는 정확한 행사일이면 YYYY-MM-DD, 연도만 확인되면 YYYY, 확인되지 않으면 빈 문자열로 둡니다.
공개 앨범은 행사명·날짜 중심으로 표시합니다. 날짜 확인 과정·파일명 기준·보류 사유 등 운영 설명은 caption에 쓰지 않고 이 안내서나 holdReason 등 관리용 필드에 남깁니다. 불필요한 caption은 빈 문자열로 둡니다.
excludedCloudIds는 공개 목록·검색에서 제거한 기존 테스트 사진 ID입니다. 이 목록은 Firebase 원본 삭제와 별개입니다.
`published: false`인 사진은 홈페이지와 통합검색에서 숨깁니다. 원본과 메타데이터는 보존합니다.
보류된 12장의 위치와 재게시 순서는 [갤러리 보류 사진 안내](../docs/갤러리보류사진_GalleryHold.md)에 기록했습니다.
용량이 큰 Drive 사진 원본은 GitHub Release `gallery-drive-originals-v1`에 보관하며 image에 해당 공개 주소를 기록합니다.
GitHub 원본 다운로드는 허용하지만 홈페이지에는 사진 다운로드 버튼이나 원본 다운로드 링크를 만들지 않습니다.
사진은 앨범/확대 보기로 표시합니다. 브라우저의 이미지 저장까지 차단되는 방식은 아닙니다.
확대창의 휠 확대·축소(1~6배), 드래그 이동, 더블클릭/0 키 초기화는 `gallery-zoom.js`에서 관리합니다.
사진을 넘기거나 확대창을 닫으면 배율과 이동 위치가 초기화됩니다.
titleEn/captionEn은 영문 표시, sourceFile/sha256은 원본 추적용입니다. 날짜는 전달된 행사 정보로 확인합니다.
JSON 필드명, 기존 ID, 논문 분류명과 원본 콘텐츠는 유지합니다. 공개 이메일은 `아이디 at 도메인`으로 표시하며 원본 주소는 보존합니다.

온라인 로그인·관리자 화면은 종료했습니다. 아래 `admin/` 소스는 기존 저장 형식을 이해하기 위한 참고이며, 해당 편집 화면을 다시 제공하지 않습니다. 기존 Firebase 조회 자료는 보존 중입니다.

## 필드 설명과 추가 위치 / Field reference

### 연구 분야 연결·대표 연구

`연구실소개_OpenLab.json`의 `researchConnection.ko/en`은 분야 연결을 설명하는 짧은 문장입니다.
`source`와 `checkedAt`에 근거와 확인일을 남깁니다. `projects[].links`는 선택 필드이며
`{kind: "paper" 또는 "code", url: "확인된 HTTPS 주소", verifiedAt: "YYYY-MM-DD"}`를 사용합니다.
해당 연구와 일치하는 원문·저자 공개 저장소만 연결하고, 확인되지 않으면 필드를 생략합니다.
생략한 연구는 기존 관련 논문 검색으로 연결됩니다. 카드 설명은 한두 문장으로 유지하세요.

### 논문

`논문_Publications.json`은 그룹 배열입니다. 기존 그룹의 `items` 끝에 새 인용문을 넣으면
빌드가 확인된 날짜 기준으로 정렬합니다. 기존 그룹의 이름과 배열 순서는 바꾸지 마세요.

| 필드 | 의미·수정 방법 |
|---|---|
| `category` | International Journals / International Conference / Domestic Journals / Domestic Conferences |
| `items[]` | 저자·원제·게재지·권호·쪽수·날짜가 포함된 HTML 인용문 문자열 |
| 분류 파일 `entries[].html` | 위 인용문과 동일한 문자열; 본문 수정 시 함께 수정 |
| `tags` | SE/AI/AERO 배열, 근거 없으면 빈 배열 |
| `date` | 확인된 YYYY 또는 YYYY-MM 또는 YYYY-MM-DD |
| `category`, `sourceId` | 해당 분류와 출처 식별자. 기존 식별자는 유지 |

직접 HTML을 작성하기 어렵다면 `admin/publication-format.js`의 `formatPaper(fields)`가
기존 양식을 만드는 부분입니다. 저장과 표시 로직은 별도이므로 이 함수 수정만으로
새 논문이 등록되는 것은 아닙니다.

### 멤버

| 수정 대상 | 위치·주의 사항 |
|---|---|
| 정적 소개 | `멤버와기존페이지_Sections.json`: `section`이 Members인 항목의 `html` |
| 개별 프로필 | Firebase `memberProfiles`: 기존 `id` 유지, `name/html/bio/group/order/revision` 사용 |
| 구분 | `current` / `graduates` / `undergraduates`; 마지막 두 그룹은 사진 없는 간결한 목록 |
| 소개 양식 | `admin/member-format.js`의 `formatMember(fields)` |
| 순서 | `member-profiles.js`의 `compareMembers`; 교수님·과정 순서와 기존 order 보존 |
| 이메일 보완 | `멤버이메일_MemberEmails.json`: `memberId`, `names`, `group`, `email` |
| 사진 | `assets/people/` 파일 + `member-updates.js` 연결 + `content.js` 경로 허용 확인 |

새 사람의 이름·과정·사진을 예전 사람의 ID에 덮어쓰지 마세요. 졸업 처리도 사람을
삭제하지 않고 그룹을 옮깁니다. 최신 개별 저장본이 있으면 정적 HTML보다 우선합니다.

### 뉴스

`뉴스_News.json`의 `entries`에 기존 기사 한 건의 구조를 복사해 추가합니다.

| 필드 | 의미·수정 방법 |
|---|---|
| `id` | 고유한 기사 ID; 기존 기사는 수정해도 ID 유지 |
| `date` | 확인된 기준 날짜 YYYY-MM-DD |
| `title.ko`, `title.en` | 한·영 제목 |
| `body.ko`, `body.en` | 한·영 요약 본문; HTML이 아닌 일반 텍스트 |
| `source`, `sourceName` | 대표 출처 URL과 출처명 |
| `sources[]` | `url`, 한·영 `name`, 한·영 링크 `label`을 담은 출처 목록 |
| `dateKind` | event / publication / video; 날짜의 성격에 맞게 선택 |
| `sourceAliases`, `titleAliases` | 과거 저장본과 연결하는 선택 필드; 기존 값은 보존 |
| 파일 상단 `updatedAt` | 실제 데이터 수정일; 기사 발생일과 구분 |

관리자 뉴스는 `body/title`이 문자열인 별도 구조입니다. 이 JSON의 이중 언어 객체를
Firebase에 그대로 저장하지 마세요. 병합·중복 판정은 `news-data.js`에 있습니다.

### 갤러리

사진 자료가 없어 현재 추가 보류입니다. 코드 확인은 `admin/gallery-store.js`에서 시작하세요.
`saveAlbum(entry, photos, previous)`의 `entry`는 제목·날짜·설명,
`photos`는 `{image, caption?}` 배열, `previous`는 수정할 기존 사진 레코드 전체입니다.
새 앨범은 `previous=[]`, 수정은 기존 레코드를 유지해 충돌 검사를 수행합니다.
사진 순서·대표 사진은 `gallery-albums.js`, 크게 보기와 키보드는 `gallery-public.js`입니다.

JSON 파일 안에는 `//`, `/* */`, 설명용 임의 필드를 넣지 마세요. 주석이 필요한 개발자는
위 안내와 각 JavaScript/Python 파일 상단 주석을 참고하고, 내용 수정 후 빌드하세요.
