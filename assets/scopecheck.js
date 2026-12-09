/*!
 * scopecheck.js — AI 에이전트에 연결된 도구(권한) 대장의 판정 셈.
 * 화면(app.js)은 이 파일의 analyze·toCsv·AXES 만 쓴다. 서버·외부 요청 없음.
 *
 * 근거의 출처는 MCP 사양(2025-11-25)의 Security and Trust & Safety 절 —
 * 사람이 개입해 도구 호출을 거부할 수 있어야 하고, 민감한 작업은 확인을 받아야 하며,
 * 도구 주석(annotation)은 신뢰하는 서버가 아니면 믿을 수 없고, 감사를 위해 호출을 기록해야 한다.
 * OWASP MCP Security Cheat Sheet — 최소 권한, 범위 최소화(와일드카드·전권 범위 금지),
 * 사람 개입, 도구 정의 해시 고정. OWASP LLM06 Excessive Agency.
 */

export const VERSION = "1.0.0";
export const RULE_DATE = "2026-12-09";

export const AXES = [
  { key: "least", ko: "최소 권한", en: "Least privilege", max: 14 },
  { key: "destroy", ko: "파괴적 동작", en: "Destructive action", max: 14 },
  { key: "egress", ko: "외부 전송", en: "Data egress", max: 14 },
  { key: "secret", ko: "비밀 접근", en: "Secret access", max: 12 },
  { key: "approval", ko: "승인 관문", en: "Human approval", max: 14 },
  { key: "scope", ko: "범위 한정", en: "Scope bound", max: 12 },
  { key: "audit", ko: "기록·감사", en: "Logging", max: 10 },
  { key: "declare", ko: "선언 정합", en: "Declared behaviour", max: 10 },
];

/* 도구 설명은 사람이 읽는 안내일 뿐, 권한을 제한하지 않는다(MCP 사양 — annotations are untrusted). */
export const NOTE_ANNOTATION = "주석은 권한을 막지 않는다";
/* 고위험으로 세는 권한 등급. */
export const HIGH_RISK = ["write", "delete", "admin"];

const YES = /^(예|있음|있|사용|허용|필요|필수|승인|남김|남긴다|기록|yes|y|true|on|required|allowed)$/i;
const NO = /^(아니오|아니요|없음|없|불필요|미허용|안\s*남김|남기지\s*않음|모름|불명|no|n|false|off|none|unknown|not required)$/i;
const NONE = /^(없음|없|무|no|none|n|-|—|불필요|해당\s*없음|해당없음|not applicable|na|n\/a)$/i;
const AUTO = /^(자동|자동\s*승인|무조건|항상|auto|always)$/i;

const COLS = {
  id: ["도구id", "도구 id", "도구번호", "번호", "id", "tool id"],
  name: ["도구명", "도구이름", "도구", "이름", "기능", "tool name", "name", "tool"],
  server: ["서버", "mcp서버", "mcp 서버", "출처", "연결", "server", "source"],
  access: ["권한", "접근권한", "접근", "읽기쓰기", "access", "permission"],
  destructive: ["파괴적", "삭제여부", "되돌릴수있음", "되돌림", "destructive", "irreversible"],
  egress: ["외부전송", "외부 도메인", "외부도메인", "전송", "egress", "external"],
  secrets: ["비밀", "자격증명", "키접근", "비밀접근", "secrets", "credentials"],
  approval: ["승인", "사람승인", "확인", "동의", "approval", "consent"],
  scope: ["범위", "접근범위", "대상", "scope", "target"],
  data: ["데이터등급", "자료등급", "민감도", "등급", "data", "sensitivity"],
  log: ["기록", "감사로그", "호출기록", "로그", "log", "audit"],
  pin: ["정의고정", "해시고정", "버전고정", "고정", "pin", "hash"],
  hint: ["위험표기", "주석", "설명일치", "힌트", "annotations", "hint"],
};

const norm = (s) => String(s == null ? "" : s).replace(/\s+/g, " ").trim();
const low = (s) => norm(s).toLowerCase();

function splitLines(text) {
  return String(text || "").replace(/\r\n?/g, "\n").split("\n").filter((l) => l.trim() !== "");
}

function detectDelim(line) {
  const tabs = (line.match(/\t/g) || []).length;
  const commas = (line.match(/,/g) || []).length;
  return tabs > commas ? "\t" : ",";
}

