/* ArticleCategory: Editorial content: articles and news. Kept separate from the guides because they age
   differently. A guide on seating memory is true indefinitely; an article about this year's platform pricing
   is stale within months. Modelling them as one type would mean either treating evergreen content as
   perishable or the reverse.
   ArticleBlock: One block of article content. Articles are structured, not raw HTML.
   updated: ISO date of the last substantive revision, when there has been one.
   perishable: Marks a piece as time-sensitive, so the reader is told it may have aged. */
import type { Localized } from '../types.ts';

export type ArticleCategory = 'news' | 'analysis' | 'buying' | 'testing' | 'opinion' | 'explainer';

export type ArticleBlock =
  | { type: 'paragraph'; text: Localized }
  | { type: 'heading'; text: Localized; id: string }
  | { type: 'list'; items: Localized<string[]>; ordered?: boolean }
  | { type: 'quote'; text: Localized; attribution?: string; source?: string }
  | { type: 'callout'; tone: 'info' | 'warning' | 'success'; label: Localized; text: Localized }
  | { type: 'table'; caption: Localized; headers: Localized<string[]>; rows: Localized<string[]>[] }
  | { type: 'photo'; slug: string; caption?: Localized }
  | { type: 'keyFigure'; value: string; label: Localized; note?: Localized };

export type Article = {
  slug: string;
  category: ArticleCategory;
  title: Localized;
  summary: Localized;
  published: string;
  updated?: string;
  perishable?: boolean;
  author: string;
  body: ArticleBlock[];
  related?: string[];
  tags: string[];
  photo?: string;
};
