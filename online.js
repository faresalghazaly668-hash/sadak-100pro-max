/* الماتش أونلاين ولوحة المتصدرين (Firebase) */
(()=>{
const CFG={apiKey:"AIzaSyBC_qD4OaM3X8bjNo2r3YKO6w26z5vq_e4",authDomain:"sadak-pro-20.firebaseapp.com",projectId:"sadak-pro-20",storageBucket:"sadak-pro-20.firebasestorage.app",messagingSenderId:"233147272358",appId:"1:233147272358:web:e3b353373c416467dff867"};
const V='https://www.gstatic.com/firebasejs/10.12.2/firebase-';
const $=id=>document.getElementById(id);
let F,A,auth,db,code='',match=null,unsub=null,busy=false;
const say=t=>{if($('mMsg'))$('mMsg').textContent=t};

const BAD_NAME_RE=/(شتيم|سخيف|غبي|احمق|كلب|حمار|تافه|قذر|fuck|shit|bitch|idiot|stupid|nazi|porn|xxx)/i;
function cleanPlayerName(raw){
 let s=String(raw||'').replace(/[\u0000-\u001F<>@"';&`\\]/g,'').replace(/https?:\/\/\S+/gi,'').trim().slice(0,20);
 if(!s || s.length<2 || BAD_NAME_RE.test(s))return 'متدرب';
 return s;
}

function dedupeAndroidSpeech(text){
 const parts=String(text||'').split(/([.!?؟،\n]+)/).filter(Boolean);
 const out=[];
 for(const p of parts){
  const norm=p.trim().toLowerCase();
  if(!norm){out.push(p);continue}
  const prev=out.length?out[out.length-1].trim().toLowerCase():'';
  if(norm===prev || (prev.length>12 && norm.includes(prev)))continue;
  out.push(p);
 }
 return out.join(' ').replace(/\s+/g,' ').trim();
}

async function load(){
 if(F)return;
 const [a,au,fs]=await Promise.all(['app','auth','firestore'].map(n=>import(V+n+'.js')));
 const app=a.initializeApp(CFG);A=au;auth=au.getAuth(app);db=fs.getFirestore(app);F=fs;
 au.onAuthStateChanged(auth,u=>{
  if($('mLogin'))$('mLogin').style.display=u?'none':'';
  if($('mApp'))$('mApp').style.display=u?'':'none';
  if(u){
   const localName=(typeof CUR!=='undefined'&&CUR&&CUR!=='guest'&&typeof loadUsers==='function')?((loadUsers()[CUR]||{}).n):'';
   const chosen=cleanPlayerName(localName||u.displayName||'متدرب');
   if($('mName'))$('mName').value=chosen;
   if(typeof syncUnifiedAccount==='function')syncUnifiedAccount(chosen,u.email||'');
   board();
  }
 });
}

const fail=e=>{console.warn(e);say(/permission/i.test(e.code||'')?'مرفوض: تأكد من تحديث قواعد الأمان في Firestore':/unauthorized-domain/.test(e.code||'')?'أضف رابط الموقع في Authorized domains داخل Firebase':'تعذّر الاتصال — تحقق من الاتصال بالإنترنت')};
const myName=()=>cleanPlayerName(($('mName')&&$('mName').value)||'متدرب');
const activeLang=()=>($('aiLang')&&$('aiLang').value)||'ar-SA';

async function login(){
 try{
  await load();
  const cred=await A.signInWithPopup(auth,new A.GoogleAuthProvider());
  const u=cred&&cred.user;
  if(u && typeof linkGoogleToCurrentAccount==='function'){
   linkGoogleToCurrentAccount(cleanPlayerName(u.displayName||'متدرب'), u.uid);
  }
 }catch(e){fail(e)}
}

async function create(){
 try{
  const id=Math.random().toString(36).slice(2,8).toUpperCase();
  const topic=(typeof TOPICS!=='undefined'&&TOPICS.length)?TOPICS[Math.floor(Math.random()*TOPICS.length)]:'التعلم مدى الحياة';
  await F.setDoc(F.doc(db,'matches',id),{topic,p1:auth.currentUser.uid,p2:''});
  open(id);
 }catch(e){fail(e)}
}

async function open(id){
 try{
  id=(id||($('mCode')&&$('mCode').value)||'').trim().toUpperCase();
  if(!/^[A-Z0-9]{4,8}$/.test(id))return say('اكتب كود الماتش');
  const ref=F.doc(db,'matches',id),snap=await F.getDoc(ref),uid=auth.currentUser.uid;
  if(!snap.exists())return say('الكود غير موجود');
  match=snap.data();
  if(match.p1===uid && match.p2===uid){return say('لا يمكنك اللعب ضد نفسك بحسابين في نفس الماتش')}
  if(match.p1!==uid && match.p2!==uid){
   if(match.p2)return say('الماتش مكتمل');
   await F.updateDoc(ref,{p2:uid});match.p2=uid;
  }
  code=id;try{localStorage.setItem('sd_match',id)}catch(e){}
  if($('mRoom'))$('mRoom').style.display='';
  if($('mTitle'))$('mTitle').textContent='كود الماتش: '+id;
  if($('mTopic'))$('mTopic').textContent='الموضوع: '+match.topic;
  say('');
  unsub&&unsub();
  unsub=F.onSnapshot(F.collection(db,'matches',id,'scores'),show,fail);
 }catch(e){fail(e)}
}

async function show(qs){
 const uid=auth.currentUser.uid;
 const all=qs.docs.map(d=>({uid:d.id,...d.data()})).filter((x,idx,arr)=>arr.findIndex(y=>y.uid===x.uid)===idx);
 const me=all.find(x=>x.uid===uid);
 if($('mGo'))$('mGo').style.display=me?'none':'';
 let html=all.map(x=>`<div class="srow"><b>${esc(cleanPlayerName(x.name))}</b><span class="tag pri">${Math.min(95,Math.max(0,+x.score||0))}/100</span></div>`).join('');
 if(all.length<2)html+=`<p class="mut">${me?'بانتظار المنافس… أرسل له كود الماتش':'ابدأ دقيقتك عندما تكون جاهزًا'}</p>`;
 else{
  const other=all.find(x=>x.uid!==uid);
  if(other){
   const win=me&&me.score>other.score;
   html+=`<h3>${!me?'':win?'🏆 فزت بالماتش!':me.score===other.score?'🤝 تعادل':'النتيجة للمنافس هذه المرة — جرّب مجددًا'}</h3>`;
   if(win){
    const ref=F.doc(db,'wins',code);
    try{
     if(!(await F.getDoc(ref)).exists()){
      await F.setDoc(ref,{uid,name:myName(),at:F.serverTimestamp()});
      board();
     }
    }catch(e){fail(e)}
   }
  }
 }
 if($('mScores'))$('mScores').innerHTML=html;
}

function rate(rawText, topicText, elapsedSec, langCode){
 const cleanText=dedupeAndroidSpeech(rawText);
 const isEn=/^en/i.test(langCode||activeLang())||(/[a-z]{4,}/i.test(cleanText)&&!/[\u0600-\u06FF]/.test(cleanText));
 const t=(typeof normA==='function'?normA(cleanText):cleanText).toLowerCase();
 const w=t.split(/[^\p{L}\p{M}\p{N}']+/u).filter(Boolean);
 const n=w.length;
 if(n<25 || (elapsedSec||0)<20)return 0;
 const c=v=>Math.max(0,Math.min(100,v));
 const targetPace=isEn?135:125;
 const pace=c(100-Math.abs(n-targetPace)*.72);
 const linkMarkers=isEn
  ?['first','second','third','moreover','furthermore','however','therefore','consequently','in addition','for example','for instance']
  :(typeof SEQ_N!=='undefined'?SEQ_N:['اولا','ثانيا','ثالثا','علاوة','بالاضافة','لذلك','نتيجة','من ناحية']);
 const linkHits=linkMarkers.filter(s=>t.includes(s)).length;
 const link=c(35+linkHits*15);
 const enFill=(cleanText.match(/\b(you know|i mean|like|sort of|kind of|umm+|uhh+|hmm+|err+)\b/gi)||[]).length;
 const arFill=(typeof countFill==='function'?countFill(t):0);
 const fillCount=isEn?(enFill+arFill):(arFill+enFill);
 const clean=c(100-(fillCount/n)*650);
 const vary=c((new Set(w).size/n)*138);
 const topicWords=((typeof normA==='function'?normA(topicText||''):topicText||'').toLowerCase().split(/[^\p{L}\p{M}\p{N}']+/u).filter(x=>x.length>2));
 const topicHits=topicWords.filter(tw=>t.includes(tw)).length;
 const persuasionMarkers=isEn
  ?/(because|since|reason|example|instance|evidence|proof|result|impact|effect|should|need to|must)/i.test(t)?18:0
  :/(لان|لسبب|مثال|دليل|برهان|نتيجة|اثر|يؤدي|نحتاج|يجب|ينبغي)/i.test(t)?18:0;
 const relevance=c(45+topicHits*14+persuasionMarkers);
 const rawScore=Math.round(pace*.25+link*.2+clean*.2+vary*.15+relevance*.2);
 return Math.min(95,Math.max(10,rawScore));
}

function speak(){
 if(busy)return;
 const R=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(!R)return say('هذا المتصفح لا يدعم التعرف على الكلام — استخدم Chrome أو Edge');
 if(!code||!match)return say('أنشئ ماتشًا أو ادخل بكود الماتش أولًا');
 const id=code,topicStr=(match&&match.topic)||'',langVal=activeLang(),rec=new R();
 let done='',part='',left=60,over=false,err='';
 rec.lang=langVal;
 rec.continuous=true;rec.interimResults=true;
 rec.onresult=e=>{
  part='';
  for(let i=e.resultIndex;i<e.results.length;i++){
   const r=e.results[i];
   if(r.isFinal)done=dedupeAndroidSpeech(done+' '+r[0].transcript);
   else part=r[0].transcript;
  }
  if($('mLive'))$('mLive').textContent=dedupeAndroidSpeech(done+' '+part);
 };
 rec.onerror=e=>{
  if(!['no-speech','aborted'].includes(e.error)){
   err=(typeof srError==='function'&&srError(e.error))||'تعذّر تشغيل الميكروفون';
   over=true;
  }
 };
 rec.onend=async()=>{
  if(!over){try{rec.start()}catch(e){}return}
  clearInterval(timer);busy=false;
  if($('mTime'))$('mTime').textContent='';
  if(err)return say(err);
  const full=dedupeAndroidSpeech(done+' '+part);
  const elapsed=Math.max(1,60-Math.max(0,left));
  const wordsCount=full.split(/\s+/).filter(Boolean).length;
  const score=rate(full,topicStr,elapsed,langVal);
  if(!score)return say('الكلام المسموع قصير أو أقل من 25 كلمة — تحدث بوضوح لمدة 20 ثانية على الأقل');
  try{
   await F.setDoc(F.doc(db,'matches',id,'scores',auth.currentUser.uid),{name:myName(),score:Math.round(score),words:wordsCount,sec:Math.round(elapsed),lang:langVal.slice(0,10)});
   say('تم تسجيل درجتك ('+Math.round(score)+'/100)');
  }catch(e){fail(e)}
 };
 busy=true;say('تحدث الآن…');if($('mLive'))$('mLive').textContent='';
 try{rec.start()}catch(e){busy=false;return say('تعذّر تشغيل الميكروفون')}
 const timer=setInterval(()=>{
  if($('mTime'))$('mTime').textContent=--left+' ثانية';
  if(left<=0||!($('view-match')&&$('view-match').classList.contains('on'))){over=true;clearInterval(timer);try{rec.stop()}catch(e){}}
 },1000);
}

async function board(){
 try{
  const q=F.query(F.collection(db,'wins'),F.where('at','>',new Date(Date.now()-7*864e5)),F.limit(500));
  const m={};
  (await F.getDocs(q)).forEach(d=>{
   const x=d.data(),safeN=cleanPlayerName(x.name);
   const p=m[x.uid]||(m[x.uid]={name:safeN,n:0});
   p.n++;
  });
  const top=Object.values(m).sort((a,b)=>b.n-a.n).slice(0,10);
  if($('mBoard'))$('mBoard').innerHTML=top.map((p,i)=>`<div class="srow"><b>${['🥇','🥈','🥉'][i]||(i+1)} ${esc(p.name)}</b><span class="tag ok">${p.n*30} نقطة · ${p.n} فوز</span></div>`).join('')||'<p class="mut">لا يوجد فائزون هذا الأسبوع بعد</p>';
 }catch(e){fail(e)}
}

async function deleteMyServerData(){
 try{
  await load();
  if(!auth||!auth.currentUser)return false;
  const uid=auth.currentUser.uid;
  const snap=await F.getDocs(F.collection(db,'matches'));
  for(const mDoc of snap.docs){
   try{await F.deleteDoc(F.doc(db,'matches',mDoc.id,'scores',uid));}catch(e){}
  }
  try{
   const wq=F.query(F.collection(db,'wins'),F.where('uid','==',uid));
   const wSnap=await F.getDocs(wq);
   for(const wDoc of wSnap.docs){
    try{await F.deleteDoc(F.doc(db,'wins',wDoc.id));}catch(e){}
   }
  }catch(e){}
  return true;
 }catch(e){
  console.warn(e);
  return false;
 }
}

window.Match={
 start(){load().then(()=>{try{if($('mCode'))$('mCode').value=$('mCode').value||localStorage.getItem('sd_match')||''}catch(e){}if(auth&&auth.currentUser)board()}).catch(fail)},
 login,create,open,speak,deleteMyServerData
};
})();
