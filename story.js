// 物語の仕掛け。どれも 説明は出さない。気づいた人だけが 先へ進める。
//  1. きおくの かけら … YOH・NAH・RAH・WANWAN が、同じ「ある日」を べつべつに おぼえている。4つ そろうと つながる。
//  2. WANWAN の日記  … 正体を知ったあと、日記の いちばん下に もう1冊。来た日の数だけ、年ごとのページが ひらく。
//  3. RAH の星座      … RAH に会うと、HOME の空に 星が のこる。星の文字を 正しい順に つなぐと 星座になる。
//  4. ナーの 言いまちがい … ナーの話に ときどき 本当のことが まざり、すぐ 言いなおされる。その一瞬に 押すと「見た」ことになる。
//  （5. テレビの かくしチャンネルは gag.js）
// 〔仮〕と書いたところは、本人の話を聞いてから 差し替える。
(function(){
const MAG="#ff4fa3",still=matchMedia('(prefers-reduced-motion: reduce)').matches;
const say=(l,d)=>window.__say&&window.__say(l,d),beep=(f,d)=>window.__beep&&window.__beep(f,d);
const N=t=>({who:"NAH",t}),Y=t=>({who:"YOH",t});
const ls=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}};
let S={};try{S=JSON.parse(ls("story")||"{}")||{}}catch(e){S={}}
S.frag=S.frag||{};S.days=S.days||[];S.caught=S.caught||[];
const save=()=>ls("story",JSON.stringify(S));
const known=()=>ls("wanKnown")==="1";
const plays=()=>{try{return JSON.parse(ls("plays")||"{}")}catch(e){return{}}};
const css=document.createElement("style");document.head.appendChild(css);

// ============ 1. きおくの かけら ============
// 朝・昼・夕・夜 の順。だれが おぼえているかで 見えかたが ちがう。〔仮〕本人に「その日」を聞いてから書きかえる
const ORDER=["wan","naa","yoh","rah"];
const FRAG={
  wan:["＊ ……朝から 雨。","＊ ……あいつは かさを 2本 もって\n　 出ていった。","＊ ……1本は だれの ぶんだ。"],
  naa:[N("＊ 1こめ。"),N("＊ その日の おひる、 わたし\n　 窓の 雨を ずっと 見てた。"),N("＊ ……だれかを 待ってた わけじゃ\n　 ないよ。")],
  yoh:[Y("＊ ……あの日の 夕方、 きみは\n　 ずぶぬれで 研究室に 来たね。"),Y("＊ かさは 2本 あった はずだが。")],
  rah:[{star:"あめが あがったな"}]
};
const ALL=["＊ ……ぜんぶ、 同じ 日の ことだ。"];
css.textContent+=`.mem{display:inline-flex;gap:8px;align-items:center;color:var(--sub);background:none;border:0;font:inherit;letter-spacing:inherit;text-transform:inherit;padding:2px 4px}
.mem[hidden]{display:none}
.mem .lb{background:none;border:0;color:inherit;font:inherit;letter-spacing:inherit;text-transform:inherit;padding:0;cursor:default}
.mem.full .lb{cursor:pointer;color:var(--ink)}.mem.full .lb:hover{color:var(--mag)}
.mem i{display:inline-block;width:7px;height:7px;border:1px solid var(--line);font-style:normal;cursor:default;padding:0;background:none}
.mem i.on{background:var(--mag);border-color:var(--mag);cursor:pointer}
.mem i.new{animation:memIn 1.4s cubic-bezier(.2,.7,.2,1)}
@keyframes memIn{0%{box-shadow:0 0 0 0 #fff;background:#fff}30%{box-shadow:0 0 14px 6px var(--mag)}100%{box-shadow:0 0 0 0 transparent}}
.day{position:fixed;inset:0;z-index:30;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.78);padding:16px}
.day-in{position:relative;width:min(520px,100%);background:#000;border:1px solid var(--ink);padding:26px 22px 20px;font-family:var(--pixel);font-size:14px;line-height:1.9;color:#fff;box-shadow:0 0 0 4px #000,0 0 0 5px var(--line)}
.day-in h3{margin:0 0 14px;font-family:var(--mono);font-weight:400;font-size:11px;letter-spacing:.4em;color:var(--sub)}
.day-in ol{list-style:none;margin:0;padding:0;display:grid;gap:14px}
.day-in li{display:grid;grid-template-columns:4.6em 1fr;gap:10px;opacity:0;transform:translateY(6px);transition:opacity .8s,transform .8s}
.day-in li.on{opacity:1;transform:none}
.day-in li b{font-weight:400;font-family:var(--mono);font-size:11px;letter-spacing:.2em;color:var(--mag);padding-top:3px}
.day-in li p{margin:0;white-space:pre-wrap}
.day-in .sg{display:inline-block;vertical-align:bottom;margin-right:2px}.day-in .sg svg{width:22px;height:25px;display:block}.day-in .sg.small svg{width:14px;height:16px}.day-in .sg.sp{width:10px}
.x{position:absolute;top:-12px;right:-6px;width:32px;height:32px;border-radius:50%;background:#000;border:1px solid var(--line);color:var(--sub);font:14px/1 var(--mono);cursor:pointer}
.x:hover{color:#fff;border-color:var(--mag)}`;
const prog=document.getElementById("prog"),mem=document.createElement("span");
mem.className="mem mono";mem.hidden=true;
mem.innerHTML=`<button type="button" class="lb" tabindex="-1">MEMORY</button><span style="display:inline-flex;gap:5px">${ORDER.map(k=>`<i data-k="${k}" role="button" aria-label="きおく"></i>`).join("")}</span>`;
if(prog)prog.after(mem);
const nFrag=()=>ORDER.filter(k=>S.frag[k]).length;
function paintMem(flash){
  mem.hidden=nFrag()===0;mem.classList.toggle("full",nFrag()===4);
  mem.querySelectorAll("i").forEach(i=>{i.classList.toggle("on",!!S.frag[i.dataset.k]);if(i.dataset.k===flash){i.classList.remove("new");void i.offsetWidth;i.classList.add("new")}})}
