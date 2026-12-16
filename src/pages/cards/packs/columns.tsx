import type { CardPackItem } from '@/apis/cards';
import { formatDate } from '@/lib/utils';
import type { ColumnDef } from '@tanstack/react-table';
import { Search } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { DataTableColumnFilter } from '@/components/custom/data-table/data-table-column-filter';
import RowActions from '@/pages/cards/packs/row-actions';

const sourceOptions = [
  { label: '签到', value: 'checkin' },
  { label: '观看掉落', value: 'watch' },
  { label: '星尘合成', value: 'craft' },
  { label: '后台发放', value: 'admin' }
];

const sourceLabelMap: Record<string, string> = {
  checkin: '签到',
  watch: '观看掉落',
  craft: '星尘合成',
  admin: '后台发放'
};

const sourceBadgeVariant: Record<
  string,
  'subtle-success' | 'subtle-primary' | 'subtle-warning' | 'subtle'
> = {
  checkin: 'subtle-success',
  watch: 'subtle-primary',
  craft: 'subtle-warning',
  admin: 'subtle'
};

const layerBadgeVariant: Record<
  string,
  'subtle-primary' | 'subtle-warning' | 'subtle-success' | 'subtle'
> = {
  season: 'subtle-primary',
  year: 'subtle-warning',
  tag: 'subtle-success',
  craft: 'subtle'
};

const openedOptions = [
  { label: '已开', value: 'true' },
  { label: '未开', value: 'false' }
];

interface DefOption {
  label: string;
  value: string;
}

const singleFilter = (values: string[] | undefined) =>
  values?.length ? [values[values.length - 1]!] : undefined;

const getColumns = (defOptions: DefOption[], onRefresh: () => void) => {
  const columns: ColumnDef<CardPackItem>[] = [
    {
      accessorKey: 'userName',
      header: () => (
        <div
          className='flex items-center gap-1'
          title='搜索框匹配用户邮箱与昵称'
        >
          <span>用户名</span>
          <Search className='size-3.5' />
        </div>
      )
    },
    {
      accessorKey: 'email',
      header: '邮箱'
    },
    {
      id: 'def',
      accessorFn: row => row.def.id,
      header: ({ column }) => {
        const facets = column.getFacetedUniqueValues();
        const filterValue = (column.getFilterValue() as string[]) ?? [];
        return (
          <div className='flex items-center gap-1'>
            <span>卡包</span>
            <DataTableColumnFilter
              facets={facets}
              filterValue={filterValue}
              options={defOptions}
              onFilterChange={val => column.setFilterValue(singleFilter(val))}
            />
          </div>
        );
      },
      cell: ({ row }) => (
        <Badge variant={layerBadgeVariant[row.original.def.layer] ?? 'subtle'}>
          {row.original.def.title}
        </Badge>
      )
    },
    {
      accessorKey: 'source',
      header: ({ column }) => {
        const facets = column.getFacetedUniqueValues();
        const filterValue = (column.getFilterValue() as string[]) ?? [];
        return (
          <div className='flex items-center gap-1'>
            <span>来源</span>
            <DataTableColumnFilter
              facets={facets}
              filterValue={filterValue}
              options={sourceOptions}
              onFilterChange={val => column.setFilterValue(singleFilter(val))}
            />
          </div>
        );
      },
      cell: ({ row }) => (
        <Badge variant={sourceBadgeVariant[row.original.source] ?? 'subtle'}>
          {sourceLabelMap[row.original.source] ?? row.original.source}
        </Badge>
      )
    },
    {
      id: 'opened',
      accessorFn: row => (row.openedAt ? 'true' : 'false'),
      header: ({ column }) => {
        const facets = column.getFacetedUniqueValues();
        const filterValue = (column.getFilterValue() as string[]) ?? [];
        return (
          <div className='flex items-center gap-1'>
            <span>状态</span>
            <DataTableColumnFilter
              facets={facets}
              filterValue={filterValue}
              options={openedOptions}
              onFilterChange={val => column.setFilterValue(singleFilter(val))}
            />
          </div>
        );
      },
      cell: ({ row }) =>
        row.original.openedAt ? (
          <Badge variant='subtle-success'>已开</Badge>
        ) : (
          <Badge variant='subtle-warning'>未开</Badge>
        )
    },
    {
      accessorKey: 'acquiredAt',
      header: '发放时间',
      cell: ({ row }) => (
        <span className='whitespace-nowrap text-xs'>
          {formatDate(row.original.acquiredAt)}
        </span>
      )
    },
    {
      id: 'actions',
      header: '操作',
      size: 80,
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
