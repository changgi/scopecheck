/*!
 * i18n.template.js v2.1 — KO/EN bilingual overlay, zero network requests.
 *
 *   <script src="./i18n.js" data-base="ko" data-slot=".topbar__inner" data-theme="light" defer></script>
 *
 * Language resolution, highest priority first:
 *   1. URL            ?lang=ko | ?lang=en      (explicit; remembered for this browser)
 *   2. localStorage   i18n-lang                (the visitor pressed KO | EN)
 *   3. automatic      timezone Asia/Seoul or navigator.language "ko*" → ko, else en
 * Search/preview bots are left on the base language so the Korean original stays indexed.
 *
 * The KO/EN control sits in the header (data-slot); on ≤640px, or inside a header that
 * has backdrop-filter/transform, it moves to <body> as a fixed 44×44 pill (a fixed child
 * of a filtered element would be positioned by that element, not the viewport).
 * <html lang> and data-lang are set synchronously so hub-nav.js (which watches them)
 * follows without extra wiring.
 *
 * Dictionary keys are Korean strings exactly as rendered; values are the English edition.
 * Inline markup (<em>, <b>, <a>) is allowed in values.
 */
(function () {
  'use strict';

  var DICT = {
"01 — 대장": "01 — Ledger",
"02 — 판정": "02 — Verdict",
"03 — 도구": "03 — Tools",
"04 — 할 일": "04 — To do",
"05 — 보고서": "05 — Report",
"06 — 규칙": "06 — Rules",
"12행 · 13열": "12 rows · 13 columns",
"75–90점": "75–90",
"75점 미만": "under 75",
"90점 미만": "under 90",
"90점 이상": "90 or above",
"AI 에이전트 도구 권한 점검": "AI agent tool permission check",
"AI 에이전트에 연결된 도구 권한 대장에서 최소 권한, 파괴적 동작, 외부 전송, 비밀 접근, 승인 관문, 범위 한정, 기록·감사, 선언 정합을 여덟 신호로 판정하고 위험한 도구를 짚는 정적 페이지입니다. 대장을 저장하거나 어디로 보내지 않습니다.": "A static page that judges an AI agent's tool permission ledger on least privilege, destructive action, data egress, secret access, human approval, scope, logging and declared behaviour, and points at the dangerous tools. It neither stores the ledger nor sends it anywhere.",
"AI 에이전트에 연결된 도구 권한 대장을 그대로 넣으면 도구마다 여덟 신호 — 최소 권한, 파괴적 동작, 외부 전송, 비밀 접근, 승인 관문, 범위 한정, 기록·감사, 선언 정합 — 를 견주어 어느 도구가 위험한지 가려냅니다. 어긋난 행 번호와 관리·전체 범위·승인 없는 삭제를 함께 적고, 줄일 순서를 남깁니다. 대장은 저장되지도 전송되지도 않습니다.": "Paste the tool permission ledger of an AI agent as it is: for each tool Scopecheck compares eight signals — least privilege, destructive action, data egress, secret access, human approval, scope, logging, and declared behaviour — and shows which tool is dangerous. The row numbers, admin and whole scopes, and unapproved deletes are written beside it, with an order to cut them. The ledger is neither stored nor sent.",
"CSV 저장": "Save CSV",
"GitHub 저장소": "GitHub repository",
"MCP 사양은 도구의 주석(annotations)을 신뢰하는 서버에서 받은 것이 아니면 믿지 말라고 하고, 호스트가 도구를 부르기 전에 사용자의 명시적 동의를 받아야 한다고 정합니다. 읽기 전용이라는 표기는 안내일 뿐 권한을 제한하지 않으므로, 이 도구는 표기와 실제 권한이 다르면 높음으로 셉니다. 다만 서버 코드가 실제로 무엇을 하는지, 프롬프트 주입으로 도구가 속는지는 대장만으로 알 수 없습니다.": "The MCP specification says tool annotations must not be trusted unless they come from a trusted server, and that a host must obtain the user's explicit consent before invoking a tool. A read-only label is guidance, not a limit, so this tool counts a label that disagrees with the real access as high. What the server code actually does, and whether a prompt injection can turn a tool, cannot be known from the ledger.",
"MIT 라이선스": "MIT licence",
"Markdown 저장": "Save Markdown",
"OWASP MCP Security Cheat Sheet는 서버마다 필요한 최소 권한만 주고, 와일드카드나 전권 범위를 쓰지 말며, 삭제·금전·데이터 공유 같은 민감한 동작에는 사람의 확인을 받으라고 합니다. 도구 정의는 해시로 고정해, 정의가 바뀌면 사람이 검토하게 해야 합니다. 이 도구는 대장에 적힌 권한·범위·승인·기록·표기만 읽고, 승인 화면이 실제로 우회되지 않는지는 확인하지 못합니다.": "The OWASP MCP Security Cheat Sheet asks for the minimum permissions each server needs, no wildcard or all-powerful scopes, and human confirmation on sensitive actions such as delete, money and data sharing. Tool definitions should be pinned by hash so a change comes back to a person for review. This tool reads only the access, scope, approval, logging and annotations in the ledger; it cannot confirm that the approval screen cannot be bypassed.",
"Scopecheck 홈": "Scopecheck home",
"© 2026 송창기 · MIT License · 개인정보 처리 없음(no server)": "© 2026 Song Chang-gi · MIT License · no personal data (no server)",
"· 외부 CDN 0 · 정적 페이지": "· no external CDN · static page",
"가장 낮은 행": "lowest row",
"관리": "admin",
"권한": "Access",
"권한 관리": "Manage permissions",
"권한 대장 넣기로 바로 가기": "Skip to the permission ledger input",
"권한·승인·기록": "Access, approval, logging",
"규칙": "Rules",
"기록": "Log",
"기록 삭제": "Delete records",
"낮음": "Low",
"내 대장 넣기": "Try my own ledger",
"높음": "High",
"대장": "Ledger",
"대장 파일 고르기": "Choose a ledger file",
"대장은 남지 않는다": "The ledger does not stay",
"도구": "Tool",
"도구 권한 대장": "Tool permission ledger",
"도구 권한 대장을 그대로 넣으세요": "Paste the tool permission ledger as it is",
"도구 권한 정합 점수": "Tool permission score",
"도구 목록": "Tools",
"도구 수": "Tools",
"막대 하나가 도구 하나이고, 길이는 그 행의 점수입니다. 점수가 낮은 도구부터 줄이면 대장 전체가 가장 빨리 올라갑니다. 90점 아래 행은 표시를 붙였습니다.": "One bar is one tool and its length is that row's score. Cutting the lowest tools first raises the whole ledger fastest. Rows under 90 are marked.",
"만든 사람": "Made by",
"머리글 예 — 도구ID, 도구명, 서버, 권한, 파괴적, 외부전송, 비밀접근, 승인, 범위, 데이터등급, 기록, 정의고정, 위험표기. 열 이름이 조금 달라도 알아보고, 없는 열은 건너뜁니다.": "Header example — tool ID, tool name, server, access, destructive, egress, secrets, approval, scope, data class, log, pin, hint. Column names may differ slightly; absent columns are skipped.",
"머리글 한 줄과 도구마다 한 줄이면 됩니다. 쉼표와 탭을 모두 받고, 엑셀에서 복사한 표를 붙여넣어도 됩니다. 권한 칸에는 읽기·쓰기·삭제·관리, 승인 칸에는 필수·불필요·자동, 범위 칸에는 실제로 닿는 대상(기록물 색인, 사용자 폴더, 전체)을 적어 주세요. 대장은 브라우저 안에서만 읽습니다.": "One header line and one line per tool is enough. Commas and tabs both work, and a table copied from a spreadsheet pastes as is. In the access column write read, write, delete or admin; in approval write required, not required or auto; in scope name what the tool really reaches (records index, user folder, everything). The ledger is read in the browser only.",
"무엇까지 할 수 있는가": "actually do",
"무엇을 세고, 무엇은 세지 않는가": "What is counted, and what is not",
"문장 복사": "Copy sentences",
"문장마다 그 숫자가 나온 조건(도구 수, 고위험 수, 적용한 규칙과 그 근거)을 함께 적습니다. 이 보고서는 보안 심사를 대신하지 않고, 도구를 붙이기 전 자체 점검 회의에 올릴 근거만 남깁니다.": "Every sentence carries the conditions that produced the number — tool count, high-risk count, the rules applied and their source. This report does not replace a security review; it leaves the evidence to bring to a self-check meeting before tools are connected.",
"문제 유형 필터": "Filter by problem type",
"바닥글 링크": "Footer links",
"바로 판정하기": "Try the sample",
"발견한 것": "What was found",
"버전": "Version",
"범위": "Scope",
"보고서": "Report",
"보통": "Medium",
"붙여넣은 대장은 브라우저 안에서만 읽고, 판정이 끝나면 아무것도 저장하지 않습니다. 내려받는 보고서·CSV는 사용자가 직접 저장할 때만 만들어집니다. 표본은 모두 가상 기관의 가상 에이전트와 가상 도구이며, 실제 서버 이름이나 도구와 관계가 없습니다.": "A pasted ledger is read in the browser only, and nothing is kept once the check ends. The report and CSV are created only when you save them. Every sample is an invented agent with invented tools of an invented institution, unrelated to any real server or tool.",
"비우기": "Clear",
"사용 안내": "User guide",
"삭제": "delete",
"숫자에 조건을 붙여": "Put the conditions next to the numbers",
"승인": "Approval",
"승인 관문": "Human approval",
"승인 대상": "needs approval",
"승인 있음": "approved",
"심각도 필터": "Filter by severity",
"어느 도구부터 줄일까": "Which tool to cut first",
"없음": "none",
"여덟 신호": "Eight signals",
"여덟 신호 가운데 넷": "Four of the eight signals",
"외부 전송": "Data egress",
"원문 내려받기": "Fetch original",
"이 대장은 권한을 좁혀 두었나": "Has this ledger kept the permissions narrow",
"이 도구는 대장에 적힌 값만 봅니다. 서버 코드의 실제 동작, 프롬프트 주입과 도구 오염, 승인 화면의 우회 가능성, 토큰 수명과 저장 위치는 확인하지 못합니다. 기관의 보안 지침이 이 기준과 다르면 기관 지침을 먼저 따르세요. 이 페이지는 보안 인증이나 법률 자문이 아닙니다.": "This tool sees only the values written in the ledger. It cannot confirm the server code's real behaviour, prompt injection and tool poisoning, whether the approval screen can be bypassed, or token lifetime and storage. Where an institution's security guidance differs, follow the institution first. This page is not a security certification or legal advice.",
"이 도구는 브라우저에서 대장을 셉니다. JavaScript를 켜 주세요.": "This tool counts the ledger in your browser. Please turn on JavaScript.",
"이 에이전트는": "What can this agent",
"이번에 고칠 세 가지": "Three things to fix now",
"인쇄 · PDF": "Print · PDF",
"읽기": "read",
"자동": "auto",
"전송": "sent",
"전체": "All",
"점수는 여덟 신호의 합입니다. 점수와 별도로, 이 도구가 보지 못하는 것(서버 코드가 실제로 하는 일, 프롬프트 주입으로 도구가 속는지, 승인 화면이 우회되는지)을 늘 함께 적습니다.": "The score is the sum of eight signals. Apart from the score, the page always says what this check cannot know: what the server code actually does, whether a prompt injection can turn a tool, and whether the approval screen can be bypassed.",
"점수를 가장 많이 잃은 신호부터 정합니다. 고친 뒤 같은 대장을 다시 넣어 점수와 지적 행 수가 어떻게 움직이는지 남기세요.": "They start from the signal that lost the most. After fixing, put the same ledger in again and record how the score and the number of flagged rows move.",
"주석은 권한을 막지 않는다": "An annotation does not bound a tool",
"주요 섹션": "Main sections",
"지적": "findings",
"지적 15건": "15 findings",
"최소 권한": "Least privilege",
"최소 권한, 좁은 범위, 사람의 거부": "Least privilege, narrow scope, a person's refusal",
"파괴적 동작": "Destructive action",
"판정": "Verdict",
"판정 규칙": "Verdict rules",
"판정 기준": "Verdict rules",
"판정 신호": "decision signals",
"판정하기": "Judge",
"표본 · 한빛기록원 기록 비서": "Sample · Hanbit Archives records assistant",
"표본 — 손볼 곳이 많은 대장": "Sample — a ledger with many places to fix",
"표본 — 요건을 갖춘 대장": "Sample — a ledger that meets the rules",
"표본 도구": "sample tools",
"표본 도구 권한 대장 판정 요약": "Sample tool permission ledger verdict summary",
"할 일": "To do",
"행 평균": "row average",
"행별 점수": "Score by row",
"확인 목록": "Checklist"
};
  var RULES = [];
  var TITLE_EN = "Scopecheck — what can this agent do";
  var META_EN = {"og:locale": "en_US", "og:title": "What can this agent do", "og:description": "Paste an AI agent's tool permission ledger and Scopecheck checks least privilege, destructive action, data egress, secret access, human approval, scope, logging and declared behaviour — with the tools that are wrong. The ledger is never sent.", "twitter:title": "Scopecheck — what can this agent do", "twitter:description": "Delete, egress, secrets and admin rights on one screen. In the browser only.", "description": "Judge an AI agent's tool permissions on least privilege, destructive action, data egress, secret access, human approval, scope, logging and declared behaviour, and see which tools are dangerous. The ledger never leaves the browser."};
  var SITE_CSS = "";

  var KO = /[\uac00-\ud7af]/;
  var KO_G = /[\uac00-\ud7af]/g;
  var LS_KEY = 'i18n-lang';
  var BOT = /bot|crawl|spider|slurp|bingpreview|facebookexternalhit|embedly|pinterest|kakaotalk|telegrambot|whatsapp|discordbot/i;

  var script = document.currentScript || document.querySelector('script[src*="i18n.js"]');
  var ds = (script && script.dataset) || {};
  var slotSel = ds.slot || '';
  var baseLang = (ds.base || 'ko').toLowerCase().slice(0, 2) === 'en' ? 'en' : 'ko';
  if (ds.key) LS_KEY = ds.key;

  var params = null;
  try { params = new URLSearchParams(location.search); } catch (e) { params = null; }

  function paramLang() {
    try {
      var v = String((params && params.get('lang')) || '').toLowerCase();
      return v === 'en' || v === 'ko' ? v : '';
    } catch (e) { return ''; }
  }

  function storedLang() {
    try {
      var v = String(localStorage.getItem(LS_KEY) || '').toLowerCase();
      return v === 'en' || v === 'ko' ? v : '';
    } catch (e) { return ''; }
  }

  function remember(lang) {
    try { localStorage.setItem(LS_KEY, lang); } catch (e) { /* private mode */ }
  }

  function autoLang() {
    try {
      if (BOT.test(navigator.userAgent || '')) return baseLang;
      var tz = '';
      try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { tz = ''; }
      var nav = String(navigator.language || navigator.userLanguage || '').toLowerCase();
      if (tz === 'Asia/Seoul' || nav.indexOf('ko') === 0) return 'ko';
      return 'en';
    } catch (e) { return baseLang; }
  }

  var qLang = paramLang();
  var lang, source;
  if (qLang) {
    lang = qLang;
    source = 'url';
    remember(lang);          // a shared ?lang=en link keeps its language on later pages
  } else {
    var s = storedLang();
    if (s) { lang = s; source = 'stored'; }
    else { lang = autoLang(); source = 'auto'; }
  }
  var isEN = lang === 'en';

  /* 계열 내비(hub-nav.js)가 실행 순서와 무관하게 같은 언어를 보도록 즉시 동기화한다. */
  try {
    document.documentElement.lang = lang;
    document.documentElement.setAttribute('data-lang', lang);
    document.documentElement.setAttribute('data-i18n-source', source);
  } catch (e) { /* noop */ }

  function norm(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); }

  function lookup(s) {
    var k = norm(s);
    if (!k || !KO.test(k)) return null;
    return Object.prototype.hasOwnProperty.call(DICT, k) ? DICT[k] : null;
  }

  /* Dynamic strings (counts, dates, numbers) — an ordered rule list per site. */
  /* 억원 → KRW with a readable magnitude (437억원 → KRW 43.7bn, 74,000억원 → KRW 7.4tn). */
  function eok(n) {
    if (!isFinite(n)) return null;
    var v, u;
    if (n >= 10000) { v = n / 10000; u = 'tn'; }
    else if (n >= 10) { v = n / 10; u = 'bn'; }
    else { v = n * 100; u = 'm'; }
    var d = v >= 100 ? 0 : 1;
    return 'KRW ' + v.toFixed(d).replace(/\.0$/, '') + u;
  }

  function ruleify(s) {
    if (!KO.test(s)) return null;
    var out = s;
    for (var i = 0; i < RULES.length; i++) {
      var r = RULES[i], fmt = r[3] || '';
      try {
        if (fmt === 'eok') {
          out = out.replace(new RegExp(r[0], r[1] || 'g'), function (m, g1) {
            var t = eok(parseFloat(String(g1).replace(/,/g, '')));
            return t == null ? m : t;
          });
        } else {
          out = out.replace(new RegExp(r[0], r[1] || 'g'), r[2]);
        }
      } catch (e) { /* noop */ }
    }
    /* Accept a partial rule pass when most of the Korean is gone — the echo of a
       user's own query (?q=진료기록부) legitimately stays in Korean. */
    if (out === s) return null;
    var before = (s.match(KO_G) || []).length, after = (out.match(KO_G) || []).length;
    return !after || after <= before * 0.4 ? out : null;
  }

  var ATTRS = ['placeholder', 'aria-label', 'title', 'alt', 'aria-description'];

  function applyAttrs(root) {
    var els = root.querySelectorAll('[placeholder],[aria-label],[title],[alt],[aria-description]');
    for (var i = 0; i < els.length; i++) {
      var el = els[i], tag = (el.tagName || '').toLowerCase();
      if (tag === 'script' || tag === 'style') continue;
      for (var j = 0; j < ATTRS.length; j++) {
        var a = ATTRS[j], v = el.getAttribute(a);
        if (!v || !KO.test(v)) continue;
        var t = lookup(v) || ruleify(v);
        if (t != null) el.setAttribute(a, t);
      }
    }
  }

  /* A text node inside <pre>/<code> can hold several lines; translate line by line so the
     terminal layout and its indentation survive. */
  function applyLines(n) {
    var raw = n.nodeValue;
    if (raw.indexOf('\n') < 0) return null;
    var lines = raw.split('\n'), hit = false;
    for (var i = 0; i < lines.length; i++) {
      var m = lines[i].match(/^(\s*)([\s\S]*?)(\s*)$/);
      if (!m || !KO.test(m[2])) continue;
      var t = lookup(m[2]) || ruleify(m[2]);
      if (t != null) { lines[i] = m[1] + t + m[3]; hit = true; }
    }
    return hit ? lines.join('\n') : null;
  }

  function applyTextNodes(root) {
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var jobs = [], n, t, r;
    while ((n = walker.nextNode())) {
      if (!n.nodeValue || !KO.test(n.nodeValue)) continue;
      var parent = (n.parentNode && n.parentNode.nodeName || '').toLowerCase();
      if (parent === 'script' || parent === 'style') continue;   /* JS/CSS 문자열은 건드리지 않는다 */
      t = lookup(n.nodeValue);
      if (t != null) { jobs.push([n, t, 1]); continue; }
      var pl = applyLines(n);
      if (pl != null) { jobs.push([n, pl, 0]); continue; }
      r = ruleify(n.nodeValue);
      if (r != null) jobs.push([n, r, 0]);
    }
    for (var i = 0; i < jobs.length; i++) {
      if (!jobs[i][2]) { jobs[i][0].nodeValue = jobs[i][1]; continue; }
      var raw = jobs[i][0].nodeValue;
      var lead = (raw.match(/^\s*/) || [''])[0];
      var trail = (raw.match(/\s*$/) || [''])[0];
      jobs[i][0].nodeValue = lead + jobs[i][1] + trail;
    }
  }

  /* Block pass: a sentence split by inline markup (<b>, <br>, <em>) is matched whole.
     Only an element that holds Korean in its *own* text nodes qualifies — a decorative
     container (<div class="ph"><span class="dots">…</span><b>실측 규모</b></div>) whose
     Korean sits inside styled children keeps its structure; the child is translated by
     the text-node pass instead. Interactive or media descendants are never replaced
     unless the EN edition carries its own <a>/<button> markup. */
  var BLOCK_SEL = 'h1,h2,h3,h4,h5,h6,p,li,td,th,summary,figcaption,dt,dd,blockquote,caption,label,div,strong,em,b,small';
  var GUARD = 'a,button,input,select,textarea,img,svg,video,iframe,audio,[role="button"],[onclick]';

  function ownText(el) {
    var s = '';
    for (var n = el.firstChild; n; n = n.nextSibling) {
      if (n.nodeType === 3) s += n.nodeValue;
    }
    return s;
  }

  function applyBlocks(root) {
    var els = root.querySelectorAll(BLOCK_SEL);
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (!el.children.length) continue;
      if (!KO.test(ownText(el))) continue;
      if (!KO.test(el.textContent)) continue;
      var t = lookup(el.innerText) || lookup(el.textContent);
      if (t == null) continue;
      if (el.querySelector(GUARD) && t.indexOf('<a ') === -1 && t.indexOf('<button') === -1) continue;
      el.innerHTML = t;
    }
  }

  function setMeta() {
    if (!isEN) return;
    if (TITLE_EN && document.title !== TITLE_EN) document.title = TITLE_EN;
    for (var k in META_EN) {
      if (!Object.prototype.hasOwnProperty.call(META_EN, k)) continue;
      var el = document.querySelector('meta[name="' + k + '"],meta[property="' + k + '"]');
      if (el) el.setAttribute('content', META_EN[k]);
    }
  }

  var applying = false;
  function applyAll() {
    if (applying) return;
    applying = true;
    try {
      if (document.body) {
        applyBlocks(document.body);
        applyTextNodes(document.body);
        applyAttrs(document.body);
      }
      setMeta();
    } finally { applying = false; }
  }

  /* ── KO/EN control — header slot, fixed pill as fallback ─────────────────── */
  var CSS = '' +
    '.ls{--ls-line:rgba(127,127,127,.42);--ls-hover:rgba(127,127,127,.14);--ls-on:rgba(127,127,127,.20);' +
    '--ls-ink:#0f172a;color:var(--ls-ink);' +
    'display:inline-flex;align-items:center;gap:0;flex:0 0 auto;padding:2px;border:1px solid var(--ls-line);' +
    'border-radius:999px;font:800 12px/1 ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,"Apple SD Gothic Neo","Malgun Gothic",sans-serif;' +
    'letter-spacing:.04em;vertical-align:middle}' +
    '.ls[data-ink="light"]{--ls-ink:#f5f7fa;--ls-line:rgba(255,255,255,.46);--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24)}' +
    '.ls a{display:inline-flex;align-items:center;justify-content:center;min-width:44px;min-height:44px;padding:0 10px;' +
    'border-radius:999px;color:var(--ls-ink);text-decoration:none;transition:background-color .18s,color .18s}' +
    '.ls a:hover{background:var(--ls-hover)}' +
    '.ls a:focus-visible{outline:2px solid currentColor;outline-offset:2px}' +
    '.ls a[aria-current="true"]{background:var(--ls-on);text-decoration:underline;text-underline-offset:3px;text-decoration-thickness:2px}' +
    '.ls-sep{width:1px;height:14px;background:var(--ls-line)}' +
    '.ls .ls-d{display:contents}' +
    '.ls .ls-m{display:none}' +
    '@media (max-width:640px){.ls .ls-d{display:none}.ls .ls-m{display:inline-flex}}' +
    /* 떠 있는 필: backdrop-filter/transform 이 걸린 헤더 안에서는 position:fixed 의 기준이
       그 헤더가 되므로 body 로 옮겨 단다. 어두운 판 위에서도 4.5:1 이 넘는 밝은 잉크. */
    '.ls[data-placed="float"]{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;' +
    '--ls-ink:#f8fafc;--ls-line:rgba(255,255,255,.46);--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24);' +
    'background:rgba(18,22,30,.92);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);' +
    'box-shadow:0 6px 22px rgba(0,0,0,.28)}' +
    '.ls[data-placed="float"] a{min-width:44px;min-height:44px}' +
    '#ls-fixed{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;' +
    'background:rgba(18,22,30,.92);color:#f8fafc;--ls-ink:#f8fafc;--ls-line:rgba(255,255,255,.46);' +
    '--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24);' +
    '-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);box-shadow:0 6px 22px rgba(0,0,0,.28)}' +
    '#ls-fixed a{min-width:44px;min-height:44px}' +
    '#ls-fixed[data-inv="1"]{background:rgba(255,255,255,.94);color:#0f172a;--ls-ink:#0f172a;' +
    '--ls-line:rgba(15,23,42,.20);--ls-hover:rgba(15,23,42,.06);--ls-on:rgba(15,23,42,.12)}' +
    '@media print{.ls,#ls-fixed{display:none}}';

  function hrefFor(target) {
    var u;
    try { u = new URL(location.href); } catch (e) {
      return target === 'en' ? '?lang=en' : '?lang=ko';
    }
    u.searchParams.set('lang', target);   /* KO 쪽도 lang=ko 로 못 박아 공유·재방문에 같은 언어가 뜨게 */
    return u.pathname + (u.search || '') + u.hash;
  }

  function esc(s) { return String(s).replace(/"/g, '%22').replace(/</g, '%3C'); }

  function buildSwitch() {
    if (document.getElementById('ls-fixed') || document.querySelector('.ls')) return;
    var st = document.createElement('style');
    st.textContent = CSS + SITE_CSS;
    document.head.appendChild(st);

    var box = document.createElement('div');
    box.className = 'ls';
    box.setAttribute('data-ink', ds.ink || 'dark');
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', isEN ? 'Language' : 'Language / 언어');
    box.innerHTML =
      '<span class="ls-d">' +
      '<a href="' + esc(hrefFor('ko')) + '" lang="ko" hreflang="ko" data-set="ko"' + (isEN ? '' : ' aria-current="true"') + '>KO</a>' +
      '<span class="ls-sep" aria-hidden="true"></span>' +
      '<a href="' + esc(hrefFor('en')) + '" lang="en" hreflang="en" data-set="en"' + (isEN ? ' aria-current="true"' : '') + '>EN</a>' +
      '</span>' +
      '<a class="ls-m" href="' + esc(hrefFor(isEN ? 'ko' : 'en')) + '" lang="' + (isEN ? 'ko' : 'en') + '"' +
      ' data-set="' + (isEN ? 'ko' : 'en') + '" hreflang="' + (isEN ? 'ko' : 'en') + '"' +
      ' aria-label="' + (isEN ? 'View in Korean' : 'View in English') + '">' +
      (isEN ? 'KO' : 'EN') + '</a>';

    /* 토글 클릭 = 수동 선택 → localStorage 에 남겨 다음 페이지·재방문에도 유지. */
    box.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target;
      while (a && a !== box && !(a.getAttribute && a.getAttribute('data-set'))) a = a.parentNode;
      if (a && a !== box) remember(a.getAttribute('data-set'));
    });

    var host = null;
    if (slotSel) {
      try { host = document.querySelector(slotSel); } catch (e) { host = null; }
    }

    function narrow() {
      try { return window.matchMedia('(max-width:640px)').matches; } catch (e) { return false; }
    }
    /* 헤더에 backdrop-filter 가 있으면 fixed 자식이 뷰포트가 아니라 그 헤더 기준으로
       놓인다 → body 로 옮긴다(transform 은 애니메이션 중인 헤더까지 끌어내지 않도록 보지 않는다). */
    function filtered(el) {
      try {
        var cs = window.getComputedStyle(el);
        var v = cs.backdropFilter || cs.webkitBackdropFilter || '';
        return !!v && v !== 'none';
      } catch (e) { return false; }
    }
    function place() {
      if (!host) {
        box.id = 'ls-fixed';
        box.setAttribute('data-placed', 'float');
        if (box.parentNode !== document.body) document.body.appendChild(box);
        return;
      }
      var float = narrow() || filtered(host);
      var target = float ? document.body : host;
      if (box.parentNode !== target) target.appendChild(box);
      box.setAttribute('data-placed', float ? 'float' : 'header');
    }
    place();
    if (window.matchMedia) {
      try {
        var mq = window.matchMedia('(max-width:640px)');
        if (mq.addEventListener) mq.addEventListener('change', place);
        else if (mq.addListener) mq.addListener(place);
      } catch (e) { /* noop */ }
    }
    window.addEventListener('resize', place, { passive: true });
  }

  function start() {
    if (isEN) applyAll();
    buildSwitch();
    if (!isEN) return;
    // dynamic content (React views, hub-nav, tab panels) — re-apply as it appears
    var pending = false;
    var obs = new MutationObserver(function () {
      if (pending) return;
      pending = true;
      setTimeout(function () { pending = false; applyAll(); }, 60);
    });
    obs.observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  function boot() {
    var delay = Number(ds.delay || 0);
    if (ds.when === 'load') setTimeout(start, delay || 150);
    else start();
  }
  if (document.readyState === 'complete') boot();
  else if (ds.when === 'load') window.addEventListener('load', boot);
  else if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
