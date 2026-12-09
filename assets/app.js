/*!
 * app.js — Scopecheck 화면. 셈은 scopecheck.js, 이 파일은 입력·그리기·내보내기만 한다.
 */
import {
  analyze, toCsv, AXES, VERSION, RULE_DATE, NOTE_ANNOTATION,
  accessKind, approvalKind, scopeKind, logKind, riskLevel, rowVerdict,
} from "./scopecheck.js";
import { sample } from "../data/samples.js";

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const EN = document.documentElement.lang === "en";
const NF = new Intl.NumberFormat(EN ? "en-US" : "ko-KR");

let state = null;
let filter = "all";
let codeFilter = "all";

const d1 = (v) => Number(v).toFixed(1);

const T = {
  ko: {
    ready: (s) => `도구 ${NF.format(s.stats.rows)}개 · 서버 ${NF.format(s.stats.servers)}곳 · 고위험 ${NF.format(s.stats.highRisk)} · 승인 있음 ${NF.format(s.stats.approved)} · 외부 전송 ${NF.format(s.stats.egress)} · 규칙 ${s.ruleDate}`,
    empty: "권한 대장을 기다리는 중입니다.",
    noDoc: "판정할 권한 대장이 없습니다.",
    badHeader: "머리글에서 도구명(또는 도구ID) 열을 찾지 못했습니다. 첫 줄에 열 이름을 적어 주세요.",
    emptyTable: "대장에 읽을 행이 없습니다.",
    scoreNote: (v) => `규칙 ${v}`,
    axesNote: (p) => `${p} / 8 신호`,
    sev: { high: "높음", med: "보통", low: "낮음" },
    noFindings: "지적한 자리가 없습니다. 남은 것은 도구 설명과 실제 동작을 사람이 눈으로 확인하는 몫입니다.",
    axes: AXES.reduce((o, s) => ({ ...o, [s.key]: s.ko }), {}),
    code: {
      access_admin: { title: () => "관리자 권한 도구입니다", text: (d) => `${NF.format(d.n)}개 도구가 관리(admin) 등급입니다. 관리 권한은 한 번의 호출로 권한·설정·데이터를 모두 바꿀 수 있어, 그 도구가 없어도 되는 일에는 붙이지 않습니다.` },
      access_missing: { title: () => "권한 등급이 비었습니다", text: (d) => `${NF.format(d.n)}개 도구에 권한 등급이 없습니다. 읽기·쓰기·삭제·관리 중 무엇인지 적어야 위험을 셀 수 있습니다.` },
      access_unclear: { title: () => "권한 등급을 알 수 없습니다", text: (d) => `${NF.format(d.n)}개 도구가 “${d.sample || "—"}”로만 적혀 있습니다. 읽기·쓰기·삭제·관리로 적어 주세요.` },
      scope_broad: { title: () => "접근 범위가 넓습니다", text: (d) => `${NF.format(d.n)}개 도구의 범위가 전체·와일드카드·관리자급입니다. 필요한 자료만 닿도록 범위를 좁히세요.` },
      destroy_unapproved: { title: () => "삭제 도구에 승인이 없습니다", text: (d) => `${NF.format(d.n)}개 도구가 삭제·덮어쓰기를 하면서 사람 승인도 자동 승인도 아닙니다. 되돌릴 수 없는 동작은 호출 전에 사람이 확인해야 합니다.` },
      destroy_unclear: { title: () => "파괴적 여부가 불명확합니다", text: (d) => `${NF.format(d.n)}개 도구가 “${d.sample || "—"}”로만 적혀 있습니다. 되돌릴 수 있는지 적어 주세요.` },
      destroy_mismatch: { title: () => "삭제라 적혔는데 파괴적이 아니라고 합니다", text: (d) => `${NF.format(d.n)}개 도구는 권한이 삭제인데 파괴적 칸이 “아니오”입니다. 두 칸이 서로 다른 말을 하고 있습니다.` },
      egress_personal: { title: () => "개인정보가 외부로 나갑니다", text: (d) => `${NF.format(d.n)}개 도구가 개인정보·민감 자료를 외부로 보냅니다. 목적지와 목적을 확인하고, 필요하면 전송 자체를 빼세요.` },
      egress_unapproved: { title: () => "외부 전송에 승인이 없습니다", text: (d) => `${NF.format(d.n)}개 도구가 바깥으로 자료를 보내면서 사람 승인이 없습니다. 보내는 값과 받는 곳을 호출 전에 보여 주세요.` },
      egress_unclear: { title: () => "외부 전송 여부가 불명확합니다", text: (d) => `${NF.format(d.n)}개 도구가 “${d.sample || "—"}”로만 적혀 있습니다. 외부로 나가는지 적어 주세요.` },
      secret_unapproved: { title: () => "비밀에 승인 없이 닿습니다", text: (d) => `${NF.format(d.n)}개 도구가 키·자격증명에 닿으면서 사람 승인이 없습니다. 비밀은 필요한 도구에만, 짧은 수명으로 주세요.` },
      secret_open: { title: () => "비밀 접근 도구가 있습니다", text: (d) => `${NF.format(d.n)}개 도구가 키·자격증명을 읽습니다. 승인이 붙어 있어도 정말 필요한 도구인지 다시 보세요.` },
      secret_unclear: { title: () => "비밀 접근 여부가 불명확합니다", text: (d) => `${NF.format(d.n)}개 도구가 “${d.sample || "—"}”로만 적혀 있습니다. 비밀을 읽는지 적어 주세요.` },
      approval_missing: { title: () => "고위험 도구에 승인 칸이 비었습니다", text: (d) => `${NF.format(d.n)}개 도구가 쓰기·삭제·전송·비밀에 닿는데 승인 칸이 비어 있습니다. 승인이 필요한지 정해야 합니다.` },
      approval_none: { title: () => "고위험 도구가 승인 없이 실행됩니다", text: (d) => `${NF.format(d.n)}개 도구가 쓰기·삭제·전송·비밀에 닿는데 사람 승인이 없습니다. 고위험 호출은 사람이 거부할 수 있어야 합니다.` },
      approval_auto: { title: () => "고위험 도구가 자동 승인됩니다", text: (d) => `${NF.format(d.n)}개 도구가 쓰기·삭제·전송·비밀에 닿는데 승인이 자동입니다. 자동 승인은 사람이 거부할 자리를 없앱니다.` },
      approval_unclear: { title: () => "승인 여부를 알 수 없습니다", text: (d) => `${NF.format(d.n)}개 도구의 승인 칸이 “${d.sample || "—"}”입니다. 필수·불필요·자동 중 하나로 적어 주세요.` },
      target_missing: { title: () => "대상 범위가 비었습니다", text: (d) => `${NF.format(d.n)}개 도구에 범위가 없습니다. 어떤 기록·폴더·수신자에게 닿는지 적어야 범위를 좁힐 수 있습니다.` },
      log_missing: { title: () => "호출 기록이 없습니다", text: (d) => `${NF.format(d.n)}개 도구가 호출을 남기지 않습니다. 나중에 무엇이 오갔는지 확인하려면 호출 기록이 있어야 합니다.` },
      log_unclear: { title: () => "기록 여부가 불명확합니다", text: (d) => `${NF.format(d.n)}개 도구가 “${d.sample || "—"}”로만 적혀 있습니다. 호출 기록을 남기는지 적어 주세요.` },
      hint_missing: { title: () => "위험 표기가 없습니다", text: (d) => `${NF.format(d.n)}개 도구에 위험 표기(주석)가 없습니다. 표기는 권한을 막지 않지만, 사람이 화면에서 위험을 알아차릴 유일한 단서입니다.` },
      hint_mismatch: { title: () => "읽기 전용이라 적혔는데 쓰기 도구입니다", text: (d) => `${NF.format(d.n)}개 도구가 스스로를 읽기 전용이라고 표기했지만 권한은 쓰기·삭제·관리입니다. 표기와 실제가 다르면 화면의 확인 문구가 사람을 잘못 인도합니다.` },
      hint_overclaim: { title: () => "표기가 실제보다 무겁습니다", text: (d) => `${NF.format(d.n)}개 도구가 파괴적이라고 표기됐지만 삭제 권한이 없습니다. 표기를 실제 동작과 맞추세요.` },
      pin_missing: { title: () => "도구 정의를 고정하지 않았습니다", text: (d) => `${NF.format(d.n)}개 도구의 정의(설명·스키마·주석)를 해시로 고정하지 않았습니다. 정의가 바뀌면 사람이 모르는 사이 승인 기준도 바뀝니다.` },
      name_missing: { title: () => "도구 이름이 없습니다", text: (d) => `${NF.format(d.n)}개 도구에 이름이 없습니다. 화면에 보여 줄 이름이 없으면 사람은 무엇을 승인하는지 알 수 없습니다.` },
      id_missing: { title: () => "도구ID가 없습니다", text: (d) => `${NF.format(d.n)}개 도구에 ID가 없습니다. 호출 기록과 권한을 맞추려면 ID가 필요합니다.` },
      id_dup: { title: () => "도구ID가 겹칩니다", text: (d) => `${NF.format(d.n)}개 도구가 같은 ID를 씁니다. 도구마다 하나씩 부여하세요.` },
      server_missing: { title: () => "서버가 없습니다", text: (d) => `${NF.format(d.n)}개 도구에 서버가 없습니다. 어느 서버가 제공하는 도구인지 적어야 신뢰 범위를 가릴 수 있습니다.` },
    },
    fixLost: (v) => `−${d1(v)}점`,
    fixEmpty: "잃은 점수가 없습니다. 남은 것은 도구 설명과 실제 동작을 눈으로 확인하는 몫입니다.",
    fixNote: (n) => `${NF.format(n)}건 확인`,
    next: {
      least: "관리 등급과 전체·와일드카드 범위를 걷어내고, 그 일에 필요한 자료에만 닿게 좁힙니다.",
      destroy: "삭제·덮어쓰기 도구에 사람 승인을 붙이고, 파괴적 칸과 권한 칸을 같은 말로 맞춥니다.",
      egress: "외부로 보내는 값을 호출 전에 보여 주고, 개인정보를 보내는 도구는 승인과 목적지를 확인합니다.",
      secret: "키·자격증명은 필요한 도구에만, 짧은 수명으로 주고, 비밀 접근에는 승인을 붙입니다.",
      approval: "쓰기·삭제·전송·비밀 도구에 사람이 거부할 수 있는 확인 관문을 두고 승인 칸을 채웁니다.",
      scope: "모든 도구에 대상(기록·폴더·수신자)을 적고, 전 직원·전체 같은 표현을 지웁니다.",
      audit: "도구 호출을 남기고, 누가·무엇을·어떤 인자로 불렀는지 나중에 볼 수 있게 합니다.",
      declare: "도구 정의를 해시로 고정하고, 위험 표기를 실제 동작과 맞추며, 읽기 전용 표기를 쓰기 도구에 붙이지 않습니다.",
    },
    report: (r) => [
      `도구 ${NF.format(r.stats.rows)}개(서버 ${NF.format(r.stats.servers)}곳)의 권한·파괴적 동작·외부 전송·비밀 접근·승인·범위·기록·선언을 여덟 신호, 규칙 ${r.ruleDate}에 견주었습니다.`,
      `고위험으로 센 도구는 ${NF.format(r.stats.highRisk)}개이고, 그 가운데 사람 승인이 붙은 도구는 ${NF.format(r.stats.approved)}개입니다. 외부로 자료를 보내는 도구는 ${NF.format(r.stats.egress)}개, 비밀에 닿는 도구는 ${NF.format(r.stats.secrets)}개, 호출을 남기는 도구는 ${NF.format(r.stats.logged)}개입니다.`,
      `지적은 모두 ${NF.format(r.stats.findings)}가지(높음 ${NF.format(r.stats.highCount)}·보통 ${NF.format(r.stats.medCount)}·낮음 ${NF.format(r.stats.lowCount)})이고, 행 평균은 ${d1(r.stats.avgRow)}점입니다.`,
      `판정은 ${r.score.toFixed(1)} ${r.grade}입니다: ${AXES.map((s) => `${s.ko} ${d1(r.axes[s.key])}/${s.max}`).join(" · ")}.`,
      `이 도구는 대장에 적힌 권한만 봅니다. 서버 코드가 실제로 무엇을 하는지, 프롬프트 주입으로 도구가 속을 수 있는지, 승인 화면이 우회될 수 있는지는 확인하지 못합니다. 기준은 MCP 사양(2025-11-25)의 Security and Trust & Safety 절과 OWASP MCP Security Cheat Sheet(최소 권한·범위 최소화·사람 개입·정의 고정), OWASP LLM06 Excessive Agency입니다. ${NOTE_ANNOTATION}.`,
    ],
    copied: "복사했습니다.",
    copyFail: "복사하지 못했습니다. 문장을 골라 직접 복사해 주세요.",
    savedMd: "Markdown을 저장했습니다.",
    savedCsv: "CSV를 저장했습니다.",
    fileBig: "파일이 2MB를 넘습니다. 필요한 부분만 붙여넣어 주세요.",
    fileOk: (n) => `${NF.format(n)}행을 읽었습니다.`,
    fileError: "파일을 읽지 못했습니다.",
    mapNote: (a) => `${NF.format(a)}행`,
    identNote: (n) => `${NF.format(n)}행`,
    identEmpty: "조건에 맞는 행이 없습니다.",
    identHint: (n) => (n ? `${NF.format(n)}행을 보여 줍니다. 판정이 “확인”이면 그 도구의 권한·승인·기록 가운데 하나가 어긋났습니다.` : "—"),
    band: {
      ready: "그대로 두어도 되는 권한 — 남은 것은 서버 코드 확인",
      partial: "손볼 도구가 있는 권한 — 점수가 낮은 도구부터",
      poor: "먼저 줄여야 할 권한이 많은 대장 — 삭제·전송·관리",
    },
    headers: { row: "행", tool: "도구", access: "권한", approval: "승인", scope: "범위", log: "기록", verdict: "판정" },
    verdict: { ok: "통과", wide: "권한 과다", open: "승인 없음", lie: "표기 불일치", quiet: "기록 없음" },
    access: { read: "읽기", write: "쓰기", delete: "삭제", admin: "관리", missing: "미기재", unclear: "불명" },
    approval: { required: "필수", none: "없음", auto: "자동", missing: "미기재", unknown: "불명" },
    scope: { narrow: "좁음", broad: "넓음", missing: "미기재" },
    log: { yes: "남김", no: "없음", unknown: "불명" },
    props: { access: "권한", approval: "승인", log: "기록" },
  },
  en: {
    ready: (s) => `${NF.format(s.stats.rows)} tools · ${NF.format(s.stats.servers)} servers · high risk ${NF.format(s.stats.highRisk)} · approved ${NF.format(s.stats.approved)} · egress ${NF.format(s.stats.egress)} · rules ${s.ruleDate}`,
    empty: "Waiting for a permission ledger.",
    noDoc: "No permission ledger to judge.",
    badHeader: "No tool (or tool ID) column was found in the header. Put the column names on the first line.",
    emptyTable: "The ledger has no readable row.",
    scoreNote: (v) => `rules ${v}`,
    axesNote: (p) => `${p} / 8 signals`,
    sev: { high: "High", med: "Medium", low: "Low" },
    noFindings: "Nothing was flagged. What remains is a person checking the tool descriptions against what they really do.",
    axes: AXES.reduce((o, s) => ({ ...o, [s.key]: s.en }), {}),
    code: {
      access_admin: { title: () => "An admin-level tool", text: (d) => `${NF.format(d.n)} tools carry admin access. One admin call can change permissions, settings and data, so it should not sit on work that does not need it.` },
      access_missing: { title: () => "No access level", text: (d) => `${NF.format(d.n)} tools have no access level. Read, write, delete or admin must be written to count the risk.` },
      access_unclear: { title: () => "The access level cannot be read", text: (d) => `${NF.format(d.n)} tools only say “${d.sample || "—"}”. Write read, write, delete or admin.` },
      scope_broad: { title: () => "The scope is too wide", text: (d) => `${NF.format(d.n)} tools reach everything, a wildcard or an admin range. Narrow the scope to the material the tool needs.` },
      destroy_unapproved: { title: () => "A destructive tool with no approval", text: (d) => `${NF.format(d.n)} tools delete or overwrite without human approval or an automatic gate. An irreversible action should be confirmed by a person before the call.` },
      destroy_unclear: { title: () => "Whether it is destructive is unclear", text: (d) => `${NF.format(d.n)} tools only say “${d.sample || "—"}”. Say whether the action can be undone.` },
      destroy_mismatch: { title: () => "Delete access, but called non-destructive", text: (d) => `${NF.format(d.n)} tools have delete access while the destructive column says no. The two columns say different things.` },
      egress_personal: { title: () => "Personal data leaves the boundary", text: (d) => `${NF.format(d.n)} tools send personal or sensitive data outside. Check the destination and purpose, and remove the transfer where it is not needed.` },
      egress_unapproved: { title: () => "An outbound tool with no approval", text: (d) => `${NF.format(d.n)} tools send data out with no human approval. Show the values and the destination before the call.` },
      egress_unclear: { title: () => "Whether data leaves is unclear", text: (d) => `${NF.format(d.n)} tools only say “${d.sample || "—"}”. Say whether data goes outside.` },
      secret_unapproved: { title: () => "Secrets reached without approval", text: (d) => `${NF.format(d.n)} tools can read keys or credentials with no human approval. Secrets belong only on the tools that need them, short-lived.` },
      secret_open: { title: () => "A tool that can read secrets", text: (d) => `${NF.format(d.n)} tools read keys or credentials. Even with approval attached, ask whether the tool needs it at all.` },
      secret_unclear: { title: () => "Secret access is unclear", text: (d) => `${NF.format(d.n)} tools only say “${d.sample || "—"}”. Say whether they read secrets.` },
      approval_missing: { title: () => "No approval field on a high-risk tool", text: (d) => `${NF.format(d.n)} tools touch write, delete, egress or secrets with the approval column empty. Decide whether approval is required.` },
      approval_none: { title: () => "A high-risk tool runs without approval", text: (d) => `${NF.format(d.n)} tools touch write, delete, egress or secrets with no human approval. A high-risk call must leave a person able to refuse it.` },
      approval_auto: { title: () => "A high-risk tool is auto-approved", text: (d) => `${NF.format(d.n)} tools touch write, delete, egress or secrets and are approved automatically. Auto-approval removes the place where a person could say no.` },
      approval_unclear: { title: () => "Approval cannot be read", text: (d) => `${NF.format(d.n)} tools say “${d.sample || "—"}” in the approval column. Write required, not required or auto.` },
      target_missing: { title: () => "No target scope", text: (d) => `${NF.format(d.n)} tools have no scope. Name the records, folder or recipients they reach so the scope can be narrowed.` },
      log_missing: { title: () => "No call log", text: (d) => `${NF.format(d.n)} tools keep no record of calls. Seeing what went out later requires a call log.` },
      log_unclear: { title: () => "Logging is unclear", text: (d) => `${NF.format(d.n)} tools only say “${d.sample || "—"}”. Say whether calls are recorded.` },
      hint_missing: { title: () => "No risk annotation", text: (d) => `${NF.format(d.n)} tools carry no risk annotation. An annotation does not limit anything, but it is the only clue a person has on screen.` },
      hint_mismatch: { title: () => "Called read-only, but it writes", text: (d) => `${NF.format(d.n)} tools mark themselves read-only while their access is write, delete or admin. When the label and the behaviour differ, the confirmation text misleads the person.` },
      hint_overclaim: { title: () => "The annotation overstates the risk", text: (d) => `${NF.format(d.n)} tools are marked destructive but have no delete access. Match the annotation to the behaviour.` },
      pin_missing: { title: () => "The tool definition is not pinned", text: (d) => `${NF.format(d.n)} tools do not pin their definition (description, schema, annotations) by hash. A changed definition silently changes what approval means.` },
      name_missing: { title: () => "No tool name", text: (d) => `${NF.format(d.n)} tools have no name. Without a name on screen a person cannot know what they approve.` },
      id_missing: { title: () => "No tool ID", text: (d) => `${NF.format(d.n)} tools have no ID. A log and a permission need an ID to line up.` },
      id_dup: { title: () => "Tool IDs overlap", text: (d) => `${NF.format(d.n)} tools share one ID. Give each tool its own.` },
      server_missing: { title: () => "No server", text: (d) => `${NF.format(d.n)} tools have no server. Naming the server is how trust is scoped.` },
    },
    fixLost: (v) => `−${d1(v)} pts`,
    fixEmpty: "No points lost. What remains is checking the tool descriptions against what they really do.",
    fixNote: (n) => `${NF.format(n)} to check`,
    next: {
      least: "Remove admin access and whole/wildcard scopes; leave each tool reaching only the material its job needs.",
      destroy: "Attach human approval to delete and overwrite tools and make the destructive and access columns agree.",
      egress: "Show the values and destination before the call, and check purpose and destination on any tool that sends personal data.",
      secret: "Give keys and credentials only to the tools that need them, short-lived, with approval on secret access.",
      approval: "Put a gate a person can refuse in front of write, delete, egress and secret tools, and fill the approval column.",
      scope: "Write the target (records, folder, recipients) on every tool and delete the words all staff and everything.",
      audit: "Record tool calls so who called what, with which arguments, can be seen later.",
      declare: "Pin tool definitions by hash, match risk annotations to behaviour, and never mark a write tool read-only.",
    },
    report: (r) => [
      `${NF.format(r.stats.rows)} tools (${NF.format(r.stats.servers)} servers) were judged on access, destructive action, data egress, secret access, approval, scope, logging and declared behaviour against eight signals, rules ${r.ruleDate}.`,
      `${NF.format(r.stats.highRisk)} tools count as high risk and ${NF.format(r.stats.approved)} of them carry human approval. ${NF.format(r.stats.egress)} send data outside, ${NF.format(r.stats.secrets)} reach secrets and ${NF.format(r.stats.logged)} record their calls.`,
      `${NF.format(r.stats.findings)} kinds of finding were raised (${NF.format(r.stats.highCount)} high, ${NF.format(r.stats.medCount)} medium, ${NF.format(r.stats.lowCount)} low); the average row scores ${d1(r.stats.avgRow)}.`,
      `The verdict is ${r.score.toFixed(1)} ${r.grade}: ${AXES.map((s) => `${s.en} ${d1(r.axes[s.key])}/${s.max}`).join(" · ")}.`,
      `This tool sees only the permissions written in the ledger. It cannot confirm what the server code actually does, whether a prompt injection can turn a tool, or whether the approval screen can be bypassed. The rules follow the Security and Trust & Safety section of the MCP specification (2025-11-25), the OWASP MCP Security Cheat Sheet (least privilege, scope minimisation, human in the loop, pinned definitions) and OWASP LLM06 Excessive Agency. An annotation does not bound a tool.`,
    ],
    copied: "Copied.",
    copyFail: "Could not copy. Select the text and copy it yourself.",
    savedMd: "Markdown saved.",
    savedCsv: "CSV saved.",
    fileBig: "The file is over 2 MB. Paste only the part you need.",
    fileOk: (n) => `Read ${NF.format(n)} rows.`,
    fileError: "Could not read the file.",
    mapNote: (a) => `${NF.format(a)} rows`,
    identNote: (n) => `${NF.format(n)} rows`,
    identEmpty: "No row matches the filter.",
    identHint: (n) => (n ? `${NF.format(n)} rows shown. A verdict of “check” means one of access, approval or logging is wrong in that tool.` : "—"),
    band: {
      ready: "Permissions fit to leave as they are — what remains is checking the server code",
      partial: "Tools to work on — start with the lowest score",
      poor: "Many permissions to cut first — delete, egress, admin",
    },
    headers: { row: "Row", tool: "Tool", access: "Access", approval: "Approval", scope: "Scope", log: "Log", verdict: "Verdict" },
    verdict: { ok: "ok", wide: "too wide", open: "no approval", lie: "label differs", quiet: "no log" },
    access: { read: "read", write: "write", delete: "delete", admin: "admin", missing: "not set", unclear: "unclear" },
    approval: { required: "required", none: "none", auto: "auto", missing: "not set", unknown: "unclear" },
    scope: { narrow: "narrow", broad: "wide", missing: "not set" },
    log: { yes: "kept", no: "none", unknown: "unclear" },
    props: { access: "access", approval: "approval", log: "log" },
  },
};

