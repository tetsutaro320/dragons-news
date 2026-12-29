{
const $=i=>document.getElementById(i),cv=$('c'),g=cv.getContext('2d');
const INK='#38160f',PC=['#dd3a24','#2a78c8','#2f9a4a','#d18a00'],rnd=n=>Math.floor(Math.random()*n);
const clamp=(v,a,b)=>v<a?a:v>b?b:v,TAU=Math.PI*2,touch=matchMedia('(pointer:coarse)').matches;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- data ---------- */
// su startup, ac active, rec recovery, hx/hy/r hitbox, d damage, an angle, bk base knockback, kg growth
const M=(su,ac,rec,hx,hy,r,d,an,bk,kg,o)=>({su,ac,rec,hx,hy,r,d,an,bk,kg,...o});
const NORMAL={
 jab:M(3,3,8,46,-34,27,4,40,4,3),
 side:M(11,4,19,64,-34,35,14,36,7,13,{chg:1}),
 up:M(9,5,19,8,-92,39,12,86,8,12,{chg:1}),
 down:M(8,5,19,44,-14,31,10,30,7,10,{chg:1,both:1}),
 nair:M(4,12,8,0,-34,52,7,45,5,6,{both:1,spin:1}),
 fair:M(8,4,14,54,-36,35,11,40,6,10),
 uair:M(6,5,13,4,-84,35,9,82,6,9),
 dair:M(12,5,18,4,6,33,11,-80,5,8)};
const MK=['jab','side','up','down','nair','fair','uair','dair','ns','ss','us','ds','ult'];
// 性能は2026年までの成績から雰囲気で決めたもの。名前・背番号は players.json と同じ
const CH=[
 {n:'岡林勇希',no:1,t:'外野手。高く跳び、急降下キャッチが得意',w:88,sp:6.7,jp:15,gr:.54,r:32,pw:.95,re:1.05,m:{
  ns:M(10,1,16,44,-44,0,0,0,0,0,{pr:5}),ss:M(9,14,16,40,-34,36,10,40,6,8,{dash:13}),
  us:M(5,16,14,0,-54,44,8,82,6,7,{rise:18,both:1,spin:1}),ds:M(10,18,16,0,-4,44,12,62,7,8,{plunge:1,both:1})}},
 {n:'細川成也',no:55,t:'今季25本塁打の大砲。一発が重い',w:102,sp:5.6,jp:14.2,gr:.66,r:37,pw:1.02,re:.98,m:{
  ns:M(15,1,18,44,-50,0,0,0,0,0,{pr:3}),ss:M(14,14,22,30,-36,38,10,48,7,8,{dash:10,hop:6}),
  us:M(7,14,17,0,-50,48,9,80,8,7,{rise:16.8,both:1}),ds:M(19,6,25,50,-14,42,12,68,8,9,{both:1,quake:1})}},
 {n:'田中幹也',no:2,t:'内野手。チーム一すばやく、突進が長い',w:94,sp:7.9,jp:15.4,gr:.64,r:29,pw:1.05,re:1.24,m:{
  ns:M(7,1,13,46,-40,0,0,0,0,0,{pr:1}),ss:M(8,12,16,58,-34,30,11,34,6,9,{dash:16}),
  us:M(4,18,14,0,-60,40,3,84,5,5,{rise:18,both:1,spin:1,mul:6}),ds:M(6,20,14,46,-30,30,3,55,5,4,{both:1,mul:7,spin:1})}},
 {n:'福永裕基',no:7,t:'内野手。10本塁打15盗塁の万能型',w:97,sp:6.5,jp:14.2,gr:.62,r:34,pw:.97,re:1,m:{
  ns:M(12,1,16,40,-40,0,0,0,0,0,{pr:0}),ss:M(9,22,14,14,-32,40,10,42,6,8,{dash:11,spin:1}),
  us:M(5,16,14,0,-46,48,9,80,7,7,{rise:16.5,both:1,spin:1}),ds:M(12,18,16,0,-6,46,13,60,7,9,{plunge:1,both:1})}},
 {n:'サノー',no:23,t:'内野手。いちばん重くて力もち、足はおそい',w:122,sp:5,jp:14.6,gr:.7,r:41,pw:1.14,re:1,m:{
  ns:M(16,1,20,44,-60,0,0,0,0,0,{pr:3}),ss:M(16,16,24,34,-38,42,11,38,7,9,{dash:9.5,arm:1}),
  us:M(8,14,18,0,-50,48,10,78,8,8,{rise:17,both:1}),ds:M(20,6,26,52,-14,44,13,70,8,10,{both:1,quake:1})}},
 {n:'石伊雄太',no:9,t:'捕手。守りがかたく、まわりをはじき返す',w:106,sp:5.8,jp:14.2,gr:.64,r:36,pw:.97,re:.98,m:{
  ns:M(14,1,18,44,-44,0,0,0,0,0,{pr:4}),ss:M(12,16,18,30,-36,42,11,50,7,8,{dash:11,arm:1}),
  us:M(6,14,16,0,-50,48,9,80,7,7,{rise:16.8,both:1}),ds:M(16,5,24,0,-36,62,9,35,7,6,{both:1,ring:1})}},
 {n:'髙橋宏斗',no:19,t:'投手。速い直球で遠くから攻める',w:94,sp:6.1,jp:14.4,gr:.6,r:34,pw:.93,re:1.02,m:{
  ns:M(11,1,17,46,-44,0,0,0,0,0,{pr:6}),ss:M(10,14,16,36,-34,38,10,42,6,8,{dash:12}),
  us:M(5,16,14,0,-50,46,8,82,6,7,{rise:17.4,both:1,spin:1}),ds:M(12,18,16,0,-6,44,12,60,7,8,{plunge:1,both:1})}},
 {n:'松山晋也',no:90,t:'抑え投手。ふわりと浮き、落ちる魔球を投げる',w:86,sp:5.8,jp:13.6,gr:.48,r:35,pw:.93,re:1,m:{
  ns:M(14,1,16,44,-52,0,0,0,0,0,{pr:7}),ss:M(10,16,14,30,-34,42,9,60,7,7,{dash:9.5,hop:5}),
  us:M(6,12,16,0,-60,44,7,85,6,6,{rise:17,both:1}),ds:M(10,7,18,0,-34,78,8,25,9,6,{both:1,ring:1})}}];
const NC=CH.length;
// 超必殺技（MPが満タンで1回）。CHと同じ並び
const ULT=[['疾風ダイビングキャッチ',M(12,26,20,20,-34,58,21,40,10,11,{dash:23})],
 ['場外フルスイング',M(20,8,28,84,-44,88,28,38,12,12,{bat:1})],
 ['電光石火ベースラン',M(8,44,16,0,-32,58,9,55,8,8,{dash:19,both:1,spin:1,mul:11,zig:1})],
 ['走攻守トルネード',M(8,36,18,0,-54,88,9,80,8,8,{both:1,spin:1,mul:9,rise:13})],
 ['大地震ストンプ',M(24,10,30,95,-14,82,25,74,10,11,{both:1,quake:1})],
 ['鉄壁ホームベース',M(14,14,24,0,-36,140,20,42,10,11,{both:1,ring:1})],
 ['剛球ど真ん中',M(16,1,28,50,-44,0,0,0,0,0,{pr:8})],
 ['消える魔球・三連投',M(14,27,18,44,-52,0,0,0,0,0,{pr:9,n:3})]];
ULT.forEach(([n,m],i)=>{m.ult=1;CH[i].m.ult=m;CH[i].un=n});
CH.forEach(c=>{for(const k in NORMAL)c.m[k]=NORMAL[k]});
const PR=[ // projectiles
 {r:14,vx:11,vy:-4,gr:.32,life:80,d:7,an:45,bk:4,kg:5,col:'#5fd0ae'},
 {r:9,vx:17,vy:0,gr:0,life:38,d:4,an:25,bk:3,kg:3,col:'#ffffff'},
 {r:24,vx:4.6,vy:0,gr:0,life:120,d:9,an:50,bk:5,kg:6,col:'#c79be8'},
 {r:18,vx:7,vy:-12,gr:.55,life:90,d:11,an:65,bk:6,kg:7,col:'#f2a33a'},
 {r:17,vx:9,vy:-1,gr:.05,life:70,d:8,an:42,bk:5,kg:6,col:'#e58a8f'},
 {r:12,vx:13,vy:3.5,gr:-.16,life:62,d:6,an:55,bk:4,kg:5,col:'#8fc3ea'},
 {r:11,vx:19,vy:0,gr:.02,life:48,d:6,an:30,bk:4,kg:5,col:'#fff'},
 {r:14,vx:9,vy:-3,gr:.24,life:80,d:9,an:50,bk:5,kg:6,col:'#ffe066'},
 {r:42,vx:25,vy:0,gr:0,life:70,d:24,an:36,bk:10,kg:11,col:'#ffb0a0',prc:1},
 {r:24,vx:12,vy:-5,gr:.3,life:90,d:11,an:52,bk:7,kg:8,col:'#d9b8ff'}];
const ST=[
 {n:'マウンド',w:470,p:[{x:0,y:-180,w:95,mx:250,s:.011}]},
 {n:'ベンチ屋根',w:410,p:[{x:-240,y:-135,w:90},{x:225,y:-230,w:100}]},
 {n:'バックネット裏',w:340,p:[{x:-500,y:-90,w:75,my:110,s:.016},{x:500,y:-90,w:75,my:-110,s:.016},{x:0,y:-210,w:80}]}];
const BX=1000,BT=-850,BB=520,SEA=430;
const S=['free','atk','hurt','guard','dodge','ledge','dead','out','stun'];

/* ---------- sound ---------- */
let AC=null,snd=true;try{snd=localStorage.getItem('bk-snd')!=='0'}catch{}
const wake=()=>{if(!AC)try{AC=new AudioContext()}catch{}if(AC?.state==='suspended')AC.resume().catch(()=>{})};
function tone(f0,f1,d,type='square',v=.08,at=0){if(!snd||!AC||AC.state!=='running')return;const t=AC.currentTime+at,o=AC.createOscillator(),a=AC.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+d);a.gain.setValueAtTime(v,t);a.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(a).connect(AC.destination);o.start(t);o.stop(t+d)}
const sfx={hit:p=>{tone(220+p*6,50,.12+p*.006,'square',.09);tone(90,40,.18,'triangle',.2)},jump:()=>tone(260,520,.1,'sine',.09),swing:()=>tone(420,180,.07,'triangle',.05),guard:()=>tone(900,600,.08,'triangle',.1),ko:()=>{tone(700,60,.6,'sawtooth',.1);tone(120,30,.7,'square',.12)},cnt:()=>tone(520,520,.14,'triangle',.14),go:()=>tone(880,1040,.35,'triangle',.16),win:()=>[523,659,587,784,1046].forEach((f,i)=>tone(f,f,.22,'triangle',.13,i*.13))};
/* ---------- BGM ---------- */
// このゲームのために作った曲「スタンドマーチ」。1文字=8分音符、数字はド(C5)からの半音、'.'は伸ばす、'-'は休み
const LEAD=['-5 . 0 2 4 . 7 .','9 . 7 4 0 . - -','5 . 4 5 9 . 5 .','7 . . 2 7 . - -','4 . 7 . 12 . 11 9','7 . 4 . -1 . - -','-3 0 5 9 11 . 7 2','0 . 0 0 0 . - -',
 '9 . 9 7 4 . - -','5 . 5 4 0 . - -','4 7 12 . 7 . 4 .','2 . . . - - - -','2 5 9 . 5 . 2 .','0 4 9 . 4 . 0 .','5 . 7 . 9 . 11 .','14 . 11 . 7 . - -'].join(' ').split(' ');
const CD=[[0,4,7],[-3,0,4],[-7,-3,0],[-5,-1,2],[0,4,7],[-8,-5,-1],[-7,-3,0],[0,4,7],[-3,0,4],[-7,-3,0],[0,4,7],[-5,-1,2],[-10,-7,-3],[-3,0,4],[-7,-3,0],[-5,-1,2]];
let bgm='march',bus=null,nz=null,pos=0,nextT=0,song=null,songSrc=null,songName='';try{bgm=localStorage.getItem('bk-bgm')||'march'}catch{}
const hz=n=>523.25*2**(n/12);
function voice(f,t,d,type,v,cut){const o=AC.createOscillator(),a=AC.createGain(),l=AC.createBiquadFilter();o.type=type;o.frequency.value=f;l.type='lowpass';l.frequency.setValueAtTime(cut*.5,t);l.frequency.linearRampToValueAtTime(cut,t+.04);
 a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(v,t+.018);a.gain.setValueAtTime(v*.8,t+Math.max(.02,d-.05));a.gain.linearRampToValueAtTime(0,t+d);o.connect(l).connect(a).connect(bus);o.start(t);o.stop(t+d+.02)}
