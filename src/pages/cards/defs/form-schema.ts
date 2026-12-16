import { z } from 'zod';
import type {
  CardDefCreateBody,
  CardDefItem,
  CardDefPreviewBody
} from '@/apis/cards';
import { ANIME_TYPES, ANIME_TYPE_OPTIONS } from '@/lib/anime-types';

export { ANIME_TYPES };

export const CARD_PACK_LAYERS = ['season', 'year', 'tag', 'craft'] as const;
export type CardPackLayer = (typeof CARD_PACK_LAYERS)[number];

export const CARD_TIERS = ['N', 'R', 'SR', 'SSR', 'UR'] as const;

export const layerOptions = [
  { label: '季度包（按类型）', value: 'season' },
  { label: '年度包（按年份）', value: 'year' },
  { label: '标签包', value: 'tag' },
  { label: '基础包（合成）', value: 'craft' }
];

export const layerLabelMap: Record<CardPackLayer, string> = {
  season: '季度包',
  year: '年度包',
  tag: '标签包',
  craft: '基础包'
};

/** 表头筛选用短标签：只展示「xx包」 */
export const layerFilterOptions = CARD_PACK_LAYERS.map(value => ({
  label: layerLabelMap[value],
  value
}));

/** 新建/切换层时的默认层权重（与 seeder 的层份额一致；同层权重会整体同步） */
export const layerDefaultWeight: Record<CardPackLayer, number> = {
  season: 84,
  year: 6,
  tag: 10,
  craft: 0
};

/** 番剧类型选项：与番剧管理「新增/编辑」弹窗共用同一份文案 */
export const typeOptions = ANIME_TYPE_OPTIONS;

/** 筛选年份：全部年份 + 1990 年至今年（倒序） */
const CURRENT_YEAR = new Date().getFullYear();
export const filterYearOptions = [
  { label: '全部年份', value: 'all' },
  ...Array.from({ length: CURRENT_YEAR - 1989 }, (_, index) => {
    const year = CURRENT_YEAR - index;
    return { label: String(year), value: String(year) };
  })
];

export const filterMonthLabelMap: Record<string, string> = {
  january: '1 月番',
  april: '4 月番',
  july: '7 月番',
  october: '10 月番'
};

/** 筛选季度：全部季度 + 四个月份档 */
export const filterMonthOptions = [
  { label: '全部季度', value: 'all' },
  ...Object.entries(filterMonthLabelMap).map(([value, label]) => ({
    label,
    value
  }))
];

export const weightModeOptions = [
  { label: '√池子加权（sqrt）', value: 'sqrt' },
  { label: '层内均分（equal）', value: 'equal' }
];

export const tierOptions = CARD_TIERS.map(tier => ({
  label: tier,
  value: tier
}));

export const enabledOptions = [
  { label: '启用', value: 'true' },
  { label: '停用', value: 'false' }
];

/** 封面图案选项（与前端 pack-art.ts 的 pattern 渲染分支一一对应） */
export const patternOptions = [
  { label: '樱花', value: 'sakura' },
  { label: '祥云', value: 'cloud' },
  { label: '星轨', value: 'starwave' },
  { label: '涟漪', value: 'ripple' },
  { label: '放射', value: 'radial' },
  { label: '菱格', value: 'lattice' },
  { label: '书本', value: 'book' },
  { label: '手柄', value: 'pad' },
  { label: '胶片', value: 'film' },
  { label: '齿轮', value: 'gear' },
  { label: '火焰', value: 'flame' },
  { label: '冰晶', value: 'frost' },
  { label: '叶脉', value: 'leaf' },
  { label: '月相', value: 'moon' },
  { label: '蜂巢', value: 'hex' },
  { label: '雷电', value: 'bolt' },
  { label: '电路', value: 'circuit' },
  { label: '音律', value: 'music' }
];

/** 默认档位权重（与 seeder 一致） */
const defaultTierWeights = {
  N: 46.5,
  R: 33,
  SR: 15,
  SSR: 4,
  UR: 1.5
};

