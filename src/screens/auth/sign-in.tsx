import {zodResolver} from '@hookform/resolvers/zod';
import {useNavigation} from '@react-navigation/native';
import {StackNavigationProp} from '@react-navigation/stack';
import {useMutation} from '@tanstack/react-query';
import React from 'react';
import {useForm} from 'react-hook-form';
import {Image, View} from 'react-native';
import {z} from 'zod';
import {signIn} from '~/apis';
import {Button, Input, Text} from '~/components';
import {image} from '~/constants';
import {RootStackParamList} from '~/types';
import {showMessage} from '~/utils';

const message = {
  email: 'Email không hợp lệ',
};
const formSchema = z.object({
  email: z.string({message: message.email}).email(message.email).toLowerCase(),
});

export const SignIn = () => {
  const {navigate} =
    useNavigation<StackNavigationProp<RootStackParamList, 'SignIn'>>();
  const signInMutation = useMutation({
    mutationFn: signIn,
  });
  const {control, handleSubmit} = useForm({
    resolver: zodResolver(formSchema),
  });
  const onSubmit = handleSubmit(data => {
    signInMutation.mutate(data, {
      onSuccess: result => {
        showMessage(result.message, 'success');

        navigate('VerifySignIn', {
          email: data.email,
        });
      },
    });
  });

  return (
    <View className="flex-1 p-4 justify-center">
      <Image
        source={image.logo}
        className="self-center mb-10"
        style={{width: 80, height: 80}}
      />
      <Input
        control={control}
        name="email"
        placeholder="Email"
        keyboardType="email-address"
      />
      <Button className="mt-5" onPress={onSubmit}>
        <Text>Đăng nhập</Text>
      </Button>
    </View>
  );
};