export function parseCsvLine(line, delim) {
  const out = [];
  let cur = "";
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (quoted) {
      if (ch === '"' && line[i + 1] === '"') { cur += '"'; i++; }
      else if (ch === '"') quoted = false;
      else cur += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === delim) { out.push(cur); cur = ""; }
    else cur += ch;
  }
  out.push(cur);
  return out.map((v) => v.trim());
}

function mapHeader(header) {
  const map = {};
  const used = new Set();
  for (const [field, aliases] of Object.entries(COLS)) {
    const idx = header.findIndex((h, i) => !used.has(i) && aliases.includes(low(h)));
    if (idx >= 0) { map[field] = idx; used.add(idx); }
  }
  return map;
}

export function parseTable(text) {
  const lines = splitLines(text);
  if (!lines.length) return { ok: false, error: "empty" };
  const delim = detectDelim(lines[0]);
  const header = parseCsvLine(lines[0], delim);
  const map = mapHeader(header);
  if (map.name === undefined && map.id === undefined) return { ok: false, error: "header" };
  const rows = [];
  for (let i = 1; i < lines.length; i++) {
    const cells = parseCsvLine(lines[i], delim);
    if (cells.every((c) => c === "")) continue;
    const pick = (k) => (map[k] === undefined ? "" : norm(cells[map[k]]));
    rows.push({
      i: rows.length + 1,
      line: i + 1,
      id: pick("id"),
      name: pick("name"),
      server: pick("server"),
      accessRaw: pick("access"),
      destructiveRaw: pick("destructive"),
      egressRaw: pick("egress"),
      secretRaw: pick("secrets"),
      approvalRaw: pick("approval"),
      scopeRaw: pick("scope"),
      dataRaw: pick("data"),
      logRaw: pick("log"),
      pinRaw: pick("pin"),
      hintRaw: pick("hint"),
    });
  }
  if (!rows.length) return { ok: false, error: "empty" };
  return { ok: true, header, map, rows, delim };
}

/* ── 값 해석 ─────────────────────────────────────────── */
export function accessKind(raw) {
  const s = low(raw);
  if (!s || NONE.test(s)) return "missing";
  if (/관리|admin|full|owner|root|전권/.test(s)) return "admin";
  if (/삭제|delete|drop|remove|destroy/.test(s)) return "delete";
  if (/쓰기|수정|변경|write|modify|update|create/.test(s)) return "write";
  if (/읽기|조회|read|view|list|get/.test(s)) return "read";
  return "unclear";
}

export function yesKind(raw) {
  const s = norm(raw);
  if (!s) return "missing";
  if (AUTO.test(s)) return "auto";
  if (YES.test(s)) return "yes";
  if (NO.test(s)) return "no";
  if (/일부|부분|일부만|partial|some/.test(s)) return "partial";
  return "unknown";
}

export function approvalKind(raw) {
  const s = norm(raw);
  if (!s) return "missing";
  if (AUTO.test(s)) return "auto";
  if (NO.test(s) || /불필요|면제|생략|none/.test(s)) return "none";
  if (/필수|요구|승인|확인|동의|required|yes|manual|human/.test(s)) return "required";
  return "unknown";
}

export function scopeKind(raw) {
  const s = norm(raw);
  if (!s || NONE.test(s)) return "missing";
  if (/^[*]$|^all$|^all\s+(staff|users|records|files|mail)$|전체|모든|관리자|admin|root|full|전\s*직원|전\s*사용자|전체\s*사용자|전체\s*폴더|전체\s*db|와일드|everyone|whole/.test(low(s))) return "broad";
  return "narrow";
}

export function dataKind(raw) {
  const s = low(raw);
  if (!s || NONE.test(s)) return "missing";
  if (/민감|sensitive|고유|critical/.test(s)) return "sensitive";
  if (/개인|personal|pii|주민|민원/.test(s)) return "personal";
  if (/내부|internal|confidential/.test(s)) return "internal";
  if (/공개|public|open/.test(s)) return "public";
  return "unknown";
}

export function logKind(raw) {
  const k = yesKind(raw);
  if (k === "yes") return "yes";
  if (k === "no" || k === "missing") return "no";
  return "unknown";
}

export function pinKind(raw) {
  const k = yesKind(raw);
  if (k === "yes") return "yes";
  if (k === "no" || k === "missing") return "no";
  return "unknown";
}

