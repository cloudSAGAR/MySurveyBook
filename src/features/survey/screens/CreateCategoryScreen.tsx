import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useSurveyStore } from '../store/useSurveyStore';
import { categorySch, CategoryFormData } from '../types/validation';
import { Input } from '../../../components/Input';
import { Button } from '../../../components/Button';
import { colors, typography, spacing } from '../../../core/theme';

export const CreateCategoryScreen: React.FC = () => {
  const navigation = useNavigation();
  const { addCategory } = useSurveyStore();

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CategoryFormData>({
    resolver: zodResolver(categorySch),
    defaultValues: {
      name: '',
    },
  });

  const onSubmit = (data: CategoryFormData) => {
    addCategory(data.name);
    navigation.goBack();
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}>
        <View style={styles.content}>
          <Text style={styles.title}>Create Survey Category</Text>
          <Controller
            control={control}
            name="name"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                label="Category Name"
                placeholder="e.g., Furniture, Banks"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.name?.message}
                autoFocus
              />
            )}
          />
          <Button
            title="Save Category"
            onPress={handleSubmit(onSubmit)}
            loading={isSubmitting}
            style={styles.button}
          />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  keyboardView: {
    flex: 1,
  },
  content: {
    flex: 1,
    padding: spacing.lg,
  },
  title: {
    ...typography.h2,
    color: colors.text.primary,
    marginBottom: spacing.xl,
  },
  button: {
    marginTop: spacing.lg,
  },
});