function hitN(t,d,f,v,type='bandpass'){const b=AC.createBufferSource(),l=AC.createBiquadFilter(),a=AC.createGain();b.buffer=nz;l.type=type;l.frequency.value=f;a.gain.setValueAtTime(v,t);a.gain.exponentialRampToValueAtTime(.001,t+d);b.connect(l).connect(a).connect(bus);b.start(t,Math.random()*.4,d+.02)}
function kick(t){const o=AC.createOscillator(),a=AC.createGain();o.frequency.setValueAtTime(130,t);o.frequency.exponentialRampToValueAtTime(42,t+.13);a.gain.setValueAtTime(.5,t);a.gain.exponentialRampToValueAtTime(.001,t+.2);o.connect(a).connect(bus);o.start(t);o.stop(t+.22)}
function beat(i,t,u){const bar=i>>3,q=i&7,c=CD[bar],n=LEAD[i];
 if(n!=='.'&&n!=='-'){let k=1;while(LEAD[i+k]==='.')k++;const d=u*k*.93;voice(hz(+n),t,d,'sawtooth',.085,2600);voice(hz(+n)*1.004,t,d,'sawtooth',.05,2000);if(bar>7)voice(hz(+n-12),t,d,'square',.03,1400)}
 if(q%4===0)voice(hz(c[q?1:0]-24),t,u*1.6,'triangle',.2,900);
 if(q%2)for(const m of c)voice(hz(m-12),t,u*.45,'square',.022,1500);
 if(q%4===0)kick(t);if(q%4===2)hitN(t,.13,1900,.22);if(q===7)hitN(t+u/2,.07,1900,.1);hitN(t,.03,7500,.05,'highpass');
 if(bar>7?[0,2,3,4,6].includes(q)&&bar%2:q===4||q===6)hitN(t,.07,1250,.26)}
const DBN='butto-stadium',dbo=()=>new Promise((ok,ng)=>{const r=indexedDB.open(DBN,1);r.onupgradeneeded=()=>r.result.createObjectStore('f');r.onsuccess=()=>ok(r.result);r.onerror=()=>ng(r.error)});
const dbDo=async(m,fn)=>{const d=await dbo();try{return await new Promise((ok,ng)=>{const q=fn(d.transaction('f',m).objectStore('f'));q.onsuccess=()=>ok(q.result);q.onerror=()=>ng(q.error)})}finally{d.close()}};
function setSong(file){if(song){song.pause();URL.revokeObjectURL(song.src)}else{song=new Audio();song.loop=true;song.playsInline=true}song.src=URL.createObjectURL(file);songName=file.name||'自分の曲'}
function bgmTick(){if(!AC||AC.state!=='running')return;
 if(!bus){bus=AC.createGain();bus.gain.value=0;bus.connect(AC.destination);nz=AC.createBuffer(1,AC.sampleRate*.6,AC.sampleRate);const a=nz.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1}
 const own=bgm==='own'&&song,on=snd&&!document.hidden&&bgm!=='off',play=G&&!G.demo;
 if(own&&!songSrc){songSrc=AC.createMediaElementSource(song);songSrc.connect(bus)}
 bus.gain.setTargetAtTime(!on?0:G?.cut.length?.14:G?.pause||!play?.42:own?.6:.75,AC.currentTime,.08);
 if(song){if(on&&own){if(song.paused)song.play().catch(()=>{})}else if(!song.paused)song.pause()}
 if(!on||own){nextT=0;return}
 // だれかの残りが1になったら、少し速くなる
 const u=play&&!G.over&&G.t>300&&G.fs.some(f=>f.st===1&&f.s!=='out')?.172:.196;
 if(!nextT||nextT<AC.currentTime)nextT=AC.currentTime+.08;while(nextT<AC.currentTime+.3){beat(pos,nextT,u);pos=(pos+1)%LEAD.length;nextT+=u}}
setInterval(bgmTick,80);

/* ---------- match ---------- */
let G=null,cam={x:0,y:-120,z:.8},shake=0,fx=[];
const blank=()=>({l:0,r:0,u:0,d:0,j:0,a:0,s:0,g:0,x:0});
function fighter(slot,c,name,o){return{slot,c,name,own:true,cpu:0,x:0,y:0,vx:0,vy:0,f:1,dmg:0,st:3,s:'free',t:0,mv:'jab',chg:0,cing:0,aid:0,pt:0,jmp:1,gr:true,plat:null,sh:100,inv:0,stun:0,fz:0,hn:0,by:-1,kos:0,us:0,ss:0,ad:0,lg:0,drop:0,bj:0,ba:0,bs:0,bx:0,mp:0,ut:-999,ca:0,pi:blank(),hits:[],sq:0,an:0,ps:[],ai:{t:0,i:blank()},...o}}
function newMatch(list,stage,stocks,o={}){
 const xs=[-260,260,-90,90];
 const fs=list.map((p,i)=>{const f=fighter(i,p.c,p.n,p.o);f.x=xs[i];f.f=f.x<0?1:-1;f.st=stocks;return f});
 G={fs,stage:ST[stage],si:stage,t:0,cd:o.demo?0:200,pr:[],pid:0,over:0,ord:[],demo:!!o.demo,net:o.net||null,cut:[],pause:false,last:null};fx=[];if(!o.demo){pos=0}
 cam.x=0;cam.y=-120;return G}
const plats=()=>G.stage.p.map(p=>({x:p.x+(p.mx?Math.sin(G.t*p.s)*p.mx:0),y:p.y+(p.my?Math.sin(G.t*p.s)*p.my:0),w:p.w,dx:p.mx?Math.cos(G.t*p.s)*p.mx*p.s:0}));
let PL=[];
const live=f=>f.s!=='dead'&&f.s!=='out';
const mvOf=f=>CH[f.c].m[f.mv];
function setS(f,s){f.s=s;f.t=0;f.pt=0;f.cing=0}
function start(f,mv){f.mv=mv;setS(f,'atk');f.chg=0;f.aid++;f.sq=.12;sfx.swing()}
const gain=(f,n)=>{if(G.t-f.ut<110)return;const a=f.mp;f.mp=Math.min(100,f.mp+n);if(a<100&&f.mp>=100&&!f.cpu&&!G.demo)[660,880,1320].forEach((h,i)=>tone(h,h,.12,'triangle',.1,i*.07))};
// カットインの間は全員の画面を止める。通信中は、相手の技が届いた端末から順に止まる
const CUT=88;
// 技名のさけび声。端末の読み上げ音声を使う。[読み, 高さ, 速さ]。本人の声をまねたものではない
const CRY=[['しっぷう！ダイビングキャッチ！',1.25,1.35],['じょうがい！フルスイング！',.7,1.2],['でんこうせっか！ベースラン！',1.5,1.5],['そうこうしゅ！トルネード！',1.1,1.35],['だいじしん！ストンプ！',.5,1.15],['てっぺき！ホームベース！',.85,1.25],['ごうきゅう！どまんなか！',1.15,1.25],['きえるまきゅう！さんれんとう！',.95,1.4]];
const SY=window.speechSynthesis;let spoke=false;
// iPhoneは、画面をさわったときに一度使っておかないと、あとから声が出ない
const wakeVoice=()=>{if(spoke||!SY||!window.SpeechSynthesisUtterance)return;spoke=true;try{const u=new SpeechSynthesisUtterance(' ');u.lang='ja-JP';u.volume=0;SY.speak(u)}catch{}};
for(const e of['pointerup','keydown'])addEventListener(e,wakeVoice,true);
function cry(k){if(!snd||!SY||!window.SpeechSynthesisUtterance)return;try{if(SY.speaking||SY.pending)SY.cancel();const[t,p,r]=CRY[k],u=new SpeechSynthesisUtterance(t),v=SY.getVoices().find(v=>/^ja/i.test(v.lang));u.lang='ja-JP';if(v)u.voice=v;u.pitch=p;u.rate=r;u.volume=1;cry.u=u;SY.speak(u)}catch{}}
function cutIn(f){if(f.ca===f.aid)return;f.ca=f.aid;if(G.demo)return;G.cut.push({f,t:CUT});tone(180,900,.35,'sawtooth',.08);tone(90,45,.6,'triangle',.2,.3)}
function puff(x,y,n,col,sp=4){for(let i=0;i<n;i++){const a=Math.random()*TAU,v=sp*(.4+Math.random());fx.push({k:'p',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-1,r:4+Math.random()*7,c:col,l:22,m:22})}}
function hitFx(x,y,p){fx.push({k:'s',x,y,r:26+p*2.2,a:Math.random()*3,l:12,m:12});puff(x,y,Math.min(12,4+p/3|0),'#ffc62b',5+p*.15);shake=Math.max(shake,Math.min(16,p*.55));sfx.hit(p)}

