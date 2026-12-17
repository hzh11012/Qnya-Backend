import { useWatch, type UseFormReturn } from 'react-hook-form';
import { z } from 'zod';
import { grantCards, type CardGrantBody } from '@/apis/cards';
import { createFormDialog } from '@/components/custom/data-table/create-form-dialog';
import { Form } from '@/components/ui/form';
import FormSelect from '@/components/custom/form/form-select';
import FormNumber from '@/components/custom/form/form-number';
import FormTextarea from '@/components/custom/form/form-textarea';

const splitEmails = (text: string) =>
  text
    .split(/[\s,，;；]+/)
    .map(item => item.trim())
    .filter(Boolean);

const grantFormSchema = z
  .object({
    target: z.enum(['all', 'selected']),
    quantity: z
      .number('发放数量不能为空')
      .int('发放数量必须是整数')
      .min(1, '发放数量不能小于 1')
      .max(100, '单名用户最多发放 100 个'),
    emails: z.string()
  })
  .superRefine((value, ctx) => {
    if (value.target !== 'selected') return;
    const emails = [
      ...new Set(splitEmails(value.emails).map(e => e.toLowerCase()))
    ];
    if (!emails.length) {
      ctx.addIssue({
        code: 'custom',
        path: ['emails'],
        message: '请填写至少一个邮箱'
      });
      return;
    }
    if (emails.length > 500) {
      ctx.addIssue({
        code: 'custom',
        path: ['emails'],
        message: '单次最多发放 500 位用户'
      });
      return;
    }
    const invalid = emails.find(email => !z.email().safeParse(email).success);
    if (invalid) {
      ctx.addIssue({
        code: 'custom',
        path: ['emails'],
        message: `无效的邮箱：${invalid}`
      });
    }
  });

type GrantFormValues = z.infer<typeof grantFormSchema>;

const parseEmails = (text: string) =>
  splitEmails(text).map(e => e.toLowerCase());

const targetOptions = [
  { label: '全体启用用户', value: 'all' },
  { label: '指定用户（填写邮箱）', value: 'selected' }
];

interface GrantFormProps {
  form: UseFormReturn<GrantFormValues>;
  onSubmit: (values: GrantFormValues) => void;
  defTitle: string;
}

const GrantForm: React.FC<GrantFormProps> = ({ form, onSubmit, defTitle }) => {
  const target = useWatch({ control: form.control, name: 'target' });
  const quantity = useWatch({ control: form.control, name: 'quantity' });
  const count =
    typeof quantity === 'number' && !Number.isNaN(quantity) ? quantity : 1;

  return (
    <Form {...form}>
      <form
        className='flex flex-col gap-4'
        onSubmit={form.handleSubmit(onSubmit)}
      >
        <div className='rounded-lg border border-border/60 bg-card/40 px-3 py-2 text-sm'>
          <span className='text-muted'>发放卡包：</span>
          <span className='font-medium'>{defTitle}</span>
        </div>
        <div className='grid grid-cols-2 gap-4 items-start'>
          <FormSelect
            label='发放对象'
            control={form.control}
            name='target'
            options={targetOptions}
          />
          <FormNumber
            label='发放数量'
            control={form.control}
            name='quantity'
            minValue={1}
            maxValue={100}
          />
        </div>
        {target === 'selected' && (
          <FormTextarea
            label='用户邮箱（多个用换行或逗号分隔，最多 500 个）'
            control={form.control}
            name='emails'
            placeholder='user@example.com'
          />
        )}
        <p className='rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-700 dark:text-amber-400'>
          {target === 'all'
            ? `将给所有启用中且有权限接收该卡包的账号各发放 ${count} 个待开卡包（来源记为「后台发放」）；无权限看到该卡包池子的账号（如无里番权限）会自动跳过，操作不可撤销。`
            : `仅给列出的邮箱对应用户各发放 ${count} 个待开卡包；邮箱不存在、账号已停用或无权接收该卡包（如无里番权限）都会导致整批失败。`}
        </p>
      </form>
    </Form>
  );
};

const GrantFormDialog = createFormDialog({
  schema: grantFormSchema,
  api: grantCards,
  FormComponent: GrantForm,
  title: '发放卡包',
  triggerText: '发放',
  triggerVariant: 'link',
  triggerSize: 'link',
  scrollable: true,
  contentClassName: 'px-0'
});

interface GrantDialogProps {
  defId: string;
  defTitle: string;
  /** 池子低于门槛时禁用发放 */
  disabled?: boolean;
  onRefresh: () => void;
}

/** 行内「发放」：手动给全体/指定用户各发 N 个该定义的包 */
const GrantDialog: React.FC<GrantDialogProps> = ({
  defId,
  defTitle,
  disabled = false,
  onRefresh
}) => (
  <GrantFormDialog
    disabled={disabled}
    triggerTitle={disabled ? '池子数量低于门槛，暂不可发放' : undefined}
    onRefresh={onRefresh}
    defaultValues={{ target: 'all', quantity: 1, emails: '' }}
    transformSubmit={(values): CardGrantBody => ({
      defId,
      quantity: values.quantity,
      emails:
        values.target === 'selected' ? parseEmails(values.emails) : undefined
    })}
    formProps={{ defTitle }}
  />
);

export default GrantDialog;
