import { describe, it, expect } from "vitest";
import {
  analyze, parseCsvLine, parseTable, accessKind, yesKind, approvalKind, scopeKind,
  dataKind, logKind, pinKind, hintKind, riskLevel, rowVerdict, gradeOf, toCsv, AXES, VERSION,
} from "../assets/scopecheck.js";
import { SAMPLE_BAD_KO, SAMPLE_CLEAN_KO, SAMPLE_BAD_EN, SAMPLE_CLEAN_EN } from "../data/samples.js";

const run = (t) => analyze(t);

describe("CSV 읽기", () => {
  it("쉼표와 따옴표를 읽는다", () => {
    expect(parseCsvLine('"기록 삭제, 백업",한빛 기록MCP,삭제', ",")).toEqual([
      "기록 삭제, 백업", "한빛 기록MCP", "삭제",
    ]);
  });
  it("탭을 구분자로 알아본다", () => {
    const t = parseTable("도구명\t도구ID\n기록 검색\tT-01");
    expect(t.delim).toBe("\t");
    expect(t.rows[0].id).toBe("T-01");
  });
  it("머리글이 없으면 header 오류", () => {
    expect(parseTable("가,나,다\n1,2,3").error).toBe("header");
  });
  it("빈 입력은 empty 오류", () => {
    expect(parseTable("  ").error).toBe("empty");
  });
  it("열 이름이 조금 달라도 찾는다", () => {
    const t = parseTable("도구,서버,접근권한,승인\n기록 검색,한빛 기록MCP,읽기,불필요");
    expect(t.rows[0].name).toBe("기록 검색");
    expect(t.rows[0].server).toBe("한빛 기록MCP");
    expect(t.rows[0].accessRaw).toBe("읽기");
    expect(t.rows[0].approvalRaw).toBe("불필요");
  });
  it("도구ID가 비어도 행은 읽는다", () => {
    const t = parseTable("도구명,서버\n기록 검색,한빛 기록MCP");
    expect(t.rows).toHaveLength(1);
    expect(t.rows[0].id).toBe("");
  });
});

describe("값 해석", () => {
  it("권한 등급을 읽는다", () => {
    expect(accessKind("읽기")).toBe("read");
    expect(accessKind("쓰기")).toBe("write");
    expect(accessKind("삭제")).toBe("delete");
    expect(accessKind("관리")).toBe("admin");
    expect(accessKind("read")).toBe("read");
    expect(accessKind("admin")).toBe("admin");
  });
  it("예·아니오·자동을 읽는다", () => {
    expect(yesKind("예")).toBe("yes");
    expect(yesKind("아니오")).toBe("no");
    expect(yesKind("자동")).toBe("auto");
    expect(yesKind("모름")).toBe("no");
  });
  it("승인을 읽는다", () => {
    expect(approvalKind("필수")).toBe("required");
    expect(approvalKind("없음")).toBe("none");
    expect(approvalKind("자동")).toBe("auto");
    expect(approvalKind("")).toBe("missing");
    expect(approvalKind("required")).toBe("required");
  });
  it("범위의 넓이를 가른다", () => {
    expect(scopeKind("기록물 색인")).toBe("narrow");
    expect(scopeKind("user folder")).toBe("narrow");
    expect(scopeKind("*")).toBe("broad");
    expect(scopeKind("전체 기록물")).toBe("broad");
    expect(scopeKind("전 직원")).toBe("broad");
    expect(scopeKind("all staff")).toBe("broad");
    expect(scopeKind("")).toBe("missing");
  });
  it("데이터 등급을 읽는다", () => {
    expect(dataKind("공개")).toBe("public");
    expect(dataKind("내부")).toBe("internal");
    expect(dataKind("개인정보")).toBe("personal");
    expect(dataKind("민감")).toBe("sensitive");
    expect(dataKind("")).toBe("missing");
  });
  it("기록·고정·표기를 읽는다", () => {
    expect(logKind("남김")).toBe("yes");
    expect(logKind("안 남김")).toBe("no");
    expect(logKind("")).toBe("no");
    expect(pinKind("예")).toBe("yes");
    expect(pinKind("모름")).toBe("no");
    expect(hintKind("읽기 전용")).toBe("readonly");
    expect(hintKind("파괴적")).toBe("destructive");
    expect(hintKind("없음")).toBe("none");
  });
  it("고위험은 쓰기·삭제·관리·파괴·전송·비밀", () => {
    const row = (a, d, e, s) => ({ accessRaw: a, destructiveRaw: d, egressRaw: e, secretRaw: s });
    expect(riskLevel(row("읽기", "아니오", "아니오", "아니오"))).toBe("low");
    expect(riskLevel(row("쓰기", "아니오", "아니오", "아니오"))).toBe("high");
    expect(riskLevel(row("읽기", "아니오", "예", "아니오"))).toBe("high");
  });
});

