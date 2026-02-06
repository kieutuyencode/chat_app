import {zodResolver} from '@hookform/resolvers/zod';
import {useMutation, useQuery, useQueryClient} from '@tanstack/react-query';
import {Camera, LogOut} from 'lucide-react-native';
import React, {useEffect, useMemo, useState} from 'react';
import {useForm} from 'react-hook-form';
import {
  Alert,
  Image,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {launchImageLibrary} from 'react-native-image-picker';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {z} from 'zod';
import {getProfile, updateProfile, uploadFiles} from '~/apis';
import {Button, Input, ScrollRefresh} from '~/components';
import {useAccessToken} from '~/hooks';
import {isEqual} from '@donedeal0/superdiff';
import {getResourceClientUrl} from '~/utils';

const message = {
  fullname: 'Tên hiển thị không hợp lệ',
};
const formSchema = z.object({
  fullname: z
    .string({message: message.fullname})
    .trim()
    .min(1, message.fullname),
  phone: z.string().optional(),
  email: z.string(),
  avatar: z.string().optional(),
});

export const Profile = () => {
  const insets = useSafeAreaInsets();
  const queryClient = useQueryClient();
  const getProfileQuery = useQuery({
    queryKey: getProfile.queryKey,
    queryFn: getProfile,
  });
  const updateProfileMutation = useMutation({
    mutationFn: updateProfile,
  });
  const uploadAvatarMutation = useMutation({
    mutationFn: uploadFiles,
  });
  const {control, reset, setValue, watch, handleSubmit} = useForm({
    resolver: zodResolver(formSchema),
  });
  const defaultValue = useMemo(
    () => ({
      ...getProfileQuery.data?.data,
      avatar: getProfileQuery.data?.data?.avatar
        ? getResourceClientUrl(getProfileQuery.data?.data?.avatar)
        : '',
    }),
    [getProfileQuery.data],
  );

  const [avatar, setAvatar] = useState('');

  const onReset = () => {
    setAvatar('');
    reset({...defaultValue});
  };

  useEffect(() => {
    if (getProfileQuery.data) {
      onReset();
    }
  }, [getProfileQuery.data]);

  const isChangeData = useMemo(() => {
    const dataOld = {
      fullname: defaultValue.fullname,
      phone: defaultValue.phone || '',
      email: defaultValue.email,
      avatar: defaultValue.avatar || '',
    };
    const dataNew = {
      fullname: watch('fullname'),
      phone: watch('phone') || '',
      email: watch('email'),
      avatar: watch('avatar') || '',
    };
    return !isEqual(dataOld, dataNew);
  }, [getProfileQuery.data, watch()]);

  const handleChoosePhoto = async () => {
    try {
      const result = await launchImageLibrary({
        mediaType: 'photo',
        selectionLimit: 1,
      });

      const res = await uploadAvatarMutation.mutateAsync({
        files: result.assets || [],
      });

      if (result.assets && result.assets.length > 0) {
        setAvatar(result.assets[0].uri || '');
        setValue('avatar', res.data[0].src);
      }
    } catch (error) {
      console.error('Error choosing photo:', error);
    }
  };

  const handleSave = handleSubmit(data => {
    const cleanedData = {...data};
    Object.keys(cleanedData).forEach(key => {
      //@ts-ignore
      if (cleanedData[key] === defaultValue[key]) {
        //@ts-ignore
        delete cleanedData[key];
      }
    });

    updateProfileMutation.mutate(cleanedData, {
      onSuccess: async () => {
        await getProfileQuery.refetch();
      },
    });
  });

  const handleLogout = () => {
    Alert.alert('Đăng xuất', 'Bạn có chắc chắn muốn đăng xuất không?', [
      {text: 'Hủy', style: 'cancel'},
      {
        text: 'Đăng xuất',
        style: 'destructive',
        onPress: () => {
          useAccessToken.getState().clear();
          queryClient.clear();
        },
      },
    ]);
  };

  return (
    <>
      <View style={{height: insets.top}} />
      <ScrollRefresh className="flex-1" onRefresh={getProfileQuery.refetch}>
        {/* Avatar Section */}
        <View className="items-center py-6">
          <View className="relative">
            <Image
              source={
                avatar
                  ? {uri: avatar}
                  : defaultValue?.avatar
                    ? {uri: defaultValue?.avatar}
                    : require('../../assets/default-avatar.png')
              }
              className="w-32 h-32 rounded-full"
            />
            <TouchableOpacity
              onPress={handleChoosePhoto}
              className="absolute bottom-0 right-0 bg-blue-500 rounded-full p-2">
              <Camera size={20} color="#fff" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Form */}
        <View className="px-4">
          <View className="mb-4">
            <Text className="text-sm font-medium text-gray-700 mb-1">
              Tên hiển thị
            </Text>
            <Input control={control} name="fullname" className="bg-gray-50" />
          </View>

          <View className="mb-6">
            <Text className="text-sm font-medium text-gray-700 mb-1">
              Email
            </Text>
            <Input
              control={control}
              name="email"
              className="bg-gray-50"
              editable={false}
            />
          </View>

          <View className="flex-row gap-4 mt-2">
            <Button className="flex-1" variant="secondary" onPress={onReset}>
              <Text>Huỷ</Text>
            </Button>

            <Button
              className="flex-1"
              onPress={handleSave}
              disabled={!isChangeData}>
              <Text className="text-white font-medium">
                {updateProfileMutation.isPending ? 'Đang lưu...' : 'Lưu'}
              </Text>
            </Button>
          </View>

          <TouchableOpacity
            onPress={handleLogout}
            className="flex-row gap-2 items-center justify-center py-3 border border-red-400 rounded-lg mt-16">
            <LogOut size={20} color="#ef4444" />
            <Text className="text-red-500 font-medium">Đăng xuất</Text>
          </TouchableOpacity>
        </View>
      </ScrollRefresh>
    </>
  );
};
