// オンライン対戦の通信。PeerJSで端末どうしをつなぐ（部屋をつくった人が中継役）。
// 各自の状態（presence）をまるごと何度も送るので、途中で1回届かなくても次で追いつく。
{
const PRE='butto-stadium-v1-',MAX=6,OPT=window.PEER_OPT||{};
const fail=c=>Object.assign(Error(c),{code:c}),plain=d=>d&&typeof d==='object'&&!Array.isArray(d);
const join=(name,host)=>new Promise((ok,ng)=>{
 const pid=PRE+name.replace(/\D/g,''),peer=host?new Peer(pid,OPT):new Peer(OPT),map=new Map(),conns=new Map(),subs=new Set();
 let me='',mine={},seq=0,dirty=false,done=false,dead=false,last=0,hostOk=0,timer=0;
 const rec=(p,d)=>({peer:p,presence:d,sameTab:p===me,isMe:p===me,kind:'viewer',at:Date.now(),seq:0});
 const fire=()=>{for(const s of subs)s.fn({peers:[...map.values()]})};
 const send=(c,m)=>{if(c.open&&(c.dataChannel?.bufferedAmount||0)<65536)try{c.send(m)}catch{}};
 const all=(m,not)=>{for(const[p,c]of conns)if(p!==not)send(c,m)};
 const drop=p=>{if(map.delete(p)){conns.delete(p);fire()}};
 const end=()=>{if(dead)return;dead=true;clearInterval(timer);removeEventListener('pagehide',end);try{peer.destroy()}catch{}};
 const lost=()=>{if(dead)return;end();for(const s of[...subs])s.err?.({code:'revoked'})};
 const bad=c=>{if(done)return;done=true;end();ng(fail(c))};
 const wait=setTimeout(()=>bad('timeout'),15000);
 const got=(p,m)=>{let r=map.get(p);if(!plain(m.d)||!(m.s>(r?r.seq:0)))return false;if(JSON.stringify(m.d).length>4096)return false;r=rec(p,m.d);r.seq=m.s;map.set(p,r);return true};
 const tick=()=>{const n=Date.now(),beat=n-last>400;
  if(dirty||beat){dirty=false;last=n;const m={p:me,s:++seq,d:mine};if(host)m.l=[...map.keys()];all(m)}
  if(beat){if(host){for(const r of map.values())if(r.peer!==me&&n-r.at>9000){conns.get(r.peer)?.close();drop(r.peer)}}else if(n-hostOk>12000)lost()}};
 const room={name,peers:()=>[...map.values()],
  presence:async p=>{mine={...mine};for(const k in p)if(p[k]===null)delete mine[k];else mine[k]=p[k];const r=rec(me,mine);map.set(me,r);dirty=true;fire()},
  onPeers:(fn,err)=>{const s={fn,err};subs.add(s);setTimeout(()=>subs.has(s)&&fire());return()=>subs.delete(s)},
  leave:async()=>{subs.clear();end()}};
 const ready=()=>{if(done)return;done=true;clearTimeout(wait);hostOk=Date.now();timer=setInterval(tick,33);addEventListener('pagehide',end);ok(room)};
 peer.on('open',id=>{if(me)return;me=id;map.set(me,rec(me,mine));if(host)return ready();
  const c=peer.connect(pid,{reliable:false,serialization:'json'});conns.set(pid,c);
  c.on('open',()=>{hostOk=Date.now();
   // 部屋の人の状態が1回届いてから入室する
   c.on('data',m=>{if(!plain(m)||typeof m.p!=='string')return;hostOk=Date.now();let ch=false;
    if(m.p===pid&&Array.isArray(m.l)){for(const p of[...map.keys()])if(p!==me&&p!==pid&&!m.l.includes(p)){map.delete(p);ch=true}}
    if(m.p!==me&&(map.has(m.p)||map.size<MAX))ch=got(m.p,m)||ch;if(map.has(pid))ready();if(ch)fire()})});
  c.on('close',lost)});
 if(host)peer.on('connection',c=>{c.on('open',()=>{if(conns.size>=MAX-1){c.close();return}conns.set(c.peer,c);send(c,{p:me,s:++seq,d:mine,l:[...map.keys(),c.peer]});
   for(const r of map.values())if(r.peer!==me)send(c,{p:r.peer,s:r.seq,d:r.presence})});
  c.on('data',m=>{if(conns.get(c.peer)!==c||!plain(m))return;const r=map.get(c.peer);if(r)r.at=Date.now();if(got(c.peer,m)){all({p:c.peer,s:m.s,d:m.d},c.peer);fire()}});
  c.on('close',()=>drop(c.peer))});
 // 案内役との接続だけが切れても、つながった相手とはそのまま遊べる。部屋番号で入れるように、つなぎ直す
 peer.on('disconnected',()=>{if(!dead&&host)setTimeout(()=>{if(!dead&&peer.disconnected)try{peer.reconnect()}catch{}},1500)});
 peer.on('error',e=>{if(e.type==='unavailable-id')bad('taken');else if(e.type==='peer-unavailable')bad('nf');else if(!done)bad('net')});
});
window.NET=window.Peer&&window.RTCPeerConnection?{join}:null;
}
