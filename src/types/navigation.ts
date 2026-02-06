export type RootStackParamList = {
  SignIn: undefined;
  VerifySignIn: {
    email: string;
  };
  ChatHome: undefined;
  ChatDetail: {
    conversationId?: number;
    userId?: number;
  };
};
