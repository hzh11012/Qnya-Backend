import { createCardDef, updateCardDef, type CardDefItem } from '@/apis/cards';
import { createFormDialog } from '@/components/custom/data-table/create-form-dialog';
import DefForm from '@/pages/cards/defs/def-form';
import {
  cardDefFormSchema,
  defToFormValues,
  emptyCardDefFormValues,
  formValuesToCreateBody
} from '@/pages/cards/defs/form-schema';

const CreateDialog = createFormDialog({
  schema: cardDefFormSchema,
  api: createCardDef,
  FormComponent: DefForm,
  title: '新建卡包定义',
  triggerText: '新建卡包',
  scrollable: true,
  contentClassName: 'sm:max-w-2xl px-0'
});

const EditDialog = createFormDialog({
  schema: cardDefFormSchema,
  api: updateCardDef,
  FormComponent: DefForm,
  title: '编辑卡包定义',
  triggerText: '编辑',
  triggerVariant: 'link',
  triggerSize: 'link',
  scrollable: true,
  contentClassName: 'sm:max-w-2xl px-0'
});

interface CreateDefDialogProps {
  disabled?: boolean;
  onRefresh: () => void;
}

/** 新建卡包定义（默认值取一份干净的季包模板） */
export const CreateDefDialog: React.FC<CreateDefDialogProps> = ({
  disabled,
  onRefresh
}) => (
  <CreateDialog
    disabled={disabled}
    onRefresh={onRefresh}
    defaultValues={emptyCardDefFormValues()}
    transformSubmit={values => formValuesToCreateBody(values)}
  />
);

interface EditDefDialogProps {
  row: CardDefItem;
  onRefresh: () => void;
}

/** 编辑卡包定义（层不可改） */
export const EditDefDialog: React.FC<EditDefDialogProps> = ({
  row,
  onRefresh
}) => (
  <EditDialog
    onRefresh={onRefresh}
    values={defToFormValues(row)}
    transformSubmit={values => ({
      ...formValuesToCreateBody(values),
      id: row.id
    })}
  />
);
