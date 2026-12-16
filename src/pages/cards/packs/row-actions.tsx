import { deleteCardPack, type CardPackItem } from '@/apis/cards';
import { createActionDialog } from '@/components/custom/data-table/create-action-dialog';
import type { RowActionsProps } from '@/components/custom/data-table/create-form-dialog';

const DeletePackDialog = createActionDialog({
  api: deleteCardPack,
  text: '删除',
  title: '删除发放记录',
  description:
    '此操作将删除该条发放记录且不可恢复；已开包抽出的卡片不会被回收。请确认是否继续?',
  className: 'text-destructive'
});

const RowActions: React.FC<RowActionsProps<CardPackItem>> = ({
  row,
  onRefresh
}) => (
  <div className='flex items-center gap-2 whitespace-nowrap'>
    <DeletePackDialog
      id={row.id}
      onRefresh={onRefresh}
    />
  </div>
);

export default RowActions;
