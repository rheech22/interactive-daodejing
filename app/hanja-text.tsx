/** Use the reader's Hanja typeface inside mixed Korean text. */
export function HanjaText({ text }: { text: string }) {
  return text.split(/(\p{Script=Han}+)/u).map((part, index) =>
    index % 2 ? <span className="hanja" key={index}>{part}</span> : part
  );
}
