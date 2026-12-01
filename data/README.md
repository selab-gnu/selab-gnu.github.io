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
| `연구실소개_OpenLab.json` | 연구 분야·연혁·수상·진출 사례 | `openlab.json` |

기존 브라우저 캐시와 공유 경로를 보존하기 위해 빌드가 구 영문 경로에도 같은 내용을 복사합니다.
구 영문 파일은 독립된 데이터가 아니며 직접 수정해도 다음 빌드에서 덮어써집니다.
한글·영문 원본 수정 후 `python scripts/build.py`를 실행하세요.

최신 개별 멤버는 Firebase `memberProfiles`, 관리자 뉴스는 `newsItems`, 갤러리는
`galleryItems`에 있을 수 있습니다. 이 폴더를 최신 Firebase 백업으로 간주하지 마세요.
현재 편집 가능한 정적 갤러리 데이터 파일은 없으며, 사진 확보 전 작업은 보류입니다.
JSON 필드명, 기존 ID, 논문 분류명과 원본 콘텐츠는 유지합니다.
