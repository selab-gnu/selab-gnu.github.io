# 보류 사진과 재게시 방법 / Held gallery photos

## 홈페이지에서 내린 자료

- 앨범: 연구실 사진 모음 · 행사·촬영일 미확인
- 사진 수: 12장
- 원본/메타데이터: GitHub Release `gallery-drive-originals-v1`, `data/갤러리_Gallery.json`에 보존
- 항목 ID: `undated-lab-photos-01`부터 `undated-lab-photos-12`
- 상태: `published: false`
- 사유: 행사명·촬영일 확인 후 재게시

이 표시는 홈페이지와 통합검색에서만 숨깁니다. GitHub 원본을 비공개로 만드는 기능이 아닙니다.

## 나중에 다시 올릴 때

1. 원본 이름(`sourceFile`)과 Drive ID(`sourceDriveId`)로 사진을 대조합니다.
2. 확인된 행사에 따라 사진을 나누고 각 항목의 `title`/`titleEn`, `date`, `caption`/`captionEn`을 수정합니다.
   정확한 날짜는 YYYY-MM-DD, 연도만 확인되면 YYYY로 입력합니다. 날짜를 임의로 만들지 않습니다.
3. 해당 사진의 `published`를 `true`로 바꾸고 `holdReason`을 지웁니다.
4. 기존 `id`, `image`, `sha256`은 유지합니다. 같은 제목·날짜의 사진은 한 앨범으로 묶입니다.
5. 빌드·갤러리 및 통합검색 점검 후 배포합니다. 새로운 사진 업로드나 권한 변경은 필요 없습니다.

AI에게는 “갤러리보류사진_GalleryHold.md를 읽고, 확인된 행사 정보에 맞춰 해당 사진을 재게시해줘”라고 요청하면 됩니다.
