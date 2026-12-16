import request from '@/lib/request';
import type { ApiBody, ApiData, ApiPath, ApiQuery } from '@/types/helpers';

/** 卡包定义列表参数 / 响应 */
type CardDefListParams = ApiQuery<'/api/admin/cards/defs'>;
type CardDefListRes = ApiData<'/api/admin/cards/defs'>;
type CardDefItem = CardDefListRes['items'][number];

/** 新建 / 更新定义 */
type CardDefCreateBody = ApiBody<'/api/admin/cards/defs', 'post'>;
type CardDefUpdateBody = ApiPath<'/api/admin/cards/defs/{id}', 'patch'> &
  ApiBody<'/api/admin/cards/defs/{id}', 'patch'>;

/** 池子预览（引用已存定义 或 传入未保存的 layer + filter） */
type CardDefPreviewRes = ApiData<'/api/admin/cards/defs/preview', 'post'>;
type CardDefPreviewBody = ApiBody<'/api/admin/cards/defs/preview', 'post'>;

/** 发放记录 */
type CardPackListParams = ApiQuery<'/api/admin/cards/packs'>;
type CardPackListRes = ApiData<'/api/admin/cards/packs'>;
type CardPackItem = CardPackListRes['items'][number];

/** 统计体检 */
type CardsStatsRes = ApiData<'/api/admin/cards/stats'>;

/** 手动发放 */
type CardGrantBody = ApiBody<'/api/admin/cards/grant', 'post'>;
type CardGrantRes = ApiData<'/api/admin/cards/grant', 'post'>;

const fetchCardDefs = (params: CardDefListParams) => {
  return request.get<CardDefListRes>('/api/admin/cards/defs', {
    params,
    showErrorToast: true
  });
};

const createCardDef = (body: CardDefCreateBody) => {
  return request.post<CardDefItem>('/api/admin/cards/defs', body, {
    showSuccessToast: true,
    showErrorToast: true
  });
};

const updateCardDef = (body: CardDefUpdateBody) => {
  const { id, ...rest } = body;
  return request.patch<CardDefItem>(`/api/admin/cards/defs/${id}`, rest, {
    showSuccessToast: true,
    showErrorToast: true
  });
};

const deleteCardDef = ({ id }: { id: string }) => {
  return request.delete(`/api/admin/cards/defs/${id}`, {
    showSuccessToast: true,
    showErrorToast: true
  });
};

/** 按未保存的 layer + filter 预览池子（表单内防抖调用） */
const previewCardDefFilter = (body: CardDefPreviewBody) => {
  return request.post<CardDefPreviewRes>(
    '/api/admin/cards/defs/preview',
    body,
    {
      showErrorToast: true
    }
  );
};

const fetchCardPacks = (params: CardPackListParams) => {
  return request.get<CardPackListRes>('/api/admin/cards/packs', {
    params,
    showErrorToast: true
  });
};

const deleteCardPack = ({ id }: { id: string }) => {
  return request.delete(`/api/admin/cards/packs/${id}`, {
    showSuccessToast: true,
    showErrorToast: true
  });
};

const fetchCardsStats = () => {
  return request.get<CardsStatsRes>('/api/admin/cards/stats', {
    showErrorToast: true
  });
};

const grantCards = (body: CardGrantBody) => {
  return request.post<CardGrantRes>('/api/admin/cards/grant', body, {
    showSuccessToast: true,
    showErrorToast: true
  });
};

export {
  type CardDefListParams,
  type CardDefItem,
  type CardDefCreateBody,
  type CardDefPreviewRes,
  type CardDefPreviewBody,
  type CardPackListParams,
  type CardPackItem,
  type CardsStatsRes,
  type CardGrantBody,
  fetchCardDefs,
  createCardDef,
  updateCardDef,
  deleteCardDef,
  previewCardDefFilter,
  fetchCardPacks,
  deleteCardPack,
  fetchCardsStats,
  grantCards
};
