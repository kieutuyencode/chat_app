import {Asset} from 'react-native-image-picker';
import {apiInstance} from '~/apis/instance';
import {TResult} from '~/types';

type TUpdateProfileBody = {
  files: Array<Asset>;
};
type TUploadFilesResult = [
  {
    name: string;
    src: string;
  },
];
export const uploadFiles = async (
  data: TUpdateProfileBody,
): Promise<TResult<TUploadFilesResult>> => {
  const formData = new FormData();
  data.files.forEach(value => {
    formData.append('files', {
      name: value.fileName,
      type: value.type,
      uri: value.uri,
    });
  });
  const response = await apiInstance.post('/file/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data;
};