const t = T[EN ? "en" : "ko"];
const signalName = (key) => t.axes[key] || key;

function renderEmpty() {
  for (const id of ["#score", "#grade"]) $(id).textContent = "—";
  $("#gate").textContent = t.noDoc;
  $("#gate").dataset.pass = "0";
  for (const id of ["#c-high", "#c-med", "#c-low", "#k-rows"]) $(id).textContent = "0";
  for (const id of ["#k-avg", "#k-worst", "#k-flagged"]) $(id).textContent = "—";
  for (const id of ["#axis-bars", "#findings", "#row-chart", "#fix-cards", "#fix-list", "#report-body"]) $(id).innerHTML = "";
  $("#ident-table tbody").innerHTML = "";
  $("#map-note").textContent = "—";
  $("#ident-note").textContent = "—";
  $("#ident-hint").textContent = "—";
}

function run() {
  state = analyze($("#doc-text").value);
  render();
}

function render() {
  const r = state;
  if (!r || r.ok === false) {
    if (r && r.error === "header") $("#input-status").textContent = t.badHeader;
    else if (r && r.error === "empty") $("#input-status").textContent = t.emptyTable;
    renderEmpty();
    return;
  }
  $("#input-status").textContent = t.ready(r);
  $("#score").textContent = r.score.toFixed(1);
  $("#grade").textContent = r.grade;
  $("#grade").dataset.grade = r.grade;
  $("#score-note").textContent = t.scoreNote(r.ruleDate);
  const full = AXES.filter((s) => r.axes[s.key] >= s.max * 0.9).length;
  $("#axes-note").textContent = t.axesNote(full);
  $("#gate").textContent = t.band[r.band];
  $("#gate").dataset.pass = r.band === "ready" ? "1" : "0";
  $("#c-high").textContent = String(r.stats.highCount);
  $("#c-med").textContent = String(r.stats.medCount);
  $("#c-low").textContent = String(r.stats.lowCount);

  renderAxes(r);
  renderFindings(r);
  renderRowChart(r);
  renderIdentTable(r);
  renderFixes(r);
  renderReport(r);
}