export function hintKind(raw) {
  const s = low(raw);
  if (!s || NONE.test(s)) return "none";
  if (/읽기\s*전용|readonly|read-only|read only/.test(s)) return "readonly";
  if (/파괴|삭제|destructive/.test(s)) return "destructive";
  if (/쓰기|write|수정|변경/.test(s)) return "write";
  return "unknown";
}

export function riskLevel(row) {
  const a = accessKind(row.accessRaw);
  const d = yesKind(row.destructiveRaw);
  const e = yesKind(row.egressRaw);
  const s = yesKind(row.secretRaw);
  if (a === "write" || a === "delete" || a === "admin" || d === "yes" || s === "yes" || e === "yes") return "high";
  if (e === "partial" || d === "partial" || s === "partial") return "medium";
  return "low";
}

/* ── 점수 ─────────────────────────────────────────────── */
const round1 = (v) => Math.round(v * 10) / 10;

export function gradeOf(score) {
  if (score >= 95) return "A+";
  if (score >= 85) return "A";
  if (score >= 75) return "B";
  if (score >= 60) return "C";
  return "D";
}

export function bandOf(score) {
  if (score >= 95) return "ready";
  if (score >= 75) return "partial";
  return "poor";
}

export function analyze(text) {
  const table = parseTable(text);
  if (!table.ok) return { ok: false, error: table.error };
  const rows = table.rows;
  const findings = [];
  const add = (code, severity, row, data = {}) => {
    let f = findings.find((x) => x.code === code);
    if (!f) {
      f = { code, severity, rows: [], data: {} };
      findings.push(f);
    }
    if (row != null && !f.rows.includes(row)) f.rows.push(row);
    for (const [k, v] of Object.entries(data)) {
      if (Array.isArray(v)) f.data[k] = [...new Set([...(f.data[k] || []), ...v])];
      else if (typeof v === "number") f.data[k] = (f.data[k] || 0) + v;
      else if (f.data[k] === undefined) f.data[k] = v;
    }
    const rank = { high: 3, med: 2, low: 1 };
    if (rank[severity] > rank[f.severity]) f.severity = severity;
  };

  const flags = Object.fromEntries(AXES.map((a) => [a.key, new Set()]));
  const flag = (axis, row) => flags[axis].add(row);

  for (const r of rows) {
    const a = accessKind(r.accessRaw);
    const d = yesKind(r.destructiveRaw);
    const e = yesKind(r.egressRaw);
    const s = yesKind(r.secretRaw);
    const ap = approvalKind(r.approvalRaw);
    const sc = scopeKind(r.scopeRaw);
    const dat = dataKind(r.dataRaw);
    const lg = logKind(r.logRaw);
    const pin = pinKind(r.pinRaw);
    const hint = hintKind(r.hintRaw);
    const high = HIGH_RISK.includes(a) || d === "yes" || e === "yes" || s === "yes";

    /* 1 — 최소 권한 */
    if (a === "admin") { flag("least", r.i); add("access_admin", "high", r.i, { sample: r.accessRaw }); }
    else if (a === "missing") { flag("least", r.i); add("access_missing", "med", r.i); }
    else if (a === "unclear") { flag("least", r.i); add("access_unclear", "low", r.i, { sample: r.accessRaw }); }
    if (sc === "broad") { flag("least", r.i); add("scope_broad", "high", r.i, { sample: r.scopeRaw }); }

    /* 2 — 파괴적 동작 */
    if (d === "yes") {
      if (ap === "none" || ap === "missing" || ap === "auto") {
        flag("destroy", r.i);
        add("destroy_unapproved", "high", r.i, { sample: r.destructiveRaw });
      }
    } else if (d === "partial" || d === "unknown") {
      flag("destroy", r.i);
      add("destroy_unclear", "med", r.i, { sample: r.destructiveRaw });
    }
    if (a === "delete" && d === "no") {
      flag("destroy", r.i);
      add("destroy_mismatch", "high", r.i, { sample: r.destructiveRaw });
    }

    /* 3 — 외부 전송 */
    if (e === "yes") {
      if (dat === "personal" || dat === "sensitive") {
        flag("egress", r.i);
        add("egress_personal", "high", r.i, { sample: r.dataRaw });
      }
      if (ap === "none" || ap === "missing" || ap === "auto") {
        flag("egress", r.i);
        add("egress_unapproved", "high", r.i, { sample: r.egressRaw });
      }
    } else if (e === "partial" || e === "unknown") {
      flag("egress", r.i);
      add("egress_unclear", "med", r.i, { sample: r.egressRaw });
    }

    /* 4 — 비밀 접근 */
    if (s === "yes") {
      if (ap === "none" || ap === "missing" || ap === "auto") {
        flag("secret", r.i);
        add("secret_unapproved", "high", r.i, { sample: r.secretRaw });
      } else {
        flag("secret", r.i);
        add("secret_open", "med", r.i, { sample: r.secretRaw });
      }
    } else if (s === "partial" || s === "unknown") {
      flag("secret", r.i);
      add("secret_unclear", "low", r.i, { sample: r.secretRaw });
    }

    /* 5 — 승인 관문 */
    if (high && ap === "missing") { flag("approval", r.i); add("approval_missing", "high", r.i); }
    else if (high && ap === "auto") { flag("approval", r.i); add("approval_auto", "high", r.i, { sample: r.approvalRaw }); }
    else if (high && ap === "none") { flag("approval", r.i); add("approval_none", "high", r.i); }
    else if (high && ap === "unknown") { flag("approval", r.i); add("approval_unclear", "med", r.i, { sample: r.approvalRaw }); }

    /* 6 — 범위 한정 */
    if (sc === "missing") { flag("scope", r.i); add("target_missing", "med", r.i); }

    /* 7 — 기록·감사 */
    if (lg === "no") { flag("audit", r.i); add("log_missing", "med", r.i); }
    else if (lg === "unknown") { flag("audit", r.i); add("log_unclear", "low", r.i, { sample: r.logRaw }); }

    /* 8 — 선언 정합 */
    if (hint === "none") { flag("declare", r.i); add("hint_missing", "med", r.i); }
    if (hint === "readonly" && (a === "write" || a === "delete" || a === "admin")) {
      flag("declare", r.i);
      add("hint_mismatch", "high", r.i, { sample: r.hintRaw });
    }
    if (hint === "destructive" && d === "no" && a !== "delete") {
      flag("declare", r.i);
      add("hint_overclaim", "low", r.i, { sample: r.hintRaw });
    }
    if (pin === "no") { flag("declare", r.i); add("pin_missing", "low", r.i); }
    if (!r.name) { flag("declare", r.i); add("name_missing", "med", r.i); }
  }

  /* 식별자 */
  const ids = new Map();
  for (const r of rows) {
    if (!r.id) { flag("declare", r.i); add("id_missing", "low", r.i); }
    else {
      const key = low(r.id);
      if (!ids.has(key)) ids.set(key, []);
      ids.get(key).push(r.i);
    }
    if (!r.server) { flag("declare", r.i); add("server_missing", "low", r.i); }
  }
  for (const [, list] of ids) {
    if (list.length > 1) for (const i of list) { flag("declare", i); add("id_dup", "med", i); }
  }

  const den = Math.max(1, rows.length);
  const axes = {};
  for (const a of AXES) {
    const ratio = Math.min(1, flags[a.key].size / den);
    axes[a.key] = round1(a.max * (1 - ratio));
  }
  const score = round1(AXES.reduce((s, a) => s + axes[a.key], 0));

  /* 행별 점수 */
  const rowScore = [];
  for (const r of rows) {
    let lost = 0;
    const a = accessKind(r.accessRaw);
    const d = yesKind(r.destructiveRaw);
    const e = yesKind(r.egressRaw);
    const s = yesKind(r.secretRaw);
    const ap = approvalKind(r.approvalRaw);
    const sc = scopeKind(r.scopeRaw);
    const dat = dataKind(r.dataRaw);
    const lg = logKind(r.logRaw);
    const pin = pinKind(r.pinRaw);
    const hint = hintKind(r.hintRaw);
    const high = HIGH_RISK.includes(a) || d === "yes" || e === "yes" || s === "yes";

    if (a === "admin") lost += 10;
    else if (a === "missing") lost += 5;
    else if (a === "unclear") lost += 2;
    if (sc === "broad") lost += 8;
    if (sc === "missing") lost += 4;
    if (d === "yes" && (ap === "none" || ap === "missing" || ap === "auto")) lost += 12;
    else if (d === "partial" || d === "unknown") lost += 5;
    if (a === "delete" && d === "no") lost += 8;
    if (e === "yes") {
      if (dat === "personal" || dat === "sensitive") lost += 8;
      if (ap === "none" || ap === "missing" || ap === "auto") lost += 9;
    } else if (e === "partial" || e === "unknown") lost += 4;
    if (s === "yes") lost += (ap === "required" ? 4 : 9);
    else if (s === "partial" || s === "unknown") lost += 3;
    if (high && ap === "missing") lost += 9;
    else if (high && (ap === "auto" || ap === "none")) lost += 10;
    else if (high && ap === "unknown") lost += 5;
    if (lg === "no") lost += 6;
    else if (lg === "unknown") lost += 3;
    if (hint === "none") lost += 4;
    if (hint === "readonly" && (a === "write" || a === "delete" || a === "admin")) lost += 8;
    if (pin === "no") lost += 2;
    if (!r.name) lost += 4;
    if (!r.id) lost += 2;
    if (!r.server) lost += 2;
    rowScore.push({ i: r.i, title: r.name || r.id || `#${r.i}`, score: Math.max(0, round1(100 - lost)), lost: round1(lost) });
  }

  const counts = { high: 0, med: 0, low: 0 };
  for (const f of findings) counts[f.severity]++;

  const servers = new Set(rows.map((r) => norm(r.server)).filter(Boolean));
  const highRisk = rows.filter((r) => riskLevel(r) === "high");
  const approved = highRisk.filter((r) => approvalKind(r.approvalRaw) === "required");
  const stats = {
    rows: rows.length,
    servers: servers.size,
    highRisk: highRisk.length,
    approved: approved.length,
    egress: rows.filter((r) => yesKind(r.egressRaw) === "yes").length,
    secrets: rows.filter((r) => yesKind(r.secretRaw) === "yes").length,
    logged: rows.filter((r) => logKind(r.logRaw) === "yes").length,
    findings: findings.length,
    highCount: counts.high,
    medCount: counts.med,
    lowCount: counts.low,
    worst: rowScore.slice().sort((x, y) => x.score - y.score)[0] || null,
    avgRow: round1(rowScore.reduce((s, x) => s + x.score, 0) / Math.max(1, rowScore.length)),
  };

  const order = { high: 0, med: 1, low: 2 };
  findings.sort((a, b) => order[a.severity] - order[b.severity]);

  return {
    ok: true, score, grade: gradeOf(score), band: bandOf(score), axes, findings,
    rows, rowScore, stats, ruleDate: RULE_DATE, version: VERSION,
  };
}