describe("표본 판정", () => {
  it("손볼 대장은 71.6 C", () => {
    const r = run(SAMPLE_BAD_KO);
    expect(r.score).toBe(71.6);
    expect(r.grade).toBe("C");
    expect(r.rows).toHaveLength(12);
    expect(r.findings).toHaveLength(15);
  });
  it("지적을 심각도로 가른다", () => {
    const r = run(SAMPLE_BAD_KO);
    expect(r.stats.highCount).toBe(10);
    expect(r.stats.medCount).toBe(4);
    expect(r.stats.lowCount).toBe(1);
  });
  it("승인 대상과 승인 있음을 센다", () => {
    const r = run(SAMPLE_BAD_KO);
    expect(r.stats.highRisk).toBe(8);
    expect(r.stats.approved).toBe(2);
    expect(r.stats.egress).toBe(3);
    expect(r.stats.secrets).toBe(2);
  });
  it("가장 낮은 행은 권한 관리 39.0", () => {
    const r = run(SAMPLE_BAD_KO);
    expect(r.stats.worst.score).toBe(39);
    expect(r.stats.worst.title).toBe("권한 관리");
    expect(r.stats.avgRow).toBe(81.3);
  });
  it("축 점수 합이 총점", () => {
    const r = run(SAMPLE_BAD_KO);
    const sum = Object.values(r.axes).reduce((a, b) => a + b, 0);
    expect(Math.round(sum * 10) / 10).toBe(r.score);
  });
  it("갖춘 대장은 100.0 A+", () => {
    const r = run(SAMPLE_CLEAN_KO);
    expect(r.score).toBe(100);
    expect(r.grade).toBe("A+");
    expect(r.findings).toHaveLength(0);
    expect(r.band).toBe("ready");
  });
  it("영문 표본도 같은 점수", () => {
    expect(run(SAMPLE_BAD_EN).score).toBe(71.6);
    expect(run(SAMPLE_CLEAN_EN).score).toBe(100);
  });
  it("축은 여덟이고 100점", () => {
    expect(AXES).toHaveLength(8);
    expect(AXES.reduce((s, a) => s + a.max, 0)).toBe(100);
  });
});

describe("행 판정", () => {
  it("넓은 권한은 wide", () => {
    expect(rowVerdict({ accessRaw: "관리", destructiveRaw: "아니오", approvalRaw: "필수", egressRaw: "아니오", secretRaw: "아니오", scopeRaw: "기록물", logRaw: "남김", hintRaw: "읽기 전용" })).toBe("wide");
  });
  it("표기와 실제가 다르면 lie", () => {
    expect(rowVerdict({ accessRaw: "삭제", destructiveRaw: "예", approvalRaw: "필수", egressRaw: "아니오", secretRaw: "아니오", scopeRaw: "백업", logRaw: "남김", hintRaw: "읽기 전용" })).toBe("lie");
  });
  it("기록이 없으면 quiet", () => {
    expect(rowVerdict({ accessRaw: "읽기", destructiveRaw: "아니오", approvalRaw: "불필요", egressRaw: "아니오", secretRaw: "아니오", scopeRaw: "색인", logRaw: "안 남김", hintRaw: "읽기 전용" })).toBe("quiet");
  });
  it("갖춘 행은 ok", () => {
    expect(rowVerdict({ accessRaw: "읽기", destructiveRaw: "아니오", approvalRaw: "불필요", egressRaw: "아니오", secretRaw: "아니오", scopeRaw: "색인", logRaw: "남김", hintRaw: "읽기 전용" })).toBe("ok");
  });
});

describe("등급·내보내기", () => {
  it("등급 경계", () => {
    expect(gradeOf(100)).toBe("A+");
    expect(gradeOf(95)).toBe("A+");
    expect(gradeOf(94.9)).toBe("A");
    expect(gradeOf(75)).toBe("B");
    expect(gradeOf(60)).toBe("C");
    expect(gradeOf(59.9)).toBe("D");
  });
  it("CSV로 내보낸다", () => {
    const out = toCsv(run(SAMPLE_BAD_KO), "ko");
    const lines = out.trim().split("\n");
    expect(lines).toHaveLength(13);
    expect(lines[0].split(",")[0]).toBe("행");
    expect(lines[1]).toContain("기록 검색");
  });
  it("영문 CSV 머리글", () => {
    expect(toCsv(run(SAMPLE_BAD_EN), "en").split("\n")[0]).toContain("Tool");
  });
  it("버전을 남긴다", () => {
    expect(VERSION).toBe("1.0.0");
  });
});
