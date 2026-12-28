/** A startup's press: one article per line, "Title | link | image | outlet | date". */
export const parsePress = (press: string | null) =>
  (press ?? "")
    .split("\n")
    .map((line) => line.split("|").map((x) => x.trim()))
    .filter(([title, url]) => title && url?.startsWith("http"))
    .map(([title, url, image, outlet, date]) => ({
      title,
      url,
      image: image || undefined,
      outlet: outlet || new URL(url).hostname.replace(/^www\./, ""),
      date: date || undefined,
    }));