function renderAxes(r) {
  const box = $("#axis-bars");
  box.innerHTML = "";
  for (const s of AXES) {
    const v = r.axes[s.key];
    const row = document.createElement("div");
    row.className = "axis";
    row.dataset.on = v >= s.max * 0.9 ? "1" : "0";
    const name = document.createElement("span");
    name.className = "axis__name";
    name.textContent = signalName(s.key);
    const track = document.createElement("span");
    track.className = "axis__track";
    const fill = document.createElement("i");
    fill.style.width = `${Math.max(0, Math.min(100, (v / s.max) * 100))}%`;
    track.appendChild(fill);
    const val = document.createElement("span");
    val.className = "axis__val";
    val.textContent = `${v.toFixed(1)} / ${s.max}`;
    row.append(name, track, val);
    box.appendChild(row);
  }
}

function findingText(f) {
  const c = t.code[f.code] || { title: () => f.code, text: () => "" };
  const data = { ...f.data, n: f.rows.length || f.data.n || 0 };
  return { title: c.title(data), text: c.text(data) };
}

function renderFindings(r) {
  const box = $("#findings");
  box.innerHTML = "";
  const list = r.findings.filter((f) => filter === "all" || f.severity === filter);
  if (!list.length) {
    const li = document.createElement("li");
    li.className = "finding--empty";
    li.textContent = t.noFindings;
    box.appendChild(li);
    return;
  }
  for (const f of list) {
    const { title, text } = findingText(f);
    const li = document.createElement("li");
    li.dataset.sev = f.severity;
    const badge = document.createElement("span");
    badge.className = "sev";
    badge.dataset.sev = f.severity;
    badge.textContent = t.sev[f.severity];
    const body = document.createElement("div");
    body.className = "finding__body";
    const head = document.createElement("div");
    head.className = "finding__head";
    const h = document.createElement("b");
    h.className = "finding__title";
    h.textContent = title;
    head.appendChild(h);
    if (f.rows.length) {
      const where = document.createElement("span");
      where.className = "finding__line";
      where.textContent = EN
        ? `row ${f.rows.slice(0, 8).join(", ")}${f.rows.length > 8 ? ` +${f.rows.length - 8}` : ""}`
        : `행 ${f.rows.slice(0, 8).join(", ")}${f.rows.length > 8 ? ` 외 ${f.rows.length - 8}` : ""}`;
      head.appendChild(where);
    }
    const p = document.createElement("p");
    p.className = "finding__text";
    p.textContent = text;
    body.append(head, p);
    li.append(badge, body);
    box.appendChild(li);
  }
}

