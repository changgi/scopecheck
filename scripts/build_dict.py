#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Scopecheck 영문 사전을 만든다(키 = 화면에 보이는 한국어 그대로).

  python3 scripts/build_dict.py     → data/i18n-ko-en.json
"""
from __future__ import annotations

import json
import pathlib

ROOT = pathlib.Path(__file__).resolve().parents[1]

DICT = {
    "__title_en": "Scopecheck — what can this agent do",
    "__meta": {
        "og:locale": "en_US",
        "og:title": "What can this agent do",
        "og:description": "Paste an AI agent's tool permission ledger and Scopecheck checks least privilege, destructive action, data egress, secret access, human approval, scope, logging and declared behaviour — with the tools that are wrong. The ledger is never sent.",
        "twitter:title": "Scopecheck — what can this agent do",
        "twitter:description": "Delete, egress, secrets and admin rights on one screen. In the browser only.",
        "description": "Judge an AI agent's tool permissions on least privilege, destructive action, data egress, secret access, human approval, scope, logging and declared behaviour, and see which tools are dangerous. The ledger never leaves the browser.",
    },
    "__css": "",
    # ── 머리말 · 내비 ─────────────────────────────────────────────
    "Scopecheck 홈": "Scopecheck home",
    "AI 에이전트 도구 권한 점검": "AI agent tool permission check",
    "주요 섹션": "Main sections",
    "대장": "Ledger",
    "판정": "Verdict",
    "도구 목록": "Tools",
    "할 일": "To do",
    "보고서": "Report",
    "규칙": "Rules",
    "권한 대장 넣기로 바로 가기": "Skip to the permission ledger input",
    # ── 히어로 ───────────────────────────────────────────────────
    "이 에이전트는": "What can this agent",
    "무엇까지 할 수 있는가": "actually do",
    "AI 에이전트에 연결된 도구 권한 대장을 그대로 넣으면 도구마다 여덟 신호 — 최소 권한, 파괴적 동작, 외부 전송, 비밀 접근, 승인 관문, 범위 한정, 기록·감사, 선언 정합 — 를 견주어 어느 도구가 위험한지 가려냅니다. 어긋난 행 번호와 관리·전체 범위·승인 없는 삭제를 함께 적고, 줄일 순서를 남깁니다. 대장은 저장되지도 전송되지도 않습니다.": "Paste the tool permission ledger of an AI agent as it is: for each tool Scopecheck compares eight signals — least privilege, destructive action, data egress, secret access, human approval, scope, logging, and declared behaviour — and shows which tool is dangerous. The row numbers, admin and whole scopes, and unapproved deletes are written beside it, with an order to cut them. The ledger is neither stored nor sent.",
    "바로 판정하기": "Try the sample",
    "내 대장 넣기": "Try my own ledger",
    "판정 규칙": "Verdict rules",
    "판정 신호": "decision signals",
    "표본 도구": "sample tools",
    "지적": "findings",
    "지적 15건": "15 findings",
    "전송": "sent",
    "표본 · 한빛기록원 기록 비서": "Sample · Hanbit Archives records assistant",
    "12행 · 13열": "12 rows · 13 columns",
    "여덟 신호 가운데 넷": "Four of the eight signals",
    "최소 권한": "Least privilege",
    "파괴적 동작": "Destructive action",
    "외부 전송": "Data egress",
    "승인 관문": "Human approval",
    "도구": "Tool",
    "도구 수": "Tools",
    "권한": "Access",
    "승인": "Approval",
    "원문 내려받기": "Fetch original",
    "읽기": "read",
    "없음": "none",
    "기록 삭제": "Delete records",
    "삭제": "delete",
    "권한 관리": "Manage permissions",
    "관리": "admin",
    "자동": "auto",
    "승인 대상": "needs approval",
    "승인 있음": "approved",
    "표본 도구 권한 대장 판정 요약": "Sample tool permission ledger verdict summary",
    # ── 01 대장 ──────────────────────────────────────────────────
    "01 — 대장": "01 — Ledger",
    "도구 권한 대장을 그대로 넣으세요": "Paste the tool permission ledger as it is",
    "머리글 한 줄과 도구마다 한 줄이면 됩니다. 쉼표와 탭을 모두 받고, 엑셀에서 복사한 표를 붙여넣어도 됩니다. 권한 칸에는 읽기·쓰기·삭제·관리, 승인 칸에는 필수·불필요·자동, 범위 칸에는 실제로 닿는 대상(기록물 색인, 사용자 폴더, 전체)을 적어 주세요. 대장은 브라우저 안에서만 읽습니다.": "One header line and one line per tool is enough. Commas and tabs both work, and a table copied from a spreadsheet pastes as is. In the access column write read, write, delete or admin; in approval write required, not required or auto; in scope name what the tool really reaches (records index, user folder, everything). The ledger is read in the browser only.",
    "도구 권한 대장": "Tool permission ledger",
    "대장 파일 고르기": "Choose a ledger file",
    "표본 — 손볼 곳이 많은 대장": "Sample — a ledger with many places to fix",
    "표본 — 요건을 갖춘 대장": "Sample — a ledger that meets the rules",
    "판정하기": "Judge",
    "비우기": "Clear",
    "머리글 예 — 도구ID, 도구명, 서버, 권한, 파괴적, 외부전송, 비밀접근, 승인, 범위, 데이터등급, 기록, 정의고정, 위험표기. 열 이름이 조금 달라도 알아보고, 없는 열은 건너뜁니다.": "Header example — tool ID, tool name, server, access, destructive, egress, secrets, approval, scope, data class, log, pin, hint. Column names may differ slightly; absent columns are skipped.",
    # ── 02 판정 ──────────────────────────────────────────────────
    "02 — 판정": "02 — Verdict",
    "이 대장은 권한을 좁혀 두었나": "Has this ledger kept the permissions narrow",
    "점수는 여덟 신호의 합입니다. 점수와 별도로, 이 도구가 보지 못하는 것(서버 코드가 실제로 하는 일, 프롬프트 주입으로 도구가 속는지, 승인 화면이 우회되는지)을 늘 함께 적습니다.": "The score is the sum of eight signals. Apart from the score, the page always says what this check cannot know: what the server code actually does, whether a prompt injection can turn a tool, and whether the approval screen can be bypassed.",
    "도구 권한 정합 점수": "Tool permission score",
    "높음": "High",
    "보통": "Medium",
    "낮음": "Low",
    "여덟 신호": "Eight signals",
    "발견한 것": "What was found",
    "전체": "All",
    "심각도 필터": "Filter by severity",
    # ── 03 도구 ──────────────────────────────────────────────────
    "03 — 도구": "03 — Tools",
    "어느 도구부터 줄일까": "Which tool to cut first",
    "막대 하나가 도구 하나이고, 길이는 그 행의 점수입니다. 점수가 낮은 도구부터 줄이면 대장 전체가 가장 빨리 올라갑니다. 90점 아래 행은 표시를 붙였습니다.": "One bar is one tool and its length is that row's score. Cutting the lowest tools first raises the whole ledger fastest. Rows under 90 are marked.",
    "행별 점수": "Score by row",
    "90점 이상": "90 or above",
    "75–90점": "75–90",
    "75점 미만": "under 75",
    "행 평균": "row average",
    "가장 낮은 행": "lowest row",
    "90점 미만": "under 90",
    "권한·승인·기록": "Access, approval, logging",
    "문제 유형 필터": "Filter by problem type",
    "기록": "Log",
    "범위": "Scope",
    # ── 04 할 일 ─────────────────────────────────────────────────
    "04 — 할 일": "04 — To do",
    "이번에 고칠 세 가지": "Three things to fix now",
    "점수를 가장 많이 잃은 신호부터 정합니다. 고친 뒤 같은 대장을 다시 넣어 점수와 지적 행 수가 어떻게 움직이는지 남기세요.": "They start from the signal that lost the most. After fixing, put the same ledger in again and record how the score and the number of flagged rows move.",
    "확인 목록": "Checklist",
    # ── 05 보고서 ────────────────────────────────────────────────
    "05 — 보고서": "05 — Report",
    "숫자에 조건을 붙여": "Put the conditions next to the numbers",
    "문장마다 그 숫자가 나온 조건(도구 수, 고위험 수, 적용한 규칙과 그 근거)을 함께 적습니다. 이 보고서는 보안 심사를 대신하지 않고, 도구를 붙이기 전 자체 점검 회의에 올릴 근거만 남깁니다.": "Every sentence carries the conditions that produced the number — tool count, high-risk count, the rules applied and their source. This report does not replace a security review; it leaves the evidence to bring to a self-check meeting before tools are connected.",
    "문장 복사": "Copy sentences",
    "Markdown 저장": "Save Markdown",
    "CSV 저장": "Save CSV",
    "인쇄 · PDF": "Print · PDF",
    # ── 06 규칙 ──────────────────────────────────────────────────
    "06 — 규칙": "06 — Rules",
    "무엇을 세고, 무엇은 세지 않는가": "What is counted, and what is not",
    "주석은 권한을 막지 않는다": "An annotation does not bound a tool",
    "MCP 사양은 도구의 주석(annotations)을 신뢰하는 서버에서 받은 것이 아니면 믿지 말라고 하고, 호스트가 도구를 부르기 전에 사용자의 명시적 동의를 받아야 한다고 정합니다. 읽기 전용이라는 표기는 안내일 뿐 권한을 제한하지 않으므로, 이 도구는 표기와 실제 권한이 다르면 높음으로 셉니다. 다만 서버 코드가 실제로 무엇을 하는지, 프롬프트 주입으로 도구가 속는지는 대장만으로 알 수 없습니다.": "The MCP specification says tool annotations must not be trusted unless they come from a trusted server, and that a host must obtain the user's explicit consent before invoking a tool. A read-only label is guidance, not a limit, so this tool counts a label that disagrees with the real access as high. What the server code actually does, and whether a prompt injection can turn a tool, cannot be known from the ledger.",
    "최소 권한, 좁은 범위, 사람의 거부": "Least privilege, narrow scope, a person's refusal",
    "OWASP MCP Security Cheat Sheet는 서버마다 필요한 최소 권한만 주고, 와일드카드나 전권 범위를 쓰지 말며, 삭제·금전·데이터 공유 같은 민감한 동작에는 사람의 확인을 받으라고 합니다. 도구 정의는 해시로 고정해, 정의가 바뀌면 사람이 검토하게 해야 합니다. 이 도구는 대장에 적힌 권한·범위·승인·기록·표기만 읽고, 승인 화면이 실제로 우회되지 않는지는 확인하지 못합니다.": "The OWASP MCP Security Cheat Sheet asks for the minimum permissions each server needs, no wildcard or all-powerful scopes, and human confirmation on sensitive actions such as delete, money and data sharing. Tool definitions should be pinned by hash so a change comes back to a person for review. This tool reads only the access, scope, approval, logging and annotations in the ledger; it cannot confirm that the approval screen cannot be bypassed.",
    "대장은 남지 않는다": "The ledger does not stay",
    "붙여넣은 대장은 브라우저 안에서만 읽고, 판정이 끝나면 아무것도 저장하지 않습니다. 내려받는 보고서·CSV는 사용자가 직접 저장할 때만 만들어집니다. 표본은 모두 가상 기관의 가상 에이전트와 가상 도구이며, 실제 서버 이름이나 도구와 관계가 없습니다.": "A pasted ledger is read in the browser only, and nothing is kept once the check ends. The report and CSV are created only when you save them. Every sample is an invented agent with invented tools of an invented institution, unrelated to any real server or tool.",
    "이 도구는 대장에 적힌 값만 봅니다. 서버 코드의 실제 동작, 프롬프트 주입과 도구 오염, 승인 화면의 우회 가능성, 토큰 수명과 저장 위치는 확인하지 못합니다. 기관의 보안 지침이 이 기준과 다르면 기관 지침을 먼저 따르세요. 이 페이지는 보안 인증이나 법률 자문이 아닙니다.": "This tool sees only the values written in the ledger. It cannot confirm the server code's real behaviour, prompt injection and tool poisoning, whether the approval screen can be bypassed, or token lifetime and storage. Where an institution's security guidance differs, follow the institution first. This page is not a security certification or legal advice.",
    # ── 바닥글 ───────────────────────────────────────────────────
    "AI 에이전트에 연결된 도구 권한 대장에서 최소 권한, 파괴적 동작, 외부 전송, 비밀 접근, 승인 관문, 범위 한정, 기록·감사, 선언 정합을 여덟 신호로 판정하고 위험한 도구를 짚는 정적 페이지입니다. 대장을 저장하거나 어디로 보내지 않습니다.": "A static page that judges an AI agent's tool permission ledger on least privilege, destructive action, data egress, secret access, human approval, scope, logging and declared behaviour, and points at the dangerous tools. It neither stores the ledger nor sends it anywhere.",
    "바닥글 링크": "Footer links",
    "GitHub 저장소": "GitHub repository",
    "사용 안내": "User guide",
    "MIT 라이선스": "MIT licence",
    "판정 기준": "Verdict rules",
    "만든 사람": "Made by",
    "© 2026 송창기 · MIT License · 개인정보 처리 없음(no server)": "© 2026 Song Chang-gi · MIT License · no personal data (no server)",
    "버전": "Version",
    "· 외부 CDN 0 · 정적 페이지": "· no external CDN · static page",
    "이 도구는 브라우저에서 대장을 셉니다. JavaScript를 켜 주세요.": "This tool counts the ledger in your browser. Please turn on JavaScript.",
}


def main() -> None:
    (ROOT / "data" / "i18n-ko-en.json").write_text(
        json.dumps(DICT, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    keys = [k for k in DICT if not k.startswith("__")]
    print(f"{len(keys)} keys written")


if __name__ == "__main__":
    main()
