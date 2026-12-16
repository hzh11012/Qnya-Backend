import { useMemo } from 'react';
import { DataTable } from '@/components/custom/data-table/data-table';
import ListPageHeader from '@/components/custom/data-table/list-page-header';
import DataTableSearch from '@/components/custom/data-table/data-table-search';
import DataTableRefresh from '@/components/custom/data-table/data-table-refresh';
import { createTablePage, filterValues } from '@/hooks/create-table-page';
import { fetchCardDefs, type CardDefListParams } from '@/apis/cards';
import getColumns from '@/pages/cards/defs/columns';
import { CreateDefDialog } from '@/pages/cards/defs/def-dialogs';

const useCardDefsPage = createTablePage({
  scope: 'cards-defs',
  api: fetchCardDefs,
  getParams: ({
    page,
    pageSize,
    keyword,
    columnFilters
  }): CardDefListParams => {
    const layer = filterValues<string>(columnFilters, 'layer')[0];
    const enabled = filterValues<string>(columnFilters, 'enabled')[0];
    return {
      page,
      pageSize,
      keyword: keyword?.trim() || undefined,
      layer: layer as CardDefListParams['layer'],
      enabled: enabled as CardDefListParams['enabled']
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
  } = useCardDefsPage();

  const columns = useMemo(() => getColumns(refresh), [refresh]);

  return (
    <div className='flex h-full min-h-0 flex-col gap-6'>
      <ListPageHeader
        label='Card Packs'
        title='卡包定义'
        description='签到/掉落卡包的抽取规则、池子与权重；保存后即时生效'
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
                <CreateDefDialog
                  disabled={loading}
                  onRefresh={refresh}
                />
                <DataTableSearch
                  onSearch={handleSearch}
                  disabled={isLoading}
                />
              </div>
              <DataTableRefresh
                onRefresh={refresh}
                disabled={isLoading}
              />
            </>
          }
        />
      </div>
    </div>
  );
};

export default Index;
