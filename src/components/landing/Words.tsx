export function Words({ text, delay = 0 }: { text: string; delay?: number }) {
  return (
    <>
      {text.split(" ").map((w, i) => (
        <span key={i} className="inline-block overflow-hidden align-bottom px-[0.04em] pb-[0.12em]">
          <span className="lp-word" style={{ animationDelay: `${delay + i * 0.08}s` }}>{w}</span>
          {i < text.split(" ").length - 1 ? " " : ""}
        </span>
      ))}
    </>
  );
}