paintMem();
// かけらを もらう。会話の うしろに「ぜんぶ そろった」を足して返す
function gain(k,lines){
  if(S.frag[k])return lines;S.frag[k]=1;save();setTimeout(()=>{paintMem(k);if(window.__beep){beep(1320,.05);setTimeout(()=>beep(1760,.08),90)}},300);
  if(nFrag()===4&&!S.allSaid){S.allSaid=1;save();return lines.concat(ALL)}
  return lines}
mem.addEventListener("click",e=>{const i=e.target.closest("i");
  if(i&&S.frag[i.dataset.k]){say(FRAG[i.dataset.k]);return}
  if(e.target.closest(".lb")&&nFrag()===4)openDay()});
// 4つ そろうと「ある日」が 1枚に つながる
const day=document.createElement("div");day.className="day";day.hidden=true;day.setAttribute("role","dialog");day.setAttribute("aria-label","ある日");
document.body.appendChild(day);
const plain=l=>typeof l==="string"?l:l.t?l.t:"";
function openDay(){
  const row=(k,who)=>{const v=FRAG[k].map(l=>l.star?[...l.star].map(window.__star.html).join(""):esc(plain(l).replace(/^＊ /gm,"").replace(/\n　 /g," "))).join("\n");return`<li><b>${who}</b><p>${v}</p></li>`};
  day.innerHTML=`<div class="day-in"><button type="button" class="x" aria-label="とじる">×</button><h3>〔仮〕 20XX.XX.XX</h3><ol>${row("wan","WANWAN")}${row("naa","NAH")}${row("yoh","YOH")}${row("rah","RAH")}</ol></div>`;
  day.hidden=false;const li=[...day.querySelectorAll("li")];li.forEach((x,n)=>setTimeout(()=>{x.classList.add("on");beep(520+n*130,.05)},still?0:300+n*700))}
