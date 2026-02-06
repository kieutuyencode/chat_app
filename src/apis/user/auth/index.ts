import {apiInstance} from '~/apis/instance';
import {TResult} from '~/types';

type TSignInBody = {
  email: string;
};
export const signIn = async (data: TSignInBody): Promise<TResult> => {
  const response = await apiInstance.post('/user/auth/sign-in', data);
  return response.data;
};

type TVerifySignInBody = {
  email: string;
  code: string;
};
export const verifySignIn = async (
  data: TVerifySignInBody,
): Promise<TResult<{accessToken: string}>> => {
  const response = await apiInstance.post('/user/auth/verify-sign-in', data);
  return response.data;
};
