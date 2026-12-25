/** Connects each progress bar to its article for screen readers */
export const articleIds = (index: number) => ({ tab: `article-tab-${index + 1}`, panel: `article-${index + 1}` });
