/*
 * Portfolio behaviour, no dependencies:
 *   1. Theme toggle (light/dark), remembered in localStorage.
 *   2. Language toggle (English LTR / Hebrew RTL). English lives in the HTML; Hebrew strings live here.
 *   3. Project filter chips (data-tags). Without JS every card shows.
 *   4. CV button appears only once assets/cv.pdf exists.
 *   5. Anonymous visit tracking to a serverless endpoint (off until TRACK_ENDPOINT is set).
 */
(function () {
  "use strict";

  /* Set this to the deployed Cloudflare Worker URL (see worker/README.md). Empty = tracking off. */
  var TRACK_ENDPOINT = "";

  var root = document.documentElement;
  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };

  /* ---------- 2. Hebrew strings (keys match data-i18n in index.html) ---------- */
  var HE = {
    skip: "דילוג לתוכן",
    navLabel: "ניווט בעמוד",
    navStack: "כלים",
    navProjects: "פרויקטים",
    navAbout: "עליי",
    navContact: "יצירת קשר",
    themeToDark: "מעבר לערכת צבעים כהה",
    themeToLight: "מעבר לערכת צבעים בהירה",
    cv: "הורדת קורות חיים",
    role: "מפתח תוכנה, AI ו-Web",
    lede: "אני בונה אפליקציות ווב שאפשר להשתמש בהם כבר היום, בעברית ובאנגלית.",
    meta: "בוגר תואר ראשון במדעי המחשב, מכון טכנולוגי חולון (HIT), 2026. נתניה.",
    contactCta: "יצירת קשר",
    latestLabel: "הפרויקט האחרון:",
    latestLink: "CyberQuest 14, קורס סייבר חינמי בעברית ב-14 ימים",
    projectsH: "פרויקטים",
    projectsIntro: "לרוב הפרויקטים יש סרטון הדגמה קצר. הסרטונים מתנגנים רק כשלוחצים על הפעלה.",
    filterLabel: "סינון פרויקטים",
    fAll: "הכל",
    fMobile: "מובייל",
    fData: "דאטה ו-ML",
    fSystems: "מערכות",
    live: "לאתר",
    code: "קוד",
    docs: "פוסטר ותיעוד",
    overview: "סקירת StyleMatch",
    notPublic: "הקוד עוד לא פומבי",
    videoLink: "סרטון",
    kLive: "באוויר, חינם",
    kEarly: "גישה מוקדמת",
    kPersonal: "גרסה עובדת, לשימוש אישי",
    kCapstone: "פרויקט גמר ב-HIT, עבודת צוות",
    vCyber: "סרטון הדגמה של CyberQuest 14",
    vGlow: "סרטון של StyleMatch AI, הגרסה הראשונה של GlowTone",
    vHall: "הפעלת סרטון ההדגמה של HallSense (יוטיוב)",
    vTz: "סרטון הדגמה של צמיחה",
    vAv: "סרטון הדגמה של הרכב האוטונומי",
    openCyber: "לקורס CyberQuest 14",
    tryGlow: "לנסות את GlowTone",
    pCyberProblem: "קורס בעברית ללימוד סייבר מאפס ב-14 ימים, למי שלא יודעים מאיפה להתחיל.",
    pCyberHow: "כל יום הוא שיעור של 5 דקות ושתי מעבדות שרצות בדפדפן, אחת תוקפת (Red Team) ואחת מגינה (Blue Team): 28 מעבדות, מבחן מסכם ותעודה. בלי תלויות ובלי Build, שום דבר לא נשלח לשרת, ועם כותרות אבטחה מחמירות.",
    pGlowProblem: "מתאים צבעי בגדים לגוון העור, עם אווטאר תלת-ממדי וציון התאמה לכל תלבושת.",
    pGlowHow: "הוא התחיל כ-StyleMatch AI בפייתון (בסרטון): הערכת תת-גוון העור, 12 עונות צבע, ציון מתוך 100 שכויל מול 44 תלבושות שדורגו ידנית, ועוזר סטיילינג AI שעונה רק מהעובדות של המנוע. משם הוא עבר ל-JavaScript, ועכשיו הוא פתוח בגישה מוקדמת חינמית.",
    pSqProblem: "חיפוש לפי מילות מפתח מפספס תשובות שמנוסחות אחרת מהשאלה.",
    pSqHow: "מנוע RAG וחיפוש סמנטי שנבנה מאפס בפייתון, בלי LangChain, על PDF, טבלאות, קוד וטקסט חופשי. embeddings של bge-m3 עם חלופה שעובדת בלי רשת, אחסון ב-Qdrant עם סינון לפי סוג מסמך ושפה, ומדדי שליפה שנבדקים מול סט שאלות מוכן, מחולק ל-dev ול-held-out. לצידו אפליקציית לימוד בעברית ב-Electron שעובדת אופליין.",
    pHallProblem: "צוותי תחזוקה בקמפוס צריכים לראות מה קורה בכל חדר, בזמן אמת.",
    pHallHow: "דשבורד Full Stack שמציג קריאות חיישנים חיות על תוכנית קומה, שומר היסטוריית שינויים לבדיקה מאוחרת, ומאפשר לצוות לנהל חדרים, חיישנים והרשאות משתמשים במקום אחד.",
    pTzProblem: "אתר דו-לשוני (עברית ואנגלית) ללימוד השקעות בלי לסכן כסף אמיתי.",
    pTzHow: "סימולטור מניות בכסף וירטואלי ומעבדת מסחר (שורט, פקודות שוק ולימיט, סטופ לוס) בקובץ HTML אחד. נבדק מול WCAG 2.1 AA עם axe-core בשתי השפות, עם 0 הפרות.",
    pAvTitle: "שליטה ברכב אוטונומי",
    pAvProblem: "רכב בסימולציה שצריך לשמור על נתיב, לעצור בתמרור עצור ולעקוף מכשול.",
    pAvHow: "שלוש שכבות: OpenCV מזהה את הנתיב ותמרורי עצור אדומים, מכונת מצבים (נסיעה, עצירה, עקיפה, חזרה) מחליטה מה לעשות, ובקר PID מהגה בצורה חלקה.",
    pFitProblem: "קל יותר להישאר בתנועה כשיש יעד, התקדמות שרואים וסיבה לחזור.",
    pFitHow: "אפליקציית Android עם מד צעדים מבוסס חיישן ויעד יומי, אימונים עם טיימר שנפתחים בלבבות שצוברים, אתגרים יומיים וגרף משקל שבועי. התחברות עם Google ו-Firebase Authentication, וכללי אבטחה ב-Firestore ששולטים בגישה לנתונים של כל משתמש.",
    pSfProblem: "לדעת מה יש במקרר, ובאיזו כמות.",
    pSfHow: "אפליקציית Flutter עם עדכונים בזמן אמת מ-Firestore והתחברות אנונימית. הנתונים של כל משתמש נשמרים בנפרד, תחת נתיב משלו.",
    courseH: "עבודות קורס",
    cDijkstra: "גרף ב-C עם אלגוריתם דייקסטרה למסלול הקצר ביותר",
    cTcp: "שרת ולקוח TCP ב-C++",
    cOmp: "DAXPY סדרתי ומקבילי עם OpenMP",
    cDjango: "אפליקציית ווב ב-Django עם חשבונות משתמשים",
    cThreads: "Threads, מאגרי תהליכונים ו-Executor מותאם ב-Java",
    cCowboy: "סימולציית קרב מונחית עצמים ב-C++",
    cHousing: "חיזוי מחירי דירות עם scikit-learn",
    stackH: "הכלים, עם הוכחה",
    stackIntro: "כל כלי מקושר לקובץ בפרויקט שמשתמש בו.",
    gLang: "שפות",
    gFw: "ספריות ו-Frameworks",
    gPractice: "פלטפורמות ושיטות עבודה",
    proofSmartQuery: "SmartQuery / pyproject.toml (הקוד עוד לא פומבי)",
    proofElectron: "אפליקציית Electron / package.json (הקוד עוד לא פומבי)",
    proofPytest: "SmartQuery / tests (הקוד עוד לא פומבי)",
    skA11y: "נגישות, WCAG 2.1 AA",
    skSec: "כותרות אבטחה לאתרים",
    skSockets: "TCP sockets",
    skThreads: "מקביליות ב-Java",
    alsoLabel: "כלים נוספים, בפרויקטים שהקוד שלהם לא פומבי:",
    aboutH: "עליי",
    about1: "קוראים לי מסנבט, ורוב האנשים קוראים לי מסי. אני בוגר תואר ראשון במדעי המחשב ממכון טכנולוגי חולון, ומחפש את התפקיד הראשון שלי כמפתח תוכנה.",
    about2: "מחוץ לקוד אני בחור יצירתי: אוהב לעסוק באמנות ובספורט, ותמיד לומד משהו חדש.",
    about3: "קורסים רלוונטיים: מבני נתונים, אלגוריתמים, מערכות הפעלה, אוטומטים ושפות פורמליות, חישוביות וסיבוכיות. עברית היא שפת האם שלי, והאנגלית שלי ברמה מקצועית.",
    contactH: "בואו נדבר",
    contactIntro: "מגייסים לתפקיד פיתוח ג'וניור? אשמח לשמוע מכם.",
    email: "מייל",
    privacy: "האתר רושם נתוני ביקור אנונימיים (מאיפה הגעתם, מדינה משוערת וסוג מכשיר) כדי להבין מאיפה מגיעים מבקרים. לא נשמרים עוגיות או כתובות IP. דפדפנים ששולחים Do Not Track לא נרשמים. סרטוני יוטיוב נטענים מיוטיוב רק כשלוחצים על הפעלה.",
    badge: "פתוח לתפקידי פיתוח ג'וניור",
    glanceH: "כדאי להתחיל כאן",
    pickCyber: "קורס סייבר חי עם 28 מעבדות בדפדפן",
    pickGlow: "התאמת צבעים לגוון העור, בגישה מוקדמת",
    pickSq: "מנוע חיפוש RAG שנבנה בלי LangChain",
    coreH: "כישורים מרכזיים",
    kLiveShort: "באוויר",
    kCourse: "פרויקט קורס",
    kPersonalApp: "אפליקציה אישית",
    sCyber: "קורס בעברית שמלמד סייבר מאפס ב-14 ימים.",
    cy1: "14 שיעורים יומיים, ולכל אחד מעבדת תקיפה ומעבדת הגנה: 28 מעבדות שרצות בדפדפן",
    cy2: "מבחן מסכם ותעודה, וההתקדמות נשמרת במכשיר",
    cy3: "בלי תלויות ובלי שרת, עם כותרות אבטחה מחמירות",
    sGlow: "מתאים צבעי בגדים לגוון העור, עם אווטאר תלת-ממדי וציון התאמה לכל תלבושת.",
    gl1: "התחיל כ-StyleMatch AI בפייתון וב-Streamlit (בסרטון), ונבנה מחדש ב-JavaScript",
    gl2: "ציון מתוך 100 לפי עשר בדיקות, מכויל מול 44 תלבושות שדורגו ידנית",
    gl3: "עוזר סטיילינג AI שעונה רק מהתוצאות של המנוע עצמו",
    sSq: "מנוע RAG וחיפוש סמנטי שנבנה מאפס, בלי LangChain.",
    sq1: "מחפש ב-PDF, טבלאות, קוד וטקסט חופשי לפי משמעות",
    sq2: "מאגר וקטורים ב-Qdrant עם סינון לפי סוג מסמך ושפה",
    sq3: "איכות השליפה נמדדת מול סט שאלות מוכן",
    sHall: "דשבורד בזמן אמת לצוותי התחזוקה בקמפוס.",
    hs1: "קריאות חיישנים חיות על תוכנית קומה, דרך WebSockets",
    hs2: "היסטוריית שינויים לבדיקה מאוחרת",
    hs3: "ניהול חדרים, חיישנים והרשאות משתמשים",
    sTz: "לומדים להשקיע בכסף וירטואלי, בעברית או באנגלית.",
    tz1: "סימולטור מניות ומעבדת מסחר: שורט, פקודות לימיט, סטופ לוס",
    tz2: "WCAG 2.1 AA, עם 0 הפרות axe-core בשתי השפות",
    sAv: "רכב בסימולציה ששומר על נתיב, עוצר בתמרור עצור ועוקף.",
    av1: "זיהוי נתיב ותמרורי עצור עם OpenCV",
    av2: "מכונת מצבים: נסיעה, עצירה, עקיפה, חזרה",
    av3: "היגוי עם בקר PID",
    sFit: "אפליקציית כושר ל-Android עם צעדים, אימונים ואתגרים יומיים.",
    ft1: "מד צעדים מבוסס חיישן עם יעד יומי",
    ft2: "התחברות עם Google, Firebase Auth וכללי אבטחה ב-Firestore",
    ft3: "גרפים שבועיים של התקדמות ומשקל",
    sSf: "אפליקציה לניהול מלאי המקרר בזמן אמת.",
    sf1: "עדכונים חיים דרך Firestore streams",
    sf2: "התחברות אנונימית, והנתונים של כל משתמש נשמרים בנפרד",
    splitLabel: "עליי ויצירת קשר",
    emailBtn: "שליחת מייל",
    cvShort: "קורות חיים (PDF)",
    closeLine: "בקורות החיים יש את הרשימה המלאה של הקורסים, הפרויקטים והתאריכים.",
    a11yLink: "הצהרת נגישות",
    linkOf: "{link}, {project}",
    title: "Masanbat Mulu, קורות חיים ותיק עבודות",
    filterShown: "מוצגים {n} פרויקטים"
  };

  /* English originals are read from the HTML once, so the page stays the single source for English copy. */
  var EN = { linkOf: "{link}, {project}", themeToDark: "Switch to dark theme", themeToLight: "Switch to light theme", title: document.title, filterShown: "Showing {n} projects" };
  var textNodes = Array.prototype.slice.call(document.querySelectorAll("[data-i18n]"));
  textNodes.forEach(function (el) { EN[el.getAttribute("data-i18n")] = el.textContent; });
  var attrNodes = Array.prototype.slice.call(document.querySelectorAll("[data-i18n-attr]"));
  attrNodes.forEach(function (el) {
    var parts = el.getAttribute("data-i18n-attr").split(":");
    if (!(parts[1] in EN)) EN[parts[1]] = el.getAttribute(parts[0]);
  });

  function lang() { return root.lang === "he" ? "he" : "en"; }
  function t(key) { var d = lang() === "he" ? HE : EN; return d[key] != null ? d[key] : EN[key]; }

  /* Applies the current language to every tagged element and flips the document direction. */
  function applyLang(l) {
    root.lang = l;
    root.dir = l === "he" ? "rtl" : "ltr";
    textNodes.forEach(function (el) { el.textContent = t(el.getAttribute("data-i18n")); });
    attrNodes.forEach(function (el) {
      var parts = el.getAttribute("data-i18n-attr").split(":");
      el.setAttribute(parts[0], t(parts[1]));
    });
    document.title = t("title");
    // The button always names the OTHER language, written in that language.
    var btn = document.getElementById("lang-toggle");
    document.getElementById("lang-label").textContent = l === "he" ? "English" : "עברית";
    btn.lang = l === "he" ? "en" : "he";
    updateThemeLabel();
    announceFilter();
    labelCardLinks();
  }

  /* Keep the hero exactly one screen tall under the sticky header, whatever its real height. */
  function setTopHeight() { var t = document.querySelector(".top"); if (t) document.documentElement.style.setProperty("--top-h", t.offsetHeight + "px"); }
  setTopHeight(); window.addEventListener("resize", setTopHeight);

  /* Short link texts like "Code" repeat on every card; give each one its project name for screen readers (WCAG 2.4.4). */
  function labelCardLinks() {
    document.querySelectorAll(".card").forEach(function (card) {
      var title = card.querySelector("h3");
      if (!title) return;
      card.querySelectorAll(".links a").forEach(function (a) {
        a.setAttribute("aria-label", t("linkOf").replace("{link}", a.textContent.trim()).replace("{project}", title.textContent.trim()));
      });
    });
  }

  document.getElementById("lang-toggle").addEventListener("click", function () {
    var next = lang() === "he" ? "en" : "he";
    store.set("lang", next);
    applyLang(next);
  });

  /* ---------- 1. Theme ---------- */
  function currentTheme() {
    // Dark is the default for everyone; light only when the visitor picked it.
    return root.dataset.theme === "light" ? "light" : "dark";
  }
  function updateThemeLabel() {
    var b = document.getElementById("theme-toggle");
    b.setAttribute("aria-label", t(currentTheme() === "dark" ? "themeToLight" : "themeToDark"));
  }
  document.getElementById("theme-toggle").addEventListener("click", function () {
    var next = currentTheme() === "dark" ? "light" : "dark";
    root.dataset.theme = next;
    store.set("theme", next);
    updateThemeLabel();
  });

  /* ---------- 3. Project filter ---------- */
  var filterBar = document.querySelector(".filters");
  var items = Array.prototype.slice.call(document.querySelectorAll(".card, .course li"));
  var activeFilter = "all";
  function announceFilter() {
    var n = document.querySelectorAll(".card:not([hidden])").length + document.querySelectorAll(".course li:not([hidden])").length;
    document.getElementById("filter-status").textContent = activeFilter === "all" ? "" : t("filterShown").replace("{n}", n);
  }
  if (filterBar) {
    filterBar.hidden = false; // only shown when JS can run it
    filterBar.addEventListener("click", function (e) {
      var chip = e.target.closest(".chip");
      if (!chip) return;
      activeFilter = chip.getAttribute("data-filter");
      filterBar.querySelectorAll(".chip").forEach(function (c) { c.setAttribute("aria-pressed", c === chip ? "true" : "false"); });
      items.forEach(function (el) {
        var tags = (el.getAttribute("data-tags") || "").split(" ");
        el.hidden = activeFilter !== "all" && tags.indexOf(activeFilter) === -1;
      });
      // Hide the "Coursework" heading when the filter leaves it with no rows.
      var anyCourse = document.querySelector(".course li:not([hidden])");
      document.querySelector(".sub-h").hidden = !anyCourse;
      announceFilter();
    });
  }

  /* ---------- 3b. YouTube: a thumbnail link until pressed, then a privacy-enhanced embed (no YouTube load before that). ---------- */
  document.querySelectorAll(".yt[data-yt]").forEach(function (box) {
    var link = box.querySelector(".yt-play");
    link.addEventListener("click", function (e) {
      e.preventDefault();
      var id = box.getAttribute("data-yt").replace(/[^A-Za-z0-9_-]/g, "");
      var f = document.createElement("iframe");
      f.src = "https://www.youtube-nocookie.com/embed/" + id + "?autoplay=1&rel=0";
      f.title = link.getAttribute("aria-label");
      f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
      f.allowFullscreen = true;
      f.referrerPolicy = "strict-origin-when-cross-origin";
      box.replaceChildren(f);
      f.focus();
    });
  });

  /* ---------- 4. CV button: show only when the file really exists (no dead download link). ---------- */
  fetch("assets/cv.pdf", { method: "HEAD", cache: "no-store" }).then(function (r) {
    if (r.ok) document.querySelectorAll("[data-cv]").forEach(function (el) { el.hidden = false; });
  }).catch(function () {});

  /* ---------- 5. Anonymous tracking ---------- */
  function setupTracking() {
    if (!TRACK_ENDPOINT || navigator.doNotTrack === "1" || window.doNotTrack === "1") return;
    var params = new URLSearchParams(location.search);
    var sid = null;
    try { sid = sessionStorage.getItem("sid"); if (!sid) { sid = Math.random().toString(36).slice(2, 12); sessionStorage.setItem("sid", sid); } } catch (e) { sid = "nosession"; }
    var refHost = "";
    try { refHost = document.referrer ? new URL(document.referrer).hostname : ""; } catch (e) {}
    var w = window.innerWidth, ua = navigator.userAgent;
    var device = /iPad|Tablet/i.test(ua) || (w >= 600 && w < 1024 && /Mobi|Android/i.test(ua)) ? "tablet" : (/Mobi|Android|iPhone/i.test(ua) || w < 600 ? "mobile" : "desktop");
    var base = {
      sid: sid,
      ref: (params.get("ref") || "").toLowerCase().slice(0, 32),
      utm_source: (params.get("utm_source") || "").slice(0, 48),
      utm_medium: (params.get("utm_medium") || "").slice(0, 48),
      utm_campaign: (params.get("utm_campaign") || "").slice(0, 48),
      referrer: refHost.slice(0, 96),
      device: device,
      lang: lang()
    };
    var seen = [], cv = false, summarySent = false;
    /* sendBeacon with text/plain avoids a CORS preflight and never blocks rendering. */
    function send(type, extra) {
      var payload = Object.assign({ type: type, ts: Date.now() }, base, extra || {});
      var body = new Blob([JSON.stringify(payload)], { type: "text/plain" });
      if (navigator.sendBeacon) navigator.sendBeacon(TRACK_ENDPOINT, body);
      else fetch(TRACK_ENDPOINT, { method: "POST", body: body, keepalive: true, mode: "no-cors" }).catch(function () {});
    }
    send("pageview");
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          var id = en.target.getAttribute("data-track");
          if (seen.indexOf(id) === -1) { seen.push(id); send("section_view", { section: id }); }
          io.unobserve(en.target);
        });
      }, { threshold: 0.35 });
      document.querySelectorAll("[data-track]").forEach(function (s) { io.observe(s); });
    }
    document.querySelectorAll("[data-cv]").forEach(function (a) {
      a.addEventListener("click", function () { cv = true; send("cv_download"); });
    });
    /* One summary per visit when the tab is hidden, so the phone alert says what was viewed. */
    document.addEventListener("visibilitychange", function () {
      if (document.visibilityState === "hidden" && !summarySent) { summarySent = true; send("summary", { sections: seen.join(","), cv: cv }); }
    });
  }

  applyLang(lang());
  setupTracking();
})();
