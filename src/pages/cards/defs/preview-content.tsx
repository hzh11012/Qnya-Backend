import type { CardDefPreviewRes } from '@/apis/cards';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { filterSummary } from '@/pages/cards/defs/filter-summary';

const monthLabelMap: Record<string, string> = {
  january: '1 月番',
  april: '4 月番',
  july: '7 月番',
  october: '10 月番'
};

interface PoolPreviewContentProps {
  data?: CardDefPreviewRes;
  loading?: boolean;
  error?: boolean;
}

/** 池子预览内容：命中总数 + 前 20 部番剧（封面/番名/类型/年份） */
const PoolPreviewContent: React.FC<PoolPreviewContentProps> = ({
  data,
  loading,
  error
}) => {
  if (error) {
    return (
      <p className='rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-4 text-sm text-destructive'>
        池子预览失败，请检查筛选条件
      </p>
    );
  }

  if (loading && !data) {
    return (
      <div className='grid grid-cols-4 gap-3 sm:grid-cols-5'>
        {Array.from({ length: 10 }, (_, i) => (
          <Skeleton
            key={i}
            className='aspect-[3/4] w-full rounded-lg'
          />
        ))}
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className='flex flex-col gap-3'>
      <div className='flex flex-wrap items-center gap-2 text-sm'>
        <span className='text-muted'>解析后条件</span>
        <Badge variant='subtle-primary'>
          {filterSummary(data.resolvedFilter)}
        </Badge>
        <span className='text-muted'>命中</span>
        <span className='font-display text-base font-semibold'>
          {data.total}
        </span>
        <span className='text-muted'>部番剧</span>
      </div>

      {data.items.length === 0 ? (
        <p className='rounded-lg border border-dashed border-border px-3 py-6 text-center text-sm text-muted'>
          这个筛选条件下没有可用的番剧（草稿不计入），该卡包无法达标出卡
        </p>
      ) : (
        <>
          <div className='grid grid-cols-4 gap-3 sm:grid-cols-5'>
            {data.items.map(item => (
              <div
                key={item.id}
                className='flex flex-col gap-1.5'
                title={item.name}
              >
                <div className='aspect-[3/4] w-full overflow-hidden rounded-lg border border-border/60 bg-muted'>
                  <img
                    src={item.cover}
                    alt={item.name}
                    loading='lazy'
                    className='h-full w-full object-cover'
                  />
                </div>
                <p className='line-clamp-1 text-xs font-medium'>{item.name}</p>
                <p className='text-[11px] text-muted'>
                  {item.year} · {monthLabelMap[item.month] ?? item.month}
                </p>
              </div>
            ))}
          </div>
          {data.total > data.items.length && (
            <p className='text-xs text-muted'>
              仅展示前 {data.items.length} 部，共 {data.total} 部命中
            </p>
          )}
        </>
      )}
    </div>
  );
};

export default PoolPreviewContent;
