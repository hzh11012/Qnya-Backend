import { useQuery } from '@tanstack/react-query';
import {
  CalendarCheck,
  ChartColumn,
  CreditCard,
  Layers,
  Package,
  PackageOpen,
  Sparkles,
  Ticket
} from 'lucide-react';
import { fetchCardsStats, type CardsStatsRes } from '@/apis/cards';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  CARD_BASE,
  CardTitle,
  OverviewCard,
  SectionHeader
} from '@/components/custom/overview/card';
import { SkeletonCard, StatCard } from '@/pages/home/components/stat-card';

const SOURCE_LABELS: Record<string, string> = {
  checkin: '签到',
  watch: '观看掉落',
  craft: '星尘合成',
  admin: '后台发放'
};

const SOURCE_BAR_CLASS: Record<string, string> = {
  checkin: 'bg-emerald-500',
  watch: 'bg-primary',
  craft: 'bg-amber-500',
  admin: 'bg-sky-500'
};

const tierBadgeClass: Record<string, string> = {
  N: 'border-border bg-card text-muted-foreground',
  R: 'border-sky-500/30 bg-sky-500/10 text-sky-600 dark:text-sky-400',
  SR: 'border-violet-500/30 bg-violet-500/10 text-violet-600 dark:text-violet-400',
  SSR: 'border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-400',
  UR: 'border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-400'
};

const pct = (value: number, total: number) =>
  total > 0 ? Math.round((value / total) * 1000) / 10 : 0;

