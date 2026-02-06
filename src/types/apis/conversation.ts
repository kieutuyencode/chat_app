import {TUser} from './user';

export type TConversation = {
  id: number;
  createdAt: string;
  updatedAt: string;
  members: TMember[];
  messages: TMessage[];
};

export type TMember = {
  id: number;
  conversationId: number;
  userId: number;
  user: TUser;
};

export type TMessage = {
  id: number;
  conversationId: number;
  userId: number;
  content: string;
  createdAt: string;
  updatedAt: string;
  isSeen: boolean;
  media: TMessageMedia[];
};

export type TMessageMedia = {
  id: number;
  messageId: number;
  src: string;
  createdAt: string;
  updatedAt: string;
};