function control(f,i){
 const c=CH[f.c],p=f.pi,hit=k=>i[k]&&!p[k];
 if(hit('j'))f.bj=7;if(hit('a'))f.ba=7;if(hit('s'))f.bs=7;if(hit('x'))f.bx=12;
 const dir=(i.r?1:0)-(i.l?1:0),tapD=hit('d'),tapG=hit('g'),tapSide=hit('l')||hit('r'),tapU=hit('u');
 f.pi={...i};
 for(const k of['bj','ba','bs','bx'])if(f[k])f[k]--;
 if(f.fz>0)return;
 if(f.s==='ledge'){
  if(f.t>8){if(f.bj||tapU||i.u){f.s='free';f.vy=-c.jp*.95;f.vx=f.f*3;f.bj=0;f.inv=16;f.lg=30;sfx.jump()}
   else if(i.d||dir===-f.f){f.s='free';f.lg=30;f.vy=2}else if(dir===f.f||f.t>160){f.x+=f.f*52;f.y=0;f.s='free';f.gr=true;f.inv=14;f.lg=20}}
  return}
 if(f.s==='guard'){
  if(!i.g||!f.gr){setS(f,'free');return}
  if(tapSide&&dir){f.f=dir;setS(f,'dodge');f.vx=dir*10;f.inv=18;return}
  if(f.bj){setS(f,'free')}else return}
 if(f.s==='free'){
  const md=dir;
  if(f.bx&&f.mp>=100){f.bx=0;f.mp=0;f.ut=G.t;if(md)f.f=md;start(f,'ult');f.inv=mvOf(f).su+8;cutIn(f);return}
  if(f.ba){f.ba=0;if(md)f.f=md;start(f,f.gr?(i.u?'up':i.d?'down':md?'side':'jab'):(i.u?'uair':i.d?'dair':md?'fair':'nair'));return}
  if(f.bs){const k=i.u?'us':i.d?'ds':md?'ss':'ns';
   if(!((k==='us'&&f.us)||(k==='ss'&&f.ss&&!f.gr))){f.bs=0;if(md)f.f=md;if(k==='us')f.us=1;if(k==='ss')f.ss=1;start(f,k);return}}
  if(f.bj&&(f.gr||f.jmp>0)){if(!f.gr){f.jmp--;puff(f.x,f.y,5,'#fff',3)}f.vy=-c.jp*(f.gr?1:.94);f.gr=false;f.plat=null;f.bj=0;f.sq=-.22;if(md)f.vx=md*c.sp;sfx.jump()}
  if(i.g&&f.gr&&f.sh>12){setS(f,'guard');f.vx*=.4;return}
  if(tapG&&!f.gr&&!f.ad){f.ad=1;setS(f,'dodge');f.inv=20;f.vx=md*8;f.vy=i.u?-7:i.d?7:-1;return}
  if(tapD&&f.gr&&f.plat){f.drop=12;f.gr=false;f.plat=null;f.y+=3}
  else if(i.d&&!f.gr&&f.vy>0)f.vy=Math.max(f.vy,13);
  if(f.gr){if(md){f.f=md;f.vx+=clamp(md*c.sp-f.vx,-1.1,1.1)}else f.vx*=.76}
  else if(md)f.vx+=clamp(md*c.sp-f.vx,-.5,.5);else f.vx*=.97;
 }else if(f.s==='hurt'){f.vx+=dir*.14}
 else if(f.s==='atk'){if(!f.gr&&!mvOf(f).dash)f.vx+=dir*.22;
  const m=mvOf(f);if(m.chg&&f.t===m.su-3&&i.a&&f.chg<50){f.cing=1;f.chg++}else f.cing=0}
}
function body(f){ // physics for fighters this device owns
 const c=CH[f.c],w=G.stage.w;
 if(f.s==='out')return;
 if(f.s==='dead'){if(++f.t>70){setS(f,'free');f.x=0;f.y=-420;f.vx=f.vy=0;f.inv=130;f.dmg=0;f.jmp=1;f.us=f.ss=f.ad=0;f.sh=100;f.gr=false}return}
 if(f.fz>0){f.fz--;return}
 f.pt=f.t;if(!f.cing)f.t++;
 for(const k of['inv','lg','drop'])if(f[k]>0)f[k]--;
 if(f.s!=='guard')f.sh=Math.min(100,f.sh+.22);else{f.sh-=.28;if(f.sh<=0){setS(f,'stun');f.sh=40;f.vy=-7;f.gr=false}}
 if(f.s==='ledge'){f.vx=f.vy=0;f.x=-f.f*(w+c.r*.7);f.y=34;return}
 let grav=c.gr;
 if(f.s==='atk'){const m=mvOf(f),end=m.su+m.ac+m.rec;
  if(m.pr!=null&&f.t>=m.su&&(f.t-m.su)%9===0&&f.t<m.su+9*(m.n||1))shoot(f,m.pr,(f.t-m.su)/9);
  if(m.ult&&!m.rise&&!f.gr){grav=.08;f.vy*=.7}
  if(m.zig&&(f.t-m.su)%11===0&&f.t>m.su&&f.t<m.su+m.ac)f.f=-f.f;
  if(m.rise){if(f.t===m.su){f.vy=-m.rise;f.gr=false;f.plat=null}if(f.t<m.su)f.vy*=.6}
  if(m.dash&&f.t>=m.su&&f.t<m.su+m.ac){f.vx=f.f*m.dash;grav=.12;if(f.vy>0)f.vy*=.5;if(m.hop&&f.t===m.su)f.vy=-m.hop,f.gr=false}
  if(m.plunge&&f.t===m.su){f.vy=f.gr?0:20}
  if(m.plunge&&f.t<m.su&&!f.gr)f.vy=-2;
  if(m.quake&&f.t===m.su){puff(f.x,f.y,14,'#fff3d0',8);shake=Math.max(shake,8)}
  if(f.gr&&!m.dash)f.vx*=.8;
  if(f.t>=end)setS(f,'free')}
 else if(f.s==='hurt'){if(f.vy<0)grav=.42;f.vx*=.966;f.vy*=.982;if(f.t>=f.stun)setS(f,'free')}
 else if(f.s==='dodge'){if(f.t>24){setS(f,'free');f.vx*=.4}else if(f.gr)f.vx*=.95;else{grav=.15;f.vx*=.94}}
 else if(f.s==='stun'){f.vx*=.9;if(f.t>110)setS(f,'free')}
 else if(f.s==='guard')f.vx*=.8;
 f.vy+=grav;const mf=f.s==='hurt'||f.mv==='ds'&&f.s==='atk'?26:c.gr*22;if(f.vy>mf)f.vy=mf;
 const oy=f.y;f.x+=f.vx;f.y+=f.vy;
 if(f.s==='atk'&&f.mv==='ult'&&mvOf(f).dash&&Math.abs(f.x-f.vx)<=w&&Math.abs(f.x)>w-14){f.x=Math.sign(f.x)*(w-14);f.vx=0} // 突進の超必殺は足場の端で止まる
 if(f.plat!=null&&f.gr){const p=PL[f.plat];f.x+=p.dx;f.y=p.y;f.vy=0}
 let gr=false,pl=null;
 if(f.vy>=0){
  if(Math.abs(f.x)<=w+8&&oy<=14&&f.y>=0){gr=true;f.y=0}
  else if(!f.drop)PL.forEach((p,k)=>{if(!gr&&Math.abs(f.x-p.x)<=p.w+6&&(f.plat===k||oy<=p.y+9&&f.y>=p.y)){gr=true;f.y=p.y;pl=k}})}
 if(gr&&!f.gr){f.sq=.2;f.jmp=1;f.us=f.ss=f.ad=0;if(f.s==='hurt'&&Math.hypot(f.vx,f.vy)>15&&f.vy>9){gr=false;pl=null;f.vy*=-.55;puff(f.x,f.y,8,'#fff',4)}
  else if(f.s==='hurt'){setS(f,'free');f.vx*=.5}else if(f.s==='atk'&&/air$/.test(f.mv))setS(f,'free');puff(f.x,f.y,3,'#fff',2)}
 if(gr){f.vy=0;f.jmp=1;f.us=0;if(f.s!=='atk')f.ss=0}
 f.gr=gr;f.plat=pl;
 if(!gr&&f.y>12&&f.y-c.r*1.6<100&&Math.abs(f.x)<w+c.r*.7){const s=f.x<0?-1:1;f.x=s*(w+c.r*.7);if(f.vx*s<0)f.vx=0}
 if(!gr&&(f.s==='free'||f.s==='atk'&&f.mv==='us'&&f.vy>-6)&&f.vy>-3&&!f.lg){const s=f.x<0?-1:1,d=Math.abs(f.x)-w;
  if(d>0&&d<50&&f.y>8&&f.y<90&&!f.pi.d){setS(f,'ledge');f.f=-s;f.inv=26;f.jmp=1;f.us=f.ss=f.ad=0;f.vx=f.vy=0}}
 if(Math.abs(f.x)>BX||f.y>BB||(f.y<BT&&f.s==='hurt'))ko(f)}
function ko(f){f.st--;const by=G.fs[f.by];if(by&&by!==f)by.kos++;koFx(f);f.vx=f.vy=0;f.by=-1;setS(f,f.st>0?'dead':'out');if(f.st<=0)G.ord.push(f.slot)}
function koFx(f){const x=clamp(f.x,-BX,BX),y=clamp(f.y,BT,SEA+20);fx.push({k:'k',x,y,a:Math.atan2(-150-y,-x),l:40,m:40,c:PC[f.slot]});puff(x,y,24,y>300?'#ffffff':PC[f.slot],14);shake=20;sfx.ko()}
function shoot(f,k,i=0){const q=PR[k],p={id:f.slot+':'+(++G.pid),k,o:f.slot,x:f.x+f.f*44,y:f.y-CH[f.c].r-8,vx:q.vx*f.f,vy:q.vy-i*2.6,t:0};G.pr.push(p);f.ps.push({...p,at:G.t});if(f.ps.length>3)f.ps.shift()}
const mid=f=>f.y-CH[f.c].r;
function hurtBy(v,o,q){ // q:{d,an,bk,kg,dir,x,y,key,ch}
 if(v.hits.includes(q.key)||v.inv>0||!live(v))return false;
 v.hits.push(q.key);if(v.hits.length>24)v.hits.shift();
 const mvv=v.s==='atk'?mvOf(v):null;
 if(v.s==='guard'){v.sh-=q.d*2;v.vx=q.dir*(3+q.d*.3);v.fz=3;sfx.guard();fx.push({k:'s',x:q.x,y:q.y,r:22,a:0,l:8,m:8});return true}
 v.dmg=Math.min(999,v.dmg+q.d);gain(v,q.d*.45);if(o.own)gain(o,q.d*.95);v.by=o.slot;v.hn++;
 const pw=(q.bk*.95+q.kg*1.62*v.dmg/100)*(1+q.ch*.35)*(100/CH[v.c].w);
 if(mvv?.arm&&v.t<mvv.su+mvv.ac&&pw<13){hitFx(q.x,q.y,pw*.5);return true}
 let an=q.an;if(an<0&&v.gr)an=78;
 const a=an*Math.PI/180;
 setS(v,'hurt');v.vx=Math.cos(a)*pw*q.dir*1.25;v.vy=-Math.sin(a)*pw*1.12;v.gr=false;v.plat=null;v.y-=2;v.stun=6+pw*1.55;v.f=-q.dir;v.us=0;
 const fz=Math.min(11,2+q.d*.45)|0;v.fz=fz;if(o.own&&q.mel)o.fz=fz;
 hitFx(q.x,q.y,pw);return true}
function hitOf(a){ // active hitboxes of an attacker for this step
 if(a.s!=='atk')return null;const m=mvOf(a),c=CH[a.c];if(!m.r)return null;
 const t0=Math.max(a.pt+1,m.su),t1=Math.min(a.t,m.su+m.ac-1);if(t0>t1)return null;
 const s=c.r/34,b=[{x:a.x+a.f*m.hx*c.re*s,y:a.y+m.hy*s,r:m.r*s}];
 if(m.both&&m.hx)b.push({x:a.x-a.f*m.hx*c.re*s,y:b[0].y,r:b[0].r});
 return{m,b,key:a.slot+':'+a.aid+':'+(m.mul?Math.floor((a.t-m.su)/m.mul):0)}}
function collide(){
 for(const a of G.fs){const h=hitOf(a);if(!h)continue;const pw=CH[a.c].pw;
  for(const v of G.fs){if(v===a||!v.own||!live(v))continue;const r=CH[v.c].r;
   for(const b of h.b)if(Math.hypot(v.x-b.x,(mid(v)-b.y)*.85)<b.r+r){const m=h.m,ch=a.chg/50;
    hurtBy(v,a,{d:m.d*pw*(1+ch*.45),an:m.an,bk:m.bk,kg:m.kg*Math.sqrt(pw),dir:m.both?(v.x>=a.x?1:-1):a.f,x:(b.x+v.x)/2,y:(b.y+mid(v))/2,key:h.key,ch,mel:1});break}}}
 G.pr=G.pr.filter(p=>{const q=PR[p.k];p.t++;p.vy+=q.gr;p.x+=p.vx;p.y+=p.vy;
  if(p.t>q.life||p.y>SEA)return false;
  if(p.vy>0&&p.y+q.r>0&&p.y<40&&Math.abs(p.x)<G.stage.w){if(p.k===0&&!p.b){p.b=1;p.vy=-6}else{puff(p.x,p.y,6,q.col,3);return false}}
  for(const v of G.fs){if(v.slot===p.o||!live(v)||v.inv>0)continue;
   if(Math.hypot(v.x-p.x,mid(v)-p.y)<q.r+CH[v.c].r){if(v.own)hurtBy(v,G.fs[p.o],{...q,dir:Math.sign(p.vx)||1,x:p.x,y:p.y,key:'p'+p.id,ch:0});if(q.prc)continue;puff(p.x,p.y,8,q.col,4);return false}}
  return true})}

