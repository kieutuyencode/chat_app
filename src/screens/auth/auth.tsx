import {createStackNavigator} from '@react-navigation/stack';
import {SignIn} from './sign-in';
import {VerifySignIn} from './verify-sign-in';
import React from 'react';

const Stack = createStackNavigator();

export const Auth = () => {
  return (
    <Stack.Navigator screenOptions={{headerShown: false}}>
      <Stack.Screen name="SignIn" component={SignIn} />
      <Stack.Screen name="VerifySignIn" component={VerifySignIn} />
    </Stack.Navigator>
  );
};