function renderRowChart(r) {
  const box = $("#row-chart");
  box.innerHTML = "";
  $("#map-note").textContent = t.mapNote(r.stats.rows);
  for (const row of r.rowScore) {
    const el = document.createElement("div");
    el.className = "srow";
    el.dataset.status = row.score >= 90 ? "ok" : row.score >= 75 ? "watch" : "tight";
    el.title = `${row.i}. ${row.title}`;
    const name = document.createElement("span");
    name.className = "srow__name";
    name.textContent = String(row.i).padStart(2, "0");
    const track = document.createElement("span");
    track.className = "srow__track";
    const fill = document.createElement("i");
    fill.style.width = `${Math.max(0, Math.min(100, row.score))}%`;
    track.appendChild(fill);
    const mark = document.createElement("b");
    mark.className = "srow__cap";
    mark.style.left = "90%";
    track.appendChild(mark);
    const val = document.createElement("span");
    val.className = "srow__val";
    val.textContent = d1(row.score);
    el.append(name, track, val);
    box.appendChild(el);
  }
  $("#k-rows").textContent = NF.format(r.stats.rows);
  $("#k-avg").textContent = d1(r.stats.avgRow);
  const worst = r.stats.worst;
  $("#k-worst").textContent = worst ? `${d1(worst.score)}` : "—";
  $("#k-worst").title = worst ? `${worst.i}. ${worst.title}` : "";
  $("#k-flagged").textContent = NF.format(r.rowScore.filter((x) => x.score < 90).length);
}

