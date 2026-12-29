/** A Netra Bot reply split on its **bold** markers; unpaired markers stay as text. */
export interface TextPart {
  text: string;
  bold: boolean;
}

export function boldParts(text: string): TextPart[] {
  const parts: TextPart[] = [];
  const re = /\*\*([^*\n]+?)\*\*/g;
  let at = 0;
  for (let m = re.exec(text); m; m = re.exec(text)) {
    if (m.index > at) parts.push({ text: text.slice(at, m.index), bold: false });
    parts.push({ text: m[1], bold: true });
    at = m.index + m[0].length;
  }
  if (at < text.length) parts.push({ text: text.slice(at), bold: false });
  return parts;
}
