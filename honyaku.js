// 翻訳のページ（#legendre / #lebensztejn）。
// 訳文を足すときは、下の TR の sections に節を1つずつ足す。
//   n:     節の番号（"1" "2" … 原書の章立てに合わせて "I" "1.2" なども可）
//   title: 節の見出し（訳）。なければ ""
//   orig:  原文の見出し（任意）
//   pages: 原書のページ（任意、例 "pp. 9–14"）
//   date:  訳した日（任意、例 "2026.12"）
//   body:  訳文の段落の配列。訳注を付ける所に ^1 ^2 … と書く
//   notes: 訳注の配列（^1 が notes[0]）
// body が空の節は「未訳」として目次にだけ出る。
window.TR = {
  legendre: {
    author: "Pierre Legendre",
    authorJa: "ピエール・ルジャンドル",
    title: "Paroles poétiques échappées du texte",
    subtitle: "Leçons sur la communication industrielle",
    titleJa: "",                       // 訳題。決まったら入れる
    bib: [["刊行", "Paris, Seuil, 1982"]],
    figure: {src: "img/legendre.jpg", alt: ""},   // 図版 {src, alt, caption}
    sections: []
  },
  lebensztejn: {
    author: "Jean-Claude Lebensztejn",
    authorJa: "ジャン＝クロード・レーベンシュテイン",
    title: "Manières de table",
    subtitle: "",
    titleJa: "",
    bib: [["刊行", "Bayard, coll. « Le rayon des curiosités », 2004"]],
    figure: {src: "img/lebensztejn.jpg", alt: ""},
    sections: []
  }
};