/** 把档位权重限制在封顶档位内，并归一到合计 100 */
export const normalizeTierWeights = (
  weights: Record<(typeof CARD_TIERS)[number], number>,
  maxTier: (typeof CARD_TIERS)[number]
): Record<(typeof CARD_TIERS)[number], number> => {
  const result = { N: 0, R: 0, SR: 0, SSR: 0, UR: 0 };
  const allowed = CARD_TIERS.slice(0, CARD_TIERS.indexOf(maxTier) + 1);
  for (const tier of allowed) {
    const value = weights[tier];
    result[tier] =
      typeof value === 'number' && Number.isFinite(value) && value > 0
        ? value
        : 0;
  }
  let total = allowed.reduce((sum, tier) => sum + result[tier], 0);
  if (total <= 0) {
    for (const tier of allowed) result[tier] = defaultTierWeights[tier];
    total = allowed.reduce((sum, tier) => sum + result[tier], 0);
  }
  let allocated = 0;
  allowed.forEach((tier, index) => {
    if (index === allowed.length - 1) {
      result[tier] = Math.round((100 - allocated) * 10) / 10;
    } else {
      const scaled = Math.round((result[tier] / total) * 1000) / 10;
      result[tier] = scaled;
      allocated += scaled;
    }
  });
  return result;
};

const cardDefFormBaseSchema = z.object({
  title: z.string().trim().min(1, '标题不能为空').max(24, '标题最多 24 个字符'),
  subtitle: z
    .string()
    .trim()
    .min(1, '副标题不能为空')
    .max(32, '副标题最多 32 个字符'),
  layer: z.enum(CARD_PACK_LAYERS),
  layerWeight: z.number().int().min(0).max(100),
  weightMode: z.enum(['sqrt', 'equal']),
  themeHue: z.number().int().min(0).max(360),
  pattern: z
    .string()
    .trim()
    .min(1, 'pattern 不能为空')
    .max(16, 'pattern 最多 16 个字符'),
  maxTier: z.enum(CARD_TIERS),
  minPool: z.number().int().min(0).max(32767),
  enabled: z.enum(['true', 'false']),
  tierWeights: z.object({
    N: z.number().min(0).max(100),
    R: z.number().min(0).max(100),
    SR: z.number().min(0).max(100),
    SSR: z.number().min(0).max(100),
    UR: z.number().min(0).max(100)
  }),
  // 以下为 filter 的扁平表单表示（随 layer 条件生效，提交时拼回 filter 对象）
  filterType: z.string(),
  filterTagId: z.string(),
  filterYear: z.string(),
  filterMonth: z.string()
});

export const cardDefFormSchema = cardDefFormBaseSchema.superRefine(
  (value, ctx) => {
    const tierSum =
      value.tierWeights.N +
      value.tierWeights.R +
      value.tierWeights.SR +
      value.tierWeights.SSR +
      value.tierWeights.UR;
    if (Math.abs(tierSum - 100) >= 0.01) {
      ctx.addIssue({
        code: 'custom',
        path: ['tierWeights'],
        message: '档位权重合计必须等于 100'
      });
    }

    const maxTierIndex = CARD_TIERS.indexOf(value.maxTier);
    for (const tier of CARD_TIERS.slice(maxTierIndex + 1)) {
      if (value.tierWeights[tier] > 0) {
        ctx.addIssue({
          code: 'custom',
          path: ['tierWeights', tier],
          message: `高于封顶档位 ${value.maxTier} 的 ${tier} 权重必须为 0`
        });
      }
    }

    if (
      value.layer === 'season' &&
      !(ANIME_TYPES as readonly string[]).includes(value.filterType)
    ) {
      ctx.addIssue({
        code: 'custom',
        path: ['filterType'],
        message: '季度包必须选择番剧类型'
      });
    }

    if (value.layer === 'tag' && !value.filterTagId) {
      ctx.addIssue({
        code: 'custom',
        path: ['filterTagId'],
        message: '标签包必须选择标签'
      });
    }

    if (value.layer === 'craft' && value.layerWeight !== 0) {
      ctx.addIssue({
        code: 'custom',
        path: ['layerWeight'],
        message: '基础包不参与掉落，层权重必须为 0'
      });
    }
  }
);

