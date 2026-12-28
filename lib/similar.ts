const STOP = new Set(
  "about after again also always because been before being below between both came cannot could does doing done down each even ever every from gets give goes going have having here into itself just know like made make makes many more most much must myself never only other over really same should some something such than that their them then there these they thing things this those through under until very want wants were what when where which while will with without would your yours yourself dont doesnt didnt cant youre theyre thats isnt".split(
    " ",
  ),
);

type Text = {
  slug: string;
  title: string;
  description: string | null;
  content: string;
};

// how often each word appears; the title and description count extra
// because they say what an essay is about
const count = ({ title, description, content }: Text) => {
  const text = `${`${title} ${description ?? ""} `.repeat(3)}${content}`
    .toLowerCase()
    .replace(/<[^>]*>|https?:\/\/\S+/g, " ")
    .replace(/['’]/g, "");
  const counts = new Map<string, number>();
  for (const word of text.match(/[a-z]{4,}/g) ?? []) {
    if (STOP.has(word)) continue;
    const stem = word.replace(/(ing|ers|er|ed|es|s)$/, "");
    counts.set(stem, (counts.get(stem) ?? 0) + 1);
  }
  return counts;
};

/**
 * The slugs of the essays closest to one essay, nearest first. Compares
 * wording (tf-idf and cosine), so words every essay uses barely count.
 */
export function similarSlugs(slug: string, essays: Text[], limit = 3) {
  const counts = essays.map(count);
  const seenIn = new Map<string, number>();
  for (const words of counts)
    for (const word of words.keys())
      seenIn.set(word, (seenIn.get(word) ?? 0) + 1);

  const vectors = counts.map((words) => {
    const weights = new Map<string, number>();
    for (const [word, n] of words)
      weights.set(
        word,
        (1 + Math.log(n)) * Math.log(essays.length / seenIn.get(word)!),
      );
    const length = Math.hypot(...weights.values()) || 1;
    return { weights, length };
  });

  const self = vectors[essays.findIndex((e) => e.slug === slug)];
  if (!self) return [];
  return essays
    .map((essay, i) => {
      let dot = 0;
      for (const [word, weight] of self.weights)
        dot += weight * (vectors[i].weights.get(word) ?? 0);
      return {
        slug: essay.slug,
        score: dot / (self.length * vectors[i].length),
      };
    })
    .filter((e) => e.slug !== slug)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((e) => e.slug);
}
