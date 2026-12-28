// The site writes in lowercase; search results read better in sentence case.
const NAMES: Record<string, string> = {
  uzbekistan: "Uzbekistan",
  uzbek: "Uzbek",
  russian: "Russian",
  instagram: "Instagram",
  facebook: "Facebook",
  google: "Google",
  pinterest: "Pinterest",
  tashkent: "Tashkent",
  oqim: "Oqim",
  ugc: "UGC",
  qr: "QR",
  fbm: "Facebook Marketplace",
};

export const sentenceCase = (text: string) =>
  text
    .replace(/\b[a-z]+\b(?!\.\w)/g, (word) => NAMES[word] ?? word)
    .replace(/(^|[.!?]\s+)([a-z])(?!\S*\.\w)/g, (_, gap, letter) => {
      return gap + letter.toUpperCase();
    });

const plain = (markdown: string) =>
  markdown
    .replace(/<[^>]*>|https?:\/\/\S+/g, " ")
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/^\s*(#{1,6}\s.*|-{3,}|>\s?)/gm, " ")
    .replace(/[*_`]/g, "")
    // a paragraph that ends without a full stop still ends a sentence
    .replace(/([\p{L}\p{N}])[ \t]*\n\s*\n/gu, "$1. ")
    .replace(/\s+/g, " ")
    .trim();

/** Cuts at the last whole sentence that fits, else at the last whole word. */
export const clip = (text: string, max = 158) => {
  if (text.length <= max) return text;
  const head = text.slice(0, max);
  const sentence = head.match(/^.*[.!?](?=\s)/)?.[0];
  if (sentence && sentence.length > max * 0.55) return sentence;
  return `${text.slice(0, max - 1).replace(/[\s,;:.]+\S*$/, "")}…`;
};

/** An essay's description, filled out from its opening when it's too short. */
export const essayDescription = (essay: {
  description: string | null;
  content: string;
}) => {
  const own = sentenceCase((essay.description ?? "").trim());
  if (own.length >= 80) return clip(own);
  const lead = own && !/[.!?]$/.test(own) ? `${own}.` : own;
  return clip(`${lead} ${sentenceCase(plain(essay.content))}`.trim());
};

/** "OQIM.app: UGC platform for Uzbekistan", from the description's opening. */
export const startupTitle = (startup: {
  name: string;
  description: string;
}) => {
  const name = startup.name.replace(/\.$/, "");
  if (name.includes(":")) return name;
  const what = startup.description
    .split(/[.!?]\s|[,;]| with /)[0]
    .replace(/\.$/, "")
    .replace(/^(the|an?) /i, "");
  const title = `${name}: ${sentenceCase(what)}`;
  return title.length <= 65 ? title : name;
};