/* ---------- computer player ---------- */
function think(f){
 const A=f.ai,i=A.i,L=f.cpu;if(--A.t>0&&live(f)&&Math.abs(f.x)<G.stage.w)return i;
 A.t=[0,20,10,5][L]+rnd(5);Object.assign(i,blank());
 let T=null,bd=1e9;for(const o of G.fs)if(o!==f&&live(o)){const d=Math.hypot(o.x-f.x,o.y-f.y);if(d<bd){bd=d;T=o}}
 const w=G.stage.w;
 if(Math.abs(f.x)>w-10&&!f.gr){const home=f.x<0?'r':'l';i[home]=1;A.t=2;
  if(f.s==='ledge'){i[home]=0;if(f.t>14)i.u=1;return i}
  if(f.vy>0&&f.y>-120&&!f.ss&&Math.abs(f.x)>w+170&&f.s==='free'){i.s=f.pi.s?0:1;return i}
  if(f.vy>2&&(f.y>-30||Math.abs(f.x)>w+260)){if(f.jmp>0)i.j=f.pi.j?0:1;else if(!f.us&&(f.y>60||L>1)){i.u=1;i.s=f.pi.s?0:1}}
  return i}
 if(!T)return i;
 const dx=T.x-f.x,dy=T.y-f.y,ax=Math.abs(dx),to=dx>0?'r':'l',R=(L===1?.45:L===2?.75:.95),reach=95*CH[f.c].re*(CH[f.c].r/34);
 if(T.s==='atk'&&bd<130&&f.gr&&Math.random()<[0,.05,.28,.5][L]){i.g=1;A.t=14;return i}
 if(Math.random()>R){if(Math.random()<.5)i[to]=1;return i}
 if(f.mp>=100&&Math.abs(dy)<90&&ax<(CH[f.c].m.ult.pr!=null?520:CH[f.c].m.ult.dash?300:150)&&Math.random()<[0,.12,.3,.6][L]){i[to]=1;i.x=f.pi.x?0:1;A.t=3;return i}
 if(ax<reach&&Math.abs(dy)<70){f.f=dx>0?1:-1;
  const k=Math.random();if(T.dmg>85&&k<.6){i[to]=1;i.a=1;A.t=L===3?16:4}else if(k<.35)i.a=1;else if(k<.6){i[to]=1;i.a=1;A.t=3}else if(k<.72){i.d=1;i.a=1;A.t=3}else if(k<.86){i.d=1;i.s=1;A.t=3}else{i[to]=1;i.s=1;A.t=3}
  if(f.pi.a)i.a=0;if(f.pi.s)i.s=0;return i}
 if(ax<80&&dy<-60&&dy>-230){if(dy>-130||!f.gr){i.u=1;i.a=f.pi.a?0:1}else i.j=1;return i}
 if(ax<70&&dy>60&&!f.gr&&Math.abs(f.x)<w){i.d=1;i.a=1;return i}
 if(ax>260&&Math.abs(dy)<90&&Math.random()<.22){f.f=dx>0?1:-1;i.s=f.pi.s?0:1;A.t=3;return i}
 if(Math.abs(T.x)<w+40||Math.abs(f.x)<w-120)i[to]=1;
 if(dy<-110&&Math.random()<.5&&!f.pi.j)i.j=1;
 if(dy>90&&f.plat!=null&&!f.pi.d)i.d=1;
 return i}

/* ---------- input ---------- */
const down=new Set(),tap=new Set(),pad=blank();
const K1={l:['KeyA','ArrowLeft'],r:['KeyD','ArrowRight'],u:['KeyW','ArrowUp'],d:['KeyS','ArrowDown'],j:['Space'],a:['KeyJ','KeyZ'],s:['KeyK','KeyX'],g:['KeyL','KeyC'],x:['KeyI','KeyV']};
const K2=[{l:['KeyA'],r:['KeyD'],u:['KeyW'],d:['KeyS'],j:['Space'],a:['KeyF'],s:['KeyG'],g:['KeyH'],x:['KeyR']},{l:['ArrowLeft'],r:['ArrowRight'],u:['ArrowUp'],d:['ArrowDown'],j:['KeyO','Enter'],a:['KeyK'],s:['KeyL'],g:['Semicolon'],x:['KeyI']}];
const typing=e=>/INPUT/.test(e.target.tagName);
addEventListener('keydown',e=>{wake();if(typing(e))return;if(G&&!G.demo&&!G.over){if(e.code==='Escape'&&!e.repeat)return togglePause();if(!G.pause&&!e.metaKey&&!e.ctrlKey){e.preventDefault()}}down.add(e.code);if(!e.repeat)tap.add(e.code)});
addEventListener('keyup',e=>down.delete(e.code));addEventListener('blur',()=>{down.clear();Object.assign(pad,blank())});addEventListener('pointerdown',wake,true);addEventListener('contextmenu',e=>{if(!typing(e))e.preventDefault()});
function readPad(i,o){let p;try{p=[...navigator.getGamepads()].filter(Boolean)[i]}catch{}if(!p)return;const b=n=>p.buttons[n]?.pressed,x=p.axes[0]||0,y=p.axes[1]||0;
 if(x<-.4||b(14))o.l=1;if(x>.4||b(15))o.r=1;if(y<-.5||b(12))o.u=1;if(y>.5||b(13))o.d=1;if(b(0)||b(3))o.j=1;if(b(2))o.a=1;if(b(1))o.s=1;if(b(4)||b(5)||b(6))o.g=1;if(b(7))o.x=1}
function readHuman(n,two){const o=blank(),K=two?K2[n]:K1;for(const k in K)if(K[k].some(c=>down.has(c)||tap.has(c)))o[k]=1;
 if(n===0)for(const k in pad)if(pad[k]||tap.has('pad'+k))o[k]=1;
 let c=0;try{c=[...navigator.getGamepads()].filter(Boolean).length}catch{}
 if(!two)readPad(0,o);else if(c===1){if(n===1)readPad(0,o)}else readPad(n,o);return o}
{const s=$('stick'),kn=$('knob');let id=null;
 const mv=e=>{const r=s.getBoundingClientRect();let x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;if(rot)[x,y]=[y,-x];const d=Math.hypot(x,y),m=Math.min(1,48/(d||1));x*=m;y*=m;kn.style.transform=`translate(${x}px,${y}px)`;pad.l=+(x<-15);pad.r=+(x>15);pad.u=+(y<-25);pad.d=+(y>27)};
 const up=e=>{if(e.pointerId!==id)return;id=null;kn.style.transform='';pad.l=pad.r=pad.u=pad.d=0};
 s.onpointerdown=e=>{id=e.pointerId;s.setPointerCapture(id);mv(e)};s.onpointermove=e=>{if(e.pointerId===id)mv(e)};s.onpointerup=s.onpointercancel=up;
 for(const b of document.querySelectorAll('#pad button')){const k=b.dataset.k;b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);pad[k]=1;tap.add('pad'+k);b.classList.add('on')};b.onpointerup=b.onpointercancel=()=>{pad[k]=0;b.classList.remove('on')}}}

/* ---------- step ---------- */
function step(){
 if(G.pause&&!G.net)return;
 if(G.cut.length){const q=G.cut[0];if(!q.said){q.said=1;cry(q.f.c)}if(--q.t<=0)G.cut.shift();return}
 if(G.cd>0){G.cd--;if(G.cd===180||G.cd===120||G.cd===60)sfx.cnt();if(G.cd===20)sfx.go()}
 G.t++;PL=plats();const ready=G.cd<=20;
 let h=0;
 for(const f of G.fs){
  if(f.own){const inp=f.cpu?(ready?think(f):blank()):(!ready||G.over||G.pause)?blank():readHuman(h++,G.two);if(live(f))control(f,inp);body(f)}
  else if(live(f)){if(f.nw)f.nw=0;else f.pt=f.t;if(!f.cing)f.t++;if(f.inv>0)f.inv--;f.ex*=.75;f.ey*=.75;f.x+=f.vx;f.y+=f.gr||f.s==='ledge'?0:f.vy;if(!f.gr&&f.s!=='ledge')f.vy+=CH[f.c].gr}
  f.an+=Math.abs(f.vx)*.045+.03;f.sq*=.86}
 tap.clear();collide();
 if(shake)shake=shake<.4?0:shake*.86;
 fx=fx.filter(p=>{p.l--;if(p.k==='p'){p.x+=p.vx;p.y+=p.vy;p.vy+=.25;p.vx*=.95}return p.l>0});
 if(G.net)netTick();
 const al=G.fs.filter(f=>f.s!=='out');
 if(!G.over&&al.length<=1&&G.fs.length>1){G.over=1;if(!G.demo)sfx.win()}
 else if(G.over&&++G.over===110){if(G.demo)demo();else finish()}}
function finish(){const al=G.fs.filter(f=>f.s!=='out'),ord=[...al.map(f=>f.slot),...G.ord.slice().reverse()];
 $('rh').textContent=al[0]?al[0].name+'の勝ち！':'引き分け！';
 $('rl').replaceChildren(...ord.map((s,i)=>{const f=G.fs[s],li=document.createElement('li'),d=document.createElement('span');d.className='dot';d.style.background=PC[s];const a=document.createElement('span'),b=document.createElement('span');a.textContent=(i+1)+'位　'+f.name;b.textContent=G.net?'残り '+Math.max(0,f.st):'ふっとばし '+f.kos;li.append(d,a,b);return li}));
 $('bAgain').textContent=G.net?'ロビーへ':'もう一度';$('bHome').textContent=G.net?'部屋を出る':'やめる';
 if(net&&net.host)net.room.presence({m:null});show('result')}

/* ---------- drawing ---------- */
let W=0,H=0,D=1,BG=null;
function rr(c,x,y,w,h,r){c.beginPath();c.roundRect(x,y,w,h,r)}
function makeBg(){ // ballpark at dusk
 const b=document.createElement('canvas'),c=b.getContext('2d'),w=b.width=1600,h=b.height=1000;
 let q=c.createLinearGradient(0,0,0,560);q.addColorStop(0,'#3f9fdc');q.addColorStop(1,'#ffe3b0');c.fillStyle=q;c.fillRect(0,0,w,h);
 c.fillStyle='#ffffffd0';for(const[x,y,s]of[[250,150,1.3],[760,90,1],[1330,190,1.2],[1060,280,.7],[520,270,.7]]){c.beginPath();c.arc(x,y,30*s,0,TAU);c.arc(x+34*s,y-14*s,38*s,0,TAU);c.arc(x+74*s,y,28*s,0,TAU);c.fill()}
 for(const x of[210,1390]){c.fillStyle='#4a5a6b';c.fillRect(x-7,200,14,320);c.fillRect(x-78,120,156,92);c.fillStyle='#fffbe0';for(let i=0;i<4;i++)for(let j=0;j<2;j++){c.beginPath();c.arc(x-55+i*37,145+j*42,14,0,TAU);c.fill()}}
 c.fillStyle='#7d4a3a';c.beginPath();c.moveTo(0,420);c.quadraticCurveTo(800,560,1600,420);c.lineTo(1600,760);c.lineTo(0,760);c.fill();
 const cols=['#ffd23f','#f4f0e6','#e5604a','#5aa9dd','#f0a6b8','#8cc47a'];for(let r=0;r<8;r++)for(let i=0;i<82;i++){const x=i*20+(r%2)*10,t=x/800-1,y=438+r*29+70*(1-t*t);c.fillStyle=cols[(i*7+r*5+(i*r)%3)%6];c.beginPath();c.arc(x,y,7,0,TAU);c.fill();c.fillRect(x-8,y+7,16,11)}
 c.fillStyle='#24423a';rr(c,560,250,480,220,14);c.fill();c.strokeStyle='#f4f0e6';c.lineWidth=5;c.stroke();c.fillStyle='#f4f0e6';for(let r=0;r<2;r++)for(let i=0;i<9;i++){c.globalAlpha=.16;c.fillRect(590+i*47,325+r*62,40,48);c.globalAlpha=1;c.font='800 30px sans-serif';c.textAlign='center';c.fillText('010200301021000100'[r*9+i],610+i*47,360+r*62)}c.font='800 26px sans-serif';for(let i=0;i<9;i++)c.fillText(i+1,610+i*47,302);
 c.fillStyle='#1f5f48';c.beginPath();c.moveTo(0,660);c.quadraticCurveTo(800,800,1600,660);c.lineTo(1600,800);c.lineTo(0,800);c.fill();c.strokeStyle='#ffd23f';c.lineWidth=9;c.beginPath();c.moveTo(0,660);c.quadraticCurveTo(800,800,1600,660);c.stroke();
 c.save();c.beginPath();c.moveTo(0,745);c.quadraticCurveTo(800,885,1600,745);c.lineTo(1600,1000);c.lineTo(0,1000);c.clip();for(let i=-1;i<13;i++){c.fillStyle=i%2?'#4fa558':'#5cb565';c.beginPath();c.moveTo(500+i*60,700);c.lineTo(560+i*60,700);c.lineTo(i*170-100,1000);c.lineTo(i*170-270,1000);c.fill()}c.restore();
 return b}
let rot=false,scr='title';
// 縦に持ったスマホでは、どの画面も横向きにする。文字を打つ間はキーボードで窓の高さが変わるので、向きを決め直さない
function resize(){const iw=innerWidth,ih=innerHeight,B=document.body;if(document.activeElement===$('nick')&&touch)return;rot=touch&&ih>iw;D=Math.min(2,devicePixelRatio||1);W=rot?ih:iw;H=rot?iw:ih;
 B.classList.toggle('rot',rot);B.classList.toggle('low',H<500&&W>H);B.classList.toggle('narrow',W<600);B.style.width=W+'px';B.style.height=H+'px';cv.width=W*D;cv.height=H*D}
addEventListener('resize',resize);resize();BG=makeBg();

