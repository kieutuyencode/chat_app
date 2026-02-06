import React from 'react';
import {View, Text, Image, ImageSourcePropType} from 'react-native';
import {cn} from '~/utils';

type ChatListItemProps = {
  name: string;
  lastMessage: string;
  time: string;
  avatar: ImageSourcePropType;
  unreadCount?: number;
  isOnline?: boolean;
};

export function ChatListItem({
  name,
  lastMessage,
  time,
  avatar,
  unreadCount = 0,
  isOnline,
}: ChatListItemProps) {
  const unread = unreadCount > 0;
  return (
    <View className="flex-row items-center p-4 border-b border-gray-100">
      <View className="relative">
        <Image source={avatar} className="w-14 h-14 rounded-full" />
        <View
          className={cn(
            'absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full border-2 border-white',
            isOnline ? 'bg-green-500' : 'bg-gray-400',
          )}
        />
      </View>
      <View className="flex-1 ml-3">
        <View className="flex-row justify-between items-center">
          <Text className="font-semibold text-base">{name}</Text>
          <Text className="text-xs text-gray-500">{time}</Text>
        </View>
        <Text
          className={`text-sm mt-0.5 ${unread ? 'font-medium text-black' : 'text-gray-500'}`}
          numberOfLines={1}
          ellipsizeMode="tail">
          {lastMessage}
        </Text>
      </View>
      {unread && (
        <View className="ml-2">
          <View className="bg-blue-500 min-w-5 h-5 p-1 rounded-full justify-center items-center">
            <Text className="text-white text-xs leading-[12px] font-medium">
              {unreadCount > 99 ? '99+' : unreadCount}
            </Text>
          </View>
        </View>
      )}
    </View>
  );
}

type StoryItemProps = {
  name: string;
  avatar: string;
  isAddButton?: boolean;
  isOnline?: boolean;
};

export function StoryItem({
  name,
  avatar,
  isAddButton = false,
  isOnline = false,
}: StoryItemProps) {
  return (
    <View className="items-center mr-5">
      <View className="relative">
        {isAddButton ? (
          <View className="w-16 h-16 rounded-full border-2 border-dashed border-gray-300 items-center justify-center">
            <View className="w-5 h-5 bg-blue-500 rounded-full items-center justify-center">
              <Text className="text-white font-bold text-center">+</Text>
            </View>
          </View>
        ) : (
          <View className="w-16 h-16 rounded-full border-2 border-blue-500 p-0.5">
            <Image
              source={{uri: avatar}}
              className="w-full h-full rounded-full"
            />
          </View>
        )}
        {isOnline && !isAddButton && (
          <View className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-green-500 rounded-full border-2 border-white" />
        )}
      </View>
      <Text
        className="text-xs mt-1.5 text-center"
        style={{width: 64}}
        numberOfLines={1}>
        {name}
      </Text>
    </View>
  );
}