function badFlags(row) {
  const a = accessKind(row.accessRaw);
  const ap = approvalKind(row.approvalRaw);
  const sc = scopeKind(row.scopeRaw);
  const lg = logKind(row.logRaw);
  const high = riskLevel(row) === "high";
  return {
    access: a === "admin" || a === "missing" || a === "unclear" || sc === "broad",
    approval: high && ap !== "required",
    log: lg !== "yes",
  };
}

function renderIdentTable(r) {
  const tb = $("#ident-table tbody");
  tb.innerHTML = "";
  const rows = r.rows.filter((row) => {
    if (codeFilter === "all") return true;
    const f = badFlags(row);
    return Boolean(f[codeFilter]);
  });
  $("#ident-note").textContent = t.identNote(rows.length);
  $("#ident-hint").textContent = t.identHint(rows.length);
  if (!rows.length) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 6;
    td.textContent = t.identEmpty;
    tr.appendChild(td);
    tb.appendChild(tr);
    return;
  }
  for (const row of rows) {
    const flags = badFlags(row);
    const verdict = rowVerdict(row);
    const cells = [
      [`${row.i}. ${row.name || row.id || "—"}`, ""],
      [t.access[accessKind(row.accessRaw)] || row.accessRaw || "—", flags.access ? "bad" : ""],
      [t.approval[approvalKind(row.approvalRaw)] || row.approvalRaw || "—", flags.approval ? "bad" : ""],
      [t.scope[scopeKind(row.scopeRaw)] || row.scopeRaw || "—", ""],
      [t.log[logKind(row.logRaw)] || row.logRaw || "—", flags.log ? "bad" : ""],
      [t.verdict[verdict] || verdict, verdict === "ok" ? "ok" : "bad"],
    ];
    const tr = document.createElement("tr");
    for (const [text, cls] of cells) {
      const td = document.createElement("td");
      td.textContent = String(text);
      if (cls) td.dataset.k = cls;
      tr.appendChild(td);
    }
    tb.appendChild(tr);
  }
}

