import {zodResolver} from '@hookform/resolvers/zod';
import {RouteProp, useNavigation, useRoute} from '@react-navigation/native';
import {StackNavigationProp} from '@react-navigation/stack';
import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import {
  ArrowLeft,
  Mic,
  MoreVertical,
  Paperclip,
  Send,
  Smile,
  X,
} from 'lucide-react-native';
import React, {useEffect, useRef, useState} from 'react';
import {useForm} from 'react-hook-form';
import {
  ActivityIndicator,
  Dimensions,
  FlatList,
  Image,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import {Asset, launchImageLibrary} from 'react-native-image-picker';
import {KeyboardAvoidingView} from 'react-native-keyboard-controller';
import {SafeAreaView, useSafeAreaInsets} from 'react-native-safe-area-context';
import {z} from 'zod';
import {
  createMessage,
  getConversation,
  getConversations,
  getMessages,
  loadConversation,
  uploadFiles,
} from '~/apis';
import {RootStackParamList, TMessage} from '~/types';
import {
  capitalizeFirstLetter,
  cn,
  formatMessageDate,
  getResourceClientUrl,
  getResourceClientUrlWithDefaultAvatar,
} from '~/utils';
import {
  connection,
  EventMessageReceived,
  EventMessageSeen,
  EventUserConnection,
} from '~/websockets';

const formSchema = z.object({
  content: z.string().trim().optional(),
  media: z
    .array(
      z.object({
        src: z.string(),
      }),
    )
    .optional(),
});

const {width} = Dimensions.get('window');

export const ChatDetail = () => {
  const insets = useSafeAreaInsets();
  const [_, setTick] = useState(0);
  useEffect(() => {
    const interval = setInterval(() => {
      setTick(prev => prev + 1); // thay đổi state -> rerender
    }, 5000);

    return () => clearInterval(interval);
  }, []);
  const {goBack} =
    useNavigation<StackNavigationProp<RootStackParamList, 'ChatDetail'>>();
  const {params} = useRoute<RouteProp<RootStackParamList, 'ChatDetail'>>();
  const [conversationId, setConversationId] = useState(0);
  const {watch, handleSubmit, reset, setValue} = useForm({
    resolver: zodResolver(formSchema),
  });
  const loadConversationMutation = useMutation({
    mutationFn: loadConversation,
  });
  const [isSeen, setIsSeen] = useState(false);

  useEffect(() => {
    if (params.conversationId) {
      setConversationId(params.conversationId);
    }
    if (params.userId) {
      loadConversationMutation.mutate(
        {
          userId: params.userId,
        },
        {
          onSuccess: result => {
            setConversationId(result.data.id);
          },
        },
      );
    }
  }, []);

  const queryClient = useQueryClient();
  const getConversationQuery = useQuery({
    queryKey: getConversation.loadQueryKey(conversationId),
    queryFn: () => getConversation({id: conversationId}),
    enabled: !!conversationId,
  });
  const user = getConversationQuery.data?.data?.members?.[0]?.user;
  const getMessagesInfiniteQuery = useInfiniteQuery({
    queryKey: getMessages.loadQueryKey(conversationId),
    queryFn: async ({pageParam = 1}) => {
      return await getMessages({
        conversationId,
        limit: 10,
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
    enabled: !!conversationId,
  });
  const createMessageMutation = useMutation({
    mutationFn: createMessage,
  });
  const flatListRef = useRef<FlatList>(null);

  const messages =
    getMessagesInfiniteQuery.data?.pages.flatMap(p => p.data.rows) ?? [];

  useEffect(() => {
    if (!getMessagesInfiniteQuery.isPending) {
      queryClient.invalidateQueries({
        queryKey: getConversations.loadQueryKey({}),
      }); //Cập nhật trạng thái đọc tin nhắn
    }
  }, [getMessagesInfiniteQuery.isPending]);

  const scrollToBottom = () => {
    if (flatListRef.current) {
      flatListRef.current.scrollToEnd({animated: false});
    }
  };

  const [assets, setAssets] = useState<Asset[]>([]);

  const uploadFileMutation = useMutation({
    mutationFn: uploadFiles,
  });
  const handleChoosePhoto = async () => {
    try {
      const result = await launchImageLibrary({
        mediaType: 'photo',
        selectionLimit: 0,
      });

      setAssets(prev => [...prev, ...(result.assets || [])]);
    } catch (error) {
      console.error('Error choosing photo:', error);
    }
  };
  const removeSelectedPhoto = (index: number) => {
    setAssets(assets.filter((_, i) => i !== index));
  };

  const content = watch('content')?.trim();
  const canSend = content?.length! > 0 || assets.length > 0;

  const handleSend = handleSubmit(async data => {
    if (assets.length > 0) {
      const res = await uploadFileMutation.mutateAsync({
        files: assets,
      });
      data.media = res.data;
    }

    createMessageMutation.mutate(
      {conversationId, ...data},
      {
        onSuccess: async () => {
          reset();
          setAssets([]);
          setIsSeen(false);
          await queryClient.invalidateQueries();
          // scrollToBottom();
        },
      },
    );
  });

  useEffect(() => {
    connection.on(EventMessageSeen, () => {
      setIsSeen(true);
    });

    return () => {
      connection.off(EventMessageSeen);
      queryClient.invalidateQueries();
    };
  }, []);

  return (
    <SafeAreaView className="flex-1 bg-white">
      {/* Header */}
      <View className="flex-row items-center p-4 border-b border-gray-100">
        <TouchableOpacity onPress={() => goBack()} className="mr-4">
          <ArrowLeft size={24} color="#000" />
        </TouchableOpacity>
        <View className="flex-row items-center flex-1">
          <View className="relative">
            <Image
              source={getResourceClientUrlWithDefaultAvatar(user?.avatar)}
              className="w-10 h-10 rounded-full"
            />
            <View
              className={cn(
                'absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white',
                user?.isActive ? 'bg-green-500' : 'bg-gray-400',
              )}
            />
          </View>
          <View className="ml-3">
            <Text className="font-semibold text-base">{user?.fullname}</Text>
            <Text className="text-xs text-gray-500">
              {user?.isActive
                ? 'Đang hoạt động'
                : user?.lastActiveAt
                  ? `Truy cập lần cuối ${formatMessageDate(user?.lastActiveAt)}`
                  : ''}
            </Text>
          </View>
        </View>
      </View>

      {/* Messages */}
      <FlatList
        ref={flatListRef}
        className="flex-1 px-4"
        keyboardShouldPersistTaps="handled"
        scrollEventThrottle={400}
        showsVerticalScrollIndicator={false}
        data={messages}
        keyExtractor={item => item.id.toString()}
        renderItem={({item}: {item: TMessage}) => {
          const isMe = item?.userId !== user?.id;
          return (
            <View className={`mb-4 ${isMe ? 'items-end' : 'items-start'}`}>
              {item.media && item.media.length > 0 && (
                <View
                  className={cn(
                    'max-w-[80%] flex-row flex-wrap gap-1 mb-1',
                    isMe ? 'justify-end' : 'items-start',
                  )}>
                  {item.media.map(media => (
                    <Image
                      key={media.id}
                      source={{uri: getResourceClientUrl(media.src)}}
                      className="w-40 h-40 rounded-2xl"
                    />
                  ))}
                </View>
              )}

              {item?.content && (
                <View
                  className={`max-w-[80%] rounded-2xl overflow-hidden ${
                    isMe
                      ? 'bg-blue-500 rounded-br-none'
                      : 'bg-gray-100 rounded-bl-none'
                  }`}>
                  <View className="px-4 py-3">
                    <Text
                      className={`text-base ${isMe ? 'text-white' : 'text-gray-800'}`}>
                      {item.content}
                    </Text>
                  </View>
                </View>
              )}

              <View className="flex-row items-center mt-1 px-1">
                <Text className="text-xs text-gray-400">
                  {capitalizeFirstLetter(formatMessageDate(item.createdAt))}
                </Text>
                {isMe && (item?.isSeen || isSeen) && (
                  <View className="ml-1">
                    <Text className="text-blue-500 text-xs font-semibold">
                      ✓✓
                    </Text>
                  </View>
                )}
              </View>
            </View>
          );
        }}
        inverted // quan trọng: tin nhắn mới ở dưới
        onEndReached={() => {
          if (getMessagesInfiniteQuery.hasNextPage) {
            getMessagesInfiniteQuery.fetchNextPage();
          }
        }}
        onEndReachedThreshold={0.1} // gần "trên cùng" thì gọi fetchNextPage
        ListFooterComponent={
          getMessagesInfiniteQuery.isFetchingNextPage ? (
            <ActivityIndicator size="small" />
          ) : null
        }
      />

      {/* Input Area */}
      <KeyboardAvoidingView behavior="padding" keyboardVerticalOffset={10}>
        <View
          className={cn(
            'border-t border-gray-100 px-4 py-2',
            insets.bottom > 0 && 'pb-0',
          )}
          style={{backgroundColor: '#fff'}}>
          <ScrollView className="max-h-44" showsVerticalScrollIndicator={false}>
            {assets && assets.length > 0 && (
              <View className="flex-row flex-wrap gap-2 my-2">
                {assets.map((image, index) => (
                  <View key={index} className="relative">
                    <Image
                      source={{uri: image.uri}}
                      className="w-20 h-20 rounded-md"
                    />
                    <TouchableOpacity
                      onPress={() => removeSelectedPhoto(index)}
                      className="absolute -top-1 -right-1 bg-gray-700 rounded-full p-0.5">
                      <X size={14} color="#fff" />
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            )}
          </ScrollView>

          <View className="flex-row items-center bg-gray-100 rounded-3xl px-2 py-2">
            <TouchableOpacity className="mr-2" onPress={handleChoosePhoto}>
              <Paperclip size={24} color="#9ca3af" />
            </TouchableOpacity>

            <TextInput
              className="flex-1 text-base leading-5 min-h-8 max-h-[200px]"
              placeholder="Tin nhắn"
              placeholderTextColor="#9ca3af"
              value={watch('content')}
              onChangeText={text => setValue('content', text)}
              multiline
            />

            <View className="w-0 h-10" />
            {canSend && (
              <TouchableOpacity
                className="ml-3 w-10 h-10 bg-blue-500 rounded-full items-center justify-center"
                onPress={handleSend}>
                <Send size={20} color="#fff" />
              </TouchableOpacity>
            )}
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};
