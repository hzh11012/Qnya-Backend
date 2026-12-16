import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useWatch, type Path, type UseFormReturn } from 'react-hook-form';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage
} from '@/components/ui/form';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import FormInput from '@/components/custom/form/form-input';
import FormNumber from '@/components/custom/form/form-number';
import { useTagsOptions } from '@/hooks/use-options';
import { useDebouncedValue } from '@/hooks/use-debounced-value';
import { previewCardDefFilter, type CardDefPreviewBody } from '@/apis/cards';
import PoolPreviewContent from '@/pages/cards/defs/preview-content';
import {
  ANIME_TYPES,
  CARD_TIERS,
  filterMonthOptions,
  filterYearOptions,
  layerDefaultWeight,
  layerOptions,
  patternOptions,
  tierOptions,
  typeOptions,
  weightModeOptions,
  enabledOptions,
  formValuesToPreviewBody,
  normalizeTierWeights,
  type CardDefFormValues,
  type CardPackLayer
} from '@/pages/cards/defs/form-schema';

interface DefFormProps {
  form: UseFormReturn<CardDefFormValues>;
  onSubmit: (values: CardDefFormValues) => void;
}

interface SelectFieldProps {
  form: UseFormReturn<CardDefFormValues>;
  name: Path<CardDefFormValues>;
  label?: string;
  options: { label: string; value: string }[];
  placeholder?: string;
  disabled?: boolean;
  onChange?: (value: string, fieldOnChange: (value: string) => void) => void;
}

