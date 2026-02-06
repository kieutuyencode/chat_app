import axios from 'axios';
import {API_URL} from '~/constants';
import {useAccessToken} from '~/hooks';

export const apiInstance = axios.create({
  baseURL: API_URL,
});
apiInstance.interceptors.request.use(req => {
  const token = useAccessToken.getState().token;
  if (token) {
    req.headers.accessToken = token;
  }

  return req;
});
apiInstance.interceptors.response.use(
  response => response,
  error => {
    if (error.response && error.response.status === 401) {
      useAccessToken.getState().clear();
    }

    return Promise.reject(error);
  },
);
