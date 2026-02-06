import {clsx, type ClassValue} from 'clsx';
import {twMerge} from 'tailwind-merge';
import type {LucideIcon} from 'lucide-react-native';
import {cssInterop} from 'nativewind';

export * from './format-time';
export * from './toast';
export * from './add-query-params';
export * from './file';

export const iconWithClassName = (icon: LucideIcon) => {
  cssInterop(icon, {
    className: {
      target: 'style',
      nativeStyleToProp: {
        color: true,
        opacity: true,
      },
    },
  });
};

export const cn = (...inputs: ClassValue[]) => {
  return twMerge(clsx(inputs));
};

export const capitalizeFirstLetter = (str: string) => {
  if (!str) {
    return '';
  }
  return str.charAt(0).toUpperCase() + str.slice(1);
};
