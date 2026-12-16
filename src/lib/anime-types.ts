/** 番剧类型文案与取值（管理端所有下拉/筛选/展示共用，避免多处漂移） */
export const ANIME_TYPES = [
  'movie',
  'japanese',
  'american',
  'chinese',
  'adult'
] as const;

type AnimeTypeValue = (typeof ANIME_TYPES)[number];

export const ANIME_TYPE_OPTIONS: { label: string; value: AnimeTypeValue }[] = [
  { label: '剧场版', value: 'movie' },
  { label: '日番', value: 'japanese' },
  { label: '美番', value: 'american' },
  { label: '国番', value: 'chinese' },
  { label: '里番', value: 'adult' }
];
