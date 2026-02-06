import * as React from 'react';
import {
  Control,
  Controller,
  FieldValues,
  useFormContext,
} from 'react-hook-form';
import {TextInput, View, type TextInputProps} from 'react-native';
import {cn} from '~/utils';
import {Text} from './text';

function Input({
  className,
  placeholderClassName,
  control,
  name,
  keyboardType,
  onChangeText,
  ...props
}: TextInputProps & {
  ref?: React.RefObject<TextInput>;
  control?: Control<any, any, any>;
  name?: string;
}) {
  const defaultControl = useFormContext().control;

  return (
    <Controller
      control={control || defaultControl}
      name={name || ''}
      render={({field: {onChange, onBlur, value}, fieldState: {error}}) => {
        return (
          <View className="gap-2">
            <TextInput
              onBlur={onBlur}
              className={cn(
                'web:flex h-10 native:h-12 web:w-full rounded-md border border-input bg-background px-3 web:py-2 text-base lg:text-sm native:text-lg native:leading-[1.25] text-foreground placeholder:text-muted-foreground web:ring-offset-background file:border-0 file:bg-transparent file:font-medium web:focus-visible:outline-none web:focus-visible:ring-2 web:focus-visible:ring-ring web:focus-visible:ring-offset-2',
                props.editable === false && 'opacity-50 web:cursor-not-allowed',
                className,
              )}
              placeholderClassName={cn(
                'text-muted-foreground',
                placeholderClassName,
              )}
              onChangeText={text => {
                const textReplace = text.replace(/,/g, '.');
                const isNumeric = keyboardType === 'numeric';
                onChange(isNumeric ? textReplace : text);

                if (onChangeText) {
                  onChangeText(isNumeric ? textReplace : text);
                }
              }}
              value={value}
              {...props}
            />

            {error && <Text className="text-red-500">{error.message}</Text>}
          </View>
        );
      }}
    />
  );
}

export {Input};
