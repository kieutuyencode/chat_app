import {zodResolver} from '@hookform/resolvers/zod';
import {RouteProp, useRoute} from '@react-navigation/native';
import {useMutation} from '@tanstack/react-query';
import React from 'react';
import {useForm} from 'react-hook-form';
import {Image, View} from 'react-native';
import {z} from 'zod';
import {signIn, verifySignIn} from '~/apis';
import {Button, HeaderBack, Input, Text} from '~/components';
import {image} from '~/constants';
import {useAccessToken} from '~/hooks';
import {RootStackParamList} from '~/types';
import {showMessage} from '~/utils';

const message = {
  code: 'Mã xác nhận không hợp lệ',
};
const formSchema = z.object({
  code: z.string({message: message.code}).trim().length(6, message.code),
});

export const VerifySignIn = () => {
  const {params} = useRoute<RouteProp<RootStackParamList, 'VerifySignIn'>>();
  const signInMutation = useMutation({
    mutationFn: signIn,
  });
  const verifySignInMutation = useMutation({
    mutationFn: verifySignIn,
  });
  const {control, handleSubmit} = useForm({
    resolver: zodResolver(formSchema),
  });
  const {setToken} = useAccessToken();
  const onResend = () => {
    signInMutation.mutate(
      {
        email: params.email,
      },
      {
        onSuccess: result => {
          showMessage(result.message, 'success');
        },
      },
    );
  };
  const onConfirm = handleSubmit(data => {
    const requestData = {
      email: params.email,
      code: data.code,
    };
    verifySignInMutation.mutate(requestData, {
      onSuccess: result => {
        setToken(result.data.accessToken);
      },
    });
  });

  return (
    <>
      <View className="absolute">
        <HeaderBack title="Xác nhận đăng nhập" />
      </View>
      <View className="flex-1 p-4 justify-center">
        <Image
          source={image.logo}
          className="self-center mb-10"
          style={{width: 80, height: 80}}
        />
        <Input control={control} name="code" placeholder="Mã xác nhận" />
        <View className="flex-row gap-4 mt-5">
          <Button className="flex-1" variant="secondary" onPress={onResend}>
            <Text>Gửi lại mã</Text>
          </Button>
          <Button className="flex-1" onPress={onConfirm}>
            <Text>Xác nhận</Text>
          </Button>
        </View>
      </View>
    </>
  );
};
