import type { CardDefItem } from '@/apis/cards';
import type { ColumnDef } from '@tanstack/react-table';
import { Search } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { DataTableColumnFilter } from '@/components/custom/data-table/data-table-column-filter';
import RowActions from '@/pages/cards/defs/row-actions';
import {
  enabledOptions,
  layerFilterOptions,
  layerLabelMap,
  type CardPackLayer
} from '@/pages/cards/defs/form-schema';

const layerBadgeVariant: Record<
  CardPackLayer,
  'subtle-primary' | 'subtle' | 'subtle-warning' | 'subtle-success'
> = {
  season: 'subtle-primary',
  year: 'subtle-warning',
  tag: 'subtle-success',
  craft: 'subtle'
};

const getColumns = (onRefresh: () => void) => {
  const columns: ColumnDef<CardDefItem>[] = [
    {
      accessorKey: 'title',
      header: () => (
        <div
          className='flex items-center gap-1'
          title='搜索框匹配标题'
        >
          <span>标题</span>
          <Search className='size-3.5' />
        </div>
      ),
      cell: ({ row }) => (
        <span className='font-medium'>{row.original.title}</span>
      )
    },
    {
      accessorKey: 'subtitle',
      header: '副标题',
      cell: ({ row }) => row.original.subtitle
    },
    {
      accessorKey: 'layer',
      header: ({ column }) => {
        const facets = column.getFacetedUniqueValues();
        const filterValue = (column.getFilterValue() as string[]) ?? [];
        return (
          <div className='flex items-center gap-1'>
            <span>层</span>
            <DataTableColumnFilter
              facets={facets}
              filterValue={filterValue}
              options={layerFilterOptions}
              onFilterChange={val =>
                // 后端只收单个 layer，收敛为单选（保留最后点选项）
                column.setFilterValue(
                  val?.length ? [val[val.length - 1]!] : undefined
                )
              }
            />
          </div>
        );
      },
      cell: ({ row }) => (
        <Badge variant={layerBadgeVariant[row.original.layer]}>
          {layerLabelMap[row.original.layer]}
        </Badge>
      )
    },
    {
      accessorKey: 'layerWeight',
      header: () => (
        <span title='层份额：该层在全部签到 / 观看掉落中分到的占比，四层合计 100'>
          份额
        </span>
      ),
      cell: ({ row }) => `${row.original.layerWeight}%`
    },
    {
      accessorKey: 'enabled',
      accessorFn: row => String(row.enabled),
      header: ({ column }) => {
        const facets = column.getFacetedUniqueValues();
        const filterValue = (column.getFilterValue() as string[]) ?? [];
        return (
          <div className='flex items-center gap-1'>
            <span>状态</span>
            <DataTableColumnFilter
              facets={facets}
              filterValue={filterValue}
              options={enabledOptions}
              onFilterChange={val =>
                column.setFilterValue(
                  val?.length ? [val[val.length - 1]!] : undefined
                )
              }
            />
          </div>
        );
      },
      cell: ({ row }) =>
        row.original.enabled ? (
          <Badge variant='subtle-success'>启用</Badge>
        ) : (
          <Badge variant='subtle'>停用</Badge>
        )
    },
    {
      accessorKey: 'poolSize',
      header: '池子',
      cell: ({ row }) => (
        <span className='tabular-nums'>
          {row.original.poolSize.toLocaleString()}
        </span>
      )
    },
    {
      accessorKey: 'minPool',
      header: '门槛',
      cell: ({ row }) => row.original.minPool.toLocaleString()
    },
    {
      id: 'eligible',
      accessorFn: row => String(row.eligible),
      header: '达标',
      cell: ({ row }) =>
        row.original.eligible ? (
          <Badge variant='subtle-success'>达标</Badge>
        ) : (
          <Badge variant='subtle-warning'>不足</Badge>
        )
    },
    {
      id: 'tierWeights',
      header: '档位权重',
      cell: ({ row }) => {
        const w = row.original.tierWeights;
        return (
          <span
            className='whitespace-nowrap'
            title={`封顶 ${row.original.maxTier}：高于封顶的档位权重恒为 0`}
          >
            N {w.N}% · R {w.R}% · SR {w.SR}% · SSR {w.SSR}% · UR {w.UR}%
          </span>
        );
      }
    },
    {
      accessorKey: 'packCount',
      header: '已发放',
      cell: ({ row }) => (
        <span className='tabular-nums'>{row.original.packCount}</span>
      )
    },
    {
      id: 'actions',
      header: '操作',
      size: 230,
      cell: ({ row }) => (
        <RowActions
          row={row.original}
          onRefresh={onRefresh}
        />
      )
    }
  ];
  return columns;
};

export default getColumns;