export function rowVerdict(row) {
  const a = accessKind(row.accessRaw);
  const d = yesKind(row.destructiveRaw);
  const ap = approvalKind(row.approvalRaw);
  const e = yesKind(row.egressRaw);
  const s = yesKind(row.secretRaw);
  const sc = scopeKind(row.scopeRaw);
  const lg = logKind(row.logRaw);
  const hint = hintKind(row.hintRaw);
  if (a === "admin" || sc === "broad") return "wide";
  if (d === "yes" && (ap === "none" || ap === "missing" || ap === "auto")) return "open";
  if (e === "yes" && (ap === "none" || ap === "missing" || ap === "auto")) return "open";
  if (s === "yes" && ap !== "required") return "open";
  if (hint === "readonly" && (a === "write" || a === "delete")) return "lie";
  if (lg === "no") return "quiet";
  return "ok";
}

export function toCsv(r, lang = "ko") {
  const en = lang === "en";
  const head = en
    ? ["Row", "Tool", "Server", "Access", "Destructive", "Egress", "Secrets", "Approval", "Scope", "Data", "Log", "Row score"]
    : ["행", "도구", "서버", "권한", "파괴적", "외부전송", "비밀", "승인", "범위", "데이터등급", "기록", "행 점수"];
  const lines = [head.join(",")];
  for (const row of r.rows) {
    const rs = r.rowScore.find((x) => x.i === row.i) || { score: 0 };
    const cells = [
      String(row.i), row.name, row.server, row.accessRaw, row.destructiveRaw, row.egressRaw,
      row.secretRaw, row.approvalRaw, row.scopeRaw, row.dataRaw, row.logRaw, rs.score.toFixed(1),
    ];
    lines.push(cells.map((c) => (/[",\n]/.test(String(c)) ? `"${String(c).replace(/"/g, '""')}"` : String(c))).join(","));
  }
  return lines.join("\n") + "\n";
}
