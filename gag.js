// A〜Z のテレビ。キーボードの文字を押すと、その文字のチャンネルの動画が映る。
// スマホは足もとの「テレビ」から開き、下のダイヤルを指で回して合わせる。
// 動画の登録は下の GAGS に書く。
//   手持ちの動画ファイル: a:{src:"gag/a.mp4"}
//   YouTube:            a:{yt:"動画ID", start:秒, end:秒}  （start と end は省略可）
//   空き:               書かない（砂嵐が映る）
(function(){
const GAGS=Object.assign({
  // a:{src:"gag/a.mp4"},
},window.__GAGS_OVERRIDE||{});

const L="ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
const css=`
.gag{position:fixed;inset:0;z-index:40;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.72);padding:16px}
.gag-tv{position:relative;width:min(600px,100%);min-width:0;background:#0b0b0b;border:1px solid #2a2a2a;border-radius:20px;padding:16px 16px 12px;box-shadow:0 20px 60px rgba(0,0,0,.7),inset 0 0 0 4px #050505}
.gag-scr{position:relative;aspect-ratio:16/9;background:#000;border-radius:14px/18px;overflow:hidden;box-shadow:inset 0 0 40px rgba(255,255,255,.06)}
.gag-scr>*{position:absolute;inset:0;width:100%;height:100%;border:0;display:block}
.gag-scr video{object-fit:contain;background:#000}
.gag-scr canvas{image-rendering:pixelated;opacity:.9}
.gag-scr::after{content:"";position:absolute;inset:0;pointer-events:none;background:repeating-linear-gradient(0deg,rgba(0,0,0,.18) 0 1px,transparent 1px 3px);border-radius:inherit}
.gag-ch{position:absolute;top:10px;right:14px;z-index:2;font-family:var(--pixel);font-size:22px;letter-spacing:.08em;color:#fff;text-shadow:0 0 6px rgba(255,255,255,.5);pointer-events:none;transition:opacity .6s}
.gag-ch.fade{opacity:0}
.gag-ch b{font-weight:400;color:var(--mag)}
.gag-dial{display:flex;gap:2px;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;margin-top:12px;padding:4px calc(50% - 18px);-webkit-mask:linear-gradient(90deg,transparent,#000 22%,#000 78%,transparent);mask:linear-gradient(90deg,transparent,#000 22%,#000 78%,transparent)}
.gag-dial::-webkit-scrollbar{display:none}
.gag-dial button{flex:0 0 36px;height:36px;scroll-snap-align:center;background:none;border:0;border-bottom:1px solid transparent;color:#3a3a3a;font-family:var(--pixel);font-size:16px;cursor:pointer;padding:0}
.gag-dial button.seen{color:var(--sub)}
.gag-dial button[aria-current="true"]{color:#fff;border-bottom-color:var(--mag)}
.gag-dial button:focus-visible{outline:1px solid var(--mag);outline-offset:-2px}
.gag-x{position:absolute;top:-12px;right:-6px;width:32px;height:32px;border-radius:50%;background:#000;border:1px solid #2a2a2a;color:var(--sub);font:14px/1 var(--mono);cursor:pointer}
.gag-x:hover{color:#fff;border-color:var(--mag)}
@media (prefers-reduced-motion:no-preference){
 .gag-tv.on .gag-scr{animation:gagOn .42s cubic-bezier(.2,.8,.2,1)}
 .gag-tv.off .gag-scr{animation:gagOff .3s ease-in forwards}
 @keyframes gagOn{0%{transform:scale(1,.006);filter:brightness(6)}45%{transform:scale(1,.006);filter:brightness(6)}100%{transform:none;filter:none}}
 @keyframes gagOff{0%{transform:none}55%{transform:scale(1,.006);filter:brightness(5)}100%{transform:scale(0,0);filter:brightness(8)}}
}`;
const st=document.createElement("style");st.textContent=css;document.head.appendChild(st);

let seen=new Set();try{seen=new Set(JSON.parse(localStorage.getItem("gagSeen")||"[]"))}catch(e){}
const box=document.createElement("div");box.className="gag";box.hidden=true;
box.setAttribute("role","dialog");box.setAttribute("aria-label","テレビ");
box.innerHTML=`<div class="gag-tv"><button type="button" class="gag-x" aria-label="けす">×</button><div class="gag-scr"><canvas width="160" height="90" aria-hidden="true"></canvas></div><span class="gag-ch" aria-live="polite"></span><div class="gag-dial">${L.map(c=>`<button type="button" data-c="${c}">${c}</button>`).join("")}</div></div>`;
document.body.appendChild(box);
const tv=box.querySelector(".gag-tv"),scr=box.querySelector(".gag-scr"),cv=scr.querySelector("canvas"),ch=box.querySelector(".gag-ch"),dial=box.querySelector(".gag-dial");
const btns=[...dial.children];
let cur=null,media=null,raf=0,chT=0,dialLock=0;

// 砂嵐
const g=cv.getContext("2d"),img=g.createImageData(160,90);
function snow(){const d=img.data;for(let i=0;i<d.length;i+=4){const v=Math.random()*255|0;d[i]=d[i+1]=d[i+2]=v;d[i+3]=255}g.putImageData(img,0,0);raf=requestAnimationFrame(snow)}
function snowOn(){cv.hidden=false;if(!raf)snow()}
function snowOff(){cv.hidden=true;cancelAnimationFrame(raf);raf=0}

// チャンネルを回す音（ザッ）
function zap(){const ac=window.__audio&&window.__audio();if(!ac)return;try{
  const n=ac.sampleRate*.12|0,b=ac.createBuffer(1,n,ac.sampleRate),d=b.getChannelData(0);
  for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n);
  const s=ac.createBufferSource(),f=ac.createBiquadFilter(),v=ac.createGain();
  f.type="bandpass";f.frequency.value=2400;v.gain.value=.12;s.buffer=b;s.connect(f).connect(v).connect(ac.destination);s.start()}catch(e){}}

function paintDial(){btns.forEach(b=>{b.classList.toggle("seen",seen.has(b.dataset.c));b.setAttribute("aria-current",String(b.dataset.c===cur))})}
function centerDial(c,smooth){const b=btns[L.indexOf(c)];if(!b)return;dialLock=Date.now()+700;
  dial.scrollTo({left:b.offsetLeft-dial.clientWidth/2+b.offsetWidth/2,behavior:smooth?"smooth":"auto"})}
function clear(){if(media){if(media.pause)try{media.pause()}catch(e){}media.remove();media=null}}

function tune(c){
  c=c.toUpperCase();if(c===cur&&media)return;
  cur=c;clear();snowOn();zap();
  seen.add(c);try{localStorage.setItem("gagSeen",JSON.stringify([...seen]))}catch(e){}
  ch.innerHTML=`CH <b>${c}</b>`;ch.classList.remove("fade");clearTimeout(chT);
  paintDial();centerDial(c,true);
  const s=GAGS[c.toLowerCase()];
  if(!s)return; // 空きチャンネルは砂嵐のまま
  const myC=c;
  setTimeout(()=>{if(cur!==myC||box.hidden)return;
    if(s.src){const v=document.createElement("video");v.src=s.src;v.playsInline=true;v.setAttribute("playsinline","");v.controls=false;v.preload="auto";
      v.addEventListener("playing",()=>{snowOff();chT=setTimeout(()=>ch.classList.add("fade"),1500)});
      v.addEventListener("ended",()=>{clear();snowOn();ch.classList.remove("fade")});
      v.addEventListener("click",()=>{v.paused?v.play():v.pause()});
      scr.appendChild(v);media=v;const p=v.play();if(p&&p.catch)p.catch(()=>{v.muted=true;v.play().catch(()=>{})})}
    else if(s.yt){const f=document.createElement("iframe");
      const q=new URLSearchParams({autoplay:"1",playsinline:"1",rel:"0",modestbranding:"1"});if(s.start)q.set("start",s.start);if(s.end)q.set("end",s.end);
      f.src=`https://www.youtube-nocookie.com/embed/${encodeURIComponent(s.yt)}?${q}`;f.allow="autoplay; encrypted-media; picture-in-picture";f.title="CH "+c;
      f.addEventListener("load",()=>{setTimeout(()=>{if(media===f){snowOff();ch.classList.add("fade")}},600)});
      scr.appendChild(f);media=f}
  },260);
}

let back=null;
function open(c){
  if(box.hidden){back=document.activeElement;box.hidden=false;tv.classList.remove("off");tv.classList.remove("on");void tv.offsetWidth;tv.classList.add("on");paintDial();
    if(!c){cur=null;ch.innerHTML="CH <b>--</b>";ch.classList.remove("fade");snowOn();zap();requestAnimationFrame(()=>centerDial("A",false))}
    else requestAnimationFrame(()=>centerDial(c,false))}
  if(c)tune(c);
}
function close(){if(box.hidden)return;tv.classList.remove("on");tv.classList.add("off");clear();
  setTimeout(()=>{box.hidden=true;snowOff();tv.classList.remove("off");cur=null;if(back&&back.focus)try{back.focus()}catch(e){}},matchMedia("(prefers-reduced-motion:reduce)").matches?0:300)}

box.addEventListener("click",e=>{if(e.target===box)close()});
box.querySelector(".gag-x").addEventListener("click",close);
dial.addEventListener("click",e=>{const b=e.target.closest("button");if(b)tune(b.dataset.c)});
// 指でダイヤルを回して、止まった所に合わせる
let sT=0;dial.addEventListener("scroll",()=>{clearTimeout(sT);sT=setTimeout(()=>{if(Date.now()<dialLock)return;
  const mid=dial.scrollLeft+dial.clientWidth/2;let best=null,bd=1e9;
  btns.forEach(b=>{const d=Math.abs(b.offsetLeft+b.offsetWidth/2-mid);if(d<bd){bd=d;best=b}});
  if(best&&best.dataset.c!==cur)tune(best.dataset.c)},160)},{passive:true});

// キーボード
function busy(t,k){
  if(t&&(t.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)))return true;
  const talk=document.getElementById("talk");if(talk&&!talk.hidden&&/z/i.test(k))return true; // 会話中の Z は「つぎへ」
  const sc=document.querySelector(".wan-scene");if(sc&&!sc.hidden)return true;
  return false}
addEventListener("keydown",e=>{
  if(!box.hidden){
    if(e.key==="Escape"){e.preventDefault();e.stopPropagation();close();return}
    if(e.key==="ArrowRight"||e.key==="ArrowLeft"){e.preventDefault();const i=cur?L.indexOf(cur):-1;const r=e.key==="ArrowRight";tune(L[i<0?(r?0:L.length-1):(i+(r?1:L.length-1))%L.length]);return}
  }
  if(e.ctrlKey||e.metaKey||e.altKey||e.repeat||e.isComposing)return;
  if(!/^[a-z]$/i.test(e.key))return;
  if(box.hidden&&busy(e.target,e.key))return;
  e.preventDefault();open(e.key);
},true);

// 足もとの「テレビ」
const tb=document.getElementById("talkBtn");
if(tb&&tb.parentNode){const b=document.createElement("button");b.type="button";b.className="tbtn";b.id="tvBtn";b.textContent="テレビ";
  b.addEventListener("click",()=>open(null));tb.parentNode.appendChild(b)}
window.__tv={open,close};
})();
