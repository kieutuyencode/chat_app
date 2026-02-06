import {QueryKey, useQueryClient} from '@tanstack/react-query';
import React, {useState} from 'react';
import {RefreshControl, ScrollViewProps} from 'react-native';
import {KeyboardAwareScrollView} from 'react-native-keyboard-controller';

type TScrollRefresh = ScrollViewProps & {
  queryKey?: QueryKey;
  className?: string;
  onRefresh?: () => Promise<any>;
};
export const ScrollRefresh = ({
  children,
  className,
  onRefresh,
  ...props
}: TScrollRefresh) => {
  const [isLoading, setIsLoading] = useState(false);

  const pullToRefresh = async () => {
    setIsLoading(true);
    await onRefresh?.();
    setIsLoading(false);
  };

  return (
    <KeyboardAwareScrollView
      className={className}
      refreshControl={
        <RefreshControl
          refreshing={isLoading}
          onRefresh={pullToRefresh}
          tintColor={'#000'}
          colors={['#fff']}
          progressBackgroundColor={'#000'}
        />
      }
      showsVerticalScrollIndicator={false}
      showsHorizontalScrollIndicator={false}
      keyboardShouldPersistTaps="never"
      {...props}>
      {children}
    </KeyboardAwareScrollView>
  );
};
