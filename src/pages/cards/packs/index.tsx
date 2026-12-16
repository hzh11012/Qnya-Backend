import { useCallback, useMemo } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { DataTable } from '@/components/custom/data-table/data-table';
import ListPageHeader from '@/components/custom/data-table/list-page-header';
import DataTableSearch from '@/components/custom/data-table/data-table-search';
import DataTableRefresh from '@/components/custom/data-table/data-table-refresh';
import { createTablePage, filterValues } from '@/hooks/create-table-page';
import {
  fetchCardDefs,
  fetchCardPacks,
  type CardPackListParams
} from '@/apis/cards';
import getColumns from '@/pages/cards/packs/columns';

const useCardPacksPage = createTablePage({
  scope: 'cards-packs',
  api: fetchCardPacks,
  getParams: ({
    page,
    pageSize,
    keyword,
    columnFilters
  }): CardPackListParams => {
    const source = filterValues<string>(columnFilters, 'source')[0];
    const opened = filterValues<string>(columnFilters, 'opened')[0];
    const defId = filterValues<string>(columnFilters, 'def')[0];
    return {
      page,
      pageSize,
      keyword: keyword?.trim() || undefined,
      source: source as CardPackListParams['source'],
      opened: opened as CardPackListParams['opened'],
      defId: defId || undefined
    };
  },
  getPageData: res => ({ items: res.items, total: res.total })
});

const Index: React.FC = () => {
  const {
    data,
    total,
    pagination,
    sorting,
    setSorting,
    setPagination,
    sizes,
    refresh,
    error,
    loading,
    isLoading,
    handleSearch,
    columnFilters,
    setColumnFilters
  } = useCardPacksPage();

  const queryClient = useQueryClient();
  const handleRefresh = useCallback(() => {
    refresh();
    // 删除流水会影响定义表的「已发放」与概览统计
    void queryClient.invalidateQueries({ queryKey: ['cards'] });
    void queryClient.invalidateQueries({ queryKey: ['cards-defs'] });
  }, [refresh, queryClient]);

  // 卡包列筛选选项：定义不多（几十个），一次取满够用
  const { data: defsRes } = useQuery({
    queryKey: ['cards', 'defs', 'filter-options'],
    queryFn: () => fetchCardDefs({ page: 1, pageSize: 50 }),
    staleTime: 60_000
  });
  const defOptions = useMemo(
    () =>
      (defsRes?.items ?? []).map(item => ({
        label: item.title,
        value: item.id
      })),
    [defsRes]
  );

  const columns = useMemo(
    () => getColumns(defOptions, handleRefresh),
    [defOptions, handleRefresh]
  );

  return (
    <div className='flex h-full min-h-0 flex-col gap-6'>
      <ListPageHeader
        label='Card Packs'
        title='发放记录'
        description='全站卡包发放流水：谁在什么时候因为什么拿到 / 开了什么包'
      />
      <div className='animate-fade-up min-h-0 flex-1 [animation-delay:90ms]'>
        <DataTable
          data={data}
          columns={columns}
          loading={isLoading}
          pagination={pagination}
          paginationConfig={{ mode: 'total', total }}
          onPaginationChange={setPagination}
          sorting={sorting}
          onSortingChange={setSorting}
          sizes={sizes}
          error={!!error}
          columnFilters={columnFilters}
          onColumnFiltersChange={setColumnFilters}
          toolbar={
            <>
              <div className='flex flex-1 items-center gap-6'>
                <DataTableSearch
                  onSearch={handleSearch}
                  disabled={isLoading}
                />
              </div>
              <DataTableRefresh
                onRefresh={handleRefresh}
                disabled={loading}
              />
            </>
          }
        />
      </div>
    </div>
  );
};

export default Index;
