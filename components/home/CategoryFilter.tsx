"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { ALL, type CategoryFilterValue } from "./types";

type FilterState = {
  category: CategoryFilterValue;
  setCategory: (category: CategoryFilterValue) => void;
};

const FilterContext = createContext<FilterState | null>(null);

/** 首页的分类大按钮和文章列表的筛选按钮共用同一个“当前分类”。 */
export function CategoryFilterProvider({ children }: { children: ReactNode }) {
  const [category, setCategory] = useState<CategoryFilterValue>(ALL);
  return <FilterContext value={{ category, setCategory }}>{children}</FilterContext>;
}

export function useCategoryFilter(): FilterState {
  const value = useContext(FilterContext);
  if (!value) throw new Error("useCategoryFilter 必须在 CategoryFilterProvider 里使用");
  return value;
}