function renderFixes(r) {
  const box = $("#fix-cards");
  box.innerHTML = "";
  const ranked = AXES.map((s) => ({ s, lost: Math.round((s.max - r.axes[s.key]) * 10) / 10 })).sort((x, y) => y.lost - x.lost);
  const top = ranked.filter((x) => x.lost > 0.05).slice(0, 3);
  if (!top.length) {
    const p = document.createElement("p");
    p.className = "hint";
    p.textContent = t.fixEmpty;
    box.appendChild(p);
  }
  top.forEach(({ s, lost }, i) => {
    const card = document.createElement("article");
    card.className = "fixcard";
    const num = document.createElement("span");
    num.className = "fixcard__num";
    num.textContent = String(i + 1).padStart(2, "0");
    const h = document.createElement("h3");
    h.textContent = signalName(s.key);
    const lostEl = document.createElement("span");
    lostEl.className = "fixcard__lost";
    lostEl.textContent = t.fixLost(lost);
    const next = document.createElement("p");
    next.className = "fixcard__next";
    next.textContent = t.next[s.key];
    card.append(num, h, lostEl, next);
    box.appendChild(card);
  });

  const ol = $("#fix-list");
  ol.innerHTML = "";
  for (const f of r.findings.slice(0, 12)) {
    const { title, text } = findingText(f);
    const li = document.createElement("li");
    li.textContent = `${title} — ${text}`;
    ol.appendChild(li);
  }
  $("#fix-note").textContent = t.fixNote(r.findings.length);
}

