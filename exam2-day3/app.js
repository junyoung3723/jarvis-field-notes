/* 3일차 시험 데스크 — 생명과학 · 미적분Ⅰ (손필기 26장 추출 카드 포함) */
(function () {
  "use strict";

  var D = window.EXAM2D, S = window.EXAM2S || {}, N = window.EXAM2N || {}, C = window.EXAM2C || {}, HW = window.EXAM2HW || { items: [] };
  if (!D) { document.getElementById("view").textContent = "데이터를 불러오지 못했습니다."; return; }

  /* ---------------- storage ---------------- */
  var K = {
    theme: "ex3d.theme", grad: "ex3d.grad",
    done: "ex3d.done.", ans: "ex3d.ans.", sum: "ex3d.sum.",
    ctab: "ex3d.cards.tab", chide: "ex3d.cards.hide", csubj: "ex3d.cards.subj", law: "ex3d.law"
  };
  function lsGet(k, d) { try { var v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

  var state = {
    theme: lsGet(K.theme, ""),
    grad: lsGet(K.grad, "1") === "1",
    route: { name: "home" },
    quiz: { subj: null, i: 0, mode: "all" },
    sumTab: lsGet(K.sum + "tab", "one"),
    sumSubj: "전체",
    ctab: lsGet(K.ctab, "hw"),
    csubj: lsGet(K.csubj, "전체"),
    chide: lsGet(K.chide, "0") === "1",
    creveal: {},
    wrev: {},
    law: lsGet(K.law, "0") === "1",
    q: ""
  };
  if (!state.theme) {
    state.theme = (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) ? "dark" : "light";
  }

  /* ---------------- utils ---------------- */
  var view = document.getElementById("view");
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function rich(x) {
    return esc(x).replace(/&lt;(\/?)(b|strong|i|em|br|mark|u|sup|small)(\s*\/?)&gt;/g, function (m, close, tag, slash) {
      return "<" + close + tag + slash + ">";
    });
  }
  function fmtDate(d) { var p = String(d).split("-"); return p[1] + "/" + p[2]; }
  function visibleSubjects() {
    return D.order.slice();
  }

  function notesOf(s) { return N[D.subjects[s].id] || []; }
  function progressOf(s) {
    var lecs = D.subjects[s].lectures, done = 0;
    lecs.forEach(function (l) { if (lsGet(K.done + l.id, "0") === "1") done++; });
    return { done: done, total: lecs.length, pct: lecs.length ? Math.round(done / lecs.length * 100) : 0 };
  }
  var IMG = { a: false, b: false };
  function isrc(k) {
    var m = window.EXAM2IMG || {};
    if (m[k]) return m[k];
    return /^img\//.test(String(k || "")) ? k : "";
  }
  function loadImgs() {
    if (window.EXAM2WEB || window.EXAM2MINI) return; /* 공개 웹판·미니앱: 외부 이미지 로드 안 함 */
    if (window.EXAM2IMG && window.EXAM2IMG.h01 && window.EXAM2IMG["gram-g1"]) return;
    function add(src) {
      if (document.querySelector('script[src="' + src + '"]')) return;
      var s = document.createElement("script");
      s.src = src;
      s.onload = function () { if (state.route.name === "cards") render(); };
      document.head.appendChild(s);
    }
    add("imgs-a.js");
    setTimeout(function () { add("imgs-b.js"); }, 60);
  }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function sumSubs() { return visibleSubjects().filter(function (s) { return !!S[s]; }); }
  function dataOf(s) { return S[s] || { onepage: {}, words: [], trends: {}, likely: [], summary: [] }; }

  /* ---------------- exam clock ---------------- */
  function examSlots() {
    return D.order.map(function (s) {
      var x = D.subjects[s];
      return { subj: s, start: new Date(x.start), label: x.time, period: x.period };
    });
  }

  function countdownText(ms) {
    if (ms <= 0) return "00:00:00";
    var s = Math.floor(ms / 1000), h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), ss = s % 60;
    if (h >= 24) return Math.floor(h / 24) + "일 " + pad(h % 24) + ":" + pad(m);
    return pad(h) + ":" + pad(m) + ":" + pad(ss);
  }
  function clockState() {
    var now = new Date().getTime(), slots = examSlots(), out = [];
    for (var i = 0; i < slots.length; i++) {
      var st = slots[i].start.getTime(), en = st + 50 * 60 * 1000;
      if (now < st) out.push({ kind: "before", slot: slots[i], ms: st - now });
      else if (now < en) out.push({ kind: "during", slot: slots[i], ms: en - now });
      else out.push({ kind: "after", slot: slots[i], ms: now - en });
    }
    return out;
  }

  /* ---------------- nav ---------------- */
  var NAV = [
    { id: "home", g: "01", label: "홈" },
    { id: "scope", g: "02", label: "범위" },
    { id: "cards", g: "03", label: "카드" },
    { id: "sum", g: "04", label: "총정리" },
    { id: "lect", g: "05", label: "회차" },
    { id: "quiz", g: "06", label: "퀴즈" },
    { id: "search", g: "07", label: "검색" }
  ];
  function renderNav() {
    var bar = document.getElementById("tabbar");
    bar.innerHTML = NAV.map(function (n) {
      var cur = (state.route.name === n.id || (n.id === "lect" && state.route.name === "lecture")) ? ' aria-current="page"' : "";
      return '<button type="button" data-nav="' + n.id + '"' + cur + '><span class="g">' + n.g + "</span>" + n.label + "</button>";
    }).join("");
  }

  /* ---------------- header ---------------- */
  function applyTheme() {
    document.documentElement.setAttribute("data-theme", state.theme);
    document.documentElement.style.colorScheme = state.theme;
    try { localStorage.setItem(K.theme, state.theme); } catch (e) {}
    var m = document.querySelector('meta[name="color-scheme"]');
    if (m) m.setAttribute("content", state.theme === "dark" ? "dark" : "light dark");
  }
  function applyGrad() {
    document.documentElement.setAttribute("data-grad", state.grad ? "on" : "off");
    var b = document.getElementById("btnGrad");
    if (b) b.setAttribute("aria-checked", state.grad ? "true" : "false");
    try { localStorage.setItem(K.grad, state.grad ? "1" : "0"); } catch (e) {}
  }
  function refreshBrand() {
    var bl = document.getElementById("brandLaw"); if (bl) bl.textContent = "";
  }

  /* 3일차는 옵션 과목 없음 */
  function lawBarHTML() { return ""; }

  /* ---------------- hero ---------------- */
  function heroHTML() {
    var cs = clockState();
    var main = cs.filter(function (c) { return c.kind !== "after"; })[0];
    var lab = "남은 시간", val = "", cls = "val";
    if (!main) { lab = "3일차 시험 종료"; val = "수고했어요"; cls = "val sm2"; }
    else if (main.kind === "during") { lab = main.slot.subj + " 시험 중 · 종료까지"; val = countdownText(main.ms); }
    else { lab = main.slot.subj + "까지"; val = countdownText(main.ms); }
    var d = D.meta.day.split("-");
    var slots = examSlots();
    return '' +
      '<section class="hero-band">' +
        '' + HERO_SVG_HTML() + '' +
        '<div class="wrap hero-in">' +
          '<div class="eyebrow">2026 2학기 2차고사 · 3일차 · 마지막 날</div>' +
          '<div class="hero-line">' +
            '<div class="hdate">' + d[1] + "." + d[2] + "<span>" + D.meta.weekday + "요일</span></div>" +
            '<div class="hclock"><span class="lab">' + esc(lab) + '</span><span class="' + cls + '" id="countdown">' + esc(val) + "</span></div>" +
          "</div>" +
          '<div class="hslots">' + slots.map(function (s) {
            return "<span>" + s.period + "교시 <b>" + s.label + "</b> " + esc(s.subj) + "</span>";
          }).join('<span class="sep">·</span>') + '<span class="note">50분 시험 · 30분 쉬는 시간</span></div>' +
        "</div>" +
      "</section>" +
      '<div class="wrap">' + spineHTML(cs) + "</div>" +
      '<div class="wrap">';
  }

  function spineHTML(cs) {
    var slots = examSlots();
    var pos = slots.map(function (s, i) {
      var h = 10.5 + (i === 0 ? 0 : 1.3333);
      return { pct: (h - 9) / 4 * 100, s: s };
    });
    var now = new Date();
    var nh = now.getHours() + now.getMinutes() / 60;
    var nowPct = Math.max(0, Math.min(100, (nh - 9) / 4 * 100));
    var isDay = now.getFullYear() + "-" + pad(now.getMonth() + 1) + "-" + pad(now.getDate()) === D.meta.day;
    var ticks = pos.map(function (o) {
      var c = cs.filter(function (x) { return x.slot.subj === o.s.subj; })[0];
      var on = c && c.kind !== "after" ? " on" : "";
      return '<div class="tick' + on + '" style="left:' + o.pct.toFixed(2) + '%">' +
        '<div class="dot"></div><div class="tl">' + o.s.period + "교시 " + o.s.label + '</div><div class="nm">' + esc(o.s.subj) + "</div></div>";
    }).join("");
    return '<div class="spine"><div class="rule"></div>' +
      (isDay ? '<div class="prog" style="width:' + nowPct.toFixed(2) + '%"></div>' : "") +
      ticks + "</div>";
  }

  /* ---------------- home ---------------- */
  function subjectCardHTML(s) {
    var x = D.subjects[s], p = progressOf(s), law = s === "법과사회";
    return '<button class="scard" type="button" data-subj="' + esc(s) + '" data-open="lect">' +
      '<div class="art art-' + x.id + '"><div class="veil"></div></div>' +
      '<div class="body">' +
        '<div class="meta">' +
          '<span class="tag acc">' + x.period + "교시 · " + x.time + "</span>" +
          '<span class="tag">응시</span>' +
        "</div>" +
        "<h3>" + esc(s) + "</h3>" +
        '<div class="sc">' + esc(x.scope) + "</div>" +
        '<div class="bar"><i style="width:' + p.pct + '%"></i></div>' +
        '<div class="pct"><span>회차 ' + p.done + " / " + p.total + " 완료</span><span>" + p.pct + "%</span></div>" +
      "</div></button>";
  }

  function routeHTML() {
    var rows = [
      { no: "1", t: "미적분Ⅰ 손필기 26장 — 추출 카드", d: "107p #14 · 108p #21 · 서술형 21번 · 대단원 · 넓이/거리", go: "cards", tab: "hw", cs: "미적분Ⅰ" },
      { no: "2", t: "생명과학 개념 카드 15장", d: "방어 3단계 · ABO · 분류 8단계 · 계통수", go: "cards", tab: "hand", cs: "생명과학" },
      { no: "3", t: "한 장 정리 — 생명과학 / 미적분Ⅰ", d: "단원 흐름과 절대 숫자만 3분", go: "sum", tab: "one", cs: "전체" },
      { no: "4", t: "진짜 나올 것 같은 TOP 6", d: "선생님이 반복해 강조한 지점 · 근거 회차", go: "sum", tab: "hit", cs: "전체" },
      { no: "5", t: "출제 TOP5 — 과목별", d: "계통수 빈칸 · 넓이 서술형부터", go: "cards", tab: "top5", cs: "전체" },
      { no: "6", t: "오답만 다시 풀기", d: "틀린 문항 집중 모드", go: "quiz", mode: "wrong", cs: "전체" }
    ];
    return '<div class="card route">' + rows.map(function (r) {
      return '<button type="button" data-route="' + r.go + '"' + (r.tab ? ' data-tab="' + r.tab + '"' : "") + (r.mode ? ' data-mode="' + r.mode + '"' : "") + ' data-cs="' + r.cs + '">' +
        '<span class="no">' + r.no + "</span>" +
        '<span class="tx"><b>' + esc(r.t) + "</b><span>" + esc(r.d) + "</span></span>" +
        '<span class="go">→</span></button>';
    }).join("") + "</div>";
  }

  function galleryStripHTML(s) {
    if (window.EXAM2MINI) return "";
    var x = D.subjects[s], list = notesOf(s).slice(0, 4);
    return '<div class="gsec"><div class="gsec-head"><h2>' + esc(s) + ' 시각 노트</h2>' +
      '<button class="tag acc" type="button" data-open="scope" data-subj="' + esc(s) + '">10장 전체 →</button></div>' +
      '<div class="gal">' + list.map(function (n, i) {
        return '<figure class="gitem"><div class="im"><img src="img/notes/' + n.id + '.jpg" alt="' + esc(s + " " + n.t) + '" loading="lazy" data-zoom="' + n.id + '" data-subj="' + esc(s) + '" data-title="' + esc(n.t) + '"></div>' +
          '<figcaption class="cap"><span class="n">' + (i + 1) + "/10</span><b>" + esc(n.t) + '</b></figcaption></figure>';
      }).join("") + "</div></div>";
  }

  function forecastHTML(s) {
    var x = D.subjects[s], f = x.forecast;
    if (!f || !f.summary) return "";
    var qs = (f.questions || []).map(function (q) {
      return '<div class="q"><span class="p">' + Math.round((q.p || 0) * 100) + '%</span><span>' + esc(q.q) + '</span><span class="w">' + esc(q.why || "") + "</span></div>";
    }).join("");
    return '<div class="blk"><h3>' + esc(s) + " · 출제 예고</h3>" +
      '<p class="fc-sum">' + esc(f.summary) + "</p>" +
      '<div class="kwlist">' + (f.keywords || []).map(function (k) { return '<span class="kw">' + esc(k) + "</span>"; }).join("") + "</div>" +
      '<div class="fc-q">' + qs + "</div></div>";
  }

  function cardBandHTML() {
    var items = [
      { tab: "hw", n: (HW.items || []).length, t: "손필기 풀이", d: "26장에서 뽑은 문제 번호·수식·주의점" },
      { tab: "hand", n: (C.hand || []).length, t: "개념 카드", d: "방어 3단계 → ABO → 분류 → 넓이·거리" },
      { tab: "top5", n: (C.top5 || []).length, t: "출제 TOP5", d: "과목별 5 — 계통수·넓이 서술형" },
      { tab: "gram", n: (C.gram || []).length, t: "공식·비교", d: "미분·적분 공식 / 면역·분류 표" },
      { tab: "read", n: (C.read || []).length, t: "유형 풀이", d: "넓이 3유형 · 양변 미분 · 속도와 거리" },
      { tab: "photo", n: infCount(), t: "인포그래픽", d: "생명 10 · 미적분 10 · 원본 사진 0장" }
    ];
    if (window.EXAM2MINI) items = items.filter(function (x) { return x.tab !== "photo"; });
    return '<div class="cband">' + items.map(function (x) {
      return '<button type="button" class="cband-i" data-ctab="' + x.tab + '">' +
        '<span class="n">' + x.n + '</span><span class="t"><b>' + esc(x.t) + '</b><span>' + esc(x.d) + '</span></span><span class="go">→</span></button>';
    }).join("") + "</div>";
  }

  function viewHome() {
    var subs = visibleSubjects();
    var cards = subs.map(subjectCardHTML).join("");
    var fc = subs.map(forecastHTML).join("");
    return heroHTML() + lawBarHTML() +
        '<section class="sec"><div class="sec-head"><h2>3일차 직전 카드</h2><span class="sub">손필기 26장 · 카드 · 인포그래픽</span></div>' + cardBandHTML() + "</section>" +
        '<section class="sec"><div class="sec-head"><h2>오늘 밤 마지막 복습</h2><span class="sub">시험 직전 30분</span></div>' + routeHTML() + "</section>" +
        '<section class="sec"><div class="sec-head"><h2>내일의 두 교시</h2><span class="sub">12.09 WED</span></div>' +
          '<div class="subgrid">' + cards + "</div></section>" +
        '<section class="sec">' + subs.map(galleryStripHTML).join("") + "</section>" +
        fc +
        footnoteHTML() +
      "</div>";
  }

  function footnoteHTML() {
    return '<p class="footnote">' + esc(D.meta.source) + "<br>범위 공지 " + esc(D.meta.rangeNoticeDate) + " · " + esc(D.meta.slotNote) + "</p>";
  }

  /* ---------------- scope ---------------- */
  function graphHTML(s) {
    if (window.EXAM2MINI) return "";
    var list = notesOf(s), x = D.subjects[s];
    return '<section class="gsec">' +
      '<div class="gsec-head"><h2>' + esc(s) + " 핵심 시각 노트</h2><span class=\"sub\">10장</span></div>" +
      '<div class="gal">' + list.map(function (n, i) {
        return '<figure class="gitem"><div class="im"><img src="img/notes/' + n.id + '.jpg" alt="' + esc(s + " " + n.t) + '" loading="lazy" data-zoom="' + n.id + '" data-subj="' + esc(s) + '" data-title="' + esc(n.t) + '"></div>' +
          '<figcaption class="cap"><span class="n">' + pad(i + 1) + '</span><b>' + esc(n.t) + '</b><span class="tag acc">확대</span></figcaption></figure>';
      }).join("") + "</div>" +
      '<div class="gal-note">' + esc(x.scope) + " · 눌러서 확대하고 좌우로 넘겨 보세요.</div>" +
      "</section>";
  }

  function viewScope() {
    var subs = visibleSubjects();
    return '<div class="wrap">' +
      '<div class="dhead"><h1>시험범위 · 시각 노트</h1><div class="dmeta"><span class="tag acc">수업 인포그래픽</span><span class="tag">과목별 10장</span><span class="tag">원본 스캔 0장</span></div></div>' +
      '<p class="small muted" style="margin:-6px 0 6px">' + (window.EXAM2MINI ? '범위와 치트시트·용어를 한 화면에 모았습니다.' : '수업에서 만든 개념 그림 10장씩입니다. 눌러서 크게 보고 좌우로 넘겨 보세요.') + '</p>' +
      subs.map(graphHTML).join("") +
      (window.EXAM2MINI ? "" : '<section class="sec"><div class="sec-head"><h2>나란히 비교</h2><span class="sub">좌우로 밀기</span></div><div class="cmp">' + visibleSubjects().map(function (s) { var n = notesOf(s)[0]; if (!n) return ""; return '<figure><img src="img/notes/' + n.id + '.jpg" alt="' + esc(s) + ' 정리" loading="lazy" data-zoom="' + n.id + '" data-subj="' + esc(s) + '" data-title="' + esc(s + " · " + n.t) + '"><figcaption>' + esc(s) + " · " + esc(n.t) + "</figcaption></figure>"; }).join("") + "</div></section>") +
      '<section class="sec"><div class="sec-head"><h2>시험 직전 30초</h2><span class="sub">치트시트</span></div>' +
        visibleSubjects().map(function (s) { return cheatHTML(s) + glossaryHTML(s); }).join("") + "</section>" +
      footnoteHTML() + "</div>";
  }

  function glossaryHTML(s) {
    var g = D.subjects[s].glossary || {}, keys = Object.keys(g);
    if (!keys.length) return "";
    return '<details class="gloss"><summary>키워드 한 줄 뜻 · ' + keys.length + "개</summary><div class=\"gloss-grid\">" +
      keys.map(function (k) { return "<div><b>" + esc(k) + "</b><span>" + rich(g[k]) + "</span></div>"; }).join("") + "</div></details>";
  }

  function cheatHTML(s) {
    var c = D.subjects[s].cheat;
    if (!c || !c.secs) return "";
    var secs = c.secs.map(function (sec) {
      var rows = sec.rows.map(function (r) {
        return "<tr><th>" + esc(r[0]) + "</th><td>" + esc(r[1]) + "</td></tr>";
      }).join("");
      return '<div class="gcard"><div class="h"><b>' + esc(sec.t) + '</b></div><table class="tbl">' + rows + "</table></div>";
    }).join("");
    return '<div class="sec-head" style="margin-top:14px"><h2 style="font-size:15px">' + esc(s) + '</h2><span class="sub">' + esc(c.exam || "") + "</span></div>" + secs;
  }

  /* ---------------- 총정리 ---------------- */
  var SUM_TABS = [
    { id: "one", label: "한 장 정리" },
    { id: "word", label: "핵심 단어" },
    { id: "trend", label: "출제경향" },
    { id: "hit", label: "유력 TOP" },
    { id: "sum", label: "AI 통합 요약" }
  ];
  var wordFilter = "";

  function onepageHTML(s) {
    var d = dataOf(s).onepage || {};
    var units = (d.units || []).map(function (u) {
      return '<div class="op-card"><div class="h"><span class="u">' + esc(u.u) + "</span><b>" + esc(u.t) + "</b></div>" +
        '<p class="op-flow">' + esc(u.flow) + "</p>" +
        '<div class="op-must">' + (u.must || []).map(function (m) {
          return "<div><b>" + esc(m[0]) + "</b><span>" + esc(m[1]) + "</span></div>";
        }).join("") + "</div></div>";
    }).join("");
    var nums = (d.numbers || []).map(function (n) {
      return "<div><b>" + esc(n[0]) + "</b><span>" + esc(n[1]) + "</span></div>";
    }).join("");
    return '<div class="blk" style="margin-top:4px"><h3>' + esc(s) + ' · 한 장 정리</h3>' +
      '<p class="small" style="line-height:1.7;color:var(--ink-2);margin:0 0 12px">' + esc(d.tagline || "") + "</p>" +
      '<div class="op-grid">' + units + "</div>" +
      (nums ? '<div class="blk"><h3>절대 헷갈리면 안 되는 숫자</h3><div class="op-num">' + nums + "</div></div>" : "") +
      "</div>";
  }

  function wordsHTML(s) {
    var list = (dataOf(s).words || []);
    var q = wordFilter.trim().toLowerCase();
    var shown = q ? list.filter(function (w) { return (w.w + " " + w.m + " " + w.p).toLowerCase().indexOf(q) >= 0; }) : list;
    return '<div class="blk" style="margin-top:4px"><h3>' + esc(s) + " · 핵심 단어 " + list.length + "개</h3>" +
      '<div class="word-search"><input id="wordInput" type="search" placeholder="단어 · 뜻으로 찾기" value="' + esc(wordFilter) + '" autocomplete="off"><button class="btn sm" type="button" id="wordClear">지우기</button></div>' +
      (shown.length ? '<div class="word-grid">' + shown.map(function (w) {
        return '<div class="word"><div class="t"><b>' + esc(w.w) + '</b><span class="e">' + esc(s) + '</span></div>' +
          '<div class="m">' + esc(w.m) + '</div><div class="p">' + esc(w.p) + "</div></div>";
      }).join("") + "</div>" : '<div class="empty">‘' + esc(wordFilter) + "’ 에 해당하는 단어가 없습니다.</div>") +
      '<p class="tiny muted" style="margin-top:10px">범위 탭의 ‘키워드 한 줄 뜻’과 함께 보면 같은 용어를 두 번 확인하게 됩니다.</p></div>';
  }

  function trendHTML(s) {
    var t = dataOf(s).trends || {};
    var stats = (t.stats || []).map(function (x) { return '<div class="stat"><b>' + esc(x[1]) + "</b><span>" + esc(x[0]) + "</span></div>"; }).join("");
    var pats = (t.patterns || []).map(function (p) { return '<div class="pat"><b>' + esc(p.t) + "</b><p>" + esc(p.d) + "</p></div>"; }).join("");
    var tips = (t.tips || []).map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("");
    return '<div class="blk" style="margin-top:4px"><h3>' + esc(s) + ' · 출제경향</h3>' +
      '<p class="small" style="line-height:1.72;color:var(--ink-2);margin:0 0 12px">' + esc(t.head || "") + "</p>" +
      '<div class="stat-row">' + stats + "</div>" +
      '<div class="card card-pad">' + pats + "</div>" +
      (tips ? '<div class="blk"><h3>그래서 이렇게 대비한다</h3><ul class="tiplist">' + tips + "</ul></div>" : "") + "</div>";
  }

  function hitHTML(s) {
    var list = (dataOf(s).likely || []).slice().sort(function (a, b) { return b.p - a.p; });
    return '<div class="blk" style="margin-top:4px"><h3>' + esc(s) + ' · 진짜 나올 것 같은 것</h3>' +
      '<p class="small muted" style="margin:0 0 12px">수업에서 반복해 강조한 지점과 함정으로 내기 좋은 지점만 골랐습니다. 확률은 수업 언급 빈도·강조 강도로 매긴 추정치입니다.</p>' +
      '<div class="hits">' + list.map(function (h) {
        return '<div class="hit"><div class="p">' + h.p + "%<i><em style=\"width:" + h.p + '%"></em></i></div>' +
          '<div class="b"><b><span class="ty">' + esc(h.type) + "</span>" + esc(h.t) + "</b>" +
          "<p>" + esc(h.why) + "</p>" +
          '<span class="ev">근거 · ' + esc(h.ev) + "</span></div></div>";
      }).join("") + "</div></div>";
  }

  function summaryHTML(s) {
    var list = dataOf(s).summary || [];
    return '<div class="blk" style="margin-top:4px"><h3>' + esc(s) + ' · AI 통합 요약</h3>' +
      '<p class="small muted" style="margin:0 0 12px">회차마다 흩어져 있던 AI 정리·핵심 개념·함정을 단원 흐름 하나로 꿰었습니다.</p>' +
      '<div class="card card-pad">' + list.map(function (u) {
        return '<div class="sumunit"><div class="h"><span class="u">' + esc(u.u) + "</span><b>" + esc(u.t) + "</b></div>" +
          "<p>" + esc(u.body) + "</p>" +
          '<div class="k">' + (u.keys || []).map(function (k) { return "<span>" + esc(k) + "</span>"; }).join("") + "</div></div>";
      }).join("") + "</div></div>";
  }

  function viewSum() {
    var subs = sumSubs();
    if (state.sumSubj !== "전체" && subs.indexOf(state.sumSubj) < 0) state.sumSubj = "전체";
    var chips = ["전체"].concat(subs).map(function (s) {
      return '<button type="button" data-sumsubj="' + esc(s) + '" aria-pressed="' + (s === state.sumSubj) + '">' + esc(s) + "</button>";
    }).join("");
    var tabs = SUM_TABS.map(function (t) {
      return '<button type="button" class="' + (t.id === "hit" ? "acc" : "") + '" data-sumtab="' + t.id + '" aria-pressed="' + (t.id === state.sumTab) + '">' + t.label + "</button>";
    }).join("");
    var targets = state.sumSubj === "전체" ? subs : [state.sumSubj];
    var body = targets.map(function (s) {
      if (state.sumTab === "one") return onepageHTML(s);
      if (state.sumTab === "word") return wordsHTML(s);
      if (state.sumTab === "trend") return trendHTML(s);
      if (state.sumTab === "hit") return hitHTML(s);
      return summaryHTML(s);
    }).join("");
    return '<div class="wrap sumwrap">' +
      '<div class="dhead"><h1>총정리</h1><div class="dmeta"><span class="tag acc">한 장 · 단어 · 경향 · 유력 · 요약</span>' +
        '<span class="tag">수업 ' + subs.reduce(function (a, s) { return a + D.subjects[s].lectures.length; }, 0) + "회차</span>" +
        '<span class="tag">코멘트 ' + subs.reduce(function (a, s) { return a + D.subjects[s].lectures.reduce(function (b, l) { return b + l.comments.length; }, 0); }, 0) + "건</span></div></div>" +
      '<div class="subtabs">' + tabs + "</div>" +
      '<div class="chips" style="padding-top:0">' + chips + "</div>" +
      body + footnoteHTML() + "</div>";
  }

  /* ---------------- 회차 ---------------- */
  function viewLect() {
    var subs = visibleSubjects();
    var cur = state.lectSubj && subs.indexOf(state.lectSubj) >= 0 ? state.lectSubj : "전체";
    var chips = ["전체"].concat(subs).map(function (s) {
      return '<button class="chip" type="button" data-lsubj="' + esc(s) + '" aria-pressed="' + (s === cur) + '">' + esc(s) + "</button>";
    }).join("");
    var rows = "";
    subs.forEach(function (s) {
      if (cur !== "전체" && cur !== s) return;
      var lecs = D.subjects[s].lectures.slice().sort(function (a, b) { return a.date < b.date ? 1 : -1; });
      rows += '<div class="sec-head" style="margin:18px 0 8px"><h2 style="font-size:15px">' + esc(s) + '</h2><span class="sub">' + lecs.length + "회차</span></div><div class=\"card\">";
      rows += lecs.map(function (l) {
        var done = lsGet(K.done + l.id, "0") === "1";
        var nC = l.comments.length, nK = l.cards.length;
        return '<button class="lrow' + (done ? " done" : "") + '" type="button" data-lec="' + esc(l.id) + '">' +
          '<span class="d">' + fmtDate(l.date) + "</span>" +
          '<span class="t"><b>' + esc(l.title) + "</b><span>" + (l.period ? l.period + "교시 · " : "") + nC + "개 코멘트 · 카드 " + nK + "</span></span>" +
          '<span class="st">' + (done ? "✓" : "") + "</span></button>";
      }).join("");
      rows += "</div>";
    });
    return '<div class="wrap"><div class="dhead"><h1>회차 전체 탐색</h1><div class="dmeta">' + subs.map(function (s) {
      return '<span class="tag">' + esc(s) + " " + D.subjects[s].lectures.length + "</span>";
    }).join("") + "</div></div>" +
      '<div class="chips">' + chips + "</div>" + rows + footnoteHTML() + "</div>";
  }

  function cardHTML(c) {
    var body = "";
    if (c.type === "concept") body = '<p class="c">' + rich(c.content || "") + "</p>" + (c.symbol ? '<p class="tiny muted" style="margin:6px 0 0">그림: ' + rich(c.symbol) + "</p>" : "");
    else if (c.type === "process") body = "<ol>" + (c.steps || []).map(function (x) { return "<li>" + rich(x) + "</li>"; }).join("") + "</ol>";
    else if (c.type === "matrix") {
      var q = c.quadrants || {};
      body = '<div class="qd">' + ["Q1", "Q2", "Q3", "Q4"].filter(function (k) { return q[k]; }).map(function (k) {
        return '<div class="q"><b>' + k + "</b>" + rich(q[k]) + "</div>";
      }).join("") + "</div>";
    } else if (c.type === "trap_check") {
      body = (c.traps || []).map(function (t) { return '<div class="trap"><span class="b">!</span><span>' + rich(t) + "</span></div>"; }).join("");
    } else if (c.type === "compare") {
      var rows = (c.rows || []).map(function (r) {
        return "<tr><th>" + rich(r.k) + "</th><td>" + rich(r.a) + "</td><td>" + rich(r.b) + "</td></tr>";
      }).join("");
      body = '<table class="tbl"><tr><th></th><th>' + esc(c.a || "A") + "</th><th>" + esc(c.b || "B") + "</th></tr>" + rows + "</table>" +
        (c.content ? '<p class="c" style="margin-top:8px">' + rich(c.content) + "</p>" : "");
    } else if (c.type === "keywords") {
      body = '<p class="c" style="margin-bottom:6px">' + rich(c.chain || "") + "</p><ul>" +
        (c.keywords || []).map(function (k) { return "<li><b>" + rich(k.k) + "</b> — " + rich(k.d) + "</li>"; }).join("") + "</ul>";
    } else if (c.type === "solve_flow") {
      body = "<ol>" + (c.steps || []).map(function (s) { return "<li><b>" + rich(s.k) + "</b> " + rich(s.t) + "</li>"; }).join("") + "</ol>" +
        (c.decision ? '<p class="tiny muted" style="margin:6px 0 0">판단: ' + rich(c.decision.q) + " → 예: " + rich(c.decision.yes || "") + " / 아니오: " + rich(c.decision.no || "") + "</p>" : "");
    } else if (c.type === "checklist") {
      body = "<ul>" + (c.items || []).map(function (i) { return "<li>" + rich(i.t) + "</li>"; }).join("") + "</ul>" +
        (c.note ? '<p class="tiny muted" style="margin:8px 0 0">' + rich(c.note) + "</p>" : "");
    }
    var tname = { concept: "개념", process: "흐름", matrix: "출제 4분면", trap_check: "함정", compare: "비교", keywords: "키워드", solve_flow: "풀이", checklist: "점검" }[c.type] || c.type;
    return '<div class="gcard"><div class="h"><span class="n">' + (c.n || "") + '</span><b>' + esc(c.title || tname) + "</b></div>" + body + "</div>";
  }

  function viewLecture(id) {
    var subj = null, lec = null;
    D.order.forEach(function (s) {
      D.subjects[s].lectures.forEach(function (l) { if (l.id === id) { subj = s; lec = l; } });
    });
    if (!lec) return '<div class="wrap"><p class="small muted">회차를 찾지 못했습니다.</p></div>';
    var done = lsGet(K.done + lec.id, "0") === "1";
    var ai = lec.ai || {};
    var points = (ai.points || []).map(function (p) { return '<div class="pt"><span class="b">·</span><span>' + rich(p) + "</span></div>"; }).join("");
    var traps = (ai.traps || []).map(function (p) { return '<div class="trap"><span class="b">✗</span><span>' + rich(p) + "</span></div>"; }).join("");
    var memo = (ai.memo || []).map(function (p) { return '<div class="pt"><span class="b">→</span><span>' + rich(p) + "</span></div>"; }).join("");
    var cmts = lec.comments.map(function (c) {
      var tp = { exam: "출제 예고", scope: "범위 정정", key: "개념 강조", trap: "함정", task: "과제" }[c.type] || c.type;
      return '<div class="cmt"><div class="top"><span class="tp' + (c.type === "exam" ? " exam" : "") + '">' + esc(tp) + '</span><span class="tag">' + esc(c.topic) + "</span></div>" +
        "<div>" + esc(c.clean) + "</div>" + (c.note ? '<div class="qt">' + esc(c.note) + "</div>" : "") + "</div>";
    }).join("");
    var cards = lec.cards.map(cardHTML).join("");
    var links = lec.links.map(function (l) { return '<a href="' + esc(l.url) + '" target="_blank" rel="noopener">' + esc(l.label) + "</a>"; }).join(" · ");
    return '<div class="wrap">' +
      '<div class="dhead"><button class="back" type="button" data-open="lect">← 회차 목록</button>' +
      "<h1>" + esc(lec.title) + "</h1>" +
      '<div class="dmeta">' +
        '<span class="tag acc">' + esc(subj) + "</span>" +
        '<span class="tag">' + fmtDate(lec.date) + (lec.period ? " · " + lec.period + "교시" : "") + "</span>" +
        (lec.chapter ? '<span class="tag">' + esc(lec.chapter) + "</span>" : "") +
        '<span class="tag">원문 ' + (lec.chars || 0).toLocaleString() + "자</span>" +
        '<button class="done-btn" type="button" id="btnDone" aria-pressed="' + done + '">' + (done ? "✓ 완료" : "완료 표시") + "</button>" +
      "</div></div>" +
      (ai.line ? '<div class="blk"><div class="line-quote">' + esc(ai.line) + "</div></div>" : "") +
      (ai.concept ? '<div class="blk"><h3>핵심 개념</h3><p class="small" style="line-height:1.78;white-space:pre-wrap">' + rich(ai.concept) + "</p></div>" : "") +
      (points ? '<div class="blk"><h3>포인트</h3>' + points + "</div>" : "") +
      (traps ? '<div class="blk"><h3>함정 · 감점</h3>' + traps + "</div>" : "") +
      (memo ? '<div class="blk"><h3>암기 메모</h3>' + memo + "</div>" : "") +
      (cards ? '<div class="blk"><h3>인포그래픽 8카드</h3>' + cards + "</div>" : "") +
      (cmts ? '<div class="blk"><h3>선생님 코멘트 ' + lec.comments.length + "</h3>" + cmts + "</div>" : "") +
      '<div class="blk"><h3>원문 전사본</h3><div class="card card-pad"><div class="body-text clamp" id="bodyText">' + esc(lec.body) + '</div>' +
        '<button class="btn sm" type="button" id="btnMore" style="margin-top:10px">전문 펼치기</button></div></div>' +
      (lec.prompt ? '<details class="gloss"><summary>수업 녹음 첫 질문(원문)</summary><div class="body-text" style="margin-top:8px;font-size:12.5px">' + esc(lec.prompt) + "</div></details>" : "") +
      (links ? '<p class="src">원본 세션: ' + links + "</p>" : "") +
      footnoteHTML() + "</div>";
  }

  /* ---------------- quiz ---------------- */
  function qkey(s, n) { return K.ans + s + "." + n; }
  function quizStats(s) {
    var qs = D.subjects[s].quiz, answered = 0, right = 0;
    qs.forEach(function (q) {
      var v = lsGet(qkey(s, q.n), "");
      if (v !== "") { answered++; if (parseInt(v, 10) === q.a) right++; }
    });
    return { answered: answered, right: right, total: qs.length };
  }
  function quizList(s, mode) {
    var qs = D.subjects[s].quiz;
    if (mode !== "wrong") return qs;
    return qs.filter(function (q) {
      var v = lsGet(qkey(s, q.n), "");
      return v !== "" && parseInt(v, 10) !== q.a;
    });
  }
  function viewQuiz() {
    var subs = visibleSubjects();
    var s = state.quiz.subj && subs.indexOf(state.quiz.subj) >= 0 ? state.quiz.subj : subs[0];
    state.quiz.subj = s;
    var x = D.subjects[s], all = x.quiz, st = quizStats(s);
    var list = quizList(s, state.quiz.mode);
    if (state.quiz.mode === "wrong" && !list.length) {
      return '<div class="wrap qwrap"><div class="dhead"><h1>오답 집중 모드</h1><div class="dmeta"><span class="tag acc">' + esc(s) + '</span></div></div>' +
        '<div class="qmode">' + modeChips(s) + "</div>" +
        '<div class="empty">아직 틀린 문항이 없습니다. 전체 모드에서 풀고 오답이 생기면 여기로 모입니다.</div>' + footnoteHTML() + "</div>";
    }
    var i = Math.min(state.quiz.i, list.length - 1);
    var q = list[i];
    var saved = lsGet(qkey(s, q.n), "");
    var chosen = saved === "" ? -1 : parseInt(saved, 10);
    var opts = q.opts.map(function (o, idx) {
      var cls = "opt";
      if (chosen >= 0) {
        if (idx === q.a) cls += " right";
        else if (idx === chosen) cls += " wrong";
        else cls += " dim";
      }
      return '<button class="' + cls + '" type="button" data-ans="' + idx + '"><span class="k">' + "ABCDE"[idx] + '</span><span>' + esc(o) + "</span></button>";
    }).join("");
    var chips = subs.map(function (z) {
      return '<button class="chip" type="button" data-qsubj="' + esc(z) + '" aria-pressed="' + (z === s) + '">' + esc(z) + " " + D.subjects[z].quiz.length + "</button>";
    }).join("");
    var dots = list.map(function (qq, idx) {
      var v = lsGet(qkey(s, qq.n), ""), c = "";
      if (v !== "") c = parseInt(v, 10) === qq.a ? " ok" : " no";
      if (idx === i) c += " cur";
      return '<button class="' + c.trim() + '" type="button" data-qgo="' + idx + '">' + qq.n + "</button>";
    }).join("");
    var exp = "";
    if (chosen >= 0) {
      exp = '<div class="exp"><b>' + (chosen === q.a ? "정답" : "오답") + "</b> — " + esc(q.why) +
        (q.trap ? '<div class="tr"><span>✗</span><span>' + esc(q.trap) + "</span></div>" : "") + "</div>";
    }
    var wrong = all.filter(function (qq) {
      var v = lsGet(qkey(s, qq.n), "");
      return v !== "" && parseInt(v, 10) !== qq.a;
    });
    var wrongHTML = (wrong.length && state.quiz.mode !== "wrong") ? '<section class="sec"><div class="sec-head"><h2>오답 노트</h2><span class="sub">' + wrong.length + "문항</span></div><div class=\"card card-pad\">" +
      wrong.map(function (qq) {
        return '<div class="wrongitem"><div class="qq"><b>' + qq.n + ".</b> " + esc(qq.q) + '</div><div class="aa">정답 ' + "ABCDE"[qq.a] + ". " + esc(qq.opts[qq.a]) + '</div><div class="ee">' + esc(qq.why) + "</div></div>";
      }).join("") + "</div></section>" : "";
    return '<div class="wrap qwrap">' +
      '<div class="dhead"><h1>' + (state.quiz.mode === "wrong" ? "오답 집중 모드" : "실전 문제") + '</h1><div class="dmeta"><span class="tag acc">즉시 채점</span><span class="tag">5지선다</span><span class="tag">오답 노트</span></div></div>' +
      '<div class="chips">' + chips + "</div>" +
      '<div class="qmode">' + modeChips(s) + "</div>" +
      '<div class="score"><span class="big">' + st.right + '</span><span class="small muted">정답 · 푼 문항 ' + st.answered + " / 전체 " + st.total + "</span>" +
        '<span class="spacer grow"></span><button class="btn sm" type="button" id="btnReset">기록 지우기</button></div>' +
      '<div class="qtop"><span class="qno">Q' + q.n + " / " + list.length + (state.quiz.mode === "wrong" ? " (오답)" : "") + "</span>" + (q.unit ? '<span class="tag">' + esc(q.unit) + "</span>" : "") + "</div>" +
      '<div class="qstem">' + esc(q.q) + "</div>" +
      '<div class="opts">' + opts + "</div>" + exp +
      '<div class="qnav">' +
        '<button class="btn sm" type="button" data-qgo="' + Math.max(0, i - 1) + '"' + (i === 0 ? " disabled" : "") + ">← 이전</button>" +
        '<span class="grow"></span>' +
        '<button class="btn sm pri" type="button" data-qgo="' + Math.min(list.length - 1, i + 1) + '"' + (i === list.length - 1 ? " disabled" : "") + ">다음 →</button>" +
      "</div>" +
      '<div class="qdots">' + dots + "</div>" +
      wrongHTML + footnoteHTML() + "</div>";
  }
  function modeChips(s) {
    var w = quizList(s, "wrong").length;
    return '<button type="button" data-qmode="all" aria-pressed="' + (state.quiz.mode !== "wrong") + '">전체 ' + D.subjects[s].quiz.length + "</button>" +
      '<button type="button" data-qmode="wrong" aria-pressed="' + (state.quiz.mode === "wrong") + '"' + (w ? "" : " disabled") + ">오답만 " + w + "</button>";
  }

  /* ---------------- search ---------------- */
  function buildIndex() {
    var idx = [];
    visibleSubjects().forEach(function (s) {
      D.subjects[s].lectures.forEach(function (l) {
        idx.push({ subj: s, id: l.id, kind: "회차", title: l.title, text: l.body });
        [l.ai.concept || ""].concat(l.ai.points || [], l.ai.traps || [], l.ai.memo || []).forEach(function (t) {
          if (t) idx.push({ subj: s, id: l.id, kind: "AI 정리", title: l.title, text: t });
        });
        l.comments.forEach(function (c) {
          idx.push({ subj: s, id: l.id, kind: "코멘트 · " + (c.topic || ""), title: l.title, text: c.clean + " " + (c.note || "") });
        });
      });
      D.subjects[s].quiz.forEach(function (q) {
        idx.push({ subj: s, id: null, kind: "문제", title: "Q" + q.n + " " + (q.unit || ""), text: q.q + " " + q.why + " " + (q.trap || "") });
      });
    });
    return idx;
  }
  var INDEX = null;

  function snippet(text, q) {
    var t = String(text || "");
    var i = t.toLowerCase().indexOf(q.toLowerCase());
    if (i < 0) return esc(t.slice(0, 120));
    var a = Math.max(0, i - 40), b = Math.min(t.length, i + q.length + 90);
    return (a > 0 ? "…" : "") + esc(t.slice(a, i)) + "<mark>" + esc(t.slice(i, i + q.length)) + "</mark>" + esc(t.slice(i + q.length, b)) + (b < t.length ? "…" : "");
  }

  function viewSearch() {
    var q = state.q.trim();
    var out = "";
    if (q) {
      if (!INDEX) INDEX = buildIndex();
      var res = [], seen = {};
      for (var i = 0; i < INDEX.length && res.length < 60; i++) {
        var it = INDEX[i];
        if (String(it.text).toLowerCase().indexOf(q.toLowerCase()) >= 0 || String(it.title).toLowerCase().indexOf(q.toLowerCase()) >= 0) {
          var key = it.id + "|" + it.kind;
          if (seen[key]) continue;
          seen[key] = 1; res.push(it);
        }
      }
      out = '<div class="sec-head"><h2>' + res.length + "건</h2><span class=\"sub\">" + esc(String(visibleSubjects().length)) + "과목 전체</span></div>" +
        (res.length ? '<div class="card card-pad">' + res.map(function (r) {
          return '<div class="res"><div class="k">' + esc(r.subj) + " · " + esc(r.kind) + "</div>" +
            (r.id ? '<button type="button" class="res-open" data-lec="' + esc(r.id) + '" style="text-align:left;width:100%"><b>' + snippet(r.title, q) + "</b><div class=\"sn\">" + snippet(r.text, q) + "</div></button>"
              : "<b>" + snippet(r.title, q) + '</b><div class="sn">' + snippet(r.text, q) + "</div>") + "</div>";
        }).join("") + "</div>" : '<p class="small muted">‘' + esc(q) + "’ 에 해당하는 내용이 없습니다. 다른 낱말로 찾아보세요.</p>");
    } else {
      out = '<p class="small muted" style="margin-top:8px">회차 제목·전사본·AI 정리·선생님 코멘트·문제를 한 번에 찾습니다.<br>예: 계통수, 유전자 빈도, 히스타민, 정적분, 절댓값, 우함수, 서술형 21번</p>' +
        '<div class="kwlist" style="margin-top:14px">' + ["계통수", "유전자 빈도", "히스타민", "정적분", "절댓값", "우함수", "넓이", "속도와 거리"].map(function (k) {
          return '<button class="kw" type="button" data-kw="' + esc(k) + '">' + esc(k) + "</button>";
        }).join("") + "</div>";
    }
    return '<div class="wrap"><div class="dhead"><h1>전체 검색</h1></div>' +
      '<div class="searchbar"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="color:var(--muted);flex:none"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.6-3.6"/></svg><input id="qInput" type="search" placeholder="키워드 검색" value="' + esc(state.q) + '" autocomplete="off"><button class="btn sm" type="button" id="qGo">찾기</button></div>' +
      out + "</div>";
  }

  /* ---------------- 카드 ---------------- */
  var CTABS = [
    { id: "hw", label: "손필기 26장" },
    { id: "hand", label: "개념 카드" },
    { id: "top5", label: "TOP5" },
    { id: "gram", label: "공식·비교" },
    { id: "read", label: "유형" },
    { id: "photo", label: "인포그래픽" }
  ];
  if (window.EXAM2MINI) CTABS = CTABS.filter(function (x) { return x.id !== "photo"; });
  var Q = "'";
  function q(s) { return Q + String(s) + Q; }

  /* 답 가리기 — 박스·배경 없이 글자 그대로 단어별 블러. 흐린 단어 하나를 누르면 그 단어만 벗겨진다. */
  var PARTICLES = /^(은|는|이|가|을|를|의|에|에서|에게|께|께서|와|과|도|만|로|으로|보다|처럼|까지|부터|라고|고|며|나|이나|든지|랑|이랑|하고|한테|이란|란|이라|라)$/;
  function blurHTML(text, key) {
    var parts = String(text).match(/[^\s]+|\s+/g) || [];
    return parts.map(function (tok, i) {
      if (/^\s+$/.test(tok)) return tok;
      var core = tok.replace(/[.,·:;!?"'“”‘’()\[\]<>~…—–]/g, "");
      if (!core || PARTICLES.test(core)) return esc(tok);
      var k = key + ":" + i;
      return '<span class="bw' + (state.wrev[k] ? " on" : "") + '" data-bw="' + esc(k) + '">' + esc(tok) + "</span>";
    }).join("");
  }
  function ansHTML(text, key, hide) {
    return hide ? blurHTML(text, key) : esc(text);
  }

  function handCardHTML(c) {
    var rev = !!state.creveal[c.n];
    var hide = state.chide && !rev;
    var body = "";
    if (c.stmt) {
      body += '<p class="stmt">' + ansHTML(c.stmt, c.n + "-s", hide) + "</p>";
    }
    if (c.rows) {
      body += '<dl class="crows">' + c.rows.map(function (r, i) {
        return "<dt>" + esc(r[0]) + "</dt><dd>" + ansHTML(r[1], c.n + "-r" + i, hide) + "</dd>";
      }).join("") + "</dl>";
    }
    if (c.table) {
      body += '<table class="tbl ctable"><tr><th></th><th>' + esc(c.table.a) + "</th><th>" + esc(c.table.b) + "</th></tr>" +
        c.table.rows.map(function (r, i) {
          return "<tr><th>" + esc(r[0]) + "</th><td>" + ansHTML(r[1], c.n + "-t" + i + "a", hide) +
            "</td><td>" + ansHTML(r[2], c.n + "-t" + i + "b", hide) + "</td></tr>";
        }).join("") + "</table>";
    }
    var img = "";
    if (c.img && isrc(c.img)) {
      img = '<button type="button" class="cshot" data-shot="' + esc(c.img) + '" data-shotgrp="hand" data-title="' + esc(c.t) + '">' +
        '<img src="' + isrc(c.img) + '" alt="' + esc(c.t + " 손글씨 원본") + '" loading="lazy"></button>';
    }
    return '<article class="hcard' + (c.star ? " star" : "") + '" data-hcard="' + c.n + '">' +
      '<div class="hhead">' + (c.star ? '<span class="star">★ 서답</span>' : "") +
      '<span class="tag subj">' + esc(c.s || "") + '</span><span class="tag">' + esc(c.tag || "") + '</span><span class="hn">' + pad(c.n) + "</span></div>" +
      "<h3>" + esc(c.t) + "</h3>" + body +
      (c.memo ? '<p class="memo">' + esc(c.memo) + "</p>" : "") + img + "</article>";
  }

  function top5HTML() {
    return '<div class="t5">' + (C.top5 || []).map(function (q1) {
      return '<article class="t5card">' +
        '<div class="t5head"><span class="rk">' + q1.rank + '</span><span class="no subj">' + esc(q1.s || "") + "</span>" +
        '<span class="tag acc">' + esc(q1.type) + '</span><span class="spacer"></span>' +
        '<span class="rate"><b>' + q1.rate + "%</b> 예상</span></div>" +
        '<div class="meter big"><i style="width:' + q1.rate + '%"></i></div>' +
        "<h3>" + esc(q1.title) + "</h3>" +
        '<div class="t5task">' + esc(q1.task) + "</div>" +
        '<div class="t5ans"><span class="lab">정답 ' + esc(q1.ans) + (q1.pts ? " · " + esc(q1.pts) : "") + "</span>" +
        "<b>" + esc(q1.ansText) + "</b></div>" +
        '<div class="trapbox"><span class="lab">함정</span><p>' + esc(q1.trap) + "</p></div>" +
        '<div class="pointbox"><span class="lab">내신 포인트</span><p>' + esc(q1.point) + "</p></div>" +
        (q1.img && isrc(q1.img) ? '<button type="button" class="cshot wide" data-shot="' + esc(q1.img) + '" data-shotgrp="top5" data-title="' + esc(q1.no + "번 강의 노트") + '">' +
          '<img src="' + isrc(q1.img) + '" alt="' + esc(q1.no + "번 강의 노트") + '" loading="lazy"></button>' : "") +
        "</article>";
    }).join("") + "</div>";
  }

  function gramHTML() {
    var src = (C.gram || []).filter(function (g) { return csubjOK(g.s); });
    var lessons = [];
    src.forEach(function (g) {
      if (lessons.indexOf(g.lesson) < 0) lessons.push(g.lesson);
    });
    var out = lessons.map(function (L) {
      return '<div class="blk"><h3>' + esc(L) + '</h3><div class="ggrid">' +
        src.filter(function (g) { return g.lesson === L; }).map(function (g) {
          return '<article class="gcard"><div class="h"><span class="n">' + esc(g.point) + "</span><b>" + esc(g.t) + "</b></div>" +
            '<dl class="crows">' + g.rows.map(function (r) { return "<dt>" + esc(r[0]) + "</dt><dd>" + esc(r[1]) + "</dd>"; }).join("") + "</dl>" +
            (g.trap ? '<div class="trap"><span class="b">!</span><span>' + esc(g.trap) + "</span></div>" : "") + "</article>";
        }).join("") + "</div></div>";
    }).join("");
    return out + '<div class="blk"><h3>프린트 오타 주의</h3><div class="card card-pad">' +
      (C.typo || []).map(function (t) { return '<div class="pt"><span class="b">·</span><span>' + esc(t) + "</span></div>"; }).join("") + "</div></div>";
  }

  function readHTML() {
    return (C.read || []).filter(function (r) { return csubjOK(r.s); }).map(function (r) {
      return '<div class="blk"><div class="rhead"><span class="tag acc">' + esc(r.lesson) + '</span><span class="tag">' + esc(r.pages) + "</span></div>" +
        "<h3>" + esc(r.title) + "</h3>" +
        '<p class="small" style="line-height:1.7;color:var(--ink-2);margin:0 0 10px">' + esc(r.gist) + "</p>" +
        '<div class="card card-pad"><dl class="crows">' + r.keys.map(function (k) {
          return "<dt>" + esc(k[0]) + "</dt><dd>" + esc(k[1]) + "</dd>";
        }).join("") + "</dl></div></div>";
    }).join("");
  }

  function infGroups() {
    var I = window.EXAM2INF;
    if (!I) return [];
    return (I.groups || []).filter(function (g) { return csubjOK(g.subj); });
  }
  function infCount() {
    return ((window.EXAM2INF && window.EXAM2INF.groups) || []).reduce(function (a, g) { return a + g.items.length; }, 0);
  }

  function photoHTML() {
    var groups = infGroups(), total = groups.reduce(function (a, g) { return a + g.items.length; }, 0);
    return '<div class="blk"><h3>인포그래픽 ' + total + '장 — 생명과학 10 · 미적분Ⅰ 10</h3>' +
      '<p class="small muted" style="margin:0 0 10px;line-height:1.6">수업에서 만든 개념 그림입니다. 교과서·손글씨 스캔 원본은 이 공개 페이지에 올리지 않았습니다.</p></div>' +
      groups.map(function (g) {
        return '<div class="blk"><h3>' + esc(g.grp) + " (" + g.items.length + '장)</h3><div class="pgrid">' +
          g.items.map(function (p) {
            return '<figure class="pitem"><button type="button" class="cshot" data-shot="' + esc(p.src) + '" data-shotgrp="inf" data-title="' + esc(p.cap) + '">' +
              '<img src="' + p.src + '" alt="' + esc(p.cap) + '" loading="lazy"></button>' +
              "<figcaption>" + esc(p.cap) + "</figcaption></figure>";
          }).join("") + "</div></div>";
      }).join("");
  }

  function tbHTML() {
    var secs = (T.sections || []);
    if (!secs.length) return '<p class="small muted">교과서 정리를 불러오지 못했습니다.</p>';
    var top = '<div class="tbtop">' + secs.map(function (s) {
      return '<button type="button" class="jt" data-tbjump="' + esc(s.id) + '"><b>' + esc(s.no) + '</b>' + esc(s.title.split(" — ")[0].slice(0, 18)) + "</button>";
    }).join("") + "</div>";
    var body = secs.map(function (s) {
      var h = '<div class="tbhead"><span class="tbno">' + esc(s.no) + '</span>' +
        '<span class="tbunit">' + esc(s.unit) + '</span>' +
        '<span class="tbpg">' + esc(s.pg) + '</span>' +
        (s.star ? '<span class="starb">★ 핵심</span>' : "") + "</div>" +
        "<h3>" + esc(s.title) + "</h3>";
      var lead = s.lead ? '<p class="tblead">' + rich(s.lead) + "</p>" : "";
      var rows = s.rows ? '<dl class="crows">' + s.rows.map(function (r) {
        return "<dt>" + esc(r[0]) + "</dt><dd>" + rich(r[1]) + "</dd>";
      }).join("") + "</dl>" : "";
      var table = s.table ? '<table class="tbl ctable"><tr><th></th><th>' + esc(s.table.a) + "</th><th>" + esc(s.table.b) + "</th></tr>" +
        s.table.rows.map(function (r) {
          return "<tr><th>" + esc(r[0]) + "</th><td>" + rich(r[1]) + "</td><td>" + rich(r[2]) + "</td></tr>";
        }).join("") + "</table>" : "";
      var bul = s.bullets ? '<ul class="tbbul">' + s.bullets.map(function (b) { return "<li>" + rich(b) + "</li>"; }).join("") + "</ul>" : "";
      var dg = "";
      if (s.diagram) {
        dg = '<div class="tbdg">' + s.diagram.nodes.map(function (n) {
          return '<div class="nd"><b>' + esc(n.k) + "</b><span>" + esc(n.v) + "</span><i>" + esc(n.d) + "</i></div>";
        }).join("") + "</div>" + '<div class="tbedges">' + s.diagram.edges.map(function (e) {
          return "<div>" + rich(e) + "</div>";
        }).join("") + "</div>";
      }
      var quiz = s.quiz ? s.quiz.map(function (q) {
        return '<div class="tbq"><span class="u">' + esc(q.u) + '</span><p class="q">' + rich(q.q) + '</p>' +
          '<p class="a">' + rich(q.a) + '</p>' + (q.t ? '<p class="t">' + rich(q.t) + "</p>" : "") + "</div>";
      }).join("") : "";
      var memo = s.memo ? '<p class="memo">' + rich(s.memo) + "</p>" : "";
      var blank = s.blank ? '<p class="tbblank">' + esc(s.blank) + "</p>" : "";
      return '<article class="tbc' + (s.star ? " star" : "") + '" id="' + esc(s.id) + '">' + h + lead + rows + table + bul + dg + quiz + memo + blank + "</article>";
    }).join("");
    return top + body + '<p class="footnote">' + esc(T.meta.src) + "<br>" + esc(T.meta.note) + "</p>";
  }

  function csubjOK(s) { return state.csubj === "전체" || s === state.csubj; }

  function hwCardHTML(c) {
    var rev = !!state.creveal[c.id];
    var hide = state.chide && !rev;
    var rows = (c.rows || []).map(function (r, i) {
      return "<dt>" + esc(r[0]) + "</dt><dd>" + ansHTML(r[1], c.id + "-r" + i, hide) + "</dd>";
    }).join("");
    var fig = c.fig ? '<div class="figwrap">' + hwfig(c.fig) + "</div>" : "";
    return '<article class="hwcard' + (c.star ? " star" : "") + '" data-hcard="' + esc(c.id) + '">' +
      '<div class="hwhead"><span class="src">사진 ' + esc(c.src) + '</span><span class="tag acc">' + esc(c.no) + '</span>' +
      (c.star ? '<span class="star">★ 서답</span>' : "") + '<span class="spacer"></span><span class="hn">' + esc(c.sec.split(" ")[0]) + "</span></div>" +
      "<h3>" + esc(c.t) + "</h3>" + fig +
      (rows ? '<dl class="crows">' + rows + "</dl>" : "") +
      (c.red ? '<div class="rednote"><span class="b">빨간펜</span><span>' + esc(c.red) + "</span></div>" : "") +
      (c.memo ? '<p class="memo">' + esc(c.memo) + "</p>" : "") + "</article>";
  }

  function hwHTML() {
    var list = (HW.items || []).filter(function (x) { return csubjOK(x.s); });
    if (!list.length) return '<div class="empty">이 과목의 손필기 카드는 없습니다. 미적분Ⅰ을 골라 보세요.</div>';
    var secs = [];
    list.forEach(function (x) { if (secs.indexOf(x.sec) < 0) secs.push(x.sec); });
    var nav = '<div class="hwnav">' + secs.map(function (s, i) {
      return '<button type="button" class="tag" data-hwjump="' + i + '">' + esc(s) + "</button>";
    }).join("") + "</div>";
    var body = secs.map(function (s, si) {
      var items = list.filter(function (x) { return x.sec === s; });
      return '<div class="blk hwsec" id="sec-' + si + '"><div class="sec-head" style="margin:16px 0 8px"><h2 style="font-size:15px">' + esc(s) + '</h2><span class="sub">' + items.length + "문제</span></div>" +
        items.map(hwCardHTML).join("") + "</div>";
    }).join("");
    return '<p class="small muted" style="margin:0 0 6px">2026-12-08 올린 손필기·프린트 26장에서 문제 번호·수식·풀이 단계·주의점만 뽑았습니다. 원본 사진은 넣지 않았습니다. ‘답 가리기’를 누르면 값이 단어별로 흐려집니다.</p>' + nav + body;
  }

  function viewCards() {
    loadImgs();
    var tab = state.ctab;
    if (!CTABS.filter(function (x) { return x.id === tab; }).length) tab = "hw";
    var subs = ["전체"].concat(visibleSubjects());
    var schips = subs.map(function (s) {
      return '<button class="chip" type="button" data-csubj="' + esc(s) + '" aria-pressed="' + (s === state.csubj) + '">' + esc(s) + "</button>";
    }).join("");
    var count = function (id) {
      if (id === "hw") return (HW.items || []).filter(function (i) { return csubjOK(i.s); }).length;
      if (id === "hand") return (C.hand || []).filter(function (i) { return csubjOK(i.s); }).length;
      if (id === "top5") return (C.top5 || []).filter(function (i) { return csubjOK(i.s); }).length;
      if (id === "gram") return (C.gram || []).filter(function (i) { return csubjOK(i.s); }).length;
      if (id === "read") return (C.read || []).filter(function (i) { return csubjOK(i.s); }).length;
      return infCount();
    };
    var chips = CTABS.map(function (x) {
      return '<button type="button" data-ctab="' + x.id + '" aria-pressed="' + (x.id === tab) + '">' + esc(x.label) + " <i>" + count(x.id) + "</i></button>";
    }).join("");
    var body = "";
    if (tab === "hw") body = hwHTML();
    else if (tab === "hand") {
      var hl = (C.hand || []).filter(function (c) { return csubjOK(c.s); });
      body = (state.chide ? '<p class="tiny muted" style="margin:0 0 10px">답을 단어별로 흐리게 가렸습니다. 흐린 단어를 누르면 그 단어만 보이고, 카드 빈 곳을 누르면 카드 전체가 보입니다.</p>' : "") +
        hl.map(handCardHTML).join("");
    } else if (tab === "top5") body = top5HTML();
    else if (tab === "gram") body = gramHTML();
    else if (tab === "read") body = readHTML();
    else body = photoHTML();
    return '<div class="wrap">' +
      '<div class="dhead"><h1>3일차 카드</h1><div class="dmeta"><span class="tag acc">생명과학 15 · 미적분 27</span><span class="tag">손필기 26장 → ' + (HW.items || []).length + '카드</span></div></div>' +
      '<div class="chips" style="padding-bottom:4px">' + schips + "</div>" +
      '<div class="ctabs">' + chips + "</div>" +
      (tab === "hand" || tab === "hw" ? '<div class="chidebar"><span class="small muted">' + (tab === "hw" ? "추출 카드" : "정리 카드") + '만 봅니다 — 원본 촬영 사진은 이 공개 페이지에 없습니다.</span><span class="grow"></span>' +
        '<button class="btn sm" type="button" id="btnHide">' + (state.chide ? "답 보이기" : "답 가리기") + "</button></div>" : "") +
      body + footnoteHTML() + "</div>";
  }

  /* ---------------- render ---------------- */
  function render() {
    var keepY = window.scrollY;
    applyTheme();
    applyGrad();
    refreshBrand();
    renderNav();
    var r = state.route, html = "";
    if (r.name === "home") html = viewHome();
    else if (r.name === "scope") html = viewScope();
    else if (r.name === "cards") html = viewCards();
    else if (r.name === "sum") html = viewSum();
    else if (r.name === "lect") html = viewLect();
    else if (r.name === "lecture") html = viewLecture(r.id);
    else if (r.name === "quiz") html = viewQuiz();
    else if (r.name === "search") html = viewSearch();
    view.innerHTML = html;
    bind();
    if (keepY > 0) window.scrollTo(0, keepY);
    if (r.name !== "quiz") tickClock();
  }

  /* ---------------- events ---------------- */
  function go(name, extra) {
    state.route = Object.assign({ name: name }, extra || {});
    render();
    window.scrollTo({ top: 0, behavior: "instant" in window ? "instant" : "auto" });
    if (name === "search") {
      var inp = document.getElementById("qInput");
      if (inp) setTimeout(function () { inp.focus(); }, 30);
    }
  }

  function bind() {
    var bar = document.getElementById("tabbar");
    bar.onclick = function (e) {
      var b = e.target.closest("[data-nav]");
      if (!b) return;
      var id = b.getAttribute("data-nav");
      if (id === "lect") delete state.lectSubj;
      if (id === "sum") state.sumSubj = "전체";
      go(id);
    };

    view.onclick = function (e) {
      var t = e.target;
      var nav = t.closest("[data-open]");
      if (nav) {
        var to = nav.getAttribute("data-open");
        var subj = nav.getAttribute("data-subj");
        if (to === "lect") { if (subj) state.lectSubj = subj; else delete state.lectSubj; }
        if (to === "quiz" && subj) { state.quiz.subj = subj; state.quiz.i = 0; }
        if (subj) state.sumSubj = subj;
        go(to);
        return;
      }
      var rt = t.closest("[data-route]");
      if (rt) {
        var rtab = rt.getAttribute("data-tab");
        var rcs = rt.getAttribute("data-cs");
        if (rcs) { state.csubj = rcs; lsSet(K.csubj, rcs); }
        if (rtab && rt.getAttribute("data-route") === "cards") { state.ctab = rtab; lsSet(K.ctab, rtab); }
        else if (rtab) state.sumTab = rtab;
        if (rt.getAttribute("data-mode")) { state.quiz.mode = rt.getAttribute("data-mode"); state.quiz.i = 0; }
        go(rt.getAttribute("data-route"));
        return;
      }
      var ct = t.closest("[data-ctab]");
      if (ct) {
        state.ctab = ct.getAttribute("data-ctab");
        lsSet(K.ctab, state.ctab);
        if (state.route.name === "cards") { render(); window.scrollTo(0, 0); }
        else go("cards");
        return;
      }
      var jt = t.closest("[data-tbjump]");
      if (jt) {
        var el = document.getElementById(jt.getAttribute("data-tbjump"));
        if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }
      var shot = t.closest("[data-shot]");
      if (shot) {
        var grp = shot.getAttribute("data-shotgrp") || "pol";
        var src = shot.getAttribute("data-shot");
        var pool = grp === "top5" ? (C.top5 || []).map(function (q) { return { src: q.img, t: q.no + "번 강의 노트" }; })
          : grp === "inf" ? infGroups().reduce(function (a, g) { return a.concat(g.items); }, [])
          : grp === "eng" ? ((C.photo && C.photo.eng) || []).reduce(function (a, g) { return a.concat(g.items); }, [])
          : grp === "hand" ? (C.hand || []).map(function (c) { return { src: c.img, t: c.n + ". " + c.t }; })
          : ((C.photo && C.photo.pol) || []);
        var idx = 0;
        pool.forEach(function (x, i) { if (x.src === src) idx = i; });
        openLBSrcs(pool, idx, shot.getAttribute("data-title"));
        return;
      }
      if (t.closest("#btnHide")) {
        state.chide = !state.chide;
        state.creveal = {};
        state.wrev = {};
        lsSet(K.chide, state.chide ? "1" : "0");
        render();
        return;
      }
      var bwl = t.closest("[data-bw]");
      if (bwl && state.chide) {
        var bk = bwl.getAttribute("data-bw");
        state.wrev[bk] = !state.wrev[bk];
        bwl.classList.toggle("on", !!state.wrev[bk]);
        return;
      }
      var hc = t.closest("[data-hcard]");
      if (hc && state.chide) {
        var hn = hc.getAttribute("data-hcard");
        state.creveal[hn] = !state.creveal[hn];
        render();
        return;
      }
      var st = t.closest("[data-sumtab]");
      if (st) { state.sumTab = st.getAttribute("data-sumtab"); lsSet(K.sum + "tab", state.sumTab); render(); window.scrollTo(0, 0); return; }
      var cs2 = t.closest("[data-csubj]");
      if (cs2) { state.csubj = cs2.getAttribute("data-csubj"); lsSet(K.csubj, state.csubj); render(); return; }
      var hj = t.closest("[data-hwjump]");
      if (hj) {
        var el2 = document.getElementById("sec-" + hj.getAttribute("data-hwjump"));
        if (el2) el2.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }
      var ss = t.closest("[data-sumsubj]");
      if (ss) { state.sumSubj = ss.getAttribute("data-sumsubj"); render(); return; }
      var lb = t.closest("[data-lsubj]");
      if (lb) { state.lectSubj = lb.getAttribute("data-lsubj"); render(); return; }
      var qs = t.closest("[data-qsubj]");
      if (qs) { state.quiz.subj = qs.getAttribute("data-qsubj"); state.quiz.i = 0; render(); return; }
      var qm = t.closest("[data-qmode]");
      if (qm) { state.quiz.mode = qm.getAttribute("data-qmode"); state.quiz.i = 0; render(); return; }
      var lr = t.closest("[data-lec]");
      if (lr) { go("lecture", { id: lr.getAttribute("data-lec") }); return; }
      var qgo = t.closest("[data-qgo]");
      if (qgo) { state.quiz.i = parseInt(qgo.getAttribute("data-qgo"), 10) || 0; render(); return; }
      var ans = t.closest("[data-ans]");
      if (ans) {
        var s = state.quiz.subj, i = state.quiz.i;
        var q = quizList(s, state.quiz.mode)[i];
        if (q && lsGet(qkey(s, q.n), "") === "") {
          lsSet(qkey(s, q.n), ans.getAttribute("data-ans"));
          render();
        }
        return;
      }
      var zoom = t.closest("[data-zoom]");
      if (zoom) { openLB(zoom.getAttribute("data-subj") || "", zoom.getAttribute("data-zoom"), zoom.getAttribute("data-title")); return; }
      var kw = t.closest("[data-kw]");
      if (kw) { state.q = kw.getAttribute("data-kw"); render(); return; }
      if (t.closest("#btnDone")) {
        var idEl = view.querySelector("#btnDone");
        var on = idEl.getAttribute("aria-pressed") === "true";
        lsSet(K.done + state.route.id, on ? "0" : "1");
        render();
        return;
      }
      if (t.closest("#btnMore")) {
        var bt = view.querySelector("#bodyText");
        var btn = view.querySelector("#btnMore");
        var clamped = bt.classList.toggle("clamp");
        btn.textContent = clamped ? "전문 펼치기" : "접기";
        return;
      }
      if (t.closest("#swLaw")) {
        state.law = !state.law;
        state.wrev = {};
        INDEX = null;
        lsSet(K.law, state.law ? "1" : "0");
        render();
        return;
      }
      if (t.closest("#wordClear")) { wordFilter = ""; render(); var wi = document.getElementById("wordInput"); if (wi) wi.focus(); return; }
      if (t.closest("#btnReset")) {
        var rb = view.querySelector("#btnReset");
        if (rb.getAttribute("data-armed") !== "1") {
          rb.setAttribute("data-armed", "1");
          rb.textContent = "한 번 더 누르면 지웁니다";
          rb.style.borderColor = "var(--warn)";
          rb.style.color = "var(--warn)";
          return;
        }
        var s2 = state.quiz.subj;
        D.subjects[s2].quiz.forEach(function (qq) { try { localStorage.removeItem(qkey(s2, qq.n)); } catch (e) {} });
        state.quiz.i = 0;
        render();
        return;
      }
    };

    view.oninput = function (e) {
      if (e.target.id === "qInput") {
        state.q = e.target.value;
        clearTimeout(view._qt);
        view._qt = setTimeout(function () {
          var pos = document.getElementById("qInput") ? document.getElementById("qInput").selectionStart : 0;
          var focus = document.activeElement === document.getElementById("qInput");
          render();
          var inp = document.getElementById("qInput");
          if (inp && focus) { inp.focus(); try { inp.setSelectionRange(pos, pos); } catch (er) {} }
        }, 240);
      } else if (e.target.id === "wordInput") {
        wordFilter = e.target.value;
        var pos2 = e.target.selectionStart;
        var box = e.target.closest(".blk");
        render();
        var wi = document.getElementById("wordInput");
        if (wi) { wi.focus(); try { wi.setSelectionRange(pos2, pos2); } catch (er) {} }
      }
    };
    view.onkeydown = function (e) {
      if (e.target.id === "qInput" && e.key === "Enter") { state.q = e.target.value; render(); }
    };

    var sb = document.getElementById("btnSearchTop");
    if (sb) sb.onclick = function () { go("search"); };
    var th = document.getElementById("btnTheme");
    if (th) th.onclick = function () { state.theme = state.theme === "dark" ? "light" : "dark"; applyTheme(); };
    var gb = document.getElementById("btnGrad");
    if (gb) gb.onclick = function () { state.grad = !state.grad; applyGrad(); };
    bindLB();
  }

  /* ---------------- lightbox ---------------- */
  var lbEl = document.getElementById("lightbox");
  var lbList = [], lbIdx = 0;

  function openLB(subj, id, title) {
    var list = notesOf(subj).map(function (n) { return { src: "img/notes/" + n.id + ".jpg", t: n.t }; });
    lbList = list.length ? list : [{ src: "img/notes/" + id + ".jpg", t: title || "시험범위 정리" }];
    var ids = notesOf(subj).map(function (n) { return n.id; });
    lbIdx = Math.max(0, ids.indexOf(id));
    showLB(title);
    lbEl.hidden = false;
    document.body.style.overflow = "hidden";
  }
  function openLBSrcs(pool, idx, title) {
    lbList = (pool || []).filter(function (x) { return x && x.src; }).map(function (x) {
      return { src: isrc(x.src), t: x.t || x.cap || title || "사진" };
    });
    if (!lbList.length) return;
    lbIdx = Math.max(0, Math.min(idx || 0, lbList.length - 1));
    showLB(title);
    lbEl.hidden = false;
    document.body.style.overflow = "hidden";
  }
  function showLB(title) {
    var cur = lbList[lbIdx];
    var fname = String(cur.src).split("/").pop();
    document.getElementById("lbTitle").textContent = cur.t || title || "사진";
    document.getElementById("lbNum").textContent = (lbIdx + 1) + " / " + lbList.length;
    var save = document.getElementById("lbSave");
    save.setAttribute("href", cur.src);
    save.setAttribute("download", fname.replace(/\.jpg$/, ".jpg"));
    document.getElementById("lbStage").innerHTML = '<img src="' + cur.src + '" alt="' + esc(cur.t || "") + '">';
    lbEl.classList.remove("zoom");
    document.getElementById("lbZoom").textContent = "확대";
  }
  function moveLB(d) {
    if (!lbList.length) return;
    lbIdx = (lbIdx + d + lbList.length) % lbList.length;
    showLB();
  }
  function closeLB() {
    lbEl.hidden = true;
    document.getElementById("lbStage").innerHTML = "";
    document.body.style.overflow = "";
  }
  function bindLB() {
    document.getElementById("lbClose").onclick = closeLB;
    document.getElementById("lbPrev").onclick = function () { moveLB(-1); };
    document.getElementById("lbNext").onclick = function () { moveLB(1); };
    document.getElementById("lbZoom").onclick = function () {
      lbEl.classList.toggle("zoom");
      this.textContent = lbEl.classList.contains("zoom") ? "축소" : "확대";
    };
    var st = document.getElementById("lbStage");
    st.onclick = function () {
      lbEl.classList.toggle("zoom");
      document.getElementById("lbZoom").textContent = lbEl.classList.contains("zoom") ? "축소" : "확대";
    };
    var x0 = null, y0 = null;
    st.addEventListener("touchstart", function (e) {
      if (e.touches.length !== 1) return;
      x0 = e.touches[0].clientX; y0 = e.touches[0].clientY;
    }, { passive: true });
    st.addEventListener("touchend", function (e) {
      if (x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
      if (Math.abs(dx) > 46 && Math.abs(dx) > Math.abs(dy) * 1.4 && !lbEl.classList.contains("zoom")) moveLB(dx < 0 ? 1 : -1);
      x0 = null;
    }, { passive: true });
  }
  document.addEventListener("keydown", function (e) {
    if (lbEl.hidden) return;
    if (e.key === "Escape") closeLB();
    else if (e.key === "ArrowRight") moveLB(1);
    else if (e.key === "ArrowLeft") moveLB(-1);
  });

  /* ---------------- clock ---------------- */
  var clockTimer = null;
  function tickClock() {
    if (clockTimer) clearInterval(clockTimer);
    var el = document.getElementById("countdown");
    if (!el) return;
    clockTimer = setInterval(function () {
      var cs = clockState();
      var main = cs.filter(function (c) { return c.kind !== "after"; })[0];
      if (!main) { clearInterval(clockTimer); clockTimer = null; return; }
      el.textContent = countdownText(main.ms);
    }, 1000);
  }

  /* ---------------- start ---------------- */
  applyTheme(); applyGrad();
  render();
  if (location.hash === "#quiz") go("quiz");
  else if (location.hash === "#sum") go("sum");
  else if (location.hash === "#scope") go("scope");

  /* ---------------- 3일차 그림(SVG) ---------------- */
  function HERO_SVG_HTML() { return '<svg viewBox="0 0 1200 320" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">' +
    '<rect width="1200" height="320" fill="#0E7C86" fill-opacity=".10"/>' +
    '<path d="M0 300 C 180 300 240 120 420 120 S 660 300 840 300 S 1080 80 1200 80" fill="none" stroke="#0E7C86" stroke-opacity=".55" stroke-width="2"/>' +
    '<path d="M0 300 C 180 300 240 120 420 120 S 660 300 840 300 S 1080 80 1200 80 L1200 320 L0 320 Z" fill="#0E7C86" fill-opacity=".10"/>' +
    '<g stroke="#8B93A1" stroke-opacity=".55" fill="none" stroke-width="2">' +
    '<path d="M900 40 C 940 90 860 140 900 190 C 940 240 860 280 900 310"/>' +
    '<path d="M960 40 C 920 90 1000 140 960 190 C 920 240 1000 280 960 310"/>' +
    '<path d="M930 65 L960 65 M930 95 L960 95 M930 125 L960 125 M930 155 L960 155 M930 185 L960 185 M930 215 L960 215 M930 245 L960 245 M930 275 L960 275"/>' +
    '</g></svg>'; }

  function hwfig(kind) {
    var W = 'viewBox="0 0 340 140" xmlns="http://www.w3.org/2000/svg" class="hwsvg" aria-hidden="true"';
    var ax = '<g stroke="currentColor" stroke-opacity=".45" stroke-width="1"><path d="M20 110 H320"/><path d="M60 12 V128"/></g>';
    var lab = function (x, y, t) { return '<text x="' + x + '" y="' + y + '" font-size="9" fill="currentColor" fill-opacity=".6">' + t + '</text>'; };
    if (kind === 'cubic') {
      return '<svg ' + W + '>' + ax +
        '<path d="M60 90 C 90 40 120 30 150 55 C 180 80 200 100 230 95 C 265 89 285 40 315 22" fill="none" stroke="var(--acc)" stroke-width="2"/>' +
        '<circle cx="96" cy="42" r="3" fill="var(--warn)"/><circle cx="250" cy="92" r="3" fill="var(--warn)"/>' +
        '<path d="M96 42 H60" stroke="var(--warn)" stroke-dasharray="3 3" stroke-opacity=".7"/><path d="M250 92 H60" stroke="var(--warn)" stroke-dasharray="3 3" stroke-opacity=".7"/>' +
        lab(78, 36, '극대') + lab(232, 86, '극소') + lab(300, 128, 'x') + lab(44, 20, 'y') + '</svg>';
    }
    if (kind === 'area') {
      return '<svg ' + W + '>' + ax +
        '<path d="M70 40 C 120 130 190 130 240 40" fill="none" stroke="var(--acc)" stroke-width="2"/>' +
        '<path d="M70 40 C 120 130 190 130 240 40 L240 110 L70 110 Z" fill="var(--acc)" fill-opacity=".14"/>' +
        '<circle cx="70" cy="110" r="3" fill="currentColor"/><circle cx="240" cy="110" r="3" fill="currentColor"/>' +
        lab(64, 124, 'a') + lab(236, 124, 'b') + lab(20, 22, 'y=f(x)') + '</svg>';
    }
    if (kind === 'twocurve') {
      return '<svg ' + W + '>' + ax +
        '<path d="M60 30 C 130 130 200 130 300 30" fill="none" stroke="var(--acc)" stroke-width="2"/>' +
        '<path d="M60 120 C 130 40 200 40 300 120" fill="none" stroke="var(--warn)" stroke-width="2" stroke-opacity=".8"/>' +
        '<path d="M92 62 C 140 96 200 96 258 62 C 200 78 140 78 92 62Z" fill="var(--acc)" fill-opacity=".18"/>' +
        lab(20, 26, '위−아래') + '</svg>';
    }
    if (kind === 'absarea') {
      return '<svg ' + W + '>' + ax +
        '<path d="M70 30 C 100 90 120 90 150 112 C 180 90 200 90 230 30" fill="none" stroke="var(--acc)" stroke-width="2"/>' +
        '<path d="M70 30 C 100 90 120 90 150 112 C 180 90 200 90 230 30 L230 110 L70 110 Z" fill="var(--acc)" fill-opacity=".12"/>' +
        '<path d="M150 112 V110" stroke="var(--warn)" stroke-width="2"/>' +
        lab(142, 126, 'x절편') + lab(20, 22, '|f(x)|') + '</svg>';
    }
    if (kind === 'vt') {
      return '<svg ' + W + '>' + ax +
        '<path d="M60 40 L300 120" stroke="var(--acc)" stroke-width="2"/>' +
        '<path d="M60 40 L120 60 L120 110 L60 110Z" fill="var(--acc)" fill-opacity=".15"/>' +
        '<path d="M120 60 L220 93 L220 110 L120 110Z" fill="var(--warn)" fill-opacity=".12"/>' +
        '<circle cx="120" cy="60" r="3" fill="var(--warn)"/>' + lab(112, 128, 'v=0') + lab(24, 24, 'v(t)') + '</svg>';
    }
    if (kind === 'volume') {
      return '<svg ' + W + '>' +
        '<rect x="70" y="30" width="120" height="80" fill="none" stroke="currentColor" stroke-opacity=".5"/>' +
        '<path d="M70 30 L90 12 L210 12 L190 30" fill="none" stroke="currentColor" stroke-opacity=".35"/>' +
        '<path d="M190 30 L210 12 L210 92 L190 110" fill="none" stroke="currentColor" stroke-opacity=".35"/>' +
        '<rect x="70" y="30" width="22" height="22" fill="var(--warn)" fill-opacity=".2"/>' +
        '<rect x="168" y="30" width="22" height="22" fill="var(--warn)" fill-opacity=".2"/>' +
        '<rect x="70" y="88" width="22" height="22" fill="var(--warn)" fill-opacity=".2"/>' +
        '<rect x="168" y="88" width="22" height="22" fill="var(--warn)" fill-opacity=".2"/>' +
        '<text x="82" y="46" font-size="9" fill="var(--warn)">x</text>' +
        '<text x="240" y="70" font-size="9" fill="currentColor" fill-opacity=".6">6−2x</text></svg>';
    }
    return '';
  }

})();
