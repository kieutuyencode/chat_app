import {RESOURCES_CLIENT_URL} from '~/constants';

const defaultAvatar = require('../assets/default-avatar.png');

export const getResourceClientUrl = (src?: string) => {
  return `${RESOURCES_CLIENT_URL}/${src}`;
};

export const getResourceClientUrlWithDefaultAvatar = (src?: string) => {
  if (!src) {
    return defaultAvatar;
  }

  return {
    uri: `${RESOURCES_CLIENT_URL}/${src}`,
  };
};