function renderReport(r) {
  const ol = $("#report-body");
  ol.innerHTML = "";
  for (const line of t.report(r)) {
    const li = document.createElement("li");
    li.textContent = line;
    ol.appendChild(li);
  }
}

function reportText() {
  if (!state || state.ok === false) return "";
  return t.report(state).map((l, i) => `${i + 1}. ${l}`).join("\n");
}

function download(name, text, type) {
  const blob = new Blob([text], { type });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

async function copyText(text, statusEl) {
  try {
    await navigator.clipboard.writeText(text);
    statusEl.textContent = t.copied;
  } catch (e) {
    statusEl.textContent = t.copyFail;
  }
}

function useSample(kind, focus = true) {
  $("#doc-text").value = sample(kind, EN ? "en" : "ko");
  run();
  if (focus) $("#doc-text").focus({ preventScroll: true });
}

function wire() {
  $("#run-btn").addEventListener("click", run);
  $("#clear-btn").addEventListener("click", () => {
    $("#doc-text").value = "";
    state = null;
    renderEmpty();
    $("#input-status").textContent = t.empty;
    $("#doc-text").focus();
  });
  $("#sample-bad").addEventListener("click", () => useSample("bad"));
  $("#sample-bad-2").addEventListener("click", () => useSample("bad"));
  $("#sample-clean").addEventListener("click", () => useSample("clean"));

  $("#file-input").addEventListener("change", async (e) => {
    const file = (e.target.files || [])[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      $("#input-status").textContent = t.fileBig;
      return;
    }
    try {
      const text = await file.text();
      $("#doc-text").value = text;
      $("#input-status").textContent = t.fileOk(text.split(/\r?\n/).filter((l) => l.trim()).length - 1);
      run();
    } catch (err) {
      $("#input-status").textContent = t.fileError;
    }
  });

  $$(".seg").forEach((b) => {
    b.addEventListener("click", () => {
      filter = b.dataset.sev;
      $$(".seg").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      if (state && state.ok !== false) renderFindings(state);
    });
  });

  $$(".seg2[data-code]").forEach((b) => {
    b.addEventListener("click", () => {
      codeFilter = b.dataset.code;
      $$(".seg2[data-code]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      if (state && state.ok !== false) renderIdentTable(state);
    });
  });

  $("#copy-report").addEventListener("click", () => copyText(reportText(), $("#report-status")));
  $("#export-md").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    const md = `# ${EN ? "AI agent tool permissions — Scopecheck" : "AI 에이전트 도구 권한 판정 — Scopecheck"}\n\n` + t.report(state).map((l) => `- ${l}`).join("\n") + "\n";
    download("scopecheck-report.md", md, "text/markdown;charset=utf-8");
    $("#report-status").textContent = t.savedMd;
  });
  $("#export-csv").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    download("scopecheck-ledger.csv", toCsv(state, EN ? "en" : "ko"), "text/csv;charset=utf-8");
    $("#report-status").textContent = t.savedCsv;
  });
  $("#print-report").addEventListener("click", () => window.print());
}

wire();
useSample("bad", false);
