import {View} from 'react-native';
import {Text} from './text';
import React from 'react';

export const UnreadBadge = ({count}: {count: number}) => (
  <View className="absolute -top-1 -right-1 p-1 bg-red-500 rounded-full min-w-6 h-6 items-center justify-center">
    <Text className="text-white text-sm leading-4 font-bold">
      {count > 99 ? '99+' : count}
    </Text>
  </View>
);
