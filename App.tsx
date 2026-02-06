import {
  DefaultTheme,
  NavigationContainer,
  Theme,
  ThemeProvider,
} from '@react-navigation/native';
import {
  MutationCache,
  QueryCache,
  QueryClient,
  QueryClientProvider,
} from '@tanstack/react-query';
import React from 'react';
import {FormProvider, useForm} from 'react-hook-form';
import {StatusBar} from 'react-native';
import FlashMessage from 'react-native-flash-message';
import {GestureHandlerRootView} from 'react-native-gesture-handler';
import {KeyboardProvider} from 'react-native-keyboard-controller';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import {PortalHost} from '~/components/primitives/portal';
import {NAV_THEME} from '~/constants';
import {Screens} from '~/screens';
import {showMessage} from '~/utils';
import './global.css';

const LIGHT_THEME: Theme = {
  ...DefaultTheme,
  colors: NAV_THEME.light,
};

const queryClient = new QueryClient({
  queryCache: new QueryCache({
    onError: (error, query) => {
      console.log({
        queryKey: query.queryKey,
        error,
      });

      showMessage(
        //@ts-ignore
        error?.response?.data?.message ||
          'The connection to the system was interrupted. Please try again later.',
        'danger',
      );
    },
  }),
  mutationCache: new MutationCache({
    onError: (error, variables, context, mutation) => {
      console.log({variables, error});

      showMessage(
        //@ts-ignore
        error?.response?.data?.message ||
          'The connection to the system was interrupted. Please try again later.',
        'danger',
      );
    },
  }),
});

export default function App() {
  const methods = useForm();

  return (
    <FormProvider {...methods}>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider value={LIGHT_THEME}>
          <GestureHandlerRootView>
            <SafeAreaProvider>
              <KeyboardProvider>
                <StatusBar barStyle="dark-content" backgroundColor="#fff" />

                <NavigationContainer theme={LIGHT_THEME}>
                  <Screens />
                </NavigationContainer>

                <PortalHost />
                <FlashMessage position="top" />
              </KeyboardProvider>
            </SafeAreaProvider>
          </GestureHandlerRootView>
        </ThemeProvider>
      </QueryClientProvider>
    </FormProvider>
  );
}
