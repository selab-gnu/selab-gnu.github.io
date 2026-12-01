/**
 * 정적 화면에 Firebase 최신 공개 콘텐츠를 반영하는 진입점입니다.
 * GitHub에서 수정한 내용이 안 보이면 먼저 이 파일의 클라우드 덮어쓰기 여부를 확인하세요.
 * 홈/논문: contentRef 문서, 개별 멤버: memberProfiles. 읽기 자체는 DB에 저장하지 않습니다.
 * 완전 정적 전환을 하려면 최신 데이터 백업/이관이 먼저이며, 여기만 지우면 누락될 수 있습니다.
 */
import { renderProfiles } from './member-profiles.js';
import { clean, validContent } from './content.js';
import {getLanguage,t} from './i18n.js';
if (document.querySelector('#cloud-home, .page-members .imported-content, .publication-group')) {
 try {
  const { contentRef, getDoc } = await import('./firebase-client.js');
  const snap = await getDoc(contentRef);
  if (snap.exists()) {
   const d = snap.data();
   if (!validContent(d)) throw Error('Invalid content');
   const home = document.querySelector('#cloud-home');
   const members = document.querySelector('.page-members .imported-content');
   if (home && !/This homepage is under (?:the )?construction/i.test(d.home)){const highlights=home.querySelector('.openlab-highlights')?.cloneNode(true);home.innerHTML=clean(d.home);if(highlights&&!home.querySelector('.openlab-highlights')){const intro=home.querySelector('.home-introduction');if(intro)intro.after(highlights);else home.prepend(highlights);}}
   if (members) {
     if (d.memberDirectoryVersion===1) {
      const { readProfiles } = await import('./admin/member-store.js');
      const profiles=await readProfiles();
      members.innerHTML=renderProfiles(profiles);
      const added=new URLSearchParams(location.search).get('added');
      const profile=profiles.find(record=>record.id===added);
      if(profile){
        const card=document.getElementById('member-'+profile.id);
        const notice=document.createElement('p');notice.className='member-registration-status';notice.setAttribute('role','status');notice.textContent=getLanguage()==='ko'?profile.name+' 멤버가 등록되었습니다.':t('registeredMember')+': '+profile.name;
        card.prepend(notice);card.classList.add('member-just-added');card.scrollIntoView({block:'center'});
      }
     } else {
       const {loadMemberEmails,supplementMemberEmails}=await import('./member-emails.js');
       const {splitLegacyMembers}=await import('./member-profiles.js');
       members.innerHTML=renderProfiles(supplementMemberEmails(splitLegacyMembers(d.members),await loadMemberEmails()));
     }
   }
   if (document.querySelector('.publication-group')) {
    const {loadPublicationImports,mergePublicationImports}=await import('./publication-imports.js');
    const combined=mergePublicationImports(d.groups,await loadPublicationImports());
    combined.groups.forEach((g,i)=>{
     const section = document.querySelector('#category-'+i);
     section.querySelector('h2').textContent=g.category;
     const ul=section.querySelector('ul');ul.replaceChildren();
     for(const [j,html] of g.items.entries()){const li=document.createElement('li');li.id='publication-'+i+'-'+j;const citation=document.createElement('div');citation.className='paper-citation';citation.innerHTML=clean(html);li.append(citation);ul.append(li);}
     document.querySelector('.category-links a[data-category-index="'+i+'"]').textContent=g.category;
    });
   }
  }
  document.dispatchEvent(new Event('content-updated'));
 } catch(e) {
   console.warn('Cloud content unavailable; showing repository content.', e.code || e.message);
   if(document.querySelector('.page-members .imported-content')&&new URLSearchParams(location.search).has('added')){
     const notice=document.createElement('p');notice.setAttribute('role','alert');notice.dataset.i18n='memberLoadError';notice.textContent=t('memberLoadError');
     document.querySelector('.page-members .imported-content').prepend(notice);
   }
 }
}