function limb(c,x,y,r,col){c.fillStyle=col;c.beginPath();c.ellipse(x,y,r*1.1,r,0,0,TAU);c.fill();c.stroke()}
function shape(c,k,r){c.beginPath();c.ellipse(0,0,r*.98,r*.94,0,0,TAU);c.closePath()}
// 肌, 影, 手, くつ, 差し色, 髪。似顔絵ではなく、みんな同じ顔のちびキャラ
const COL=[['#f6cfa6','#e5b183','#f6cfa6','#2a3f7a','#2f7fd6','#2a211e'],['#f0c297','#d9a271','#f0c297','#2b2f3a','#d0382c','#1f1a18'],['#f8d5ae','#e8b98c','#f8d5ae','#e0a21c','#f0b428','#33251e'],['#f4caa0','#dfab7b','#f4caa0','#2a7a52','#35a06a','#231c1a'],['#a86f47','#8c5834','#a86f47','#2b2f3a','#e8762c','#16110f'],['#f4caa0','#dfab7b','#f4caa0','#5b3b8c','#7a56b8','#2a211e'],['#f6cfa6','#e5b183','#f6cfa6','#1b7c96','#22a5c4','#3a2a20'],['#f0c297','#d9a271','#f0c297','#a02a5e','#d64a86','#1f1a18']];
const FC=COL.map(c=>c[3]);
function drawBody(c,k,r,face){
 const[a,b,,,acc,hair]=COL[k],oval=(x,y,w,h,t=0)=>{c.beginPath();c.ellipse(x*r,y*r,w*r,h*r,t,0,TAU)};c.lineWidth=3.5;c.lineJoin='round';c.strokeStyle=INK;
 c.fillStyle=a;oval(-.62,.12,.2,.24);c.fill();c.stroke();
 shape(c,k,r);c.fillStyle=a;c.fill();c.save();c.clip();c.fillStyle=b;oval(-1.0,.4,.42,1.2,.1);c.fill();
 c.fillStyle=hair;c.fillRect(-r*1.1,-r*1.1,r*2.2,r*.62);if(k%3===1){c.fillRect(-r*1.1,-r*.6,r*.42,r*.62)}else if(k%3===2){c.beginPath();c.moveTo(-r*1.1,-r*.5);c.lineTo(-r*.5,-r*.5);c.lineTo(-r*.74,r*.3);c.lineTo(-r*1.1,r*.42);c.fill()}else{c.beginPath();c.moveTo(-r*.2,-r*.5);c.lineTo(r*.1,-r*.26);c.lineTo(r*.3,-r*.5);c.fill();c.fillRect(-r*1.1,-r*.6,r*.36,r*.4)}
 c.restore();shape(c,k,r);c.stroke();
 // 打者はヘルメット、投手は帽子、捕手はマスクを上げた形。マークはなし
 const hat=k===5?'#39445e':'#2458b0';c.fillStyle=hat;c.beginPath();c.moveTo(-r*.98,-r*.34);c.bezierCurveTo(-r*1.02,-r*1.34,r*.92,-r*1.36,r*.96,-r*.34);c.closePath();c.fill();c.stroke();
 if(k<5){rr(c,-r*.98,-r*.42,r*.5,r*.72,r*.2);c.fill();c.stroke();c.fillStyle=INK;oval(-.73,.02,.08,.1);c.fill();c.fillStyle=acc;c.fillRect(-r*.9,-r*.52,r*1.78,r*.12)}
 else if(k===5){c.strokeStyle='#c9ced8';c.lineWidth=3;for(const q of[.42,.66,.9]){c.beginPath();c.arc(-r*.02,-r*.52,r*q,-2.3,-.75);c.stroke()}c.strokeStyle=INK;c.lineWidth=3.5}
 else{c.fillStyle=acc;c.beginPath();c.arc(0,-r*1.08,r*.1,0,TAU);c.fill();c.stroke()}
 c.fillStyle=hat;rr(c,r*.3,-r*.46,r*1.0,r*.19,r*.09);c.fill();c.stroke();c.fillStyle='#ffffff55';oval(-.3,-.86,.26,.1,-.4);c.fill();
 const ey=r*.1,ex=r*.34;c.fillStyle=INK;
 if(face==='hurt'){c.lineWidth=4;for(const x of[r*.02,r*.66]){c.beginPath();c.moveTo(x-6,ey-6);c.lineTo(x+6,ey+6);c.moveTo(x+6,ey-6);c.lineTo(x-6,ey+6);c.stroke()}}
 else for(const x of[r*.02,r*.66]){c.fillStyle=INK;c.beginPath();c.ellipse(x,ey,r*.1,r*.16,0,0,TAU);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(x+r*.03,ey-r*.06,r*.045,0,TAU);c.fill()}
 c.lineWidth=3;c.beginPath();if(face){c.arc(ex,ey+r*.32,r*.16,0,Math.PI);c.closePath();c.fillStyle='#a81f0c';c.fill()}else c.arc(ex,ey+r*.26,r*.15,.2,2.94);c.stroke();
 c.fillStyle='#f0705a55';oval(-.2,.42,.13,.08);c.fill();oval(.82,.42,.09,.08);c.fill();
 if(face==='atk'){c.lineWidth=3.6;c.beginPath();c.moveTo(-r*.14,ey-r*.3);c.lineTo(r*.16,ey-r*.19);c.moveTo(r*.86,ey-r*.3);c.lineTo(r*.54,ey-r*.19);c.stroke()}}
function bone(c,x0,y0,x1,y1,w,col){c.lineCap='round';c.beginPath();c.moveTo(x0,y0);c.quadraticCurveTo((x0+x1)/2,(y0+y1)/2+w*.5,x1,y1);c.strokeStyle=INK;c.lineWidth=w+6;c.stroke();c.strokeStyle=col;c.lineWidth=w;c.stroke();c.strokeStyle=INK;c.lineWidth=3.5}
function torso(c,k,r,dir=1){ // uniform: plain jersey, coloured piping, number
 const cap=COL[k][4];
 c.lineWidth=3.5;c.strokeStyle=INK;c.fillStyle='#fffdf6';rr(c,-r*.52,-r*1.02,r*1.04,r*.82,r*.24);c.fill();
 c.save();c.clip();c.fillStyle='#0000001c';c.fillRect(-r*.6,-r*1.1,r*.3,r);c.fillStyle=cap;c.fillRect(-r*.6,-r*.38,r*1.2,r*.2);c.restore();
 rr(c,-r*.52,-r*1.02,r*1.04,r*.82,r*.24);c.stroke();c.fillStyle=cap;c.font=`${r*.34}px "Dela Gothic One",sans-serif`;c.textAlign='center';c.save();c.translate(-r*.06,0);c.scale(dir,1);c.fillText(CH[k].no,0,-r*.45);c.restore()}
const sleeve=k=>COL[k][4];
function horn(c,x,y,a,s){ // 応援メガホン
 c.save();c.translate(x,y);c.rotate(a);c.strokeStyle=INK;c.lineWidth=3;c.lineJoin='round';c.fillStyle='#ffd23f';c.beginPath();c.moveTo(-8*s,-5*s);c.lineTo(8*s,-5*s);c.lineTo(58*s,-17*s);c.lineTo(58*s,17*s);c.lineTo(8*s,5*s);c.lineTo(-8*s,5*s);c.closePath();c.fill();c.stroke();c.fillStyle='#2458b0';c.beginPath();c.moveTo(24*s,-9*s);c.lineTo(38*s,-12*s);c.lineTo(38*s,12*s);c.lineTo(24*s,9*s);c.closePath();c.fill();c.fillStyle='#fff3c0';c.beginPath();c.ellipse(58*s,0,5*s,17*s,0,0,TAU);c.fill();c.stroke();c.restore()}
function bat(c,x,y,a,s){c.save();c.translate(x,y);c.rotate(a);c.fillStyle='#e2b06a';c.strokeStyle=INK;c.lineWidth=3;c.beginPath();c.moveTo(-10*s,-3*s);c.lineTo(18*s,-4*s);c.quadraticCurveTo(34*s,-9*s,58*s,-8*s);c.quadraticCurveTo(66*s,0,58*s,8*s);c.quadraticCurveTo(34*s,9*s,18*s,4*s);c.lineTo(-10*s,3*s);c.closePath();c.fill();c.stroke();c.fillStyle=INK;c.fillRect(-12*s,-5*s,5*s,10*s);c.restore()}

function drawF(c,f){
 const C=CH[f.c],r=C.r,s=r/34;
 if(f.mp>=100||f.s==='atk'&&f.mv==='ult'){c.save();c.translate(f.x+(f.ex||0),f.y-r);for(let i=0;i<9;i++){const q=((G.t*.03+i/9)%1),a=i*2.4;c.globalAlpha=(1-q)*.75;c.fillStyle=i%2?'#ffe066':COL[f.c][4];c.beginPath();c.arc(Math.cos(a)*r*1.05,r*.9-q*r*2.9,r*.24*(1-q)+2,0,TAU);c.fill()}c.restore()}c.save();c.translate(f.x+(f.ex||0),f.y+(f.ey||0));c.scale(f.f,1);
 const run=f.s==='free'&&f.gr&&Math.abs(f.vx)>1,air=!f.gr&&f.s!=='ledge',sw=Math.sin(f.an*4);
 let rot=0,hx=r*.95,hy=-r*.8,bx=-r*.95,by=-r*.8,face='',lift=0,lean=0,ba=null;
 if(run){lift=Math.abs(sw)*5;lean=.12;hx+=sw*8;bx-=sw*8}else if(f.s==='free'&&f.gr)lift=Math.sin(G.t*.08+f.slot)*1.5;
 if(air){hy-=14;by-=14}
 if(f.s==='hurt'){face='hurt';rot=-f.t*.22;if(f.fz){c.translate(Math.random()*8-4,0);rot=-.3}}
 if(f.s==='stun'){face='hurt';lean=Math.sin(f.t*.2)*.2}
 if(f.s==='dodge'){rot=f.t/24*TAU*(f.gr?1:.0);c.globalAlpha=.6}
 if(f.s==='ledge'){hx=r*.9;hy=-r*1.3;bx=r*.6;by=-r*1.3}
 if(f.s==='atk'){face='atk';const m=mvOf(f),e=f.t<m.su?-(f.t/m.su)*.35:f.t<m.su+m.ac?1:Math.max(0,1-(f.t-m.su-m.ac)/m.rec);
  if(m.spin&&f.t>=m.su&&f.t<m.su+m.ac)rot=(f.t-m.su)/m.ac*TAU*(m.ac>14?2:1);
  hx+=(m.hx*C.re*s-hx+(m.pr!=null?20:0))*e;hy+=(m.hy*s-hy)*e;if(m.both&&m.hx){bx+=(-m.hx*C.re*s-bx)*e;by=hy}
  if((m.chg||m.bat)&&!m.both){const p=f.t<m.su?0:Math.min(1,(f.t-m.su+1)/m.ac);ba=f.mv==='up'?.3-p*2.2:-2.5+p*2.7;hx=r*.8;hy=f.mv==='up'?-r*1.3:-r*.95}
  if(e<0)lean=-.18;else if(m.hx>30&&!m.both)lean=.22*e;if(f.cing){c.translate(Math.random()*4-2,0)}
  if(e===1&&m.r&&!m.pr){c.save();c.globalAlpha=.8;c.strokeStyle=f.mv==='ds'||f.mv==='ss'||f.mv==='us'||f.mv==='ult'?'#ffe066':'#fff';c.lineWidth=9*s;c.lineCap='round';
   if(m.ring||m.quake){c.beginPath();c.ellipse(0,m.ring?-r:0,(m.r+(f.t-m.su)*7)*s*(m.quake?1.5:1),(m.ring?m.r+(f.t-m.su)*4:18)*s,0,0,TAU);c.stroke()}
   else if(m.spin){c.beginPath();c.arc(0,-r,m.r*s*.95+m.hx*.5,rot,rot+4);c.stroke()}
   else{const ang=Math.atan2(m.hy*s+r,m.hx||.01);for(const q of m.both&&m.hx?[1,-1]:[1]){c.beginPath();c.arc(m.hx*C.re*s*.75*q,m.hy*s,m.r*s,q>0?ang-1.1:Math.PI-ang-1.1,q>0?ang+1.1:Math.PI-ang+1.1);c.stroke()}}c.restore()}}
 if(f.inv>0&&f.s!=='dodge'&&(G.t>>2)%2)c.globalAlpha=.55;
 c.lineWidth=3.5;c.strokeStyle=INK;c.rotate(lean);
 const lc=COL[f.c][2],fc=FC[f.c];
 c.translate(0,-r);c.rotate(rot);c.translate(0,r);
 const sl=sleeve(f.c),win=G.over&&f.s==='free'&&f.gr;if(win){c.translate(0,-Math.abs(Math.sin(G.t*.13))*24);const q=Math.sin(G.t*.26)*r*.18;hx=r*.95+q;bx=-r*.95+q;hy=by=-r*1.9;lean=0}
 bone(c,-r*.4,-r*.82,bx,by-lift,r*.24,sl);limb(c,bx,by-lift,r*.27,lc);
 const fy=air?6:0,f1=[-r*.36+(run?sw*13:0),-6+fy-(run?Math.max(0,-sw)*7:0)],f2=[r*.36-(run?sw*13:0),-6+fy-(run?Math.max(0,sw)*7:0)];
 for(const[q,h]of[[f1,-1],[f2,1]]){bone(c,h*r*.24,-r*.36,q[0],q[1]-4,r*.27,'#fffdf6');limb(c,q[0]+2,q[1],r*.25,fc)}
 torso(c,f.c,r,f.f);
 c.save();c.translate(0,-r*1.62-lift);c.scale(.8*(1+f.sq),.8*(1-f.sq));drawBody(c,f.c,r,face);c.restore();
 bone(c,r*.5,-r*.84,hx,hy-lift,r*.24,sl);
 if(ba!=null)horn(c,hx,hy-lift,ba,s*C.re*(f.mv==='ult'?2.2:1));
 limb(c,hx,hy-lift,r*.3,lc);
 if(f.cing||f.s==='atk'&&f.chg>8&&f.t<mvOf(f).su){c.fillStyle='#ffe066';for(let i=0;i<3;i++){const a=G.t*.3+i*2.1;c.beginPath();c.arc(hx+Math.cos(a)*22,hy+Math.sin(a)*22,3+f.chg*.08,0,TAU);c.fill()}}
 c.restore();
 if(f.s==='guard'){c.fillStyle=PC[f.slot]+'55';c.strokeStyle='#fff';c.lineWidth=3;c.beginPath();c.arc(f.x,f.y-r-4,r*(.75+f.sh*.0075),0,TAU);c.fill();c.stroke()}
 if(f.s==='stun'){c.fillStyle='#ffe066';for(let i=0;i<3;i++){const a=f.t*.15+i*2.1;c.beginPath();c.arc(f.x+Math.cos(a)*34,f.y-r*2.6+Math.sin(a)*8,6,0,TAU);c.fill()}}}

