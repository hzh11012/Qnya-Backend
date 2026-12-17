const CN_DIGITS = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九'];

/** 阿拉伯数字转中文数字（支持 1-99，超出回退阿拉伯数字） */
const toChineseNumber = (n: number): string => {
  if (!Number.isInteger(n) || n <= 0 || n > 99) return String(n);
  if (n < 10) return CN_DIGITS[n];
  if (n === 10) return '十';
  const tens = Math.floor(n / 10);
  const ones = n % 10;
  return `${tens > 1 ? CN_DIGITS[tens] : ''}十${ones ? CN_DIGITS[ones] : ''}`;
};

/**
 * 季展示列（season 必填，只作系列内排序号）：
 * 优先季名称；剧场版显示「剧场版」；正整数显示第N季；
 * 0 / x.5 不自动拼「第0季」「第1.5季」，直接显示数字。
 */
export const formatSeason = (
  season: number,
  seasonName: string | null,
  type?: string | null
) => {
  if (seasonName) return seasonName;
  if (type === 'movie') return '剧场版';
  if (Number.isInteger(season) && season > 0)
    return `第${toChineseNumber(season)}季`;
  return String(season);
};
