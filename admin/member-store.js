/**
 * 개별 멤버 Firebase 저장 / Member persistence
 * 문서 위치: memberProfiles/{기존 id}. 프로필 수정 시 ID를 새로 만들지 않습니다.
 * 여기의 revision 검사는 다른 담당자의 수정을 덮어쓰지 않도록 하는 장치입니다.
 * 공개 이메일/자기소개와 로그인 권한(editorRoles)은 별개이며 함께 변경하지 않습니다.
 * 공개 읽기(readProfiles)와 관리자 쓰기를 구분하고, 테스트 데이터는 실DB에 저장하지 마세요.
 */
import { contentRef, getDoc, runTransaction, serverTimestamp } from '../firebase-client.js';
import { doc, collection, getDocs } from 'https://www.gstatic.com/firebasejs/12.19.0/firebase-firestore.js';
import {loadMemberEmails,supplementMemberEmails} from '../member-emails.js';
import {supplementMemberUpdates} from '../member-updates.js';
import {visibleMembers,removedMemberIds,isRemovedMember} from '../member-localization.js';

const ref = id => doc(contentRef.firestore, 'memberProfiles', id);
// Called only by the administrator's member loader. Public reads never write.
export async function purgeRemovedProfiles(){
 for(const id of removedMemberIds)await runTransaction(contentRef.firestore,async tx=>{
  const snapshot=await tx.get(ref(id));if(!snapshot.exists())return;
  const record={id:snapshot.id,...snapshot.data()};
  if(/^(?:이연우|yeonu\s+lee|yeonwoo\s+lee|lee\s+yeonu)$/i.test(record.name.trim())&&isRemovedMember(record))tx.delete(ref(id));
 });
}
export async function readProfiles() {
  const profiles=(await getDocs(collection(contentRef.firestore, 'memberProfiles'))).docs.map(d=>({id:d.id,...d.data()}));
  return visibleMembers(supplementMemberUpdates(supplementMemberEmails(profiles,await loadMemberEmails())));
}
export async function readProfile(id) {
  const snap = await getDoc(ref(id));
  if(!snap.exists())return null;
  return visibleMembers(supplementMemberUpdates(supplementMemberEmails([{id:snap.id,...snap.data()}],await loadMemberEmails())))[0]||null;
}
export async function migrateProfiles(records, revision, initialContent) {
  await runTransaction(contentRef.firestore, async tx=>{
    const snap = await tx.get(contentRef);
    if (!snap.exists()) {
      if(revision!==0||!initialContent)throw Error('먼저 전체 관리자가 기존 자료를 공개 저장해주세요.');
      const {version,home,members,groups}=initialContent;
      for(const record of records){const {id,...data}=record;tx.set(ref(id),{...data,revision:1,updatedAt:serverTimestamp()});}
      tx.set(contentRef,{version,home,members,groups,memberDirectoryVersion:1,revision:1,updatedAt:serverTimestamp()});
      return;
    }
    if (snap.data().memberDirectoryVersion === 1) throw Error('이미 멤버별 관리로 전환되었습니다. 새로고침해주세요.');
    if (snap.data().revision !== revision) throw Error('공개 자료가 변경되었습니다. 다시 불러온 뒤 전환해주세요.');
    for (const record of records) {
      const {id,...data}=record;
      tx.set(ref(id), {...data,revision:1,updatedAt:serverTimestamp()});
    }
    tx.update(contentRef,{memberDirectoryVersion:1,revision:revision+1,updatedAt:serverTimestamp()});
  });
  return revision+1;
}
export async function saveProfile(record, ownBioOnly=false) {
  const {id,revision}=record;
  await runTransaction(contentRef.firestore,async tx=>{
    const snap=await tx.get(ref(id));
    const current=snap.exists()?snap.data().revision:0;
    if (revision!==current) throw Error('이 멤버의 소개가 다른 창에서 변경되었습니다. 다시 불러온 뒤 수정해주세요.');
    if (ownBioOnly) {
      if (!snap.exists()) throw Error('연결된 멤버가 없습니다. 관리자에게 문의해주세요.');
      tx.update(ref(id),{bio:record.bio,revision:current+1,updatedAt:serverTimestamp()});
    } else {
      const {name,html,bio,group,order}=record;
      tx.set(ref(id),{name,html,bio,group,order,revision:current+1,updatedAt:serverTimestamp()});
    }
  });
  return {...record,revision:revision+1};
}
export async function deleteProfile(record) {
  await runTransaction(contentRef.firestore,async tx=>{
    const snap=await tx.get(ref(record.id));
    if(!snap.exists()||snap.data().revision!==record.revision) throw Error('멤버 정보가 변경되었습니다. 다시 불러와주세요.');
    tx.delete(ref(record.id));
  });
}

// Read every affected revision before writing, so a conflict cannot partly reorder a group.
export async function saveProfileOrder(records) {
  await runTransaction(contentRef.firestore, async tx => {
    for (const record of records) {
      const snap = await tx.get(ref(record.id));
      if (!snap.exists() || snap.data().revision !== record.revision)
        throw Error('멤버 정보가 다른 창에서 변경되었습니다. 다시 불러온 뒤 순서를 바꿔주세요.');
    }
    for (const record of records) tx.update(ref(record.id), {
      order: record.order, revision: record.revision + 1, updatedAt: serverTimestamp()
    });
  });
  return records.map(record => ({...record, revision: record.revision + 1}));
}