function drawStage(){
 const w=G.stage.w,i=G.si;g.lineWidth=4;g.strokeStyle=INK;g.lineJoin='round';
 const turf=(x,y,W2,h)=>{g.fillStyle='#4fa558';rr(g,x,y,W2,h,8);g.fill();g.stroke()};
 if(i===0){g.fillStyle='#b9713f';g.beginPath();g.moveTo(-w,0);g.lineTo(w,0);g.bezierCurveTo(w-10,60,w*.7,110,w*.5,112);g.lineTo(-w*.5,112);g.bezierCurveTo(-w*.7,110,10-w,60,-w,0);g.fill();g.stroke();g.fillStyle='#9a5a2f';for(const[x,y,a]of[[-250,66,26],[-60,84,18],[130,62,30],[290,58,15],[-360,48,13]]){g.beginPath();g.ellipse(x,y,a,a*.45,0,0,TAU);g.fill()}turf(-w,0,w*2,26);g.fillStyle='#d08a52';g.fillRect(-150,2,300,20);g.fillStyle='#fff';rr(g,-42,-3,84,11,3);g.fill();g.stroke()}
 if(i===1){g.fillStyle='#2b5fa0';rr(g,-w,0,w*2,40,8);g.fill();g.stroke();g.fillStyle='#ffffff33';g.fillRect(6-w,6,w*2-12,8);g.fillStyle='#20334c';g.fillRect(-w+30,40,w*2-60,74);g.strokeRect(-w+30,40,w*2-60,74);g.fillStyle='#c98f4a';rr(g,-w+60,82,w*2-120,14,4);g.fill();g.stroke();for(let x=-w+90;x<w-70;x+=110){g.fillStyle=['#e5604a','#ffd23f','#8cc47a'][Math.abs(x/110|0)%3];g.beginPath();g.arc(x,72,13,Math.PI,0);g.fill();g.fillRect(x,68,20,5)}g.fillStyle='#8a94a0';for(const s of[-1,1])g.fillRect(s*(w-60)-7,40,14,74)}
 if(i===2){g.fillStyle='#c9b08a';rr(g,-w,0,w*2,118,12);g.fill();g.stroke();g.fillStyle='#2f7d5a';g.fillRect(-w+14,34,w*2-28,68);g.strokeStyle='#ffffff55';g.lineWidth=2;g.beginPath();for(let x=-w+14;x<w-14;x+=22){g.moveTo(x,34);g.lineTo(Math.min(x+34,w-14),102);g.moveTo(Math.min(x+34,w-14),34);g.lineTo(x,102)}g.stroke();g.strokeStyle=INK;g.lineWidth=4;turf(-w,0,w*2,20)}
 for(const p of PL){if(i===0){g.fillStyle='#fff';rr(g,p.x-p.w,p.y,p.w*2,26,10);g.fill();g.stroke();g.fillStyle='#d8d2c4';g.fillRect(p.x-p.w+6,p.y+15,p.w*2-12,7)}
  else if(i===1){g.fillStyle='#24423a';rr(g,p.x-p.w,p.y,p.w*2,34,6);g.fill();g.stroke();for(let k=0;k<5;k++){g.fillStyle=k<3?'#ffd23f':'#ffffff33';g.beginPath();g.arc(p.x-52+k*26,p.y+18,7,0,TAU);g.fill()}}
  else bat(g,p.x-p.w+12,p.y+14,0,(p.w*2-6)/76)}}
const insL=()=>parseFloat(getComputedStyle($('pad')).paddingLeft)||0,touchGap=()=>200+insL();
function wave(y,amp,sp,col,x0,x1,yb){g.fillStyle=col;g.beginPath();g.moveTo(x0,yb);for(let x=x0;x<=x1+40;x+=40)g.lineTo(x,y+Math.sin(x*.012+G.t*sp)*amp);g.lineTo(x1+40,yb);g.fill()}
function render(){
 const fs=G.fs.filter(live);let x0=-230,x1=230,y0=-190,y1=150;
 for(const f of fs){const cx=clamp(f.x,-900,900),cy=clamp(f.y,-760,400);x0=Math.min(x0,cx);x1=Math.max(x1,cx);y0=Math.min(y0,cy-60);y1=Math.max(y1,cy)}
 const tall=H>W,pb=!$('pad').hidden&&tall?180:0,vh=H-pb;
 const z=clamp(Math.min(W/(x1-x0+(tall?160:320)),vh/(y1-y0+250)),.2,1.35),k=G.demo&&calm?.02:.09;
 cam.x+=((x0+x1)/2-cam.x)*k;cam.y+=((y0+y1)/2-cam.y)*k;cam.z+=(z-cam.z)*k*.8;
 g.setTransform(D,0,0,D,0,0);
 const bs=Math.max(W/1600,H/1000)*1.22,bw=1600*bs,bh=1000*bs;g.drawImage(BG,clamp((W-bw)/2-cam.x*.06,W-bw,0),clamp((H-bh)/2-cam.y*.06,H-bh,0),bw,bh);
 const sx=calm?0:(Math.random()-.5)*shake,sy=calm?0:(Math.random()-.5)*shake;
 g.setTransform(D*cam.z,0,0,D*cam.z,D*(W/2-cam.x*cam.z+sx),D*(vh/2+10-cam.y*cam.z+sy));
 const vx0=cam.x-W/2/cam.z-60,vx1=cam.x+W/2/cam.z+60,vb=cam.y+(H-vh/2)/cam.z+60;
 wave(SEA-26,9,.02,'#dfe9f2',vx0,vx1,vb);
 drawStage();
 for(const p of G.pr){const q=PR[p.k];g.save();g.translate(p.x,p.y);g.rotate(p.t*.2*Math.sign(p.vx));g.fillStyle=q.col;g.strokeStyle=INK;g.lineWidth=3;g.beginPath();g.arc(0,0,q.r,0,TAU);g.fill();g.stroke();g.strokeStyle='#dd3a24';g.lineWidth=2;for(const o of[0,Math.PI]){g.beginPath();g.arc(Math.cos(o)*q.r*1.15,Math.sin(o)*q.r*1.15,q.r*.75,o+Math.PI-.8,o+Math.PI+.8);g.stroke()}g.restore()}
 for(const f of G.fs)if(live(f)){drawF(g,f);
  g.fillStyle=PC[f.slot];const ty=f.y-CH[f.c].r*2.9-16;g.beginPath();g.moveTo(f.x-9,ty);g.lineTo(f.x+9,ty);g.lineTo(f.x,ty+11);g.fill();
  if(!G.demo){g.font='800 17px "M PLUS Rounded 1c",sans-serif';g.textAlign='center';g.lineWidth=5;g.strokeStyle='#fffaf0';g.strokeText(f.name,f.x,ty-6);g.fillText(f.name,f.x,ty-6)}}
 for(const p of fx){const q=p.l/p.m;g.globalAlpha=Math.min(1,q*1.6);if(p.k==='p'){g.fillStyle=p.c;g.beginPath();g.arc(p.x,p.y,p.r*q,0,TAU);g.fill()}
  else if(p.k==='s'){g.save();g.translate(p.x,p.y);g.rotate(p.a);for(const[col,s]of[['#dd3a24',1],['#ffe066',.7],['#fff',.4]]){g.fillStyle=col;g.beginPath();for(let i=0;i<16;i++){const R=p.r*s*(i%2?.45:1)*(1.4-q*.4);g.lineTo(Math.cos(i*TAU/16)*R,Math.sin(i*TAU/16)*R)}g.fill()}g.restore()}
  else{g.save();g.translate(p.x,p.y);g.rotate(p.a);const L=900*(1-q*.4);g.fillStyle=p.c;g.beginPath();g.moveTo(-60,-70*q);g.lineTo(L,-14*q);g.lineTo(L,14*q);g.lineTo(-60,70*q);g.fill();g.fillStyle='#fff';g.beginPath();g.moveTo(-60,-32*q);g.lineTo(L*.8,0);g.lineTo(-60,32*q);g.fill();g.restore()}g.globalAlpha=1}
 wave(SEA,11,.032,'#f7f7f2f0',vx0,vx1,vb);
 for(let q=0;q<3;q++)for(let x=Math.floor(vx0/46)*46;x<vx1;x+=46){const X=x+q*21,y=SEA+4+q*36+Math.sin(X*.012+G.t*.032)*10;g.fillStyle='#fffdf6';g.strokeStyle='#b9b3a6';g.lineWidth=2;g.beginPath();g.arc(X,y,24,0,TAU);g.fill();g.stroke();g.strokeStyle='#dd3a24';g.beginPath();g.arc(X-26,y,18,-.8,.8);g.moveTo(X+26-18*Math.cos(.8),y+18*Math.sin(.8));g.arc(X+26,y,18,Math.PI-.8,Math.PI+.8);g.stroke()}
 // off-screen arrows + hud
 g.setTransform(D,0,0,D,0,0);
 if(G.demo)return;
 const n=G.fs.length,cw=Math.min(190,(W-(touch&&W>=700?touchGap():24))/n),hh=74,top=touch,y=top?(W<700?62:8):H-hh-12,lx=top&&W>=700?insL()+8:(W-cw*n)/2;
 G.fs.forEach((f,i)=>{const x=lx+i*cw+3,w=cw-6,o=f.s==='out',full=f.mp>=100;g.globalAlpha=o?.5:1;g.fillStyle='#fffaf0';g.strokeStyle=INK;g.lineWidth=3;rr(g,x,y,w,hh,14);g.fill();g.stroke();g.fillStyle=PC[i];rr(g,x+1.5,y+1.5,w-3,19,[12,12,0,0]);g.fill();
  g.fillStyle='#fff';g.font='800 13px "M PLUS Rounded 1c",sans-serif';g.textAlign='left';g.fillText(f.name,x+8,y+16,w-16);
  const ic=w>120;if(ic){g.save();g.translate(x+27,y+43);g.scale(.42,.42);drawBody(g,f.c,34,'');g.restore()}
  g.font=`${w<90?20:25}px "Dela Gothic One",sans-serif`;g.fillStyle=o?'#7a6258':f.dmg<50?INK:f.dmg<100?'#c25a00':'#c01f0a';g.fillText(o?'OUT':Math.floor(f.dmg)+'%',x+(ic?50:8),y+45);
  for(let s=0;s<f.st&&s<5;s++){g.fillStyle=PC[i];g.beginPath();g.arc(x+(ic?56:12)+s*12,y+54,4,0,TAU);g.fill()}
  g.fillStyle='#38160f33';rr(g,x+8,y+62,w-16,7,3.5);g.fill();if(f.mp>3){g.fillStyle=full?(G.t>>3)%2?'#ffb400':'#ff5a36':'#2a9fd6';rr(g,x+8,y+62,(w-16)*f.mp/100,7,3.5);g.fill()}
  if(full&&!o&&w>120){g.font='800 12px "M PLUS Rounded 1c",sans-serif';g.textAlign='right';g.fillStyle='#d4380f';g.fillText('MP満タン',x+w-8,y+56)}g.globalAlpha=1});
 const me=touch&&G.fs.find(f=>f.own&&!f.cpu),ub=$('ult');if(me){const h=!(me.mp>=100&&live(me));if(ub.hidden!==h)ub.hidden=h}
 const say=(t,s)=>{g.font=`${s}px "Dela Gothic One",sans-serif`;g.textAlign='center';g.lineJoin='round';g.lineWidth=s*.2;g.strokeStyle=INK;g.strokeText(t,W/2,H*(H<500?.36:.4));g.fillStyle='#fffaf0';g.fillText(t,W/2,H*(H<500?.36:.4))};
 const bg=Math.min(130,W/5);if(G.cd>20)say(String(Math.min(3,Math.ceil((G.cd-20)/60))),bg);else if(G.cd>0)say('プレイボール！',bg*.62);if(G.over&&G.over<110)say('ゲームセット！',bg*.62);$('pad').style.opacity=G.cut.length?0:1;if(G.cut.length)drawCut(G.cut[0])}
