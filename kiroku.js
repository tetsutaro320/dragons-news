// 友達用ページの参戦記録。Firestoreの文書1つ(kiroku/all)に、v_20270516_0="1"（だれが行ったか）と m_番号="名前"（足した人）を入れる。v_20000101_0 は、空にすると保存の決まりで断られるので置いてある目印
{const PROJECT='dragons-news-7e4c4';
const U=`https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents/kiroku/all`,cb={};let cur=null,seq=0;
const lim=()=>{const c=new AbortController;setTimeout(()=>c.abort(),10000);return c.signal};
const ask=async(u,o)=>{const r=await fetch(u,{...o,cache:'no-store',signal:lim()});if(r.status===404&&!o)return{};if(!r.ok)throw Error('保存先 '+r.status);return(await r.json()).fields||{}};
const docs=c=>{const o=[];for(const[k,v]of Object.entries(cur)){const s=v.stringValue,a=k.match(/^v_(20\d\d)(\d\d)(\d\d)_(\d{1,13})$/),b=k.match(/^m_(\d{10,13})$/);
 if(c==='visits'&&a&&a[1]>'2025')o.push({d:`${a[1]}-${a[2]}-${a[3]}`,n:+a[4]});if(c==='members'&&b&&s?.trim())o.push({n:+b[1],name:s.trim().slice(0,8)})}return{metadata:{fromCache:false},docs:o.map(x=>({exists:true,data:()=>x}))}};
const tell=()=>{for(const c in cb)cb[c](docs(c))};
const load=async()=>{const s=seq;try{const f=await ask(U);if(s===seq){cur=f;tell()}}catch{}};
const write=async(p,v)=>{const[c,k]=p.split('/'),f=c==='visits'?'v_'+k.replace(/-/g,''):'m_'+k;seq++;try{const r=await ask(`${U}?updateMask.fieldPaths=${f}`,{method:'PATCH',headers:{'content-type':'application/json'},body:JSON.stringify({fields:v?{[f]:{stringValue:c==='visits'?'1':v.name}}:{}})});cur=r;setTimeout(tell)}finally{seq++}};
const db={collection:c=>({get:async()=>({docs:[]}),onSnapshot:f=>{cb[c]=f;if(cur)f(docs(c));return()=>{delete cb[c]}}}),doc:p=>({get:async()=>({exists:false,data:()=>undefined}),set:v=>write(p,v),delete:()=>write(p,null)})};
if(PROJECT){window.KIROKU=true;window.claude={use:async n=>n==='db'?db:n==='user'?{isOwner:async()=>false,canEdit:async()=>true,id:async()=>null}:null};
 load();setInterval(()=>{if(!document.hidden)load()},10000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)load()})}}
