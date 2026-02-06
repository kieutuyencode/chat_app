import {ArrowLeft, Text} from '~/components';
import {TouchableOpacity, View} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import React from 'react';
import {useSafeAreaInsets} from 'react-native-safe-area-context';

type HeaderProps = {
  title: string;
};
export const HeaderBack = ({title}: HeaderProps) => {
  const {goBack} = useNavigation();
  const insets = useSafeAreaInsets();

  return (
    <View style={{paddingTop: insets.top}}>
      <View className="flex-row items-center p-4 border-b border-gray-200">
        <TouchableOpacity onPress={() => goBack()} className="mr-4">
          <ArrowLeft className="w-6 h-6" color="#000" />
        </TouchableOpacity>
        <Text className="text-xl font-semibold">{title}</Text>
      </View>
    </View>
  );
};