(function(){
  const esc = s => String(s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };

  function render(box){
    const key = box.dataset.tr, d = window.TR[key]; if (!d) return;
    const done = d.sections.filter(s => s.body && s.body.length);

    const head = el("div", "tr-head");
    head.appendChild(el("p", "tr-orig", esc(d.title)));
    if (d.subtitle) head.appendChild(el("p", "tr-sub", esc(d.subtitle)));
    if (d.titleJa) head.appendChild(el("p", "tr-ja", "『" + esc(d.titleJa) + "』"));
    box.appendChild(head);

    if (d.figure && d.figure.src){
      const f = el("figure", "tr-fig");
      f.innerHTML = `<img src="${esc(d.figure.src)}" alt="${esc(d.figure.alt || "")}" loading="lazy">` + (d.figure.caption ? `<figcaption>${esc(d.figure.caption)}</figcaption>` : "");
      box.appendChild(f);
    }

    const bib = el("dl", "tr-bib");
    const rows = [["AUTHOR", `${esc(d.author)}<br><span class="tbd">${esc(d.authorJa)}</span>`],
                  ["TITLE", `<i>${esc(d.title)}</i>`]]
      .concat(d.bib.map(([k, v]) => [k === "刊行" ? "PUBLISHED" : k, v ? esc(v) : '<span class="tbd">—</span>']))
      .concat([["TRANSLATOR", "髙橋柊斗"],
               ["PROGRESS", d.sections.length ? `${done.length} / ${d.sections.length}` : '<span class="tbd">—</span>']]);
    rows.forEach(([k, v]) => { bib.appendChild(el("dt", null, esc(k))); bib.appendChild(el("dd", null, v)); });
    box.appendChild(bib);

    if (!d.sections.length){ box.appendChild(el("p", "tr-none", "未　訳")); }
    else {
      const toc = el("ol", "tr-toc");
      d.sections.forEach((s, i) => {
        const li = el("li");
        li.innerHTML = `<a href="#${key}" data-go="${key}-${i}"><span class="n">§ ${esc(s.n)}</span><span class="t">${esc(s.title || "")}</span><span class="p">${s.body && s.body.length ? esc(s.pages || "") : "未訳"}</span></a>`;
        toc.appendChild(li);
      });
      box.appendChild(toc);
      d.sections.forEach((s, i) => {
        if (!s.body || !s.body.length) return;
        const sec = el("article", "tr-sec"); sec.id = `${key}-${i}`;
        sec.innerHTML = `<h3><span class="n">§ ${esc(s.n)}</span>${s.title ? esc(s.title) : ""}${s.orig ? `<span class="o">${esc(s.orig)}</span>` : ""}</h3>`;
        const body = el("div", "tr-body");
        s.body.forEach(p => body.appendChild(el("p", null, esc(p).replace(/\^(\d+)/g, (m, n) => `<sup><a href="#${key}" data-go="${key}-${i}-n${n}">${n}</a></sup>`))));
        sec.appendChild(body);
        if (s.notes && s.notes.length){
          const ol = el("ol", "tr-notes");
          s.notes.forEach((t, j) => { const li = el("li", null, esc(t)); li.id = `${key}-${i}-n${j + 1}`; ol.appendChild(li); });
          sec.appendChild(ol);
        }
        const meta = [s.pages, s.date ? s.date + " 訳" : ""].filter(Boolean).join("　");
        if (meta) sec.appendChild(el("div", "tr-meta", esc(meta)));
        box.appendChild(sec);
      });
    }
    // ページの切り替えは #ハッシュ で行っているので、節への移動はスクロールで。
    box.addEventListener("click", e => {
      const a = e.target.closest("[data-go]"); if (!a) return; e.preventDefault();
      const t = document.getElementById(a.dataset.go); if (t) t.scrollIntoView({behavior: "smooth", block: "start"});
    });

    yohStrip(box, key);
  }

  // ヨー：ページの下の余白を ときどき 横切る。のけぞって歩き、ときどき 前にかたむく。押すと 本を一冊 見せる。
  const BOOKS = [
    ["＊ ヨーは 本の背を\n　 こちらに 向けた。", "＊ Bossuet\n　 『Oraisons funèbres』"],
    ["＊ ヨーは 本の背を\n　 こちらに 向けた。", "＊ Jean Giono\n　 『Regain』"]
  ];
  let bookI = 0;
  function yohStrip(box, key){
    const cv = el("canvas", "tr-yoh"); cv.setAttribute("aria-hidden", "true"); box.appendChild(cv);
    const cx = cv.getContext("2d"), H = 70, still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let W = 0, y = null, wait = 3 + Math.random() * 3, last = 0, raf = 0;
    const view = () => box.closest("section.view");
    function size(){ W = Math.max(160, Math.round(cv.clientWidth / 2)); cv.width = W; cv.height = H; }
    function loop(now){
      const dt = Math.min(.05, (now - (last || now)) / 1000); last = now;
      if (view().hidden || document.hidden){ raf = 0; last = 0; return; }
      if (cv.width !== Math.max(160, Math.round(cv.clientWidth / 2))) size();
      cx.clearRect(0, 0, W, H);
      if (!y){ wait -= dt; if (wait <= 0 && window.__yo) y = {x: W + 24, ph: 0, t: 0, lean: 4, tip: 0}; }
      else {
        y.t += dt;
        if (!y.tip && Math.random() < dt / 7) y.tip = 1.2;          // ときどき前にかたむく
        if (y.tip){ y.tip = Math.max(0, y.tip - dt); }
        const target = y.tip ? -3 : 4; y.lean += (target - y.lean) * Math.min(1, dt * 5);
        const sp = y.tip ? 6 : 15; y.x -= sp * dt; y.ph += sp * dt * .32;
        cx.save(); cx.translate(Math.round(y.x), H - 2);
        window.__yo(cx, {ph: y.ph, walk: true, lean: y.lean, t: y.t, hold: "books"});
        cx.restore();
        if (y.x < -24){ y = null; wait = 10 + Math.random() * 10; }   // 通り過ぎたら 10〜20秒で また来る
      }
      cv.classList.toggle("on", !!y);
      raf = requestAnimationFrame(loop);
    }
    function start(){ if (still || raf || view().hidden) return; size(); raf = requestAnimationFrame(loop); }
    // ページに来るたび、ヨーが いなければ 2〜4秒で 来る（ほかのページから 戻ってきた時も）
    addEventListener("hashchange", () => setTimeout(() => { if (!view().hidden && !y) wait = Math.min(wait, 2 + Math.random() * 2); start(); }, 0));
    document.addEventListener("visibilitychange", start);
    cv.addEventListener("click", e => {
      if (!y || !window.__say) return;
      const r = cv.getBoundingClientRect(), px = (e.clientX - r.left) / r.width * W;
      if (Math.abs(px - y.x) > 22) return;
      window.__say(BOOKS[bookI++ % BOOKS.length].slice());
    });
    setTimeout(start, 0);
  }

  document.querySelectorAll("[data-tr]").forEach(render);
})();