function drawCut(q){
 const f=q.f,k=f.c,e=CUT-q.t,I=calm?1:1-(1-Math.min(1,e/11))**3,O=q.t<9?q.t/9:1,h=Math.min(H*.52,330),cy=H*.5,ac=COL[k][4],sl=h*.16;
 g.save();g.globalAlpha=.62*I*O;g.fillStyle='#120a1c';g.fillRect(0,0,W,H);g.globalAlpha=1;
 const hh=h/2*(O<1?O:Math.min(1,.2+I));g.beginPath();g.moveTo(0,cy-hh+sl);g.lineTo(W,cy-hh-sl);g.lineTo(W,cy+hh-sl);g.lineTo(0,cy+hh+sl);g.closePath();g.fillStyle=ac;g.fill();g.save();g.clip();
 g.fillStyle='#ffffff38';for(let i=0;i<16;i++){const y=cy-hh-sl+(i*67%100)/100*(hh*2+sl*2),w=W*(.25+(i*37%50)/100),x=calm?(i*173)%W:W-((e*(26+i%5*9)+i*211)%(W+w));g.save();g.translate(x,y);g.rotate(-Math.atan2(sl*2,W));g.fillRect(0,0,w,3+i%4*3);g.restore()}
 const S=h*.62/34,X=W*.24-(1-I)*W*.6+(calm?0:e*.5);g.save();g.translate(X,cy+h*.12);g.scale(S,S);g.lineWidth=3.5;g.strokeStyle=INK;g.save();g.translate(0,57);g.scale(1.5,1.5);torso(g,k,34);g.restore();drawBody(g,k,34,'atk');g.restore();g.restore();
 g.lineWidth=7;g.strokeStyle='#fffaf0';for(const d of[-1,1]){g.beginPath();g.moveTo(0,cy+d*hh+sl);g.lineTo(W,cy+d*hh-sl);g.stroke()}
 const x0=W*.45,mw=W*.52,xx=x0+(1-I)*W*.6;g.textAlign='left';g.lineJoin='round';g.strokeStyle=INK;
 let z=Math.min(h*.24,64);g.font=`${z}px "Dela Gothic One",sans-serif`;const tw=g.measureText(CH[k].un).width;if(tw>mw){z*=mw/tw;g.font=`${z}px "Dela Gothic One",sans-serif`}
 g.lineWidth=z*.24;g.strokeText(CH[k].un,xx,cy+z*.5);g.fillStyle='#fffaf0';g.fillText(CH[k].un,xx,cy+z*.5);
 const z2=Math.max(16,z*.5);g.font=`${z2}px "Dela Gothic One",sans-serif`;g.lineWidth=z2*.28;const t=CH[k].n+'の超必殺！';g.strokeText(t,xx,cy-z*.62);g.fillStyle='#ffe066';g.fillText(t,xx,cy-z*.62);
 if(e<5&&!calm){g.globalAlpha=.5*(1-e/5);g.fillStyle='#fff';g.fillRect(0,0,W,H)}g.restore()}

/* ---------- online ---------- */
let RM=null,net=null;const roomP=(async()=>{try{RM=window.NET||null}catch{RM=null}return RM})();
const num=(v,a,b,d=0)=>typeof v==='number'&&isFinite(v)?clamp(v,a,b):d,int=(v,a,b)=>Math.round(num(v,a,b,a));
const nm=v=>(typeof v==='string'?v.replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g,'').slice(0,8):'')||'だれか';
const err=t=>{$('msg').textContent=t};
const nick=()=>nm($('nick').value.trim()||'プレイヤー');
async function enter(code,host){
 err('つないでいます…');$('bMake').disabled=$('bJoin').disabled=true;
 try{localStorage.setItem('bk-nick',$('nick').value)}catch{}
 const rm=await Promise.race([roomP,new Promise(r=>setTimeout(()=>r(null),12000))]);
 const done=t=>{err(t);$('bMake').disabled=$('bJoin').disabled=false};
 if(!rm)return done('このブラウザではオンライン対戦が使えません。SafariかChromeで開いてください。');
 let room;try{room=await rm.join('stadium-'+code,host)}catch(e){if(host&&e.code==='taken')return enter(String(1000+rnd(9000)),true);return done(e.code==='nf'?'その番号の部屋が見つかりません。番号をたしかめてください。':host?'部屋をつくれませんでした。電波のよい所で、もう一度試してください。':'部屋につながりませんでした。2人とも同じWi-Fiにすると、つながることがあります。')}
 const others=()=>room.peers().filter(p=>p.kind!=='agent'&&!p.sameTab);
 if(!host)for(let i=0;i<30&&!others().some(p=>p.presence.h);i++)await new Promise(r=>setTimeout(r,150));
 else await new Promise(r=>setTimeout(r,900));
 const taken=others().some(p=>p.presence.h);
 if(host&&taken){await room.leave();return enter(String(1000+rnd(9000)),true)}
 if(!host&&!taken){await room.leave();return done('その番号の部屋が見つかりません。番号をたしかめてください。')}
 if(!host&&others().filter(p=>p.presence.v).length>=4){await room.leave();return done('この部屋は満員です（4人まで）。')}
 net={room,code,host,c:opt.c[0],seen:null,go:null,peers:[]};
 await room.presence({v:1,n:nick(),c:net.c,h:host?1:null}).catch(()=>{});
 done('');$('lcode').textContent=code;show('lobby');
 net.un=room.onPeers(ch=>onPeers(ch.peers),()=>leave('通信が切れました。'));}
function leave(t=''){if(!net)return;const n=net;net=null;n.un?.();n.room.leave().catch(()=>{});if(G?.net)demo();show('online');err(t)}
function onPeers(all){if(!net)return;const ps=net.peers=all.filter(p=>p.kind!=='agent'&&p.presence.v).slice().sort((a,b)=>(b.presence.h?1:0)-(a.presence.h?1:0)||(a.peer<b.peer?-1:1)).slice(0,4);
 const host=ps.find(p=>p.presence.h);
 if(host&&!host.sameTab)net.hs=1;
 if(!net.host&&!host&&net.hs&&!(G?.net)){leave('部屋をつくった人が出たので、部屋を閉じました。');return}
 const m=host?.presence.m;
 if(m&&m.id!==net.seen&&Array.isArray(m.p)){net.seen=m.id;const me=ps.find(p=>p.sameTab)||all.find(p=>p.sameTab);if(me&&m.p.some(q=>q&&q.p===me.peer))begin(m,me.peer);else net.wait=1}
 if(!m)net.wait=0;
 if(G?.net){for(const p of all)if(!p.sameTab){const f=G.fs.find(f=>f.peer===p.peer);if(f)recv(f,p.presence.f)}
  for(const f of G.fs)if(!f.own&&f.s!=='out'&&!all.some(p=>p.peer===f.peer)&&G.t>120)gone(f)}
 if(!$('lobby').hidden)lobby()}
function gone(f){f.s='out';f.st=0;f.left=1;G.ord.push(f.slot);puff(f.x,f.y-30,16,PC[f.slot],7)}
function begin(m,me){
 const list=m.p.slice(0,4).map(q=>({c:int(q.c,0,NC-1),n:nm(q.n),o:{own:q.p===me,peer:String(q.p),ex:0,ey:0,seenT:0,lp:0,tick:-1}}));
 newMatch(list,int(m.s,0,2),int(m.k,1,5),{net:{id:m.id}});G.two=false;show(null)}
function netTick(){
 const f=G.fs.find(f=>f.own);
 if(f&&(G.t%2===0||G.cut.length)&&net){const r=v=>Math.round(v*10)/10;f.ps=f.ps.filter(p=>G.t-p.at<30);
  net.room.presence({f:[G.net.id,G.t,r(f.x),r(f.y),f.fz?0:r(f.vx),f.fz?0:r(f.vy),f.f,r(f.dmg),f.st,S.indexOf(f.s),f.t|0,MK.indexOf(f.mv),f.chg,f.aid,Math.round(f.sh),f.inv,f.hn,f.cing||f.fz?1:0,f.gr?1:0,f.by,f.ps.map(p=>[p.id,p.k,r(p.x),r(p.y),r(p.vx),r(p.vy)]),Math.floor(f.mp)]}).catch(()=>{})}
 for(const o of G.fs)if(!o.own&&o.s!=='out'){if(++o.lp>600)gone(o)}}
function recv(f,a){
 if(!Array.isArray(a)||a[0]!==G.net.id||f.s==='out'||!(num(a[1],0,1e7)>f.tick))return;
 f.tick=a[1];f.lp=0;const od=f.dmg,ox=f.x+f.ex,oy=f.y+f.ey,was=f.s;
 f.x=num(a[2],-1500,1500);f.y=num(a[3],-1500,1000);f.vx=num(a[4],-60,60);f.vy=num(a[5],-60,60);f.f=a[6]<0?-1:1;f.dmg=num(a[7],0,999);
 const st=int(a[8],0,5),s=S[int(a[9],0,8)],aid=int(a[13],0,1e6),t=int(a[10],0,999);
 f.gr=!!a[18];
 if(st<f.st){f.st=st;const by=G.fs[int(a[19],-1,3)];koFx({slot:f.slot,x:ox,y:oy});if(by&&by!==f)by.kos++;if(s==='out')G.ord.push(f.slot)}
 // keep unseen active frames visible to hit checks when a packet jumps ahead
 f.pt=(s==='atk'&&was==='atk'&&aid===f.aid)?Math.min(f.pt,t):(s==='atk'?0:t);
 f.nw=1;f.s=s;f.t=t;f.mv=MK[int(a[11],0,MK.length-1)];f.chg=int(a[12],0,50);f.aid=aid;f.sh=num(a[14],0,100);f.inv=int(a[15],0,200);f.cing=a[17]?1:0;
 f.mp=num(a[21],0,100);if(s==='atk'&&f.mv==='ult')cutIn(f);
 const hn=int(a[16],0,1e6);if(hn>f.hn){f.hn=hn;const o=G.fs[int(a[19],-1,3)];if(o?.own)gain(o,Math.max(0,f.dmg-od)*.95);hitFx(f.x,mid(f),6+f.dmg*.08)}
 const dx=ox-f.x,dy=oy-f.y,far=Math.hypot(dx,dy)>240||was==='dead';f.ex=far?0:dx;f.ey=far?0:dy;
 if(Array.isArray(a[20]))for(const p of a[20].slice(0,3)){if(!Array.isArray(p))continue;const id=String(p[0]).slice(0,12);if((f.sp||=[]).includes(id)||!PR[p[1]])continue;f.sp.push(id);if(f.sp.length>20)f.sp.shift();G.pr.push({id:f.slot+'r'+id,k:p[1],o:f.slot,x:num(p[2],-1500,1500),y:num(p[3],-1500,1000),vx:num(p[4],-30,30),vy:num(p[5],-30,30),t:0})}}