/** 受控下拉：值始终跟随表单（切换层后 setValue 也能刷新显示） */
const SelectField: React.FC<SelectFieldProps> = ({
  form,
  name,
  label,
  options,
  placeholder = '请选择',
  disabled,
  onChange
}) => (
  <FormField
    control={form.control}
    name={name}
    render={({ field }) => (
      <FormItem>
        {label && <FormLabel className='text-sm w-fit'>{label}</FormLabel>}
        <Select
          value={
            field.value === undefined || field.value === null
              ? ''
              : String(field.value)
          }
          onValueChange={value =>
            onChange ? onChange(value, field.onChange) : field.onChange(value)
          }
          disabled={disabled}
        >
          <FormControl>
            <SelectTrigger className='w-full'>
              <SelectValue placeholder={placeholder} />
            </SelectTrigger>
          </FormControl>
          <SelectContent>
            <SelectGroup>
              {options.map(item => (
                <SelectItem
                  key={item.value}
                  value={item.value}
                >
                  {item.label}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
        <FormMessage />
      </FormItem>
    )}
  />
);

const DefForm: React.FC<DefFormProps> = ({ form, onSubmit }) => {
  const tagOptions = useTagsOptions();
  const watched = useWatch({ control: form.control }) as
    CardDefFormValues | undefined;

  const layer = (watched?.layer ?? 'season') as CardPackLayer;
  const tierWeights = watched?.tierWeights;
  const maxTierIndex = CARD_TIERS.indexOf(watched?.maxTier ?? 'UR');

  const tierSum = CARD_TIERS.reduce((sum, tier) => {
    const value = tierWeights?.[tier];
    return (
      sum + (typeof value === 'number' && Number.isFinite(value) ? value : 0)
    );
  }, 0);
  const tierSumOk = Math.abs(tierSum - 100) < 0.01;

  // 实时预览：把扁平表单转成 { layer, filter }，序列化成 key 后 300ms 防抖
  const previewKey = useMemo(() => {
    if (!watched) return '';
    const body = formValuesToPreviewBody(watched);
    return body ? JSON.stringify(body) : '';
  }, [watched]);
  const debouncedKey = useDebouncedValue(previewKey, 300);
  const previewBody = useMemo(
    () =>
      debouncedKey ? (JSON.parse(debouncedKey) as CardDefPreviewBody) : null,
    [debouncedKey]
  );
  const previewQuery = useQuery({
    queryKey: ['cards', 'def-preview-live', debouncedKey],
    queryFn: () => previewCardDefFilter(previewBody!),
    enabled: !!previewBody,
    staleTime: 30_000
  });

  const handleLayerChange = (
    nextLayer: CardPackLayer,
    onChange: (value: string) => void
  ) => {
    onChange(nextLayer);
    form.setValue('layerWeight', layerDefaultWeight[nextLayer], {
      shouldValidate: true
    });
    if (nextLayer === 'season') {
      const currentType = form.getValues('filterType');
      if (!(ANIME_TYPES as readonly string[]).includes(currentType)) {
        form.setValue('filterType', 'japanese');
      }
    }
    if (
      nextLayer === 'tag' &&
      !tagOptions.some(
        option => option.value === form.getValues('filterTagId')
      ) &&
      tagOptions[0]
    ) {
      form.setValue('filterTagId', tagOptions[0].value);
    }
  };

  return (
    <Form {...form}>
      <form
        className='flex flex-col gap-4'
        onSubmit={form.handleSubmit(onSubmit)}
      >
        <div className='grid grid-cols-2 gap-4'>
          <FormInput
            label='标题（唯一）'
            control={form.control}
            maxLength={24}
            name='title'
          />
          <FormInput
            label='副标题'
            control={form.control}
            maxLength={32}
            name='subtitle'
          />

          <FormField
            control={form.control}
            name='layer'
            render={({ field }) => (
              <FormItem>
                <FormLabel className='text-sm w-fit'>卡包层</FormLabel>
                <Select
                  value={field.value}
                  onValueChange={value =>
                    handleLayerChange(value as CardPackLayer, field.onChange)
                  }
                >
                  <FormControl>
                    <SelectTrigger className='w-full'>
                      <SelectValue placeholder='请选择' />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectGroup>
                      {layerOptions.map(item => (
                        <SelectItem
                          key={item.value}
                          value={item.value}
                        >
                          {item.label}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormNumber
            control={form.control}
            name='layerWeight'
            label='层权重（同层同步）'
            minValue={0}
            maxValue={100}
          />

          <SelectField
            form={form}
            name='weightMode'
            label='层内权重模式'
            options={weightModeOptions}
          />
          <SelectField
            form={form}
            name='maxTier'
            label='封顶档位'
            options={tierOptions}
            onChange={(value, change) => {
              change(value);
              form.setValue(
                'tierWeights',
                normalizeTierWeights(
                  form.getValues('tierWeights'),
                  value as CardDefFormValues['maxTier']
                ),
                { shouldValidate: true }
              );
            }}
          />

          <FormNumber
            control={form.control}
            name='minPool'
            label='池子门槛（低于则不参与抽取）'
            minValue={0}
            maxValue={32767}
          />
          <FormNumber
            control={form.control}
            name='themeHue'
            label='主题色相（0-360）'
            minValue={0}
            maxValue={360}
          />

          <SelectField
            form={form}
            name='pattern'
            label='封面图案'
            options={patternOptions}
          />
          <SelectField
            form={form}
            name='enabled'
            label='状态'
            options={enabledOptions}
          />

          <div className='col-span-2 flex flex-col gap-3 rounded-lg border border-border/60 bg-card/30 p-4'>
            <span className='text-sm font-medium'>筛选条件（filter）</span>

            {layer === 'season' && (
              <SelectField
                form={form}
                name='filterType'
                label='番剧类型'
                options={typeOptions}
              />
            )}

            {layer === 'tag' && (
              <SelectField
                form={form}
                name='filterTagId'
                label='标签'
                options={tagOptions}
                placeholder={tagOptions.length ? '请选择标签' : '标签加载中…'}
              />
            )}

            {layer === 'craft' ? (
              <p className='text-xs text-muted'>
                基础包由星尘合成，不参与签到/掉落抽取，无可配置的筛选条件。
              </p>
            ) : (
              <div className='grid grid-cols-2 gap-3'>
                <SelectField
                  form={form}
                  name='filterYear'
                  label='年份'
                  options={filterYearOptions}
                />
                <SelectField
                  form={form}
                  name='filterMonth'
                  label='季度'
                  options={filterMonthOptions}
                />
              </div>
            )}
          </div>

          <div className='col-span-2 flex flex-col gap-3 rounded-lg border border-border/60 bg-card/30 p-4'>
            <div className='flex items-center justify-between gap-2'>
              <span className='text-sm font-medium'>
                档位权重（合计必须为 100）
              </span>
              <span
                className={
                  tierSumOk
                    ? 'text-xs text-emerald-600 dark:text-emerald-400'
                    : 'text-xs font-medium text-destructive'
                }
              >
                合计 {Math.round(tierSum * 100) / 100}%
              </span>
            </div>
            <div className='grid grid-cols-5 gap-3'>
              {CARD_TIERS.map((tier, index) => (
                <FormNumber
                  key={tier}
                  control={form.control}
                  name={`tierWeights.${tier}`}
                  label={`${tier} %`}
                  minValue={0}
                  maxValue={100}
                  step={0.1}
                  disabled={index > maxTierIndex}
                />
              ))}
            </div>
            <p className='text-xs text-muted'>
              高于封顶档位的权重固定为 0；切换封顶档位时按剩余档位自动归一。
            </p>
          </div>

          <div className='col-span-2 flex flex-col gap-3 rounded-lg border border-border/60 bg-card/30 p-4'>
            <span className='text-sm font-medium'>池子预览</span>
            {previewBody ? (
              <PoolPreviewContent
                data={previewQuery.data}
                loading={previewQuery.isFetching}
                error={previewQuery.isError}
              />
            ) : (
              <p className='text-xs text-muted'>
                筛选条件尚不完整（例如标签包未选择标签），补齐后显示命中池子。
              </p>
            )}
          </div>
        </div>
      </form>
    </Form>
  );
};

export default DefForm;
