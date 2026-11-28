import { Kbd } from "./kbd";

const groups = [
  { title: "원문 탐색", shortcuts: [
    ["← 또는 h", "왼쪽 항목"], ["→ 또는 l", "오른쪽 항목"],
    ["↑ 또는 k", "위 행"], ["↓ 또는 j", "아래 행"],
    ["Home 또는 0", "행의 첫 글자"], ["End 또는 $", "행의 마지막 글자"],
    ["Ctrl + Home 또는 g", "장의 첫 글자"], ["Ctrl + End 또는 G", "장의 마지막 글자"],
    ["Tab", "다음 조작으로 이동"], ["Shift + Tab", "이전 조작으로 이동"],
  ] },
  { title: "풀이", shortcuts: [
    ["Enter", "선택한 행·글자 풀이 열기"], ["Esc", "팝업 닫기"],
    ["d", "자형 분해 다시 보기"], ["[ / ]", "이전 / 다음 부수"],
    ["?", "키보드 도움말 열기·닫기"],
  ] },
  { title: "복습", shortcuts: [
    ["r", "간격 복습 일정 열기"], ["Space", "정답 보기"], ["1 / 2", "틀렸어요 / 맞았어요"],
  ] },
];

export function ShortcutGuide() {
  return <>{groups.map(group => <section className="shortcut-group" key={group.title}>
    <h3>{group.title}</h3>
    <dl>{group.shortcuts.map(([keys, action]) => <div key={keys}>
      <dt>{action}</dt>
      <dd>{keys.split(" ").map(key => key === "/" || key === "+" || key === "또는"
        ? <span key={key}>{key}</span> : <Kbd key={key}>{key}</Kbd>)}</dd>
    </div>)}</dl>
  </section>)}</>;
}
