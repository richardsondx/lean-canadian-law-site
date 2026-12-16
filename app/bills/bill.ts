export type Bill = { number: string; session: string; url: string };

export function identify(raw: string, session = "45-1"): Bill | null {
  const value = raw.trim().replace(/[‐‑–—]/g, "-");
  const link =
    /^https:\/\/(?:www\.)?parl\.ca\/(?:legisinfo|documentviewer)\/(?:en|fr)\/(?:(?:bill|projet-de-loi)\/(\d+-\d+)|(\d+-\d+)\/(?:bill|projet-loi))\/([cs]-\d+[a-z]?)(?:[/?#].*)?$/i.exec(
      value,
    );
  const short =
    /^(?:(?:bill|projet de loi)\s+)?([cs])\s*-?\s*([1-9]\d{0,3}[a-z]?)$/i.exec(
      value,
    );
  if (!link && !short) return null;
  const number = (link ? link[3] : short![1] + "-" + short![2]).toUpperCase();
  const term = link?.[1] || link?.[2] || session.trim();
  if (!/^[1-9]\d?-[1-9]\d?$/.test(term)) return null;
  return {
    number,
    session: term,
    url:
      "https://www.parl.ca/legisinfo/en/bill/" +
      term +
      "/" +
      number.toLowerCase(),
  };
}
