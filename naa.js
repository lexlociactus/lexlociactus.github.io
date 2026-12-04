// ナー。髙橋柊斗が飼っている、たれ耳のうさぎ。おしゃべりで、自分の話ばかりする。
// ときどき 会話ウィンドウのうしろから顔を出して 茶々を入れる。顔を出しているあいだに押すと、話をつづける。
// 茶々は 1回の訪問で 3回まで。どれも 説明は出さない。
(function(){
const TAG="NAH",N=t=>({who:TAG,t});
const SELF=[
  "＊ ねえ きいて。\n＊ きょう 左の耳だけ ちょっと 重い。",
  "＊ わたし ね、 にんじんより\n　 キャベツの しんが すき。\n＊ ……いま 決めた。",
  "＊ さっき くしゃみ 2回 した。\n＊ 2回だよ。",
  "＊ この へやで いちばん 毛が 多いのは\n　 わたし。 じまん。",
  "＊ ねむい。\n＊ ……ねむくない。\n＊ ……やっぱり ねむい。",
  "＊ きのう 夢で にんじんに なった。\n＊ けっこう たのしかった。",
  "＊ この耳、 たれてるでしょ。\n＊ わざとだから。",
  "＊ まだ 話してない ことが 100こ ある。\n＊ 1こめ いくね。"
];
const CUT_IN=[
  [N("＊ （ナーが わりこんできた）"),N("＊ わんわん いま ちょっと\n　 かっこつけたでしょ。"),"＊ ……つけてない。"],
  [N("＊ ねえ わんわん、\n　 わたしの 話も して。"),"＊ ……あとでな。"]
];
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
const ss=(k,v)=>{try{if(v===undefined)return sessionStorage.getItem(k);sessionStorage.setItem(k,v)}catch(e){return null}};
let used=+(ss("naaN")||0),selfI=0,cutI=0;
const can=()=>used<3, spend=()=>{used++;ss("naaN",String(used))};
const say=l=>window.__say&&window.__say(l), talking=()=>window.__talking&&window.__talking();

// ---- 絵：まるい体、まるい頭、頭の横にたれた耳。右向き。楕円の集まりをドットに落とす ----
const GW=28,GH=24,INK="#ededed",MAG="#ff4fa3";
function shapes(b){return{body:[
  {x:2.6,y:14.5,rx:1.8,ry:1.8},{x:10,y:15,rx:7.8,ry:6.2},{x:7,y:20.6,rx:4.2,ry:1.5},{x:16,y:16,rx:3.4,ry:4},
  {x:17.6,y:10.4,rx:5.6,ry:5.2},{x:21.6,y:12,rx:2.3,ry:2.3},{x:16.8,y:5.4,rx:2.6,ry:1.5},{x:18.2,y:20.8,rx:2,ry:1.1}],
  ear:[{x:15,y:11.8,rx:2.5,ry:5.8,r:.28+b*.08}]}}
function inE(s,x,y){const c=Math.cos(-(s.r||0)),n=Math.sin(-(s.r||0)),dx=x-s.x,dy=y-s.y,u=dx*c-dy*n,v=dx*n+dy*c;return u*u/(s.rx*s.rx)+v*v/(s.ry*s.ry)<=1}
function raster(o){const S=shapes(o.b),B=[],E=[];
  for(let j=0;j<GH;j++){B.push([]);E.push([]);for(let i=0;i<GW;i++){const x=i+.5,y=(j+.5-GH)/o.sq+GH;B[j].push(S.body.some(s=>inE(s,x,y)));E[j].push(S.ear.some(s=>inE(s,x,y)))}}
  const out=B.map(r=>r.map(()=>null)),at=(A,j,i)=>A[j]&&A[j][i];
  for(let j=0;j<GH;j++)for(let i=0;i<GW;i++){
    if(E[j][i]){const edge=!at(E,j-1,i)||!at(E,j+1,i)||!at(E,j,i-1)||!at(E,j,i+1),inner=at(B,j-1,i)||at(B,j+1,i)||at(B,j,i-1)||at(B,j,i+1);out[j][i]=edge&&inner&&B[j][i]?"#000":INK}
    else if(B[j][i])out[j][i]=INK}
  const put=(x,y,c)=>{const Y=Math.floor((y+.5-GH)*o.sq+GH);if(out[Y]&&out[Y][x])out[Y][x]=c};
  if(o.blink)put(19,9,"#000");else{put(19,9,MAG);put(19,10,MAG)}
  put(23,11,"#000");if(o.mouth)put(22,13,"#000");
  return out}

// ---- 顔を出す場所：会話ウィンドウの左上（名札の右どなり）。ウィンドウのうしろから ひょこっと出る ----
const css=`.naa{position:fixed;left:0;top:0;z-index:19;width:84px;height:72px;transform:translateY(80px);opacity:0;visibility:hidden;transition:transform .3s cubic-bezier(.2,.8,.2,1),opacity .2s,visibility 0s .3s;cursor:pointer;-webkit-tap-highlight-color:transparent;touch-action:manipulation}
.naa.on{transform:none;opacity:1;visibility:visible;transition:transform .3s cubic-bezier(.2,.8,.2,1),opacity .2s}
.naa canvas{width:100%;height:100%;display:block;image-rendering:pixelated}
@media (prefers-reduced-motion:reduce){.naa{transition:none}}`;
const st=document.createElement("style");st.textContent=css;document.head.appendChild(st);
const el=document.createElement("div");el.className="naa";el.setAttribute("aria-hidden","true");
const cv=document.createElement("canvas");el.appendChild(cv);document.body.appendChild(el);
const d=Math.min(2,devicePixelRatio||1),SC=3;cv.width=GW*SC*d;cv.height=GH*SC*d;const cx=cv.getContext("2d");
const talk=document.getElementById("talk"),whoEl=talk&&talk.querySelector(".who"),txt=document.getElementById("talkText");
let on=false,away=null,t=0;
function place(){if(!talk||talk.hidden)return;const r=talk.getBoundingClientRect();el.style.top=(r.top-72+6)+"px";el.style.left=(r.left+72)+"px"}
function show(){clearTimeout(away);place();if(!on){on=true;el.classList.add("on");if(!still)loop()}}
function hide(ms){clearTimeout(away);away=setTimeout(()=>{on=false;el.classList.remove("on")},ms||0)}
let typedAt=0;
function draw(){const me=whoEl&&whoEl.textContent===TAG&&!talk.hidden,typing=me&&performance.now()-typedAt<120;
  const k=typing&&!still?Math.floor(t*12)%2:0;
  const g=raster({b:k?1:0,sq:1+(k?.03:0),blink:(t%3.3)<.12,mouth:!!k&&typing});
  cx.setTransform(d,0,0,d,0,0);cx.clearRect(0,0,GW*SC,GH*SC);
  g.forEach((r,y)=>r.forEach((c,x)=>{if(c){cx.fillStyle=c;cx.fillRect(x*SC,y*SC,SC,SC)}}))}
let last=0;function loop(now){if(!on){last=0;return}if(now){t+=last?(now-last)/1000:0;last=now}draw();requestAnimationFrame(loop)}
draw();
// 話し手が ナーのとき 顔を出す。会話が閉じたら 引っこむ
if(whoEl)new MutationObserver(()=>{if(whoEl.textContent===TAG&&!talk.hidden)show()}).observe(whoEl,{childList:true,characterData:true,subtree:true});
if(talk)new MutationObserver(()=>{if(talk.hidden)hide(0);else if(on)place()}).observe(talk,{attributes:true,attributeFilter:["hidden"]});
addEventListener("resize",place);
// 文字が出ているあいだは 口が動く
if(txt)new MutationObserver(()=>{typedAt=performance.now()}).observe(txt,{childList:true,characterData:true,subtree:true});
el.addEventListener("click",e=>{e.stopPropagation();const n=selfI++,alt=window.__story&&window.__story.naaSelf(n);say(alt||[N(SELF[n%SELF.length])]);show()});

// ---- 茶々 ----
window.__naaChacha=function(kind,lines){
  if(!can())return null;
  if(kind==="talk"){spend();const c=CUT_IN[cutI++%CUT_IN.length];return lines.concat(c)}
  if(kind==="fall"){if(ss("naaFall"))return null;ss("naaFall","1");spend();return lines.concat([N("＊ いまの わたしじゃ ないからね。"),N("＊ わたしは ころばない。\n＊ ……ころぶけど。")])}
  return null};
// しばらく なにも しないと
let idleT=null;
function poke(){clearTimeout(idleT);if(window.__gaming)return;idleT=setTimeout(()=>{if(talking()||!can()||ss("naaIdle"))return poke();ss("naaIdle","1");spend();say([N("＊ ひま？ わたしも。"),N("＊ じゃあ わたしの話 する？")])},45000)}
["pointerdown","keydown","scroll","wheel","touchstart"].forEach(k=>addEventListener(k,poke,{passive:true}));poke();
// 日記を 読んでいると
let diaryT=null;
function diary(){clearTimeout(diaryT);if(window.__gaming||location.hash!=="#diary"||ss("naaDiary"))return;
  diaryT=setTimeout(()=>{if(location.hash!=="#diary"||talking()||!can())return;ss("naaDiary","1");spend();say([N("＊ その日 わたしが なに してたか\n　 知りたい？"),N("＊ ……おひるね。")])},20000)}
addEventListener("hashchange",diary);diary();
// 遊んでいるあいだは 数えない。遊び終わったところから 数え直す。
addEventListener("game:start",()=>{clearTimeout(idleT);clearTimeout(diaryT)});
addEventListener("game:end",()=>{poke();diary()});
})();
