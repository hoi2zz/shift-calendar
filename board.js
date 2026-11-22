import {initializeApp} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js';
import {getAuth,signInAnonymously,signInWithPopup,GoogleAuthProvider,signOut,onAuthStateChanged} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js';
import {getFirestore,collection,query,orderBy,limit,getDocs,addDoc,doc,getDoc,updateDoc,serverTimestamp} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js';
const config={apiKey:'AIzaSyBnbBI9Xhr58L6CtQHV1wymY34ch1U5j04',authDomain:'shift-calendar-fd124.firebaseapp.com',projectId:'shift-calendar-fd124',storageBucket:'shift-calendar-fd124.firebasestorage.app',messagingSenderId:'858508093401',appId:'1:858508093401:web:9ef0e9ac64a66a6cc15bc8'};
const app=initializeApp(config),auth=getAuth(app),db=getFirestore(app),$=id=>document.getElementById(id);
let isAdmin=false,loading=false;
function status(message){$('boardStatus').textContent=message;}
function element(tag,cls,text){const el=document.createElement(tag);if(cls)el.className=cls;if(text!==undefined)el.textContent=text;return el;}
async function ensureAnonymous(){if(!auth.currentUser)await signInAnonymously(auth);}
async function checkAdmin(){const u=auth.currentUser;isAdmin=!!u && (await getDoc(doc(db,'admins',u.uid))).exists();$('boardAdminStatus').textContent=isAdmin?'관리자 권한 확인됨':u&&!u.isAnonymous?'로그인됨 · 관리자 권한 미등록':'일반 사용자 모드';}
async function refresh(){if(loading)return;loading=true;const list=$('boardList');list.replaceChildren(element('p','hint','글을 불러오는 중…'));
 try{await checkAdmin();const snap=await getDocs(query(collection(db,'posts'),orderBy('createdAt','desc'),limit(50)));list.replaceChildren();if(snap.empty)list.append(element('p','hint','등록된 글이 없습니다. 첫 의견을 남겨주세요.'));
 for(const item of snap.docs){const data=item.data(),card=element('article','board-post');const meta=element('div','board-meta',`${data.category||'의견'} · ${data.status||'접수'} · ${data.createdAt?.toDate?.().toLocaleDateString('ko-KR')||'방금'}`);card.append(meta,element('h4','',data.title||''),element('p','',data.body||''));if(data.reply)card.append(element('div','board-reply','관리자 답변: '+data.reply));
 if(isAdmin){const select=element('select');for(const state of ['접수','확인 중','수정 완료']){const opt=element('option','',state);opt.value=state;opt.selected=data.status===state;select.append(opt);}const reply=element('textarea');reply.rows=3;reply.maxLength=1500;reply.placeholder='관리자 답변';reply.value=data.reply||'';const save=element('button','secondary','답변 및 상태 저장');save.type='button';save.addEventListener('click',async()=>{save.disabled=true;try{await updateDoc(doc(db,'posts',item.id),{status:select.value,reply:reply.value.trim(),repliedAt:serverTimestamp()});loading=false;await refresh();}catch(e){alert('관리자 저장 실패: '+e.message);}finally{save.disabled=false;}});card.append(select,reply,save);}
 list.append(card);}}
 catch(e){list.replaceChildren(element('p','hint','게시판을 불러오지 못했습니다. Firebase 설정과 Firestore 규칙을 확인해 주세요. ('+e.code+')'));}
 finally{loading=false;}}
$('boardTab').addEventListener('click',()=>{for(const id of ['calendarPanel','payPanel'])$(id).hidden=true;$('boardPanel').hidden=false;for(const id of ['calendarTab','payTab']){$(id).classList.remove('active');$(id).setAttribute('aria-selected','false');}$('boardTab').classList.add('active');$('boardTab').setAttribute('aria-selected','true');refresh();});
for(const id of ['calendarTab','payTab'])$(id).addEventListener('click',()=>{$('boardPanel').hidden=true;$('boardTab').classList.remove('active');$('boardTab').setAttribute('aria-selected','false');});
$('boardRefresh').addEventListener('click',refresh);
$('boardSubmit').addEventListener('click',async()=>{const title=$('boardTitle').value.trim(),body=$('boardBody').value.trim(),category=$('boardCategory').value;if(title.length<3||body.length<5){status('제목은 3자 이상, 내용은 5자 이상 입력해 주세요.');return;}if(!confirm('게시글과 내용이 모든 사용자에게 공개됩니다. 개인정보가 없는지 확인했나요?'))return;const btn=$('boardSubmit');btn.disabled=true;status('게시글 등록 중…');try{await ensureAnonymous();await addDoc(collection(db,'posts'),{title,body,category,status:'접수',authorUid:auth.currentUser.uid,createdAt:serverTimestamp()});$('boardTitle').value='';$('boardBody').value='';status('게시글이 등록되었습니다.');await refresh();}catch(e){status('등록 실패: '+e.code+' · Firebase 설정을 확인해 주세요.');}finally{btn.disabled=false;}});
$('boardAdminLogin').addEventListener('click',async()=>{try{await signInWithPopup(auth,new GoogleAuthProvider());await refresh();}catch(e){$('boardAdminStatus').textContent='관리자 로그인 실패: '+e.code;}});
$('boardAdminLogout').addEventListener('click',async()=>{await signOut(auth);isAdmin=false;await ensureAnonymous();await refresh();});
onAuthStateChanged(auth,async u=>{if(!u){try{await ensureAnonymous();}catch(e){status('익명 인증 오류: '+e.code);}}});
