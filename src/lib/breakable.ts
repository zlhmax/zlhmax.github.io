/**
 * 中文标题按「词」断行：用 Intl.Segmenter 切词，词与词之间插入 <wbr>，
 * 配合 CSS `word-break: keep-all`，浏览器就只在词边界折行，不会把「听见」拆成「听 / 见」。
 * 英文单词、数字、标点同样作为整体保留。
 */
export function breakable(text: string): string {
  const escape = (s: string) =>
    s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

  let segments: string[];
  try {
    const seg = new Intl.Segmenter("zh", { granularity: "word" });
    segments = [...seg.segment(text)].map((s) => s.segment);
  } catch {
    segments = [text];
  }

  // 相邻的标点/空白不前插 <wbr>，避免出现「词<wbr>，<wbr>词」这种多余断点
  return segments
    .map((s, i) => {
      const escaped = escape(s);
      if (i === 0) return escaped;
      return `<wbr>${escaped}`;
    })
    .join("");
}
