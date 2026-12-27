/* تحسينات الخصوصية، توحيد الحساب، الحفظ التلقائي، وتحسين تقييم الإنجليزية والبحث (دون المساس بنظام الشهادات) */
(function(){
 window.syncUnifiedAccount = function(name, email){
  if(typeof S === 'undefined' || !S) return;
  S.linkedGoogle = { name, email: email ? email.replace(/(.{2}).+(@.+)/, '$1***$2') : '' };
  if(typeof save === 'function') save();
 };
 window.linkGoogleToCurrentAccount = function(name, uid){
  if(typeof S === 'undefined' || !S) return;
  S.googleUid = uid;
  if(typeof toast === 'function') toast('تم ربط حساب Google بحسابك بنجاح ✓');
  if(typeof save === 'function') save();
 };

 setInterval(function(){
  try{
   if(typeof S !== 'undefined' && S && typeof CUR !== 'undefined' && CUR){
    localStorage.setItem('sadak_auto_backup_' + CUR, JSON.stringify({at: Date.now(), state: S}));
   }
  }catch(e){}
 }, 60000);

 function wrapHelpersWhenReady(){
  if(typeof window.countFill === 'function' && !window.__sadakFillWrapped){
   const origCountFill = window.countFill;
   const EN_FILL_RE = /\b(you know|i mean|like|sort of|kind of|umm+|uhh+|hmm+|err+)\b/gi;
   window.countFill = function(t){
    const base = origCountFill(t);
    const m = String(t||'').match(EN_FILL_RE);
    return base + (m ? m.length : 0);
   };
   window.__sadakFillWrapped = true;
  }
  if(typeof window.infCount === 'function' && !window.__sadakInfWrapped){
   const origInfCount = window.infCount;
   window.infCount = function(){
    const q = document.getElementById('exSearch');
    if(q && q.value.trim()) return Math.max(origInfCount(), 500);
    return origInfCount();
   };
   window.__sadakInfWrapped = true;
  }
 }

 function injectPrivacyUI(){
  const footer = document.querySelector('footer .wrap');
  if(footer && !document.getElementById('sadakPrivacyLink')){
   const row = document.createElement('div');
   row.style.cssText = 'margin-top:10px;display:flex;gap:12px;justify-content:center;flex-wrap:wrap;font-size:12px';
   row.innerHTML = `
    <a href="#" id="sadakPrivacyLink" onclick="window.showSadakPrivacy();return false">سياسة الخصوصية</a>
    <a href="#" onclick="window.deleteAllServerAndLocal();return false" style="color:#ff6b81">حذف بياناتي من السيرفر والجهاز</a>
   `;
   footer.appendChild(row);
  }
 }

 window.showSadakPrivacy = function(){
  alert(
   'سياسة الخصوصية — صَدَاك:\n\n' +
   '1. بيانات حسابك وتقدمك وتقييماتك تُحفظ محليًا على جهازك فقط.\n' +
   '2. تحليل الكاميرا والحركة يتم داخل المتصفح على جهازك.\n' +
   '3. عند استخدام التعرف الصوتي، قد يرسل المتصفح الصوت لخدمته السحابية لتحويله إلى نص.\n' +
   '4. إذا أضفت مفتاح API للذكاء الاصطناعي، يُحفظ محليًا في متصفحك فقط ويُستخدم مباشرة من جهازك.\n' +
   '5. يمكنك في أي وقت حذف بياناتك من السيرفر (الماتشات ولوحة المتصدرين) ومن جهازك عبر زر الحذف أسفل الصفحة.'
  );
 };

 window.deleteAllServerAndLocal = async function(){
  if(!confirm('هل أنت متأكد من حذف بياناتك من السيرفر (الماتشات والفوز) ومن هذا الجهاز؟')) return;
  if(window.Match && typeof window.Match.deleteMyServerData === 'function'){
   await window.Match.deleteMyServerData();
  }
  try{
   if(typeof UKEY !== 'undefined' && UKEY) localStorage.removeItem(UKEY);
   if(typeof CUR !== 'undefined' && CUR) localStorage.removeItem('sadak_auto_backup_' + CUR);
  }catch(e){}
  if(typeof toast === 'function') toast('تم حذف بياناتك من السيرفر والجهاز ✓');
  setTimeout(()=>location.reload(), 800);
 };

 function onReady(){
  wrapHelpersWhenReady();
  injectPrivacyUI();
 }
 if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', onReady);
 else onReady();
 addEventListener('load', wrapHelpersWhenReady);
})();
