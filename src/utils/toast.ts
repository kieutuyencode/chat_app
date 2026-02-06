import {
  MessageType,
  showMessage as showFlashMessage,
} from 'react-native-flash-message';

export const showMessage = (message?: string, type?: MessageType) => {
  if (message) {
    showFlashMessage({message, type});
  }
};
