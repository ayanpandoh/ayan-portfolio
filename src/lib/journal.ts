// Only published entries are listed. Use ISO dates. Each string is a paragraph.
export const articles: {
  slug: string;
  title: string;
  date: string;
  paragraphs: string[];
  published: boolean;
}[] = [];
export const published = articles
  .filter((a) => a.published)
  .sort((a, b) => b.date.localeCompare(a.date));