/** 来源构成：发出包数与已开比例 */
const SourcesCard = ({ stats }: { stats: CardsStatsRes }) => {
  const sourcesTotal = stats.sources.reduce((sum, item) => sum + item.packs, 0);

  return (
    <OverviewCard className='h-full'>
      <CardTitle icon={ChartColumn}>来源分布</CardTitle>
      <div className='flex flex-1 flex-col justify-center gap-4'>
        {stats.sources.map(item => {
          const share = pct(item.packs, sourcesTotal);
          return (
            <div
              key={item.source}
              className='flex flex-col gap-1.5'
            >
              <div className='flex items-center justify-between gap-2 text-sm'>
                <span className='flex items-center gap-2'>
                  <Badge variant='subtle'>
                    {SOURCE_LABELS[item.source] ?? item.source}
                  </Badge>
                  <span className='text-xs text-muted'>
                    开包 {pct(item.opened, item.packs)}%
                  </span>
                </span>
                <span className='tabular-nums'>
                  <span className='font-display font-semibold'>
                    {item.packs.toLocaleString()}
                  </span>
                  <span className='text-xs text-muted'>
                    {' '}
                    · 已开 {item.opened.toLocaleString()}
                  </span>
                </span>
              </div>
              <div className='flex h-2 w-full overflow-hidden rounded-full bg-muted/40'>
                <div
                  className={`h-full rounded-full ${SOURCE_BAR_CLASS[item.source] ?? 'bg-primary'}`}
                  style={{ width: `${share}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </OverviewCard>
  );
};

/** 档位分布：实际 vs 配置期望（按已开包所属定义权重折算） */
const TiersCard = ({ stats }: { stats: CardsStatsRes }) => {
  const { tiers } = stats;
  const actualTotal = tiers.reduce((sum, item) => sum + item.actual, 0);
  const expectedTotal = tiers.reduce((sum, item) => sum + item.expected, 0);
  const maxTierCount = Math.max(
    ...tiers.flatMap(item => [item.actual, item.expected]),
    1
  );

  return (
    <OverviewCard className='h-full'>
      <CardTitle icon={Layers}>档位分布</CardTitle>
      <div className='flex flex-wrap items-center gap-4 text-xs text-muted'>
        <span className='flex items-center gap-1.5'>
          <span className='h-2 w-4 rounded-full bg-primary' />
          实际（{actualTotal} 张）
        </span>
        <span className='flex items-center gap-1.5'>
          <span className='h-2 w-4 rounded-full bg-amber-500/70' />
          配置期望（{Math.round(expectedTotal * 10) / 10} 张）
        </span>
      </div>
      <div className='flex flex-1 flex-col justify-center gap-3'>
        {tiers.map(item => (
          <div
            key={item.tier}
            className='grid grid-cols-[2.75rem_1fr_auto] items-center gap-3'
          >
            <Badge className={tierBadgeClass[item.tier] ?? ''}>
              {item.tier}
            </Badge>
            <div className='flex flex-col gap-1'>
              <div className='h-2 w-full overflow-hidden rounded-full bg-muted/30'>
                <div
                  className='h-full rounded-full bg-primary'
                  style={{
                    width: `${(item.actual / maxTierCount) * 100}%`
                  }}
                />
              </div>
              <div className='h-2 w-full overflow-hidden rounded-full bg-muted/30'>
                <div
                  className='h-full rounded-full bg-amber-500/70'
                  style={{
                    width: `${(item.expected / maxTierCount) * 100}%`
                  }}
                />
              </div>
            </div>
            <div className='min-w-28 text-right text-xs leading-5 tabular-nums'>
              <div>
                实际 {item.actual}（{pct(item.actual, actualTotal)}%）
              </div>
              <div className='text-muted'>
                期望 {item.expected}（{pct(item.expected, expectedTotal)}%）
              </div>
            </div>
          </div>
        ))}
      </div>
    </OverviewCard>
  );
};

const CardsOverview = () => {
  const {
    data: stats,
    isPending,
    isError
  } = useQuery({
    queryKey: ['cards', 'stats'],
    queryFn: fetchCardsStats,
    staleTime: 30_000
  });

  return (
    <section className='flex flex-col gap-4'>
      <SectionHeader
        label='Card Packs'
        title='卡包掉落'
      />

      {isPending ? (
        <>
          <div className='grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6'>
            {Array.from({ length: 6 }, (_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
          <div className='grid grid-cols-1 gap-4 lg:grid-cols-2'>
            {Array.from({ length: 2 }, (_, i) => (
              <div
                key={i}
                aria-hidden
                className={`${CARD_BASE} flex flex-col gap-4 p-5`}
              >
                <Skeleton className='h-4 w-24' />
                {Array.from({ length: 4 }, (_, j) => (
                  <Skeleton
                    key={j}
                    className='h-6 w-full'
                  />
                ))}
              </div>
            ))}
          </div>
        </>
      ) : isError || !stats ? (
        <p className='rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-10 text-center text-sm text-destructive'>
          卡包统计数据加载失败，请点击右上角刷新重试
        </p>
      ) : (
        <>
          <div className='grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6'>
            <StatCard
              title='卡包定义'
              value={stats.totals.defs}
              icon={Package}
              hint={`启用 ${stats.totals.enabledDefs} 个`}
            />
            <StatCard
              title='累计发放'
              value={stats.totals.packs}
              icon={Ticket}
              delay={60}
              hint={`今日 +${stats.totals.packsToday}`}
            />
            <StatCard
              title='已开 / 未开'
              value={`${stats.totals.opened.toLocaleString()} / ${stats.totals.unopened.toLocaleString()}`}
              icon={PackageOpen}
              delay={120}
              hint={`开包率 ${pct(stats.totals.opened, stats.totals.packs)}%`}
            />
            <StatCard
              title='今日签到'
              value={stats.totals.checkinsToday}
              icon={CalendarCheck}
              delay={180}
              hint='按 UTC+8 自然日'
            />
            <StatCard
              title='持有卡片'
              value={stats.totals.cardsHeld}
              icon={CreditCard}
              delay={240}
              hint='含重复张数'
            />
            <StatCard
              title='星尘流通'
              value={stats.totals.dust}
              icon={Sparkles}
              delay={300}
              hint={`${stats.totals.dustHolders} 位持有者`}
            />
          </div>
          <div className='grid grid-cols-1 gap-4 lg:grid-cols-2'>
            <div className='animate-fade-up'>
              <SourcesCard stats={stats} />
            </div>
            <div className='animate-fade-up [animation-delay:90ms]'>
              <TiersCard stats={stats} />
            </div>
          </div>
        </>
      )}
    </section>
  );
};

export default CardsOverview;
