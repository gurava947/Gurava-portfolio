// Splits a heading into words so each can arrive on its own. The spaces stay between the spans, so it
// still reads, selects and wraps as one sentence.
export default function SplitWords({ text }) {
  return text.split(" ").map((word, index) => (
    <span key={`${word}-${index}`}>
      {index > 0 && " "}
      <span className="folio-word" style={{ "--word": index }}>{word}</span>
    </span>
  ));
}
