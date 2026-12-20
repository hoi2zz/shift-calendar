import {nickname,score,updateBest} from './model.mjs';
import {firebaseConfig} from './firebase-config.mjs';
const CDN='https://www.gstatic.com/firebasejs/13.5.1/';
const SEASONS='gyodaepang_classic_seasons';
const SEASON='s1';
const player=(id)=>api.doc(db,SEASONS,SEASON,'players',id);
const nameDoc=(key)=>api.doc(db,SEASONS,SEASON,'names',key);
let api,db,auth,uid,profile=null,rows=[],profileFresh=false,rankFresh=false,connected=false,loading=null,unsubs=[],epoch=0,error='';
let listener=()=>{},saving=false;
const notify=()=>listener();
const ready=()=>!!(uid&&connected&&profileFresh&&rankFresh&&navigator.onLine&&!error);
const status=()=>({uid,profile,rows,ready:ready(),error,saving});
const own=()=>player(uid);
function explain(e){
 const code=String(e?.code||'');
 if(code.includes('permission-denied'))return '클래식 시즌 1 온라인 랭킹 활성화 대기';
 if(code.includes('failed-precondition'))return 'Firebase 순위 색인 확인 필요';
 if(code.includes('unauthorized-domain'))return 'Firebase 승인 도메인 확인 필요';
 if(code.includes('operation-not-allowed'))return 'Firebase 익명 인증 설정 확인 필요';
 return e?.message||'서버 연결을 확인해 주세요.';
}
function connect(){
 if(loading)return loading;
 const n=++epoch;
 unsubs.forEach(f=>f());unsubs=[];connected=profileFresh=rankFresh=false;error='';notify();
 loading=(async()=>{
  try{
   const [a,b,c]=await Promise.all([import(CDN+'firebase-app.js'),import(CDN+'firebase-auth.js'),import(CDN+'firebase-firestore.js')]);api={...a,...b,...c};
   const name='gyodaepang-ranking-'+firebaseConfig.projectId+'-'+firebaseConfig.appId;
   const app=api.getApps().find(a=>a.name===name)||api.initializeApp(firebaseConfig,name);
   auth=api.getAuth(app);db=api.getFirestore(app);
   await api.setPersistence(auth,api.browserLocalPersistence);await auth.authStateReady();
   const u=auth.currentUser||(await api.signInAnonymously(auth)).user;
   if(uid!==u.uid){profile=null;rows=[];}uid=u.uid;connected=true;
   const fail=e=>{if(n!==epoch)return;error=explain(e);profileFresh=rankFresh=false;notify()};
   unsubs.push(api.onSnapshot(own(),{includeMetadataChanges:true},s=>{
    if(n!==epoch)return;
    if(!s.metadata.fromCache&&!s.metadata.hasPendingWrites){profile=s.exists()?s.data():null;profileFresh=true}
    else profileFresh=false;
    notify();
   },fail));
   const q=api.query(api.collection(db,SEASONS,SEASON,'players'),api.where('best','>',0),api.orderBy('best','desc'),api.limit(10));
   unsubs.push(api.onSnapshot(q,{includeMetadataChanges:true},s=>{
    if(n!==epoch)return;
    if(!s.metadata.fromCache&&!s.metadata.hasPendingWrites){rows=s.docs.map(d=>({id:d.id,...d.data()}));rankFresh=true}
    else rankFresh=false;
    notify();
   },fail));
  }catch(e){if(n===epoch){error=explain(e);connected=false;notify()}}
  finally{loading=null;notify()}
 })();
 return loading;
}
async function register(input){
 if(!ready())throw Error('서버 연결 후 다시 시도해 주세요.');
 if(profile)return profile;
 const n=nickname(input),key=nameDoc(n.nicknameKey),p=own();
 const result=await api.runTransaction(db,async t=>{
  const s=await t.get(p);if(s.exists())return s.data();
  const reserved=await t.get(key);if(reserved.exists())throw Error('이미 등록된 닉네임입니다. 다른 이름으로 등록해 주세요.');
  t.set(key,{uid});t.set(p,{...n,best:0,achievedAt:api.serverTimestamp()});return {...n,best:0};
 });
 profile=result;notify();return result;
}
async function submit(value){
 const n=score(value);
 if(!ready()||!profile)throw Error('서버 연결을 기다리는 중입니다.');
 if(saving)throw Error('저장 진행 중입니다.');
 saving=true;notify();
 try{
  const p=own();
  const result=await api.runTransaction(db,async t=>{
   const s=await t.get(p);if(!s.exists())throw Error('닉네임을 확인해 주세요.');
   const r=updateBest(s.data().best,n);
   if(r.changed)t.update(p,{best:r.best,achievedAt:api.serverTimestamp()});
   return r;
  });
  profile={...profile,best:Math.max(profile?.best||0,result.best)};return result;
 }finally{saving=false;notify()}
}
window.addEventListener('offline',()=>{profileFresh=rankFresh=false;notify()});
window.addEventListener('online',()=>{notify();if(error)connect()});
export const online={status,connect,register,submit,watch(fn){listener=fn;notify()}};
