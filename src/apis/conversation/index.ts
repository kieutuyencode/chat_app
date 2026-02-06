import {apiInstance} from '~/apis/instance';
import {
  TResult,
  TUser,
  TConversation,
  TPaginationResult,
  TMessage,
} from '~/types';
import {addQueryParams} from '~/utils';

export const getOnlineUsers = async (): Promise<TResult<TUser[]>> => {
  const response = await apiInstance.get('/conversation/online-users');
  return response.data;
};
getOnlineUsers.queryKey = ['conversation', 'online-users'];

type TLoadConversationParams = {
  userId: number;
};
export const loadConversation = async (
  params: TLoadConversationParams,
): Promise<TResult<TConversation>> => {
  const response = await apiInstance.post('/conversation/load', params);
  return response.data;
};

type TGetConversationsParams = {
  limit?: number;
  page?: number;
  search?: string;
};
export const getConversations = async (
  params: TGetConversationsParams,
): Promise<
  TPaginationResult<
    {conversation: TConversation; unreadCount: number},
    {totalUnreadCount: number}
  >
> => {
  const response = await apiInstance.get(
    addQueryParams('/conversation', params),
  );
  return response.data;
};
getConversations.loadQueryKey = (params: TGetConversationsParams) => [
  'conversation',
  params,
];

type TGetConversationParams = {
  id: number;
};
export const getConversation = async (
  params: TGetConversationParams,
): Promise<TResult<TConversation>> => {
  const response = await apiInstance.get(`/conversation/${params.id}`);
  return response.data;
};
getConversation.loadQueryKey = (id: number) => ['conversation', id];

type TGetMessagesParams = {
  conversationId: number;
  limit: number;
  page: number;
};
export const getMessages = async (
  params: TGetMessagesParams,
): Promise<TPaginationResult<TMessage>> => {
  const response = await apiInstance.get(
    addQueryParams(`/conversation/${params.conversationId}/message`, {
      limit: params.limit,
      page: params.page,
    }),
  );
  return response.data;
};
getMessages.loadQueryKey = (conversationId: number) => [
  'conversation',
  conversationId,
  'message',
];

type TCreateMessageParams = {
  conversationId: number;
  content?: string;
  media?: {src: string}[];
};
export const createMessage = async (
  params: TCreateMessageParams,
): Promise<TPaginationResult<TMessage>> => {
  const data: any = {};
  if (params.content) {
    data.content = params.content;
  }
  if (params.media) {
    data.media = params.media;
  }
  const response = await apiInstance.post(
    `/conversation/${params.conversationId}/message`,
    data,
  );
  return response.data;
};
