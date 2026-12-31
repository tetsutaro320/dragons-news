// 友達用ページの参戦記録。Firestoreの文書1つ(kiroku/all)に、v_20270516_0="1"（だれが行ったか）と m_番号="名前"（足した人）を入れる。ゲームの自己ベストは v_20000102_番号（ふつう）と v_20000103_番号（むずかしい）に "本数-最長"、v_20000104_番号（3アウト勝負）に "点-本塁打"、友達との勝負は v_200003枠_勝負の番号 に "人-点-本塁打"、お正月のおみくじは v_20000601_番号 に "年-運勢-ラッキー選手"、試合中の点数は v_20000501_1 に、セ・リーグのほかの試合は v_20000501_2 にJSONで入れる（GitHub Actionsのlive/live.pyが書く）。v_20000101_0 は、空にすると保存の決まりで断られるので置いてある目印
{const PROJECT='dragons-news-7e4c4';
const U=`https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents/kiroku/all`,cb={};let cur=null,seq=0;
const lim=()=>{const c=new AbortController;setTimeout(()=>c.abort(),10000);return c.signal};
const ask=async(u,o)=>{const r=await fetch(u,{...o,cache:'no-store',signal:lim()});if(r.status===404&&!o)return{};if(!r.ok)throw Error('保存先 '+r.status);return(await r.json()).fields||{}};
const docs=c=>{const o=[];for(const[k,v]of Object.entries(cur)){const s=v.stringValue,a=k.match(/^v_(20\d\d)(\d\d)(\d\d)_(\d{1,13})$/),b=k.match(/^m_(\d{10,13})$/);
 const z=k.match(/^v_2000010([23])_(\d{1,13})$/),q=z&&String(s).match(/^([1-6])-(\d{2,3})$/);if(c==='scores'&&q&&+q[2]<181)o.push({n:+z[2],lv:z[1]==='2'?'easy':'hard',c:+q[1],m:+q[2]});
 const y=k.match(/^v_20000104_(\d{1,13})$/),w=y&&String(s).match(/^(\d{1,3})-(\d{1,2})$/);if(c==='scores'&&w&&+w[1]>0)o.push({n:+y[1],lv:'out',c:+w[1],m:+w[2]});
 const dk=k.match(/^v_200003(\d\d)_(\d{10})$/),dv=dk&&String(s).match(/^(\d{1,13})-(\d{1,3})-(\d{1,2})$/);if(c==='duels'&&dv)o.push({k:dk[1]+'_'+dk[2],id:+dk[2],n:+dv[1],r:+dv[2],h:+dv[3]});
 const kj=c==='kuji'&&k.match(/^v_20000601_(\d{1,13})$/),kv=kj&&String(s).match(/^(20\d\d)-([0-4])-(.{2,14})$/);if(kv)o.push({n:+kj[1],y:+kv[1],r:+kv[2],p:kv[3]});
 if(c==='live'&&k==='v_20000501_1'||c==='others'&&k==='v_20000501_2')try{o.push(JSON.parse(s))}catch{}
 if(c==='visits'&&a&&a[1]>'2025')o.push({d:`${a[1]}-${a[2]}-${a[3]}`,n:+a[4]});if(c==='members'&&b&&s?.trim())o.push({n:+b[1],name:s.trim().slice(0,8)})}return{metadata:{fromCache:false},docs:o.map(x=>({exists:true,data:()=>x}))}};
const tell=()=>{for(const c in cb)cb[c](docs(c))};
const load=async()=>{const s=seq;try{const f=await ask(U);if(s===seq){cur=f;tell()}}catch{}};
const write=async(p,v)=>{const[c,k]=p.split('/'),f=c==='visits'?'v_'+k.replace(/-/g,''):c==='scores'?k.replace('out','v_20000104').replace('easy','v_20000102').replace('hard','v_20000103'):c==='duels'?'v_200003'+k:c==='kuji'?'v_20000601_'+k:'m_'+k;seq++;try{const r=await ask(`${U}?updateMask.fieldPaths=${f}`,{method:'PATCH',headers:{'content-type':'application/json'},body:JSON.stringify({fields:v?{[f]:{stringValue:c==='visits'?'1':c==='scores'?v.c+'-'+v.m:c==='duels'?v.n+'-'+v.r+'-'+v.h:c==='kuji'?v.y+'-'+v.r+'-'+v.p:v.name}}:{}})});cur=r;setTimeout(tell)}finally{seq++}};
const db={collection:c=>({get:async()=>({docs:[]}),onSnapshot:f=>{cb[c]=f;if(cur)f(docs(c));return()=>{delete cb[c]}}}),doc:p=>({get:async()=>({exists:false,data:()=>undefined}),set:v=>write(p,v),delete:()=>write(p,null)})};
if(PROJECT){window.KIROKU=true;window.claude={use:async n=>n==='db'?db:n==='user'?{isOwner:async()=>false,canEdit:async()=>true,id:async()=>null}:null};
 load();setInterval(()=>{if(!document.hidden)load()},10000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)load()})}}
