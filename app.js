/* KIRA Discovery — منطق التطبيق
   يعتمد على CATEGORIES / TOPICS / EVENTS من assets/data.js */
(function () {
  "use strict";

  var view = document.getElementById("view");
  var qInput = document.getElementById("q");
  var suggest = document.getElementById("suggest");
  var nav = document.getElementById("nav");

  var CATS = {};
  CATEGORIES.forEach(function (c) { CATS[c.id] = c; });
  var BYID = {};
  TOPICS.forEach(function (t) { BYID[t.id] = t; });

  /* ---------------- أيقونات SVG ---------------- */
  var ICONS = {
    person: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="3.4"/><path d="M5.5 20c1.5-3.4 3.9-5 6.5-5s5 1.6 6.5 5"/></svg>',
    invention: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0-3.6 10.8c.4.3.6.8.6 1.2v1h6v-1c0-.4.2-.9.6-1.2A6 6 0 0 0 12 3z"/><path d="M10 19h4"/><path d="M10.5 22h3"/></svg>',
    science: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M9.5 3h5"/><path d="M10.5 3v5.4L6 17.2A2.6 2.6 0 0 0 8.4 21h7.2a2.6 2.6 0 0 0 2.4-3.8L13.5 8.4V3"/><path d="M7.6 15h8.8"/></svg>',
    history: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 9.5 12 4l8.5 5.5z"/><path d="M5.5 20.5h13"/><path d="M7 20.5V10"/><path d="M11 20.5V10"/><path d="M15 20.5V10"/><path d="M19 20.5V10"/></svg>',
    shuffle: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M16 3h5v5"/><path d="M4 20 21 3"/><path d="M21 16v5h-5"/><path d="M15 15l6 6"/><path d="M4 4l4.5 4.5"/></svg>',
    moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20.5 13.4A8.6 8.6 0 1 1 10.6 3.5a6.8 6.8 0 0 0 9.9 9.9z"/></svg>',
    sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.2 5.2l1.4 1.4M17.4 17.4l1.4 1.4M18.8 5.2l-1.4 1.4M6.6 17.4l-1.4 1.4"/></svg>',
    lens: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>'
  };
  function icon(name) { return ICONS[name] || ""; }


  /* ---------------- أدوات ---------------- */
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function norm(s) {
    return String(s)
      .toLowerCase()
      .replace(/[\u064B-\u0652\u0670\u0640]/g, "")
      .replace(/[أإآٱ]/g, "ا")
      .replace(/ى/g, "ي")
      .replace(/ة/g, "ه")
      .replace(/ؤ/g, "و")
      .replace(/ئ/g, "ي")
      .replace(/[^\u0600-\u06FF0-9a-z ]+/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }
  function hl(text, q) {
    var out = esc(text);
    var words = norm(q).split(" ").filter(function (w) { return w.length > 1; });
    words.forEach(function (w) {
      try {
        out = out.replace(new RegExp("(" + w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ")", "gi"), "<mark>$1</mark>");
      } catch (e) {}
    });
    return out;
  }
  function catBadge(cat) {
    var c = CATS[cat] || { name: cat, color: "#888" };
    return '<span class="badge" data-cat="' + esc(cat) + '"><span class="dot"></span>' + esc(c.name) + "</span>";
  }
  function topicCard(t, q) {
    return (
      '<a class="card" data-cat="' + esc(t.cat) + '" href="#/topic/' + esc(t.id) + '">' +
        "<h3>" + (q ? hl(t.title, q) : esc(t.title)) + "</h3>" +
        '<div class="sub">' + esc(t.sub) + "</div>" +
        "<p>" + (q ? hl(t.summary, q) : esc(t.summary)) + "</p>" +
        '<div class="card-foot">' + catBadge(t.cat) + '<span class="year">' + esc(t.years) + "</span></div>" +
      "</a>"
    );
  }
  function catCount(id) {
    return TOPICS.filter(function (t) { return t.cat === id; }).length;
  }
  function topicEvents(id) {
    return EVENTS.filter(function (e) { return e.topics.indexOf(id) > -1; })
      .sort(function (a, b) { return a.y - b.y; });
  }
  function randomTopic() {
    return TOPICS[Math.floor(Math.random() * TOPICS.length)];
  }
  function go(hash) { location.hash = hash; }

  /* ---------------- فهرس البحث ---------------- */
  var INDEX = TOPICS.map(function (t) {
    var hay = norm([
      t.title, t.sub, t.summary, t.body.join(" "), t.tags.join(" "),
      t.facts.map(function (f) { return f.k + " " + f.v; }).join(" ")
    ].join(" "));
    return { t: t, hay: hay };
  });

  function searchTopics(q) {
    var nq = norm(q);
    if (!nq) return [];
    var words = nq.split(" ");
    var res = [];
    INDEX.forEach(function (row) {
      var score = 0;
      var ntitle = norm(row.t.title + " " + row.t.sub + " " + row.t.tags.join(" "));
      words.forEach(function (w) {
        if (row.hay.indexOf(w) === -1) { score = -1; return; }
        score += 1;
        if (ntitle.indexOf(w) > -1) score += 2;
        if (norm(row.t.title).indexOf(w) === 0) score += 3;
      });
      if (score > 0) res.push({ t: row.t, score: score });
    });
    res.sort(function (a, b) { return b.score - a.score; });
    return res.map(function (r) { return r.t; });
  }

  function searchEvents(q) {
    var nq = norm(q);
    if (!nq) return [];
    var words = nq.split(" ");
    return EVENTS.filter(function (e) {
      var hay = norm(e.title + " " + e.desc + " " + e.label);
      return words.every(function (w) { return hay.indexOf(w) > -1; });
    }).sort(function (a, b) { return a.y - b.y; });
  }

  /* ---------------- الصفحة الرئيسية ---------------- */
  function renderHome() {
    var featuredIds = ["ibn-al-haytham", "printing", "dna", "einstein", "house-of-wisdom", "internet"];
    var featured = featuredIds.map(function (id) { return BYID[id]; }).filter(Boolean);
    var latest = EVENTS.slice().sort(function (a, b) { return b.y - a.y; }).slice(0, 6);
    var relCount = 0;
    TOPICS.forEach(function (t) { relCount += t.related.length; });

    var html = "";
    html += '<section class="hero">';
    html += '<div class="eyebrow">موسوعة تفاعلية <b>·</b> علوم وتاريخ واختراعات وشخصيات</div>';
    html += "<h1>اكتشف <span>العالم</span> من جديد</h1>";
    html += '<p class="lead">كل موضوع هنا مربوط بغيره: اقرأ عن عالم أو اختراع، ثم امشِ على الخط الزمني أو تنقّل في شبكة العلاقات لترى كيف تتصل الأفكار ببعضها.</p>';
    html += '<div class="hero-search"><input id="hero-q" type="search" placeholder="جرّب: ابن الهيثم، الطباعة، DNA…" aria-label="بحث"></div>';
    html += '<div class="hero-actions">';
    html += '<button class="btn primary" id="random">' + icon("shuffle") + " اكتشاف عشوائي</button>";
    html += '<a class="btn" href="#/timeline">الخط الزمني</a>';
    html += '<a class="btn" href="#/graph">شبكة العلاقات</a>';
    html += "</div>";
    html += '<div class="stats">';
    html += '<div class="stat"><b>' + TOPICS.length + "</b><span>موضوعًا</span></div>";
    html += '<div class="stat"><b>' + EVENTS.length + "</b><span>حدثًا على الخط الزمني</span></div>";
    html += '<div class="stat"><b>' + CATEGORIES.length + "</b><span>أقسام</span></div>";
    html += '<div class="stat"><b>' + relCount + "</b><span>رابطًا بين الموضوعات</span></div>";
    html += "</div></section>";

    html += '<section class="block"><div class="sec-head"><h2>الأقسام</h2></div><div class="cats">';
    CATEGORIES.forEach(function (c) {
      html += '<a class="cat-card" data-cat="' + c.id + '" href="#/cat/' + c.id + '"><span class="ico">' + icon(c.id) + "</span><b>" +
        esc(c.name) + "</b><span>" + catCount(c.id) + " موضوعًا</span></a>";
    });
    html += "</div></section>";

    html += '<section class="block"><div class="sec-head"><h2>موضوعات مختارة</h2><a href="#/cat/person">كل الشخصيات ←</a></div><div class="grid">';
    featured.forEach(function (t) { html += topicCard(t); });
    html += "</div></section>";

    html += '<section class="block"><div class="sec-head"><h2>أحدث ما على الخط الزمني</h2><a href="#/timeline">الخط الزمني كاملًا ←</a></div><ul class="tl">';
    latest.forEach(function (e) { html += tlItem(e); });
    html += "</ul></section>";

    view.innerHTML = html;

    var heroQ = document.getElementById("hero-q");
    heroQ.addEventListener("input", function () { liveSuggest(heroQ, null); });
    heroQ.addEventListener("keydown", function (ev) {
      if (ev.key === "Enter" && heroQ.value.trim()) go("/search/" + encodeURIComponent(heroQ.value.trim()));
    });
    document.getElementById("random").addEventListener("click", function () {
      go("/topic/" + randomTopic().id);
    });
  }

  /* ---------------- صفحة الموضوع ---------------- */
  function renderTopic(id) {
    var t = BYID[id];
    if (!t) return renderMissing();
    var evs = topicEvents(id);
    var rel = t.related.map(function (r) { return BYID[r]; }).filter(Boolean);
    var siblings = TOPICS.filter(function (x) { return x.cat === t.cat && x.id !== t.id; });

    var html = "";
    html += '<div class="crumbs"><a href="#/">الرئيسية</a> <span>/</span> <a href="#/cat/' + t.cat + '">' +
      esc(CATS[t.cat].name) + "</a> <span>/</span> <span>" + esc(t.title) + "</span></div>";
    html += '<header class="topic-head"><h1>' + esc(t.title) + "</h1><div class=\"sub\">" + esc(t.sub) + "</div>";
    html += '<div class="topic-meta">' + catBadge(t.cat) + '<span class="year">' + esc(t.years) + "</span></div></header>";

    html += '<div class="topic-body"><div>';
    html += '<p class="lead">' + esc(t.summary) + "</p>";
    html += '<div class="prose">';
    t.body.forEach(function (p) { html += "<p>" + esc(p) + "</p>"; });
    html += "</div>";
    html += '<div class="tags">';
    t.tags.forEach(function (tag) {
      html += '<a class="tag" href="#/search/' + encodeURIComponent(tag) + '">' + esc(tag) + "</a>";
    });
    html += "</div>";

    if (evs.length) {
      html += '<section class="block"><div class="sec-head"><h2>على الخط الزمني</h2></div><ul class="tl">';
      evs.forEach(function (e) { html += tlItem(e); });
      html += "</ul></section>";
    }

    if (rel.length) {
      html += '<section class="block"><div class="sec-head"><h2>موضوعات مرتبطة</h2><a href="#/graph">شاهدها على الشبكة ←</a></div><div class="grid">';
      rel.forEach(function (r) { html += topicCard(r); });
      html += "</div></section>";
    }

    if (siblings.length) {
      html += '<section class="block"><div class="sec-head"><h2>أيضًا في ' + esc(CATS[t.cat].name) + "</h2></div><div class=\"grid\">";
      siblings.slice(0, 3).forEach(function (s) { html += topicCard(s); });
      html += "</div></section>";
    }

    html += '<div class="hero-actions" style="justify-content:flex-start;margin-top:26px">';
    html += '<button class="btn" id="random2">' + icon("shuffle") + " موضوع آخر</button>";
    html += '<a class="btn" href="#/cat/' + t.cat + '">كل ' + esc(CATS[t.cat].name) + "</a></div>";

    html += "</div><aside class=\"facts\"><h3>بطاقة سريعة</h3><dl>";
    t.facts.forEach(function (f) {
      html += '<div class="row"><dt>' + esc(f.k) + "</dt><dd>" + esc(f.v) + "</dd></div>";
    });
    html += "</dl></aside></div>";

    view.innerHTML = html;
    var r2 = document.getElementById("random2");
    if (r2) r2.addEventListener("click", function () { go("/topic/" + randomTopic().id); });
  }

  /* ---------------- قسم ---------------- */
  function renderCategory(id) {
    var c = CATS[id];
    if (!c) return renderMissing();
    var list = TOPICS.filter(function (t) { return t.cat === id; })
      .sort(function (a, b) { return a.sortYear - b.sortYear; });
    var html = "";
    html += '<div class="crumbs"><a href="#/">الرئيسية</a> <span>/</span> <span>' + esc(c.name) + "</span></div>";
    html += '<header class="topic-head"><h1><span class="h-ico" data-cat="' + c.id + '">' + icon(c.id) + "</span>" + esc(c.name) + "</h1>";
    html += '<div class="sub">' + list.length + " موضوعًا، مرتبة من الأقدم إلى الأحدث.</div></header>";
    html += '<div class="grid">';
    list.forEach(function (t) { html += topicCard(t); });
    html += "</div>";
    view.innerHTML = html;
  }

  /* ---------------- الخط الزمني ---------------- */
  var tlFilter = "all";

  function eraOf(y) {
    if (y < 0) return "قبل الميلاد";
    if (y < 1000) return "1 – 1000م";
    if (y < 1500) return "1001 – 1500م";
    if (y < 1800) return "1501 – 1800م";
    if (y < 1950) return "1801 – 1950م";
    return "بعد 1950م";
  }
  function evCats(e) {
    var s = {};
    e.topics.forEach(function (id) { if (BYID[id]) s[BYID[id].cat] = 1; });
    return Object.keys(s);
  }
  function tlItem(e) {
    var html = '<li><div class="ev"><span class="y">' + esc(e.label) + "</span><b>" + esc(e.title) + "</b>";
    html += "<p>" + esc(e.desc) + "</p>";
    if (e.topics.length) {
      html += '<div class="links">';
      e.topics.forEach(function (id) {
        if (BYID[id]) html += '<a href="#/topic/' + id + '">' + esc(BYID[id].title) + "</a>";
      });
      html += "</div>";
    }
    return html + "</div></li>";
  }
  function renderTimeline() {
    var evs = EVENTS.slice().sort(function (a, b) { return a.y - b.y; });
    if (tlFilter !== "all") {
      evs = evs.filter(function (e) { return evCats(e).indexOf(tlFilter) > -1; });
    }
    var html = '<div class="crumbs"><a href="#/">الرئيسية</a> <span>/</span> <span>الخط الزمني</span></div>';
    html += '<header class="topic-head"><h1>الخط الزمني</h1><div class="sub">' + evs.length +
      " حدثًا مرتبة بالتاريخ، من قبل الميلاد إلى اليوم. اضغط على أي حدث لتفتح موضوعه.</div></header>";
    html += '<div class="tl-filters">';
    html += '<button class="chip' + (tlFilter === "all" ? " on" : "") + '" data-filter="all">الكل</button>';
    CATEGORIES.forEach(function (c) {
      html += '<button class="chip' + (tlFilter === c.id ? " on" : "") + '" data-filter="' + c.id + '">' +
        icon(c.id) + " " + esc(c.name) + "</button>";
    });
    html += "</div>";

    var current = null;
    var open = false;
    evs.forEach(function (e) {
      var era = eraOf(e.y);
      if (era !== current) {
        if (open) html += "</ul>";
        html += '<div class="era">' + esc(era) + "</div><ul class=\"tl\">";
        current = era;
        open = true;
      }
      html += tlItem(e);
    });
    if (open) html += "</ul>";
    if (!evs.length) html += '<p class="muted">لا توجد أحداث في هذا القسم.</p>';
    view.innerHTML = html;
  }

  /* ---------------- شبكة العلاقات ---------------- */
  var graphCache = null;

  function buildGraph() {
    var nodes = TOPICS.map(function (t, i) { return { id: t.id, t: t, x: 0, y: 0, i: i }; });
    var byId = {};
    nodes.forEach(function (n) { byId[n.id] = n; });
    var edges = [];
    var seen = {};
    TOPICS.forEach(function (t) {
      t.related.forEach(function (r) {
        if (!byId[r]) return;
        var k = [t.id, r].sort().join("|");
        if (seen[k]) return;
        seen[k] = 1;
        edges.push([byId[t.id], byId[r]]);
      });
    });
    return { nodes: nodes, edges: edges };
  }

  function layoutGraph(g) {
    var W = 1000, H = 640;
    var order = CATEGORIES.map(function (c) { return c.id; });
    g.nodes.forEach(function (n, i) {
      var ci = Math.max(0, order.indexOf(n.t.cat));
      var ang = (i / g.nodes.length) * Math.PI * 2 + ci * 0.9;
      var rad = 250 - ci * 18;
      n.x = W / 2 + Math.cos(ang) * rad;
      n.y = H / 2 + Math.sin(ang) * rad;
    });
    for (var it = 0; it < 500; it++) {
      for (var a = 0; a < g.nodes.length; a++) {
        for (var b = a + 1; b < g.nodes.length; b++) {
          var A = g.nodes[a], B = g.nodes[b];
          var dx = B.x - A.x, dy = B.y - A.y;
          var d2 = dx * dx + dy * dy;
          if (d2 < 0.01) { dx = (Math.random() - 0.5); dy = (Math.random() - 0.5); d2 = 0.01; }
          var d = Math.sqrt(d2);
          var f = 3400 / d2;
          var fx = (dx / d) * f, fy = (dy / d) * f;
          A.x -= fx; A.y -= fy; B.x += fx; B.y += fy;
        }
      }
      g.edges.forEach(function (e) {
        var A = e[0], B = e[1];
        var dx = B.x - A.x, dy = B.y - A.y;
        var d = Math.hypot(dx, dy) || 1;
        var f = (d - 120) * 0.022;
        var fx = (dx / d) * f, fy = (dy / d) * f;
        A.x += fx; A.y += fy; B.x -= fx; B.y -= fy;
      });
      g.nodes.forEach(function (n) {
        n.x += (W / 2 - n.x) * 0.006;
        n.y += (H / 2 - n.y) * 0.006;
      });
    }
    var minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    g.nodes.forEach(function (n) {
      minX = Math.min(minX, n.x); maxX = Math.max(maxX, n.x);
      minY = Math.min(minY, n.y); maxY = Math.max(maxY, n.y);
    });
    var pad = 70;
    var sx = (W - pad * 2) / Math.max(1, maxX - minX);
    var sy = (H - pad * 2) / Math.max(1, maxY - minY);
    var s = Math.min(sx, sy);
    g.nodes.forEach(function (n) {
      n.x = pad + (n.x - minX) * s;
      n.y = pad + (n.y - minY) * s;
    });
    return g;
  }

  function renderGraph() {
    if (!graphCache) graphCache = layoutGraph(buildGraph());
    var g = graphCache;
    var html = '<div class="crumbs"><a href="#/">الرئيسية</a> <span>/</span> <span>شبكة العلاقات</span></div>';
    html += '<header class="topic-head"><h1>شبكة العلاقات</h1><div class="sub">كل نقطة موضوع، وكل خط يصل موضوعين مترابطين. اضغط على نقطة لتفتح موضوعها، واسحب أو استخدم الأزرار للتكبير والتحريك.</div></header>';
    html += '<div class="graph-wrap"><div class="graph-tools">' +
      '<button class="btn small" id="zin" aria-label="تكبير">+</button>' +
      '<button class="btn small" id="zout" aria-label="تصغير">−</button>' +
      '<button class="btn small" id="zreset">إعادة ضبط</button></div>';
    html += '<svg id="graph" viewBox="0 0 1000 640" preserveAspectRatio="xMidYMid meet" role="img" aria-label="شبكة علاقات الموضوعات">';
    html += '<g id="groot">';
    g.edges.forEach(function (e, i) {
      html += '<line class="edge" data-a="' + e[0].id + '" data-b="' + e[1].id + '" x1="' + e[0].x.toFixed(1) +
        '" y1="' + e[0].y.toFixed(1) + '" x2="' + e[1].x.toFixed(1) + '" y2="' + e[1].y.toFixed(1) + '"></line>';
    });
    g.nodes.forEach(function (n) {
      var c = CATS[n.t.cat] || { color: "#888" };
      var r = 8 + Math.min(6, n.t.related.length);
      html += '<g class="node" data-id="' + n.id + '" tabindex="0" role="link" aria-label="' + esc(n.t.title) + '">';
      html += '<circle cx="' + n.x.toFixed(1) + '" cy="' + n.y.toFixed(1) + '" r="' + r + '" fill="' + c.color + '"></circle>';
      html += '<text x="' + n.x.toFixed(1) + '" y="' + (n.y + r + 14).toFixed(1) + '" text-anchor="middle">' +
        esc(n.t.title.length > 20 ? n.t.title.slice(0, 19) + "…" : n.t.title) + "</text>";
      html += "</g>";
    });
    html += "</g></svg></div>";
    html += '<div class="legend">';
    CATEGORIES.forEach(function (c) {
      html += "<span><i style=\"background:" + c.color + "\"></i>" + esc(c.name) + "</span>";
    });
    html += "</div>";
    view.innerHTML = html;

    var svg = document.getElementById("graph");
    var groot = document.getElementById("groot");
    var vb = { x: 0, y: 0, w: 1000, h: 640 };
    function applyVB() { svg.setAttribute("viewBox", vb.x + " " + vb.y + " " + vb.w + " " + vb.h); }
    function zoom(f) {
      var cx = vb.x + vb.w / 2, cy = vb.y + vb.h / 2;
      vb.w = Math.max(240, Math.min(1600, vb.w * f));
      vb.h = vb.w * 0.64;
      vb.x = cx - vb.w / 2;
      vb.y = cy - vb.h / 2;
      applyVB();
    }
    document.getElementById("zin").addEventListener("click", function () { zoom(0.8); });
    document.getElementById("zout").addEventListener("click", function () { zoom(1.25); });
    document.getElementById("zreset").addEventListener("click", function () {
      vb = { x: 0, y: 0, w: 1000, h: 640 }; applyVB();
    });
    svg.addEventListener("wheel", function (ev) {
      ev.preventDefault();
      zoom(ev.deltaY > 0 ? 1.12 : 0.9);
    }, { passive: false });

    var drag = null;
    svg.addEventListener("pointerdown", function (ev) {
      drag = { x: ev.clientX, y: ev.clientY, vx: vb.x, vy: vb.y };
      svg.setPointerCapture(ev.pointerId);
    });
    svg.addEventListener("pointermove", function (ev) {
      if (!drag) return;
      var rect = svg.getBoundingClientRect();
      var kx = vb.w / rect.width, ky = vb.h / rect.height;
      vb.x = drag.vx - (ev.clientX - drag.x) * kx;
      vb.y = drag.vy - (ev.clientY - drag.y) * ky;
      applyVB();
    });
    svg.addEventListener("pointerup", function () { drag = null; });
    svg.addEventListener("pointercancel", function () { drag = null; });

    function openNode(id) { go("/topic/" + id); }
    groot.addEventListener("click", function (ev) {
      var n = ev.target.closest(".node");
      if (n) openNode(n.getAttribute("data-id"));
    });
    groot.addEventListener("keydown", function (ev) {
      var n = ev.target.closest(".node");
      if (n && (ev.key === "Enter" || ev.key === " ")) { ev.preventDefault(); openNode(n.getAttribute("data-id")); }
    });
    groot.addEventListener("mouseover", function (ev) {
      var n = ev.target.closest(".node");
      if (!n) return;
      var id = n.getAttribute("data-id");
      var near = {};
      near[id] = 1;
      var t = BYID[id];
      if (t) t.related.forEach(function (r) { near[r] = 1; });
      g.nodes.forEach(function (x) {
        var el = groot.querySelector('.node[data-id="' + x.id + '"]');
        if (el) el.classList.toggle("dim", !near[x.id]);
      });
      Array.prototype.forEach.call(groot.querySelectorAll(".edge"), function (ln) {
        var hot = ln.getAttribute("data-a") === id || ln.getAttribute("data-b") === id;
        ln.classList.toggle("hot", hot);
      });
    });
    groot.addEventListener("mouseout", function (ev) {
      if (ev.relatedTarget && ev.relatedTarget.closest && ev.relatedTarget.closest(".node")) return;
      Array.prototype.forEach.call(groot.querySelectorAll(".node"), function (el) { el.classList.remove("dim"); });
      Array.prototype.forEach.call(groot.querySelectorAll(".edge"), function (ln) { ln.classList.remove("hot"); });
    });
  }

  /* ---------------- نتائج البحث ---------------- */
  function renderSearch(q) {
    var topics = searchTopics(q);
    var evs = searchEvents(q);
    var html = '<div class="crumbs"><a href="#/">الرئيسية</a> <span>/</span> <span>بحث</span></div>';
    html += '<header class="search-head"><h1>نتائج: «' + esc(q) + "»</h1><p class=\"muted\">" +
      topics.length + " موضوعًا و" + evs.length + " حدثًا.</p></header>";
    if (!topics.length && !evs.length) {
      html += '<div class="about-card"><h2>لا نتائج</h2><p class="muted">جرّب كلمة أقصر أو اسمًا آخر. أمثلة: الضوء، طب، رياضيات، فضاء، نوبل.</p></div>';
    }
    topics.forEach(function (t) { html += '<a class="result" href="#/topic/' + t.id + '"><b>' + hl(t.title, q) +
      "</b>" + catBadge(t.cat) + "<p>" + hl(t.summary, q) + "</p></a>"; });
    if (evs.length) {
      html += '<section class="block"><div class="sec-head"><h2>أحداث مطابقة</h2></div><ul class="tl">';
      evs.forEach(function (e) { html += tlItem(e); });
      html += "</ul></section>";
    }
    view.innerHTML = html;
  }

  /* ---------------- حول ---------------- */
  function renderAbout() {
    var html = '<div class="crumbs"><a href="#/">الرئيسية</a> <span>/</span> <span>حول</span></div>';
    html += '<header class="topic-head"><h1>حول KIRA Discovery</h1><div class="sub">موسوعة تفاعلية صغيرة، مبنية لتُقرأ وتُستكشف لا لتُحفظ.</div></header>';
    html += '<div class="about-card"><h2>ما فيها</h2><ul>';
    html += "<li><b>" + TOPICS.length + " موضوعًا</b> في العلوم والتاريخ والاختراعات والشخصيات العلمية، كل موضوع بشرح وبطاقة حقائق سريعة.</li>";
    html += "<li><b>خط زمني</b> بـ" + EVENTS.length + " حدثًا من قبل الميلاد إلى اليوم، يمكن تصفيته بالقسم.</li>";
    html += "<li><b>شبكة علاقات</b> تربط الموضوعات ببعضها؛ اضغط على أي نقطة لتنتقل إلى موضوعها.</li>";
    html += "<li><b>بحث فوري</b> في العناوين والشروح والحقائق والكلمات المفتاحية.</li>";
    html += "</ul>";
    html += '<h2 style="margin-top:22px">عن المحتوى</h2><p class="muted">المحتوى ملخّص تعليمي من حقائق مستقرة ومعروفة في تاريخ العلم. التواريخ القديمة تقريبية، وبعض المسائل التاريخية (مثل نسبة كتب معينة إلى أصحابها) فيها خلاف بين الباحثين، وقد أُشير إلى ذلك في موضعه.</p>';
    html += '<h2 style="margin-top:22px">تقنيًا</h2><p class="muted">صفحة واحدة بلا خادم ولا قاعدة بيانات: كل المحتوى في ملفات JavaScript، والرسم بالـSVG، والبحث يعمل داخل المتصفح، ولا يُرسل أي شيء إلى أي مكان.</p>';
    html += "</div>";
    view.innerHTML = html;
  }

  function renderMissing() {
    view.innerHTML = '<div class="about-card" style="margin-top:40px"><h2>الصفحة غير موجودة</h2>' +
      '<p class="muted">الرابط الذي فتحته لا يشير إلى موضوع موجود.</p><p><a class="btn" href="#/">العودة للرئيسية</a></p></div>';
  }

  /* ---------------- البحث الحي ---------------- */
  function liveSuggest(input, box) {
    var target = box || suggest;
    var q = input.value.trim();
    if (!q) { target.hidden = true; target.innerHTML = ""; return; }
    var res = searchTopics(q).slice(0, 6);
    if (!res.length) {
      target.innerHTML = '<div class="empty">لا نتائج مطابقة</div>';
      target.hidden = false;
      return;
    }
    var html = "";
    res.forEach(function (t) {
      html += '<a href="#/topic/' + t.id + '"><b>' + hl(t.title, q) + "</b>" +
        '<span class="s-sub">' + esc(CATS[t.cat].name) + " · " + esc(t.years) + "</span></a>";
    });
    html += '<a href="#/search/' + encodeURIComponent(q) + '"><b>كل النتائج ←</b></a>';
    target.innerHTML = html;
    target.hidden = false;
  }

  qInput.addEventListener("input", function () { liveSuggest(qInput); });
  qInput.addEventListener("focus", function () { if (qInput.value.trim()) liveSuggest(qInput); });
  qInput.addEventListener("keydown", function (ev) {
    if (ev.key === "Enter" && qInput.value.trim()) {
      suggest.hidden = true;
      go("/search/" + encodeURIComponent(qInput.value.trim()));
      qInput.blur();
    }
    if (ev.key === "Escape") { suggest.hidden = true; qInput.blur(); }
  });
  document.addEventListener("click", function (ev) {
    if (!ev.target.closest(".searchbox")) suggest.hidden = true;
  });
  document.addEventListener("keydown", function (ev) {
    if (ev.key === "/" && document.activeElement !== qInput && !/input|textarea/i.test(document.activeElement.tagName)) {
      ev.preventDefault();
      qInput.focus();
    }
  });

  /* ---------------- فلتر الخط الزمني ---------------- */
  view.addEventListener("click", function (ev) {
    var chip = ev.target.closest("[data-filter]");
    if (chip) {
      tlFilter = chip.getAttribute("data-filter");
      renderTimeline();
    }
  });

  /* ---------------- الوضع الليلي/النهاري ---------------- */
  var themeBtn = document.getElementById("theme");
  function applyTheme(t) {
    document.documentElement.setAttribute("data-theme", t);
    themeBtn.innerHTML = t === "dark" ? icon("moon") : icon("sun");
    try { localStorage.setItem("kd-theme", t); } catch (e) {}
  }
  var saved = "dark";
  try { saved = localStorage.getItem("kd-theme") || "dark"; } catch (e) {}
  applyTheme(saved);
  themeBtn.addEventListener("click", function () {
    applyTheme(document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark");
  });

  /* ---------------- التوجيه ---------------- */
  function setNav(key) {
    Array.prototype.forEach.call(nav.querySelectorAll("a"), function (a) {
      a.classList.toggle("on", a.getAttribute("data-nav") === key);
    });
  }

  function route() {
    var hash = location.hash.replace(/^#/, "");
    var parts = hash.split("/").filter(Boolean);
    var head = parts[0] || "home";

    if (head === "topic" && parts[1]) {
      renderTopic(decodeURIComponent(parts[1])); setNav("");
    } else if (head === "cat" && parts[1]) {
      renderCategory(parts[1]); setNav("");
    } else if (head === "timeline") {
      renderTimeline(); setNav("timeline");
    } else if (head === "graph") {
      renderGraph(); setNav("graph");
    } else if (head === "search" && parts[1]) {
      renderSearch(decodeURIComponent(parts.slice(1).join("/"))); setNav("");
    } else if (head === "about") {
      renderAbout(); setNav("about");
    } else {
      renderHome(); setNav("home");
    }
    window.scrollTo(0, 0);
  }

  window.addEventListener("hashchange", route);
  route();
})();
