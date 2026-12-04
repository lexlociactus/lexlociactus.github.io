// A〜Z のテレビ。キーボードの文字を押すと、その文字のチャンネルの動画が映る。
// スマホだけ足もとに「テレビ」が出る（PCでは出さない）。画面にふれるとキーボードが出る。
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
.gag-tv{position:relative;width:min(600px,100%);min-width:0;background:#0b0b0b;border:1px solid #2a2a2a;border-radius:20px;padding:16px;box-shadow:0 20px 60px rgba(0,0,0,.7),inset 0 0 0 4px #050505}
.gag-scr{position:relative;aspect-ratio:16/9;background:#000;border-radius:14px/18px;overflow:hidden;box-shadow:inset 0 0 40px rgba(255,255,255,.06)}
.gag-scr>*{position:absolute;inset:0;width:100%;height:100%;border:0;display:block}
.gag-scr video{object-fit:contain;background:#000}
.gag-scr canvas{image-rendering:pixelated;opacity:.9}
.gag-scr::after{content:"";position:absolute;inset:0;pointer-events:none;background:repeating-linear-gradient(0deg,rgba(0,0,0,.18) 0 1px,transparent 1px 3px);border-radius:inherit}
.gag-ch{position:absolute;top:10px;right:14px;z-index:2;font-family:var(--pixel);font-size:22px;letter-spacing:.08em;color:#fff;text-shadow:0 0 6px rgba(255,255,255,.5);pointer-events:none;transition:opacity .6s}
.gag-ch.fade{opacity:0}
.gag-ch b{font-weight:400;color:var(--mag)}
.gag-key{position:absolute;left:0;bottom:0;width:1px;height:1px;opacity:0;border:0;padding:0;font-size:16px;pointer-events:none}
#tvBtn{display:none}
@media (hover:none) and (pointer:coarse){#tvBtn{display:inline-block}}
.gag-x{position:absolute;top:-12px;right:-6px;width:32px;height:32px;border-radius:50%;background:#000;border:1px solid #2a2a2a;color:var(--sub);font:14px/1 var(--mono);cursor:pointer}
.gag-x:hover{color:#fff;border-color:var(--mag)}
@media (prefers-reduced-motion:no-preference){
 .gag-tv.on .gag-scr{animation:gagOn .42s cubic-bezier(.2,.8,.2,1)}
 .gag-tv.off .gag-scr{animation:gagOff .3s ease-in forwards}
 @keyframes gagOn{0%{transform:scale(1,.006);filter:brightness(6)}45%{transform:scale(1,.006);filter:brightness(6)}100%{transform:none;filter:none}}
 @keyframes gagOff{0%{transform:none}55%{transform:scale(1,.006);filter:brightness(5)}100%{transform:scale(0,0);filter:brightness(8)}}
}`;
const st=document.createElement("style");st.textContent=css;document.head.appendChild(st);

const box=document.createElement("div");box.className="gag";box.hidden=true;
box.setAttribute("role","dialog");box.setAttribute("aria-label","テレビ");
box.innerHTML=`<div class="gag-tv"><button type="button" class="gag-x" aria-label="けす">×</button><div class="gag-scr"><canvas width="160" height="90" aria-hidden="true"></canvas></div><span class="gag-ch" aria-live="polite"></span><input class="gag-key" type="text" inputmode="url" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done" tabindex="-1" aria-hidden="true"></div>`;
document.body.appendChild(box);
const tv=box.querySelector(".gag-tv"),scr=box.querySelector(".gag-scr"),cv=scr.querySelector("canvas"),ch=box.querySelector(".gag-ch"),key=box.querySelector(".gag-key");
let cur=null,media=null,raf=0,chT=0;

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

function clear(){if(media){if(media.pause)try{media.pause()}catch(e){}media.remove();media=null}}

function tune(c){
  c=c.toUpperCase();if(c===cur&&media)return;
  cur=c;clear();snowOn();zap();
  ch.innerHTML=`CH <b>${c}</b>`;ch.classList.remove("fade");clearTimeout(chT);
  const s=GAGS[c.toLowerCase()];
  if(!s)return; // 空きチャンネルは砂嵐のまま
  const myC=c;
  setTimeout(()=>{if(cur!==myC||box.hidden)return;
    if(s.src){const v=document.createElement("video");v.src=s.src;v.playsInline=true;v.setAttribute("playsinline","");v.controls=false;v.preload="auto";
      v.addEventListener("playing",()=>{snowOff();chT=setTimeout(()=>ch.classList.add("fade"),1500)});
      v.addEventListener("ended",()=>{clear();snowOn();ch.classList.remove("fade")});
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
  if(box.hidden){back=document.activeElement;box.hidden=false;tv.classList.remove("off");tv.classList.remove("on");void tv.offsetWidth;tv.classList.add("on");
    if(!c){cur=null;ch.innerHTML="CH <b>--</b>";ch.classList.remove("fade");snowOn();zap()}}
  if(c)tune(c);
}
function close(){if(box.hidden)return;key.blur();tv.classList.remove("on");tv.classList.add("off");clear();
  setTimeout(()=>{box.hidden=true;snowOff();tv.classList.remove("off");cur=null;if(back&&back.focus)try{back.focus()}catch(e){}},matchMedia("(prefers-reduced-motion:reduce)").matches?0:300)}

box.addEventListener("click",e=>{if(e.target===box)close()});
box.querySelector(".gag-x").addEventListener("click",close);
// 画面にふれると、スマホではキーボードが出る（何も言わない）
scr.addEventListener("click",()=>{key.value="";try{key.focus({preventScroll:true})}catch(e){key.focus()}});
key.addEventListener("keydown",e=>{if(e.key==="Enter")key.blur()});
key.addEventListener("input",()=>{const m=key.value.match(/[a-z]/ig);key.value="";if(m)tune(m[m.length-1])});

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
