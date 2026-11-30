/** Renders text written with `*stars*` around a phrase, setting that phrase in italics. */
export function withItalics(text: string) {
  return text
    .split("*")
    .map((part, index) =>
      index % 2 ? <em key={index}>{part}</em> : <span key={index}>{part}</span>,
    );
}
