import {formatDistanceToNow} from 'date-fns';
import {vi} from 'date-fns/locale';

export const formatMessageDate = (date: string) => {
  return formatDistanceToNow(date, {addSuffix: true, locale: vi});
};
