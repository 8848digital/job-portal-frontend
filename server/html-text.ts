// The words of a job description. The portal's HTML is not trusted and is never
// put in a page built here; only the text of it is, as lines without any tag.

const MAX_LENGTH = 200000;
const INLINE = ["a", "abbr", "b", "code", "em", "font", "i", "mark", "s", "small", "span", "strong", "sub", "sup", "u"];
/** Elements whose content is not text of the description. */
const SKIPPED = ["script", "style", "template", "noscript", "iframe", "svg", "math", "textarea", "title", "select"];
const NAMED: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };

const decode = (text: string): string =>
  text.replace(/&(?:#(\d{1,7})|#x([0-9a-f]{1,6})|([a-z]{2,4}));/gi, (whole, decimal, hex, name) => {
    if (name) return NAMED[name.toLowerCase()] ?? whole;
    const code = decimal ? parseInt(decimal, 10) : parseInt(hex, 16);
    const shown = code >= 32 && code <= 0x10ffff && (code < 0xd800 || code > 0xdfff);
    return shown ? String.fromCodePoint(code) : " ";
  });

/** The lines of text of an HTML or plain text description. */
export const textLines = (value: unknown): string[] => {
  if (typeof value !== "string") return [];
  const html = value.slice(0, MAX_LENGTH);
  const lower = html.toLowerCase();
  // In HTML a line break of the source is only a space.
  const isHtml = /<(p|br|div|li|h[1-6]|table)\b/i.test(html);
  const addText = (part: string) => (isHtml ? part.replace(/\s+/g, " ") : part);
  let text = "";
  let at = 0;
  while (at < html.length) {
    const open = html.indexOf("<", at);
    if (open === -1) {
      text += addText(html.slice(at));
      break;
    }
    text += addText(html.slice(at, open));
    const tag = /^<(\/?)([a-z][a-z0-9]*)|^<[!?]/i.exec(html.slice(open, open + 40));
    if (!tag) {
      text += "<";
      at = open + 1;
      continue;
    }
    const comment = html.startsWith("<!--", open);
    const close = comment ? html.indexOf("-->", open) : html.indexOf(">", open);
    if (close === -1) break;
    at = close + (comment ? 3 : 1);
    const name = (tag[2] || "").toLowerCase();
    if (!tag[1] && SKIPPED.indexOf(name) !== -1) {
      const end = lower.indexOf(`</${name}`, at);
      if (end === -1) break;
      at = end;
    } else if (name && INLINE.indexOf(name) === -1) {
      text += "\n";
    }
  }
  return text
    .split("\n")
    .map((line) => decode(line).replace(/\s+/g, " ").trim())
    .filter((line) => line !== "");
};