const esc=s=>s.replace(/[&<>]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;"}[c]));
day.addEventListener("click",e=>{if(e.target===day||e.target.closest(".x"))day.hidden=true});

// ---- YOH：3回目より あとの かんぱいを「可及的速やかに」（0.25秒未満）決めると ----
const Story={};
Story.kanpai=function(n,ms,L){if(n>3&&ms<250&&!S.frag.yoh){const r=gain("yoh",FRAG.yoh);L.push(...r)}};

// ============ 4. ナーの 言いまちがい（と NAH の かけら）============
// 顔を押すたびに 自分の話。8つ話すと「1こめ いくね」。その次が かけら。そのあとは ときどき 言いまちがえる。
const SLIPS=[ // 〔仮〕
  {id:1,pre:"＊ きのう ",bad:"駅まで",good:"へやの はしまで",post:" 走った。"},
  {id:2,pre:"＊ この前 ",bad:"電話で",good:"ゆめの なかで",post:" 話したでしょ。"},
  {id:3,pre:"＊ ",bad:"コーヒー",good:"おみず",post:" のみすぎた。"},
  {id:4,pre:"＊ ",bad:"かさ",good:"にんじん",post:"、 わすれないでね。"}
];
const CAUGHT=[
  [N("＊ ……いまの、 見た？"),N("＊ 見てないよね。")],
  [N("＊ ……また 見た。"),N("＊ ちょっと 言いまちがえた だけ。")],
  [N("＊ ……。"),N("＊ うさぎだって 言いまちがえる。")],
  [N("＊ ……よく 見てるね。"),N("＊ そういう人は きらいじゃない。"),N("＊ ……つづきは また こんど。")]
];
let slip=null,slipI=0,slipWin=false,slipT=null;
Story.naaSelf=function(n){
  if(n===8&&!S.frag.naa)return gain("naa",FRAG.naa);
  if(n>8&&n%3===0){const left=SLIPS.filter(s=>!S.caught.includes(s.id)),pool=left.length?left:SLIPS;
    slip=pool[slipI++%pool.length];return[N(slip.pre+slip.bad+slip.post)]}
  return null};
const talk=document.getElementById("talk"),txt=document.getElementById("talkText");
if(txt)new MutationObserver(()=>{
  if(!slip||slipWin)return;
  if(txt.textContent===slip.pre+slip.bad+slip.post){slipWin=true;const s=slip;
    // 言いまちがいが 見えているのは 一瞬だけ。そのあと 何事もなかったように 言いなおす
    slipT=setTimeout(()=>{slipWin=false;slip=null;if(talk.hidden)return;
      const junk="▒░▓",z=[...s.bad].map((_,i)=>junk[i%3]).join("");txt.textContent=s.pre+z+s.post;
      setTimeout(()=>{if(!talk.hidden&&txt.textContent===s.pre+z+s.post)txt.textContent=s.pre+s.good+s.post},still?0:90)},800)}
}).observe(txt,{childList:true,characterData:true,subtree:true});
function catchSlip(e){if(!slipWin||!slip)return;e.stopPropagation();e.preventDefault();clearTimeout(slipT);
  const s=slip;slip=null;slipWin=false;
  txt.innerHTML=esc(s.pre)+`<span style="color:${MAG}">${esc(s.bad)}</span>`+esc(s.post);beep(1980,.04);
  if(!S.caught.includes(s.id)){S.caught.push(s.id);save()}
  const r=S.caught.length>=SLIPS.length?(S.naaSeen?[N("＊ ……また 見てる。")]:(S.naaSeen=1,save(),CAUGHT[3])):CAUGHT[Math.min(S.caught.length,3)-1];
  setTimeout(()=>say(r),900)}
if(talk)talk.addEventListener("click",catchSlip,true);
addEventListener("keydown",e=>{if(slipWin&&(e.key==="Enter"||e.key===" "||e.key==="z"))catchSlip(e)},true);

// ============ 2. WANWAN の日記 ============
// 正体を知ったあと、日記の いちばん下に もう1冊。年ごとに1ページ。
// 最初は うまれた年と 今年だけ。来た日が ふえるたびに、今年から さかのぼって 1ページずつ ひらく。
const NOW=Math.max(2026,new Date().getFullYear()),FIRST=2003,FRAG_YEAR=2025; // 〔仮〕「その日」の年
const PAGES={ // 〔仮〕
  2003:["……きょうから ここに いる。","……となりで ずっと 泣いている やつが いる。","……おれは 泣かない。"],
  [FRAG_YEAR]:["〔仮〕 XX月XX日"].concat(FRAG.wan.map(l=>l.replace(/^＊ /,"").replace(/\n　 /g," "))),
  2026:["……家が できた。 ホームページ と いうらしい。","……✦を 5つ ぜんぶ 見つけた やつが いた。","わっはっは！"]
};
const BLUR=["……（にじんで 読めない）"];
const today=()=>{const d=new Date();return d.getFullYear()+"-"+(d.getMonth()+1)+"-"+d.getDate()};
function visit(){if(known()&&!S.days.includes(today())){S.days.push(today());save()}}
visit();
function openYears(){if(!known())return[];const o=[FIRST,NOW],extra=Math.max(0,S.days.length-1);
  for(let y=NOW-1,k=0;y>FIRST&&k<extra;y--,k++)o.push(y);return o}
css.textContent+=`.wbook-b{display:block;margin:56px 0 0 auto;background:none;border:0;color:var(--line);font-family:var(--mono);font-size:10px;letter-spacing:.4em;cursor:pointer;padding:6px 0;transition:color .4s}
.wbook-b:hover,.wbook-b:focus-visible{color:var(--mag)}
.wbook{position:fixed;inset:0;z-index:30;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.78);padding:16px}
.wbook-in{position:relative;width:min(560px,100%);max-height:calc(100dvh - 32px);display:flex;flex-direction:column;background:#000;border:1px solid #6b4a2e;box-shadow:0 0 0 4px #000,0 0 0 5px #3a2818;padding:22px 20px 18px}
.wbook h3{margin:0 0 12px;font-family:var(--mono);font-weight:400;font-size:11px;letter-spacing:.4em;color:#b07a4c}
.wbook .yrs{display:flex;flex-wrap:wrap;gap:4px 6px;margin-bottom:16px}
.wbook .yrs button{font-family:var(--mono);font-size:10px;letter-spacing:.12em;background:none;border:1px solid var(--line);color:var(--sub);padding:1px 5px;cursor:pointer;min-width:3.6em}
.wbook .yrs button:disabled{color:#2a2a2a;border-color:#151515;cursor:default}
.wbook .yrs button[aria-pressed="true"]{color:#fff;border-color:#b07a4c}
.wbook .pg{font-family:var(--pixel);font-size:15px;line-height:2;color:#fff;white-space:pre-wrap;min-height:8em;overflow:auto}
.wbook .pg .blur{color:#444;filter:blur(.6px)}`;
const book=document.createElement("div");book.className="wbook";book.hidden=true;book.setAttribute("role","dialog");book.setAttribute("aria-label","日記");
book.innerHTML=`<div class="wbook-in"><button type="button" class="x" aria-label="とじる">×</button><h3>WANWAN</h3><div class="yrs"></div><div class="pg"></div></div>`;
document.body.appendChild(book);
const yrs=book.querySelector(".yrs"),pg=book.querySelector(".pg");
function page(y){yrs.querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",String(+b.dataset.y===y)));
  const p=PAGES[y];pg.innerHTML=p?p.map(esc).join("\n"):`<span class="blur">${BLUR[0]}</span>`;beep(300,.03);
  if(y===FRAG_YEAR&&!S.frag.wan){const r=gain("wan",[]);if(r.length)setTimeout(()=>say(r),1400)}}
function openBook(){const o=openYears();let h="";for(let y=FIRST;y<=NOW;y++){const op=o.includes(y);h+=`<button type="button" data-y="${y}" ${op?"":"disabled"}>${op?y:"····"}</button>`}
  yrs.innerHTML=h;book.hidden=false;page(NOW)}
yrs.addEventListener("click",e=>{const b=e.target.closest("button");if(b&&!b.disabled)page(+b.dataset.y)});
book.addEventListener("click",e=>{if(e.target===book||e.target.closest(".x"))book.hidden=true});
const diaryList=document.getElementById("diaryList"),bb=document.createElement("button");
bb.type="button";bb.className="wbook-b";bb.textContent="WANWAN";bb.hidden=true;bb.addEventListener("click",openBook);
if(diaryList)diaryList.after(bb);
function paintBook(){bb.hidden=!known()}
paintBook();
// 正体が わかった瞬間にも 出す
const whoEl=talk&&talk.querySelector(".who");
if(whoEl)new MutationObserver(()=>{if(whoEl.textContent==="WANWAN"){visit();paintBook()}if(whoEl.textContent==="RAH")sawRah=true})
  .observe(whoEl,{childList:true,characterData:true,subtree:true});

// ============ 3. RAH の星座 ============
// RAH に会うと、ほどけた あとの 空に 15の星が のこる（〔仮〕親族の人数に合わせる）。
// 星を押すと、その星の文字が 見える。RAH が はじめに言った ことばの順に つなぐと 星座になる。
const WORD=[..."おおきくなったな"];
const STARS=[ // x,y は %（HOME の大きな画面の中）。はじめの8つが 星座、のこりは まぎれる星
  ["お",8,24],["お",15,15],["き",23,19],["く",30,27],["な",31,40],["っ",23,47],["た",15,40],["な",22,32],
  ["む",78,16],["り",90,28],["は",70,80],["す",86,84],["る",92,60],["よ",6,70],["い",24,86]];
let sawRah=false;
css.textContent+=`.sky{position:absolute;inset:0;z-index:2;pointer-events:none;opacity:0;transition:opacity 2.4s}
.sky.on{opacity:1}
.sky svg.ln{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
.sky svg.ln line{stroke:var(--mag);stroke-width:1;vector-effect:non-scaling-stroke;transition:opacity .9s}
.sky.done svg.ln line{stroke:#bdbdbd}
.sky .s{position:absolute;width:26px;height:26px;margin:-13px 0 0 -13px;padding:0;border:0;background:none;cursor:pointer;pointer-events:auto;-webkit-tap-highlight-color:transparent}
.sky .s::before,.sky .s::after{content:"";position:absolute;left:50%;top:50%;background:#ededed;transform:translate(-50%,-50%)}
.sky .s::before{width:3px;height:3px;box-shadow:0 0 4px rgba(255,255,255,.6)}
.sky .s::after{width:9px;height:1px;opacity:.35;box-shadow:0 0 0 0 transparent}
.sky .s.lit::before{background:var(--mag);box-shadow:0 0 8px var(--mag)}
.sky.done .s.w::before{background:#fff;width:4px;height:4px;box-shadow:0 0 10px #fff,0 0 18px var(--mag)}
.sky .g{position:absolute;bottom:22px;left:50%;transform:translateX(-50%);opacity:0;transition:opacity .4s;pointer-events:none}
.sky .s.show .g,.sky .s.lit .g{opacity:1}
.sky .g .sg{display:block}.sky .g svg{width:16px;height:18px;display:block}.sky .g .small svg{width:11px;height:12px}
@media (prefers-reduced-motion:no-preference){.sky .s::before{animation:tw var(--d) ease-in-out infinite}@keyframes tw{50%{opacity:.35}}}`;
const hero=document.querySelector(".hero"),sky=document.createElement("div");sky.className="sky";
sky.innerHTML=`<svg class="ln" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"></svg>`+
  STARS.map(([c,x,y],i)=>`<button type="button" class="s${i<8?" w":""}" data-i="${i}" style="left:${x}%;top:${y}%;--d:${(2.2+(i*0.37)%1.8).toFixed(2)}s" aria-label="星"><span class="g">${window.__star?window.__star.html(c):""}</span></button>`).join("");
const ln=sky.querySelector("svg.ln");
let path=[];
function line(a,b,cls){const [,x1,y1]=STARS[a],[,x2,y2]=STARS[b];ln.insertAdjacentHTML("beforeend",`<line class="${cls||""}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`)}
function reset(){path=[];sky.querySelectorAll(".s.lit").forEach(s=>s.classList.remove("lit"));
  ln.querySelectorAll("line").forEach(l=>{l.style.opacity=0;setTimeout(()=>l.remove(),900)})}
function drawDone(){ln.innerHTML="";for(let i=0;i<7;i++)line(i,i+1);sky.classList.add("done")}
sky.addEventListener("click",e=>{const b=e.target.closest(".s");if(!b)return;e.stopPropagation();const i=+b.dataset.i,ch=STARS[i][0];
  if(S.con){say(FRAG.rah);return}
  if(path.includes(i))return;
  if(ch===WORD[path.length]){path.push(i);b.classList.add("lit");beep(660+path.length*90,.05);
    if(path.length>1)line(path[path.length-2],i);
    if(path.length===WORD.length){S.con=1;save();setTimeout(()=>{drawDone();
      if(window.__beep)[0,1,2,3].forEach(k=>setTimeout(()=>beep([1046,1318,1568,2093][k],.09),k*110));
      say(gain("rah",["＊ 星が ひとつの かたちに なった。","＊ 〔仮〕ここで 名前の由来か\n　 家族のことが わかる。"].concat(FRAG.rah)))},500)}
    return}
  // ちがう星：その星の文字が 一瞬 見えて、つないだ線は ほどける
  b.classList.add("show");setTimeout(()=>b.classList.remove("show"),900);if(path.length){beep(110,.12);reset()}else beep(330,.03)});
sky.addEventListener("pointerdown",e=>{if(e.target.closest(".s"))e.stopPropagation()});
if(hero)hero.appendChild(sky);
function showSky(){if(!hero)return;if(S.con)drawDone();requestAnimationFrame(()=>sky.classList.add("on"))}
if(S.sky)showSky();
// RAH の会話が おわって ほどけたら、空に 星が のこる
if(talk)new MutationObserver(()=>{if(talk.hidden&&sawRah){sawRah=false;if(!S.sky){S.sky=1;save();setTimeout(showSky,1600)}}})
  .observe(talk,{attributes:true,attributeFilter:["hidden"]});

window.__story=Object.assign(Story,{state:()=>S,refresh(){try{S=JSON.parse(ls("story")||"{}")||{}}catch(e){S={}}S.frag=S.frag||{};S.days=S.days||[];S.caught=S.caught||[];paintMem();paintBook();if(S.sky)showSky()}});
})();
