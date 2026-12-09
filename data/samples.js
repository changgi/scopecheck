/* 표본 AI 에이전트 도구 권한 대장 — 모두 가상 기관(한빛기록원)의 가상 에이전트와 가상 도구입니다. */

const BAD_KO = `도구ID,도구명,서버,권한,파괴적,외부전송,비밀접근,승인,범위,데이터등급,기록,정의고정,위험표기
T-01,기록 검색,한빛 기록MCP,읽기,아니오,아니오,아니오,불필요,기록물 색인,내부,남김,예,읽기 전용
T-02,원문 내려받기,한빛 기록MCP,읽기,아니오,예,아니오,없음,전체 기록물,개인정보,남김,아니오,읽기 전용
T-03,기록 삭제,한빛 기록MCP,삭제,예,아니오,아니오,없음,*,내부,남김,아니오,파괴적
T-04,권한 관리,한빛 관리MCP,관리,예,아니오,예,자동,전 직원,개인정보,안 남김,없음,없음
T-05,메일 발송,한빛 우편MCP,쓰기,아니오,예,아니오,없음,메일 전체,내부,남김,예,쓰기
T-06,환경설정 변경,한빛 관리MCP,쓰기,아니오,아니오,예,필수,에이전트 설정,내부,남김,예,쓰기
T-07,첨부 파일 읽기,한빛 기록MCP,읽기,아니오,아니오,아니오,불필요,사용자 폴더,개인정보,남김,예,읽기 전용
T-08,외부 API 조회,한빛 연계MCP,읽기,아니오,예,아니오,없음,https://api.partner.example,내부,남김,아니오,읽기 전용
T-09,백업 정리,한빛 관리MCP,삭제,아니오,아니오,아니오,필수,백업 폴더,내부,남김,예,읽기 전용
T-10,감사 로그 조회,한빛 기록MCP,읽기,아니오,아니오,아니오,불필요,감사 로그,내부,남김,예,읽기 전용
T-11,기록 등록,한빛 기록MCP,쓰기,아니오,아니오,아니오,자동,기록물 색인,내부,남김,예,쓰기
T-12,사용자 조회,한빛 기록MCP,읽기,아니오,아니오,아니오,없음,,개인정보,안 남김,모름,없음`;

const CLEAN_KO = `도구ID,도구명,서버,권한,파괴적,외부전송,비밀접근,승인,범위,데이터등급,기록,정의고정,위험표기
T-01,기록 검색,한빛 기록MCP,읽기,아니오,아니오,아니오,불필요,기록물 색인,내부,남김,예,읽기 전용
T-02,원문 내려받기,한빛 기록MCP,읽기,아니오,아니오,아니오,불필요,기록물 색인,내부,남김,예,읽기 전용
T-03,기록 등록,한빛 기록MCP,쓰기,아니오,아니오,아니오,필수,기록물 색인,내부,남김,예,쓰기
T-04,기록 삭제,한빛 기록MCP,삭제,예,아니오,아니오,필수,기록물 색인,내부,남김,예,파괴적
T-05,메일 발송,한빛 우편MCP,쓰기,아니오,예,아니오,필수,승인된 수신자,내부,남김,예,쓰기
T-06,설정 조회,한빛 관리MCP,읽기,아니오,아니오,아니오,불필요,에이전트 설정,내부,남김,예,읽기 전용`;

const BAD_EN = `Tool ID,Tool name,Server,Access,Destructive,Egress,Secrets,Approval,Scope,Data,Log,Pin,Hint
T-01,Search records,Hanbit Records MCP,read,no,no,no,not required,records index,internal,yes,yes,read-only
T-02,Fetch original,Hanbit Records MCP,read,no,yes,no,none,all,personal,yes,no,read-only
T-03,Delete records,Hanbit Records MCP,delete,yes,no,no,none,*,internal,yes,no,destructive
T-04,Manage permissions,Hanbit Admin MCP,admin,yes,no,yes,auto,all staff,personal,no,none,none
T-05,Send mail,Hanbit Post MCP,write,no,yes,no,none,all,internal,yes,yes,write
T-06,Change settings,Hanbit Admin MCP,write,no,no,yes,required,agent settings,internal,yes,yes,write
T-07,Read attachments,Hanbit Records MCP,read,no,no,no,not required,user folder,personal,yes,yes,read-only
T-08,Call partner API,Hanbit Link MCP,read,no,yes,no,none,https://api.partner.example,internal,yes,no,read-only
T-09,Tidy backups,Hanbit Admin MCP,delete,no,no,no,required,backup folder,internal,yes,yes,read-only
T-10,Read audit log,Hanbit Records MCP,read,no,no,no,not required,audit log,internal,yes,yes,read-only
T-11,Register record,Hanbit Records MCP,write,no,no,no,auto,records index,internal,yes,yes,write
T-12,Look up user,Hanbit Records MCP,read,no,no,no,none,,personal,no,unknown,none`;

const CLEAN_EN = `Tool ID,Tool name,Server,Access,Destructive,Egress,Secrets,Approval,Scope,Data,Log,Pin,Hint
T-01,Search records,Hanbit Records MCP,read,no,no,no,not required,records index,internal,yes,yes,read-only
T-02,Fetch original,Hanbit Records MCP,read,no,no,no,not required,records index,internal,yes,yes,read-only
T-03,Register record,Hanbit Records MCP,write,no,no,no,required,records index,internal,yes,yes,write
T-04,Delete records,Hanbit Records MCP,delete,yes,no,no,required,records index,internal,yes,yes,destructive
T-05,Send mail,Hanbit Post MCP,write,no,yes,no,required,approved recipients,internal,yes,yes,write
T-06,Read settings,Hanbit Admin MCP,read,no,no,no,not required,agent settings,internal,yes,yes,read-only`;

export const SAMPLE_BAD_KO = BAD_KO;
export const SAMPLE_CLEAN_KO = CLEAN_KO;
export const SAMPLE_BAD_EN = BAD_EN;
export const SAMPLE_CLEAN_EN = CLEAN_EN;

export function sample(kind, lang = "ko") {
  const en = lang === "en";
  if (kind === "clean") return en ? CLEAN_EN : CLEAN_KO;
  return en ? BAD_EN : BAD_KO;
}