export type CardDefFormValues = z.infer<typeof cardDefFormBaseSchema>;

export const emptyCardDefFormValues = (): CardDefFormValues => ({
  title: '',
  subtitle: '全部年份',
  layer: 'season',
  layerWeight: layerDefaultWeight.season,
  weightMode: 'sqrt',
  themeHue: 338,
  pattern: 'sakura',
  maxTier: 'UR',
  minPool: 5,
  enabled: 'true',
  tierWeights: { ...defaultTierWeights },
  filterType: 'japanese',
  filterTagId: '',
  filterYear: 'all',
  filterMonth: 'all'
});

export const defToFormValues = (def: CardDefItem): CardDefFormValues => ({
  title: def.title,
  subtitle: def.subtitle,
  layer: def.layer,
  layerWeight: def.layerWeight,
  weightMode: def.weightMode,
  themeHue: def.themeHue,
  pattern: def.pattern,
  maxTier: def.maxTier,
  minPool: def.minPool,
  enabled: String(def.enabled) as 'true' | 'false',
  tierWeights: normalizeTierWeights(def.tierWeights, def.maxTier),
  filterType: def.filter.type ?? 'japanese',
  filterTagId: def.filter.tagId ?? '',
  filterYear:
    def.filter.year === undefined || def.filter.year === 'all'
      ? 'all'
      : String(def.filter.year),
  filterMonth: def.filter.month ?? 'all'
});

/** 把扁平表单拼回后端 filter（按层裁剪无关字段）；不完整时返回 null（不发起预览） */
const buildFilter = (
  values: CardDefFormValues
): CardDefPreviewBody['filter'] | null => {
  if (values.layer === 'craft') return {};
  const year =
    values.filterYear && values.filterYear !== 'all'
      ? Number(values.filterYear)
      : 'all';
  const month = (
    values.filterMonth && values.filterMonth !== 'all'
      ? values.filterMonth
      : 'all'
  ) as NonNullable<CardDefPreviewBody['filter']['month']>;
  const timeFilter =
    typeof year === 'number' && Number.isFinite(year)
      ? { year, month }
      : { year: 'all' as const, month };

  switch (values.layer) {
    case 'season':
      if (!(ANIME_TYPES as readonly string[]).includes(values.filterType)) {
        return null;
      }
      return {
        type: values.filterType as (typeof ANIME_TYPES)[number],
        ...timeFilter
      };
    case 'year':
      return { ...timeFilter };
    case 'tag':
      return values.filterTagId
        ? { tagId: values.filterTagId, ...timeFilter }
        : null;
  }
};

export const formValuesToPreviewBody = (
  values: CardDefFormValues
): CardDefPreviewBody | null => {
  const filter = buildFilter(values);
  if (!filter) return null;
  return { layer: values.layer, filter };
};

export const formValuesToCreateBody = (
  values: CardDefFormValues
): CardDefCreateBody => {
  const filter = buildFilter(values);
  if (!filter) {
    throw new Error('筛选条件不完整');
  }
  return {
    layer: values.layer,
    layerWeight: values.layerWeight,
    weightMode: values.weightMode,
    filter,
    title: values.title,
    subtitle: values.subtitle,
    themeHue: values.themeHue,
    pattern: values.pattern,
    tierWeights: {
      N: values.tierWeights.N,
      R: values.tierWeights.R,
      SR: values.tierWeights.SR,
      SSR: values.tierWeights.SSR,
      UR: values.tierWeights.UR
    },
    maxTier: values.maxTier,
    minPool: values.minPool,
    enabled: values.enabled === 'true'
  };
};
