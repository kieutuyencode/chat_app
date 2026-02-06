import {
  BottomTabBarProps,
  createBottomTabNavigator,
} from '@react-navigation/bottom-tabs';
import {createStackNavigator} from '@react-navigation/stack';
import {useQuery, useQueryClient} from '@tanstack/react-query';
import {MessageSquare, User} from 'lucide-react-native';
import React, {useEffect} from 'react';
import {TouchableOpacity, View} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {getConversations} from '~/apis';
import {Text, UnreadBadge} from '~/components';
import {useAccessToken} from '~/hooks';
import {cn} from '~/utils';
import {
  connection,
  EventMessageReceived,
  EventMessageSeen,
  EventUserConnection,
  TargetConnect,
} from '~/websockets';
import {Auth} from './auth';
import {ChatDetail, ChatHome} from './chat';
import {Profile} from './profile';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

export const Screens = () => {
  const {token, loadFromStorage} = useAccessToken(state => state);
  const queryClient = useQueryClient();

  useEffect(() => {
    loadFromStorage();
  }, []);

  useEffect(() => {
    connection.off(EventUserConnection);
    connection.off(EventMessageReceived);
    connection.stop();
    if (token) {
      connection.start().then(() => {
        connection.invoke(TargetConnect, token);

        connection.on(EventUserConnection, () => {
          queryClient.invalidateQueries();
        });

        connection.on(EventMessageReceived, () => {
          queryClient.invalidateQueries();
        });
      });
    }
  }, [token]);

  return !token ? (
    <Auth />
  ) : (
    <Stack.Navigator screenOptions={{headerShown: false}}>
      <Stack.Screen name="MainTab" component={MainTab} />
      <Stack.Screen name="ChatDetail" component={ChatDetail} />
    </Stack.Navigator>
  );
};

const MainTab = () => {
  const getConversationsQuery = useQuery({
    queryKey: getConversations.loadQueryKey({}),
    queryFn: async () => {
      return await getConversations({});
    },
  });
  const totalUnreadCount =
    getConversationsQuery.data?.data?.totalUnreadCount || 0;

  return (
    <Tab.Navigator
      screenOptions={{headerShown: false}}
      //@ts-ignore
      tabBar={props => <TabBar {...props} />}>
      <Tab.Screen
        name="ChatHome"
        component={ChatHome}
        options={{
          tabBarLabel: 'Tin nhắn',
          tabBarIcon: MessageSquare,
          tabBarBadge: totalUnreadCount,
        }}
      />
      <Tab.Screen
        name="Profile"
        component={Profile}
        options={{tabBarLabel: 'Tài khoản', tabBarIcon: User}}
      />
    </Tab.Navigator>
  );
};

const TabBar = ({state, descriptors, navigation}: BottomTabBarProps) => {
  const insets = useSafeAreaInsets();

  return (
    <View style={{paddingBottom: insets.bottom}}>
      <View
        className={cn(
          'flex-row justify-around items-center py-3 border-t border-gray-100 bg-white',
          insets.bottom > 0 && 'pb-0',
        )}>
        {state.routes.map((route, index) => {
          const {options} = descriptors[route.key];

          const isFocused = state.index === index;

          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });

            if (!isFocused && !event.defaultPrevented) {
              navigation.navigate(route.name, route.params);
            }
          };

          return (
            <TouchableOpacity key={index} onPress={onPress}>
              <View className="items-center">
                {/* @ts-ignore */}
                <options.tabBarIcon
                  color={isFocused ? '#3b82f6' : '#9ca3af'}
                  fill={isFocused ? '#3b82f6' : '#9ca3af'}
                  size={24}
                />

                <Text
                  className={cn(
                    'text-xs mt-1',
                    isFocused ? 'text-blue-500' : 'text-gray-500',
                  )}>
                  {typeof options.tabBarLabel === 'function'
                    ? ''
                    : options.tabBarLabel}
                </Text>

                {Number(options.tabBarBadge) > 0 && (
                  <UnreadBadge count={Number(options.tabBarBadge)} />
                )}
              </View>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};
