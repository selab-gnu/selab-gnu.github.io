# SEA Lab 연구실 홈페이지 / Laboratory website

공개 홈페이지: https://selab-gnu.github.io/
콘텐츠 관리: 아래 저장소 안내를 따릅니다. 기존 `/admin/` 주소는 안내 화면입니다.

## 처음 인수인계받았다면 / Start here

1. [콘텐츠 관리 안내](docs/콘텐츠관리_ContentGuide.md): 논문·멤버·뉴스·갤러리 수정과 점검
2. [콘텐츠 파일 목록](data/README.md): 한글·영문 파일명과 실제 편집 위치
3. [AI 작업 기준](AGENTS.md): AI가 지켜야 할 양식·정렬·검증 기준

**홈페이지 로그인과 온라인 관리자 화면은 종료했습니다.** 콘텐츠는 저장소에서 관리합니다.
기존 자료 보존을 위해 Firebase 공개 조회는 유지합니다. 완전 정적 전환은 아직 진행하지 않았으며,
최신 클라우드 데이터의 백업·이관이 필요합니다. 인증 관련 소스는 과거 구현 참고용이며 공개 로그인 진입점은 없습니다.
GitHub 원본을 고쳐도 Firebase 저장본이 우선하는 화면은 즉시 바뀌지 않을 수 있습니다.

## 무엇을 어디에서 수정하나요? / Editing map

| 작업 | 원본·담당 코드 |
|---|---|
| 논문 목록 | `data/논문_Publications.json` |
| 논문 날짜·분야·유형 | `data/논문분류_PublicationTags.json` |
| 멤버 정적 소개 | `data/멤버와기존페이지_Sections.json`의 Members |
| 멤버 최신 개별 소개 | 기존 Firebase 저장본: `memberProfiles` |
| 사진 연결·프로필 보완 | `member-updates.js`, `assets/people/` |
| 한·영 뉴스 | `data/뉴스_News.json` 및 기존 클라우드 저장본 `newsItems` |
| 갤러리 | `data/갤러리_Gallery.json`, `assets/gallery/` 및 기존 Firebase `galleryItems` |
| 홈 소개·원칙 | `data/홈소개_Home.html` |
| 홈 발표자료(PDF/PPT) | `scripts/openlab_content.py`의 `home_material()` |
| 연구실 소개·수상·진출 사례 | `data/연구실소개_OpenLab.json` |
| 공통 페이지 생성 | `scripts/build.py` |
| 한·영 UI | `i18n.js` |
| 디자인 | `styles.css`, `refinements.css`, `openlab.css`, `compact-spacing.css` |

공개 URL과 프로그램 모듈명은 연결 안정성을 위해 유지합니다. 콘텐츠 원본을 한글·영문
이름으로 정리했고, `data/`의 구 영문 파일은 캐시 호환을 위한 자동 생성 사본입니다.
**한글·영문 원본을 수정하고 빌드하세요. 구 영문 사본과 생성 HTML만 직접 수정하지 마세요.**

## 생성·미리보기 / Build and preview

저장소 루트에서 Python 3로 실행합니다. 빌드 자체는 추가 Python 패키지가 필요 없습니다.

```text
python scripts/build.py
python -m http.server 8000
```

http://localhost:8000 에서 한국어·영어와 모바일·PC를 확인합니다. 생성 HTML도 함께 커밋하세요.
브라우저 테스트에 필요한 Node.js·Playwright·Chrome 설정과 분야별 명령은 콘텐츠 관리 안내에 있습니다.

상단 통합검색은 `site-search.html`이며 논문·뉴스·갤러리·멤버·홈/소개를 검색합니다.
`search.html`은 논문 전용 검색입니다. PDF/PPT 내부 본문과 이미지 OCR은 검색하지 않습니다.

## 배포·복구·권한 / Deploy, recovery and access

GitHub Desktop: Changes 확인 → 관련 파일만 Commit → Push origin → Actions의 Pages 성공 확인
→ 공개 화면 확인 순서입니다. 현재 배포 원본은 main 브랜치 루트입니다.
Firestore 규칙 게시는 담당자가 진행하며 홈페이지 배포와 별개입니다.

복구는 해당 변경 커밋을 revert하여 진행합니다. Git 복구는 Firebase 데이터까지 복구하지
않으므로 DB 수정 전에는 별도 백업이 필요합니다. 홈페이지 관리자·GitHub·Firebase 권한을
각각 필요한 범위를 확인하고, 개인 계정 비밀번호·비밀키·학생 원본 명부는 공유하거나 커밋하지 마세요.

## 참고 / Reference

- [과거 구현 기록](docs/변경기록_History.md): 과거 시점의 기록이며 현재 안내보다 우선하지 않습니다.
- [Firebase 설정](FIREBASE-SETUP.md), [네이버 로그인 준비](NAVER-LOGIN-SETUP.md)
- [기존 홈페이지 이전 기록](MIGRATION.md)
