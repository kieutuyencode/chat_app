import {apiInstance} from '~/apis/instance';
import {TResult, TUser} from '~/types';

export const getProfile = async (): Promise<TResult<TUser>> => {
  const response = await apiInstance.get('/user/profile');
  return response.data;
};
getProfile.queryKey = ['user', 'profile'];

type TUpdateProfileBody = {
  fullname: string;
  phone?: string;
  avatar?: string;
};
export const updateProfile = async (
  data: TUpdateProfileBody,
): Promise<TResult> => {
  const response = await apiInstance.patch('/user/profile', data);
  return response.data;
};
