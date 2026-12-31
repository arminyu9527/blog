import type { CategorySlug } from "@/site.config";

/** 首页上展示的一个分类（只包含有文章的分类）。 */
export type CategoryOption = {
  slug: CategorySlug;
  name: string;
  description: string;
  count: number;
};

export const ALL = "all";
export type CategoryFilterValue = CategorySlug | typeof ALL;
