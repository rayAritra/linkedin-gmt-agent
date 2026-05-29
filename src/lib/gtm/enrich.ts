import axios from "axios";

export async function enrichLeadFromWeb(input: { fullName: string; company: string }) {
  const q = encodeURIComponent(`${input.fullName} ${input.company} healthcare`);
  const url = `https://api.duckduckgo.com/?q=${q}&format=json&no_html=1&skip_disambig=1`;
  try {
    const { data } = await axios.get(url, { timeout: 8000 });
    const abstract = String(data?.AbstractText || "");
    const heading = String(data?.Heading || "");
    const related = Array.isArray(data?.RelatedTopics) ? data.RelatedTopics.length : 0;
    return {
      summary: [heading, abstract].filter(Boolean).join(" - ").slice(0, 500),
      signalCount: related > 0 ? 1 : 0,
    };
  } catch {
    return {
      summary: "",
      signalCount: 0,
    };
  }
}
