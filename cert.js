/* شهادة تقدير محسّنة بتصميم راقٍ باسم المستخدم بعد كل إنجاز */
(()=>{
const TIERS={
 bronze:{n:'برونزية',pts:10,c:['#7a4a22','#e3a86b','#a9652f','#f0c49a','#7a4a22'],bg:'#2a1a14',stars:'★'},
 silver:{n:'فضية',pts:20,c:['#7d8797','#f4f7fb','#a8b2c1','#ffffff','#7d8797'],bg:'#1d2638',stars:'★★'},
 gold:{n:'ذهبية',pts:30,c:['#b5862c','#fae5a6','#d4a442','#fff2c2','#b5862c'],bg:'#1b2458',stars:'★★★'},
 diamond:{n:'ماسية',pts:50,c:['#36c8f4','#e8fbff','#b79cff','#ffffff','#36c8f4'],bg:'#2b1a63',stars:'◆★◆'},
 legend:{n:'أسطورية',pts:100,c:['#c8901e','#fff6c9','#ffcf4a','#ffffff','#c8901e'],bg:'#3a1030',stars:'♛'}
};
function certificate(title, onAfterClose, tier='bronze', when=Date.now()){
 const T=TIERS[tier]||TIERS.bronze;
 const en=document.documentElement.lang==='en';
 const name=CUR==='guest'?(en?'Guest':'زائر'):((loadUsers()[CUR]||{}).n||CUR);
 const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
 document.getElementById('cert')?.remove();
 const m=document.createElement('div');m.id='cert';
 m.innerHTML=`<canvas width="1200" height="850" role="img"></canvas><div class="ctl"><button type="button" class="btn" disabled>${en?'Download':'تحميل الشهادة'}</button><button type="button" class="btn ghost">${en?'Close':'إغلاق'}</button></div>`;
 const c=m.querySelector('canvas'),x=c.getContext('2d'),[dl,cl]=m.querySelectorAll('button');
 c.setAttribute('aria-label',(en?'Certificate: ':'شهادة تقدير: ')+name+' — '+title);
 cl.onclick=()=>{m.remove();if(typeof onAfterClose==='function')onAfterClose();};
 dl.onclick=()=>{const a=document.createElement('a');a.download='sadak-certificate.png';a.href=c.toDataURL('image/png');a.click()};
 document.body.append(m);
 const ease=(t,s,d=.65)=>{const k=Math.max(0,Math.min(1,(t-s)/d));return 1-Math.pow(1-k,3)};
 const gold=x.createLinearGradient(160,80,1040,780);
 [0,.28,.52,.78,1].forEach((p,i)=>gold.addColorStop(p,T.c[i]));
 const cyan=x.createLinearGradient(300,0,900,0);
 [[0,'rgba(54,200,244,0)'],[.5,'rgba(54,200,244,.55)'],[1,'rgba(54,200,244,0)']].forEach(s=>cyan.addColorStop(...s));

 function text(t,y,size,color,k,w=700){
  x.globalAlpha=k;x.fillStyle=color;
  x.font=`${w} ${size}px "Amiri", "Traditional Arabic", Tahoma, serif`;
  x.fillText(t,600,y+(1-k)*20,960);
  x.globalAlpha=1;
 }
 function typeName(t){
  const k=Math.max(0,Math.min(1,(t-1.4)/1.4));if(!k)return;
  x.save();x.font='700 84px "Amiri", "Traditional Arabic", Tahoma, serif';
  const w=Math.min(x.measureText(name).width,920),shown=(w+28)*k,left=en?600-w/2-14:600+w/2+14-shown;
  x.beginPath();x.rect(left,325,shown,145);x.clip();
  x.fillStyle='#ffffff';x.shadowColor='rgba(250,229,166,.35)';x.shadowBlur=16;
  x.fillText(name,600,432,920);x.restore();
  if(k<1){x.fillStyle='#fae5a6';x.beginPath();x.arc(en?left+shown:left,432,6,0,7);x.fill()}
 }
 function draw(t){
  const bg=x.createRadialGradient(600,380,80,600,425,820);
  bg.addColorStop(0,T.bg);bg.addColorStop(.65,'#0e1330');bg.addColorStop(1,'#070a1b');
  x.fillStyle=bg;x.fillRect(0,0,1200,850);

  if(tier==='legend'){
   x.save();x.translate(600,425);x.rotate(t*.05);x.fillStyle='rgba(255,207,74,.07)';
   for(let i=0;i<24;i++){x.rotate(Math.PI/12);x.beginPath();x.moveTo(0,0);x.lineTo(760,-55);x.lineTo(760,55);x.fill()}
   x.restore();
   x.strokeStyle=gold;x.lineWidth=2;x.strokeRect(16,16,1168,818);
  }
  /* بطاقة داخلية راقية */
  x.fillStyle='rgba(255,255,255,.025)';
  x.fillRect(68,68,1064,714);

  x.direction=en?'ltr':'rtl';x.textAlign='center';x.textBaseline='alphabetic';
  const b=ease(t,0,1.2);
  x.strokeStyle=gold;
  x.lineWidth=7;x.setLineDash([2200*b,2200]);x.strokeRect(34,34,1132,782);
  x.lineWidth=2;x.strokeRect(54,54,1092,742);
  x.setLineDash([]);

  /* زخارف الزوايا */
  [[66,66,1,1],[1134,66,-1,1],[66,784,1,-1],[1134,784,-1,-1]].forEach(([px,py,sx,sy])=>{
   x.globalAlpha=b;x.strokeStyle=gold;x.lineWidth=3;
   [34,62,90].forEach(r=>{
    x.beginPath();
    x.moveTo(px+sx*r,py);
    x.quadraticCurveTo(px+sx*10,py+sy*10,px,py+sy*r);
    x.stroke();
   });
  });
  x.globalAlpha=1;

  if(tier==='legend'){x.globalAlpha=ease(t,.2);x.fillStyle=gold;x.font='64px serif';x.textAlign='center';x.fillText('♛',600,100);x.globalAlpha=1}
  /* شارة المنصة وخط فاصل */
  text(en?'SADAK ACADEMY · CERTIFICATE':'منصّة صَدَاك للتدريب الخطابي',132,34,'#9fe8ff',ease(t,.35),700);
  text(en?'Certificate of Excellence':'الشهادة ال'+T.n,220,74,gold,ease(t,.65),700);

  const l=ease(t,.9,1.2)*260;
  x.fillStyle=cyan;x.fillRect(600-l,252,l*2,2);

  text(en?'This certificate is proudly awarded to':'تُمنح هذه الشهادة بكل تقدير إلى',315,30,'#c6d0f5',ease(t,1.1),400);
  typeName(t);

  const u=ease(t,2.6,.7)*310;
  x.fillStyle=gold;x.fillRect(600-u,462,u*2,3);

  text(en?'For successfully completing':'وذلك لإتمامه بنجاح',522,30,'#c6d0f5',ease(t,2.85),400);
  text(title,585,46,gold,ease(t,3.05),700);

  /* ختم ذهبي أنيق */
  const s=ease(t,3.4,.55);
  if(s){
   x.save();x.translate(600,702);x.scale(1.35-.35*s,1.35-.35*s);x.globalAlpha=s;
   x.fillStyle=gold;
   x.beginPath();x.moveTo(-36,28);x.lineTo(-50,96);x.lineTo(-26,82);x.lineTo(-8,98);x.lineTo(0,42);x.lineTo(8,98);x.lineTo(26,82);x.lineTo(50,96);x.lineTo(36,28);x.fill();
   x.beginPath();for(let i=0;i<40;i++){const a=i*Math.PI/20,r=i%2?50:57;x.lineTo(Math.cos(a)*r,Math.sin(a)*r)}x.fill();
   x.fillStyle='#0e1436';x.beginPath();x.arc(0,0,41,0,7);x.fill();
   x.strokeStyle=gold;x.lineWidth=2;x.beginPath();x.arc(0,0,35,0,7);x.stroke();
   x.fillStyle=gold;x.font='46px serif';x.textBaseline='middle';x.font=(T.stars.length>1?24:46)+'px serif';x.fillText(T.stars,0,2);
   x.restore();
  }
  x.textBaseline='alphabetic';

  const date=new Date(when).toLocaleDateString(en?'en-GB':'ar-EG',{year:'numeric',month:'long',day:'numeric'});
  x.fillStyle='#c6d0f5';x.globalAlpha=ease(t,3.6);x.font='26px Tahoma';
  x.fillText(date,245,732);
  x.fillText(en?'Sadak Training Team':'إدارة منصّة صَدَاك',955,732);
  x.globalAlpha=1;

  if(t>3.9&&t<5.0){
   const p=-280+(t-3.9)*1400,g=x.createLinearGradient(p,0,p+200,110);
   g.addColorStop(0,'rgba(255,255,255,0)');
   g.addColorStop(.5,'rgba(255,255,255,.16)');
   g.addColorStop(1,'rgba(255,255,255,0)');
   x.fillStyle=g;x.fillRect(0,0,1200,850);
  }
 }
 function confetti(){
  const colors=['#fae5a6','#8b5cf6','#36c8f4','#49ddb4'];
  for(let i=0;i<45;i++){
   const p=document.createElement('i');p.className='confetti-piece';
   p.style.left=Math.random()*100+'%';
   p.style.background=colors[i%colors.length];
   p.style.setProperty('--fall',1.7+Math.random()*1.3+'s');
   p.style.setProperty('--drift',((Math.random()-.5)*220)+'px');
   p.style.setProperty('--spin',(360+Math.random()*700)+'deg');
   m.append(p);setTimeout(()=>p.remove(),3200);
  }
 }
 const done=()=>{draw(5.5);dl.disabled=false};
 if(still){done();return}
 let t0,party=false;
 (function frame(now){
  if(!m.isConnected)return;
  t0??=now||performance.now();const t=((now||t0)-t0)/1000;
  draw(t);if(t>3.5&&!party){party=true;confetti()}
  t<5.1?requestAnimationFrame(frame):done();
 })();
}
function award(key,title,tier){
 if(!S)return;
 S.certs=S.certs||{};
 const old=S.certs[key];
 /* شهادة واحدة لكل تمرين، وترتقي لو المستوى أعلى */
 if(!old||TIERS[tier].pts>(TIERS[old.tier]||TIERS.bronze).pts){S.certs[key]={title,tier,d:Date.now()};save()}
 certificate(title,null,tier);
}
const byScore=v=>v>=90?'diamond':v>=80?'gold':v>=70?'silver':'bronze';
const day=()=>new Date().toISOString().slice(0,10);
document.addEventListener('sd:exDone',({detail:d})=>award('ex:'+d.id,d.title,d.ratio>=1?'gold':d.ratio>=.5?'silver':'bronze'));
document.addEventListener('sd:camDone',({detail:{bs,es,away}})=>{
 if(away||bs==null||es==null||(bs+es)/2<60)return;
 award('cam:'+day(),'تدريب الكاميرا',byScore((bs+es)/2));
});
document.addEventListener('sd:aiDone',({detail})=>{
 if(detail.silent||!S.ai||!S.ai.metrics)return;
 const m=S.ai.metrics;
 if(S.ai.overall<60||(!m.spoke&&m.src!=='تحليل نص مُدخل'))return;
 award('ai:'+day(),'تقييم الخطاب',byScore(S.ai.overall));
});
const list=()=>Object.values((S&&S.certs)||{}).filter(x=>x&&TIERS[x.tier]).sort((a,b)=>b.d-a.d);
window.awardWin=(code,topic)=>{
 if(S&&!(S.certs&&S.certs['win:'+code]))award('win:'+code,'الفوز في ماتش: '+topic,'legend');
};
window.awardBot=(lv,topic)=>award('bot:'+day()+lv,'الفوز على المنافس الآلي: '+topic,{easy:'bronze',mid:'silver',hard:'gold'}[lv]);
window.renderCerts=function(){
 const box=document.getElementById('certList');if(!box)return;
 const L=list(),total=L.reduce((a,x)=>a+TIERS[x.tier].pts,0);
 box.innerHTML=`<div class="card" style="margin-bottom:14px;text-align:center">
  <div class="mut">رصيد الشهادات</div><b style="font-size:42px">${total}</b><span class="mut"> نقطة</span>
  <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:8px">${Object.entries(TIERS).map(([k,t])=>`<span class="tag" style="border-color:${t.c[1]}">${t.n} (${t.pts}ن): ${L.filter(x=>x.tier===k).length}</span>`).join('')}</div></div>
  <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:12px">${L.map((x,i)=>{const t=TIERS[x.tier];return `<div class="card" style="border:2px solid ${t.c[1]};background:linear-gradient(160deg,${t.bg},#0b1022)">
  <b style="color:${t.c[1]}">${t.stars} ${t.n}</b><h3 style="color:#fff;margin:8px 0">${esc(x.title)}</h3>
  <button type="button" class="btn sm" data-i="${i}">عرض الشهادة</button></div>`}).join('')||'<p class="mut">لسه مفيش شهادات — خلّص أول تمرين وهتظهر هنا.</p>'}</div>`;
 box.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{const x=L[+b.dataset.i];certificate(x.title,null,x.tier,x.d)});
};
})();
