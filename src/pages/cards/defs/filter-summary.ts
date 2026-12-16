import type { CardDefPreviewRes } from '@/apis/cards';
import {
  filterMonthLabelMap,
  typeOptions
} from '@/pages/cards/defs/form-schema';

/** 解析后筛选条件的可读摘要（池子预览标题下展示） */
export const filterSummary = (filter: CardDefPreviewRes['resolvedFilter']) => {
  const parts: string[] = [];
  if (filter.type) {
    const label = typeOptions.find(o => o.value === filter.type)?.label;
    parts.push(label ?? filter.type);
  }
  if (filter.tagId) parts.push(`标签 ${filter.tagId.slice(0, 8)}…`);
  if (filter.year !== undefined && filter.year !== 'all') {
    parts.push(`${filter.year} 年`);
  }
  if (filter.month && filter.month !== 'all') {
    parts.push(filterMonthLabelMap[filter.month] ?? filter.month);
  }
  return parts.length ? parts.join(' · ') : '全部番剧';
};