let hid=0;document.addEventListener('visibilitychange',()=>{if(document.hidden)hid=Date.now();else if(G?.net&&Date.now()-hid>9000){const f=G.fs.find(f=>f.own);if(f&&f.s!=='out'){f.st=0;setS(f,'out');G.ord.push(f.slot)}}});
function lobby(){
 if(!net)return;
 $('plist').replaceChildren(...net.peers.map((p,i)=>{const li=document.createElement('li'),d=document.createElement('span'),a=document.createElement('span'),b=document.createElement('span');d.className='dot';d.style.background=PC[i];a.textContent=nm(p.presence.n)+(p.sameTab?'（自分）':'');b.textContent=CH[int(p.presence.c,0,NC-1)].n;li.append(d,a,b);return li}));
 $('hostOpt').hidden=!net.host;$('bGo').hidden=!net.host;$('bGo').disabled=net.peers.length<2;
 $('lmsg').textContent=net.host?(net.peers.length<2?'友達が入るのを待っています。部屋番号を伝えてください。':'そろったらスタート！'):net.wait?'いま対戦中です。終わるまで待ってください。':'部屋をつくった人がスタートするのを待っています。'}

/* ---------- screens ---------- */
const opt={mode:'solo',c:[0,1],cpu:1,lv:2,stage:0,stock:3};try{Object.assign(opt,JSON.parse(localStorage.getItem('bk-opt')||'{}'));$('nick').value=localStorage.getItem('bk-nick')||''}catch{}
opt.c=[0,1].map(i=>int(opt.c?.[i],0,NC-1));opt.stage=int(opt.stage,0,2);opt.stock=int(opt.stock,1,5);opt.lv=int(opt.lv,1,3);opt.cpu=int(opt.cpu,0,3);
const save=()=>{try{localStorage.setItem('bk-opt',JSON.stringify(opt))}catch{}};
const SC=['title','select','online','lobby','how','paused','result','bgm'];
function show(id){scr=id;resize();for(const s of SC)$(s).hidden=s!==id;const play=!id;$('pad').hidden=!(play&&touch);$('pause').hidden=!play;$('bBgm').hidden=play;$('bar').hidden=!play&&id!=='title'&&id!=='paused';down.clear();tap.clear();Object.assign(pad,blank());
 if(play){document.activeElement?.blur();cv.focus()}if(id==='lobby'){$('lpick').replaceChildren(charRow('自分のキャラ',net.c,c=>{net.c=opt.c[0]=c;save();net.room.presence({c}).catch(()=>{})}));lobby()}}
function charRow(label,cur,fn){const d=document.createElement('div'),h=document.createElement('div'),t=document.createElement('span'),s=document.createElement('small'),row=document.createElement('div');h.className='who';t.textContent=label;s.textContent=CH[cur].t;h.append(t,s);row.className='chars';
 CH.forEach((c,i)=>{const b=document.createElement('button'),k=document.createElement('canvas');k.width=k.height=220;const x=k.getContext('2d');x.scale(2,2);x.translate(57,64);const q=.98;x.scale(q,q);x.lineWidth=3.5;x.strokeStyle=INK;const r=31;x.translate(0,38);bone(x,-r*.4,-r*.82,-r*.95,-r*.5,r*.24,sleeve(i));limb(x,-r*.95,-r*.5,8,COL[i][2]);for(const h of[-1,1]){bone(x,h*r*.24,-r*.36,h*r*.36,-9,r*.27,'#fffdf6');limb(x,h*r*.36+2,-5,8,FC[i])}torso(x,i,r);x.save();x.translate(0,-r*1.62);x.scale(.8,.8);drawBody(x,i,r,'');x.restore();bone(x,r*.5,-r*.84,r*1.0,-r*1.25,r*.24,sleeve(i));limb(x,r*1.0,-r*1.25,9,COL[i][2]);
  b.append(k,c.n);b.setAttribute('aria-pressed',i===cur);b.onclick=()=>{[...row.children].forEach((e,j)=>e.setAttribute('aria-pressed',j===i));s.textContent=c.t;fn(i)};row.append(b)});d.append(h,row);return d}
function choice(id,vals,key){const el=$(id);el.replaceChildren(...vals.map(([v,t])=>{const b=document.createElement('button');b.textContent=t;b.setAttribute('aria-pressed',opt[key]===v);b.onclick=()=>{opt[key]=v;save();for(const e of el.children)e.setAttribute('aria-pressed',e===b)};return b}))}
function openSelect(mode){opt.mode=mode;const two=mode==='local';if(!two&&opt.cpu<1)opt.cpu=1;if(two&&opt.cpu>2)opt.cpu=2;
 $('picks').replaceChildren(...(two?[0,1]:[0]).map(i=>charRow(two?`プレイヤー${i+1}（${i?'矢印キー＋K・L・O':'WASD＋F・G・Space'}）`:'自分のキャラ',opt.c[i],c=>{opt.c[i]=c;save()})));
 choice('oCpu',(two?[0,1,2]:[1,2,3]).map(v=>[v,v+'人']),'cpu');opts();show('select')}
function opts(){choice('oLv',[[1,'よわい'],[2,'ふつう'],[3,'つよい']],'lv');for(const p of['o','h']){choice(p+'Stage',ST.map((s,i)=>[i,s.n]),'stage');choice(p+'Stock',[1,2,3,5].map(v=>[v,v+'']),'stock')}}
function startLocal(){const two=opt.mode==='local',l=(two?[0,1]:[0]).map(i=>({c:opt.c[i],n:two?'P'+(i+1):'あなた',o:{}}));
 const bag=CH.map((_,i)=>i).filter(c=>!l.some(p=>p.c===c));for(let i=0;i<opt.cpu;i++){const c=bag.length?bag.splice(rnd(bag.length),1)[0]:rnd(NC);l.push({c,n:CH[c].n,o:{cpu:opt.lv}})}
 newMatch(l,opt.stage,opt.stock);G.two=two;show(null)}
function demo(){newMatch(CH.map((_,i)=>[Math.random(),i]).sort((a,b)=>a[0]-b[0]).slice(0,4).map(q=>q[1]).map(c=>({c,n:CH[c].n,o:{cpu:2}})),rnd(3),3,{demo:1})}
function home(){if(net)leave();demo();show('title')}
function togglePause(){if(!G||G.demo||G.over)return;const p=$('paused').hidden;G.pause=p;show(p?'paused':null)}
$('bSolo').onclick=()=>openSelect('solo');$('bLocal').onclick=()=>openSelect('local');$('bHow').onclick=()=>show('how');$('bOnline').onclick=()=>{opts();show('online')};
$('bStart').onclick=startLocal;$('pause').onclick=$('bResume').onclick=togglePause;
$('bQuit').onclick=()=>{if(net)leave();else home()};$('bLeave').onclick=()=>leave();
$('bAgain').onclick=()=>{if(net){demo();if(!net.host&&!net.peers.some(p=>p.presence.h))leave('部屋をつくった人が出たので、部屋を閉じました。');else show('lobby')}else if(G.net){demo();show('online')}else startLocal()};
$('bHome').onclick=()=>{if(net)leave();else home()};
document.querySelectorAll('[data-home]').forEach(b=>b.onclick=home);
$('bMake').onclick=()=>enter(String(1000+rnd(9000)),true);
$('bJoin').onclick=()=>{const c=$('code').value.normalize('NFKC').trim();if(!/^\d{4}$/.test(c))return err('4けたの番号を入れてください。');enter(c,false)};
if(touch){const k=$('keys10'),c=$('code');k.hidden=false;c.readOnly=true;c.inputMode='none';k.append(...['1','2','3','4','5','6','7','8','9','消す','0'].map(t=>{const b=document.createElement('button');b.textContent=t;b.onclick=()=>{c.value=t==='消す'?c.value.slice(0,-1):(c.value+t).slice(0,4)};return b}));
 $('nick').onblur=()=>setTimeout(()=>{scrollTo(0,0);resize()},250)}
$('nick').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)e.target.blur()};
$('code').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)$('bJoin').click()};
$('bGo').onclick=()=>{if(!net||net.peers.length<2)return;net.room.presence({m:{id:Date.now().toString(36)+rnd(999),s:opt.stage,k:opt.stock,p:net.peers.map(p=>({p:p.peer,c:int(p.presence.c,0,NC-1),n:nm(p.presence.n)}))}}).catch(()=>{})};
const invite=()=>{const c=net?.code;if(!c)return;const url=location.origin+location.pathname+'?openExternalBrowser=1#'+c,text=`「ぶっとびスタジアム」で対戦しよう！部屋番号は ${c}`;
 if(navigator.share)navigator.share({text,url}).catch(()=>{});else navigator.clipboard?.writeText(text+' '+url).then(()=>{$('bInvite').textContent='コピーしました'},()=>{})};$('bInvite').onclick=invite;
let from='title';const bgmUi=()=>{for(const b of document.querySelectorAll('[data-bgm]'))b.setAttribute('aria-pressed',b.dataset.bgm===bgm);$('songname').textContent=song?'選んだ曲：'+songName:'まだ曲を選んでいません。'},setBgm=v=>{bgm=v;pos=0;nextT=0;try{localStorage.setItem('bk-bgm',v)}catch{}bgmUi();bgmTick()};
$('bBgm').onclick=()=>{from=scr;bgmUi();show('bgm')};$('bBgmBack').onclick=()=>show(from||'title');
for(const b of document.querySelectorAll('[data-bgm]'))b.onclick=()=>{if(b.dataset.bgm==='own'&&!song)$('file').click();else setBgm(b.dataset.bgm)};$('bPick').onclick=()=>$('file').click();
$('file').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;const t=new Audio(),u=URL.createObjectURL(f),ok=await new Promise(r=>{t.onloadedmetadata=()=>r(true);t.onerror=()=>r(false);t.src=u;setTimeout(()=>r(false),8000)});URL.revokeObjectURL(u);
 if(!ok){$('songname').textContent='この曲は再生できませんでした。MP3かM4Aのファイルを選んでください。';return}setSong(f);setBgm('own');try{await dbDo('readwrite',o=>o.put({b:f,n:f.name},'song'))}catch{$('songname').textContent+='（保存できなかったので、次に開いたときは選び直してください）'}};
dbDo('readonly',o=>o.get('song')).then(v=>{if(v?.b&&!song){setSong(v.b);songName=v.n||songName;bgmUi()}}).catch(()=>{});
$('snd').onclick=()=>{snd=!snd;sndUi();if(!snd)try{SY?.cancel()}catch{}try{localStorage.setItem('bk-snd',snd?'1':'0')}catch{}};const sndUi=()=>{$('snd').textContent='音 '+(snd?'オン':'オフ');$('snd').setAttribute('aria-pressed',snd)};sndUi();
$('keys').innerHTML=[['移動','A・D（または矢印キー）'],['ジャンプ','Space'],['攻撃','J（またはZ）'],['必殺','K（またはX）'],['ガード','L（またはC）'],['超必殺','I（またはV）。MPが満タンのとき'],['ふたり対戦','P1は WASD・F攻撃・G必殺・Hガード・Space・R超必殺。P2は 矢印・K攻撃・L必殺・;ガード・Oジャンプ・I超必殺'],['そのほか','ゲームパッドとスマホのタッチ操作も使えます']].map(([a,b])=>`<dt>${a}</dt><dd>${b}</dd>`).join('');
demo();if(/^#\d{4}$/.test(location.hash)){$('code').value=location.hash.slice(1);history.replaceState(null,'',location.pathname);opts();show('online');err('名前を入れて「入る」を押してください。')}else show('title');
let lt=performance.now(),acc=0;
function loop(t){acc=Math.min(acc+t-lt,100);lt=t;while(acc>=16.66){acc-=16.667;step()}PL=plats();render();requestAnimationFrame(loop)}
requestAnimationFrame(loop);
window.game={get G(){return G},step,get audio(){return{AC,bus,song,pos}}};
}
