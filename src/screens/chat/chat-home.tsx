import {zodResolver} from '@hookform/resolvers/zod';
import {useNavigation} from '@react-navigation/native';
import {StackNavigationProp} from '@react-navigation/stack';
import {useInfiniteQuery, useQuery} from '@tanstack/react-query';
import {Search, X} from 'lucide-react-native';
import React, {useEffect, useMemo, useState} from 'react';
import {useForm} from 'react-hook-form';
import {
  FlatList,
  Image,
  ScrollView,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {z} from 'zod';
import {getConversations, getOnlineUsers} from '~/apis';
import {Text} from '~/components';
import {RootStackParamList, TConversation, TUser} from '~/types';
import {
  capitalizeFirstLetter,
  cn,
  formatMessageDate,
  getResourceClientUrlWithDefaultAvatar,
} from '~/utils';
import {ChatListItem} from './chat-list-item';

const formSchema = z.object({
  search: z.string().trim().optional().default(''),
});

export const ChatHome = () => {
  const [_, setTick] = useState(0);
  useEffect(() => {
    const interval = setInterval(() => {
      setTick(prev => prev + 1); // thay đổi state -> rerender
    }, 5000);

    return () => clearInterval(interval);
  }, []);
  const insets = useSafeAreaInsets();
  const getOnlineUsersQuery = useQuery({
    queryKey: getOnlineUsers.queryKey,
    queryFn: getOnlineUsers,
  });
  const onlineUsers = useMemo(() => {
    return getOnlineUsersQuery.data?.data;
  }, [getOnlineUsersQuery.data]);
  const {navigate} =
    useNavigation<StackNavigationProp<RootStackParamList, 'ChatHome'>>();

  const {setValue, watch} = useForm({
    resolver: zodResolver(formSchema),
  });
  const getConversationsParams = useMemo(
    () => ({
      limit: 10,
      search: watch('search') || '',
    }),
    [watch('search')],
  );
  const getConversationsInfiniteQuery = useInfiniteQuery({
    queryKey: getConversations.loadQueryKey(getConversationsParams),
    queryFn: async ({pageParam = 1}) => {
      return await getConversations({
        ...getConversationsParams,
        page: pageParam,
      });
    },
    getNextPageParam: lastPage => {
      const {page, limit, count} = lastPage.data;
      const maxPage = Math.ceil(count / limit);

      if (page < maxPage) {
        return page + 1;
      }
      return undefined; // hết data rồi
    },
    initialPageParam: 1,
  });

  const renderChatItem = (chat: {
    conversation: TConversation;
    unreadCount: number;
  }) => {
    const {conversation, unreadCount} = chat;
    const lastMessage = conversation.messages?.[0] || {};
    const formattedTime = capitalizeFirstLetter(
      lastMessage?.createdAt ? formatMessageDate(lastMessage.createdAt) : '',
    );
    const user = conversation.members[0].user;

    return (
      <TouchableOpacity
        key={conversation.id}
        onPress={() =>
          navigate('ChatDetail', {
            conversationId: conversation.id,
          })
        }>
        <ChatListItem
          name={conversation.members[0].user.fullname}
          lastMessage={
            lastMessage?.content ||
            (lastMessage?.media?.[0]?.src ? '📷 Hình ảnh' : '')
          }
          time={formattedTime}
          avatar={getResourceClientUrlWithDefaultAvatar(user.avatar)}
          unreadCount={unreadCount}
          isOnline={!!user.isActive}
        />
      </TouchableOpacity>
    );
  };

  const renderOnlineUser = (user: TUser) => {
    return (
      <TouchableOpacity
        key={user.id}
        className="items-center mr-4"
        onPress={() => {
          navigate('ChatDetail', {
            userId: user.id,
          });
        }}>
        <View className="relative">
          <View className="w-16 h-16 rounded-full items-center justify-center border-2 border-green-500 p-0.5">
            <Image
              source={getResourceClientUrlWithDefaultAvatar(user.avatar)}
              className="w-full h-full rounded-full"
            />
          </View>
          <View className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-green-500 rounded-full border-2 border-white" />
        </View>
        <Text className="text-xs mt-1 text-center" numberOfLines={1}>
          {user.fullname}
        </Text>
      </TouchableOpacity>
    );
  };

  const conversations =
    getConversationsInfiniteQuery.data?.pages.flatMap(p => p.data.rows) ?? [];

  return (
    <View className="flex-1 bg-white" style={{paddingTop: insets.top}}>
      {/* Header */}
      <View
        className={cn(
          'px-4 py-3 border-b border-gray-100',
          insets.top > 0 && 'pt-0',
        )}>
        {/* <View className="flex-row justify-end mb-3">
          <SquarePen size={24} color="#000" />
        </View> */}

        {/* Search Bar */}
        <View className="flex-row items-center bg-gray-100 rounded-lg px-3 py-2">
          <Search size={18} color="#9ca3af" />
          <TextInput
            className="flex-1 ml-2 text-base leading-5 min-h-8"
            placeholder="Tìm kiếm"
            placeholderTextColor="#9ca3af"
            value={watch('search')}
            onChangeText={text => setValue('search', text)}
            autoCorrect={false}
          />
          {!!watch('search') && watch('search')!.length > 0 && (
            <TouchableOpacity
              onPress={() => setValue('search', '')}
              className="p-1">
              <X size={18} color="#9ca3af" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Online Users */}
      {onlineUsers?.length! > 0 && (
        <View className="py-3 border-b border-gray-100">
          <Text className="text-gray-500 text-sm font-medium mb-2 px-4">
            Đang hoạt động
          </Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{paddingHorizontal: 16}}>
            {onlineUsers?.map(renderOnlineUser)}
          </ScrollView>
        </View>
      )}

      {/* Chat List */}
      {watch('search') && conversations.length === 0 ? (
        <View className="flex-1 items-center justify-center p-4">
          <Text className="text-gray-500">
            Không có kết quả tìm kiếm nào cho "{watch('search')}"
          </Text>
        </View>
      ) : (
        <FlatList
          className="flex-1"
          data={conversations}
          keyExtractor={item => item.conversation.id.toString()}
          renderItem={({item}) => renderChatItem(item)}
          onEndReached={() => {
            if (getConversationsInfiniteQuery.hasNextPage)
              getConversationsInfiniteQuery.fetchNextPage();
          }}
          onEndReachedThreshold={0.5}
          ListFooterComponent={
            getConversationsInfiniteQuery.isFetchingNextPage ? (
              <Text>Loading more...</Text>
            ) : null
          }
        />
      )}
    </View>
  );
};
