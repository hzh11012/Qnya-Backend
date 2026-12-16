import { deleteCardDef, updateCardDef, type CardDefItem } from '@/apis/cards';
import { createActionDialog } from '@/components/custom/data-table/create-action-dialog';
import type { RowActionsProps } from '@/components/custom/data-table/create-form-dialog';
import { EditDefDialog } from '@/pages/cards/defs/def-dialogs';
import GrantDialog from '@/pages/cards/defs/grant-dialog';

// 模块级具名函数：避免箭头闭包被 React Compiler 错误提升（见 create-form-dialog 注释）
const enableDef = async ({ id }: { id: string }) => {
  await updateCardDef({ id, enabled: true });
};

const disableDef = async ({ id }: { id: string }) => {
  await updateCardDef({ id, enabled: false });
};

const removeDef = async ({ id }: { id: string }) => {
  await deleteCardDef({ id });
};

const EnableDialog = createActionDialog({
  api: enableDef,
  text: '启用',
  title: '启用卡包定义',
  description: '启用后该定义重新参与签到与观看掉落的抽取。'
});

const DisableDialog = createActionDialog({
  api: disableDef,
  text: '停用',
  title: '停用卡包定义',
  description:
    '停用后该定义不再参与签到与观看掉落抽取；已发出的卡包仍可正常开启，历史发放记录保留。'
});

const DeleteDialog = createActionDialog({
  api: removeDef,
  text: '删除',
  title: '删除卡包定义',
  description:
    '仅当该定义没有任何发放记录时允许删除。已有发放记录时请改用停用（否则历史卡包将无法渲染）。',
  className: 'text-destructive'
});

const RowActions: React.FC<RowActionsProps<CardDefItem>> = ({
  row,
  onRefresh
}) => {
  return (
    <div className='flex items-center gap-2 whitespace-nowrap'>
      <EditDefDialog
        row={row}
        onRefresh={onRefresh}
      />
      <GrantDialog
        defId={row.id}
        defTitle={row.title}
        disabled={!row.eligible}
        onRefresh={onRefresh}
      />
      {row.enabled ? (
        <DisableDialog
          id={row.id}
          onRefresh={onRefresh}
        />
      ) : (
        <EnableDialog
          id={row.id}
          onRefresh={onRefresh}
        />
      )}
      <DeleteDialog
        id={row.id}
        onRefresh={onRefresh}
      />
    </div>
  );
};

export default RowActions;
