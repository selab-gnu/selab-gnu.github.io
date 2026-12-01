/**
 * 갤러리 앨범 묶기 / Album grouping
 * 정적 Gallery.json을 읽는 구조가 아닙니다. Firebase galleryItems의 사진들을 입력받습니다.
 * 같은 정규화 제목 + 날짜 = 같은 앨범, 사진 ID 순서 = 앨범 내 순서/첫 대표 사진입니다.
 * 새 행사는 기존 행사와 제목·날짜가 우연히 같지 않은지 확인하세요.
 * 추가/수정: admin/gallery-store.js. 공개 앨범·확대창: gallery-public.js.
 * 현재 사진 확보 전 작업 보류: 예시 사진이나 테스트 앨범을 공개 DB에 만들지 마세요.
 */
// Existing single-photo documents remain unchanged; title + date identifies an event album.
export function galleryAlbums(records){const groups=new Map();for(const photo of records){const key=JSON.stringify([photo.title.normalize('NFKC').trim(),photo.date]);if(!groups.has(key))groups.set(key,[]);groups.get(key).push(photo);}return [...groups.values()].map(photos=>{photos.sort((a,b)=>a.id.localeCompare(b.id));return {...photos[0],photos};}).sort((a,b)=>b.date.localeCompare(a.date)||a.id.localeCompare(b.id));}
