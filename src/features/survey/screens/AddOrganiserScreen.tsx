import React, { useLayoutEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
} from 'react-native';
import { ProfileLink } from '../../../domain/types/survey.types';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { RootStackParamList } from '../../../navigation/types';
import { useSurveyStore } from '../store/useSurveyStore';
import { surveyItemSchema, SurveyItemFormData } from '../types/validation';
import { Input } from '../../../components/Input';
import { Button } from '../../../components/Button';
import { colors, typography, spacing } from '../../../core/theme';

type AddOrganiserScreenRouteProp = RouteProp<
  RootStackParamList,
  'AddOrganiser'
>;

export const AddOrganiserScreen: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute<AddOrganiserScreenRouteProp>();
  const { categoryId, editItem } = route.params;
  const { addItem, updateItem, items } = useSurveyStore();

  const isEditMode = !!editItem;
  const existingItem = useMemo(
    () => (editItem ? items.find(i => i.id === editItem) : undefined),
    [editItem, items]
  );

  const [profileLinks, setProfileLinks] = useState<ProfileLink[]>(
    existingItem?.profileLinks || []
  );

  const addProfileLink = () => {
    const newLink: ProfileLink = {
      id: Date.now().toString(),
      name: '',
      url: '',
    };
    setProfileLinks([...profileLinks, newLink]);
  };

  const updateProfileLink = (id: string, field: 'name' | 'url', value: string) => {
    setProfileLinks(links =>
      links.map(link =>
        link.id === id ? { ...link, [field]: value } : link
      )
    );
  };

  const removeProfileLink = (id: string) => {
    setProfileLinks(links => links.filter(link => link.id !== id));
  };

  useLayoutEffect(() => {
    navigation.setOptions({
      title: isEditMode ? 'Edit Organiser' : 'Add Organiser',
    });
  }, [navigation, isEditMode]);

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SurveyItemFormData>({
    resolver: zodResolver(surveyItemSchema),
    defaultValues: {
      name: existingItem?.name || '',
      contact: existingItem?.contact || '',
      locationName: existingItem?.locationName || '',
      locationLink: existingItem?.locationLink || '',
      profileLink: existingItem?.profileLink || '',
      price: existingItem?.price || '',
      note: existingItem?.note || '',
    },
  });

  const onSubmit = (data: SurveyItemFormData) => {
    // Filter out empty profile links
    const validProfileLinks = profileLinks.filter(
      link => link.name.trim() && link.url.trim()
    );

    if (isEditMode && existingItem) {
      updateItem({
        ...existingItem,
        name: data.name,
        contact: data.contact || undefined,
        locationName: data.locationName || undefined,
        locationLink: data.locationLink || undefined,
        profileLink: data.profileLink || undefined,
        profileLinks: validProfileLinks.length > 0 ? validProfileLinks : undefined,
        price: data.price || undefined,
        note: data.note || undefined,
      });
    } else {
      addItem({
        categoryId,
        name: data.name,
        contact: data.contact || undefined,
        locationName: data.locationName || undefined,
        locationLink: data.locationLink || undefined,
        profileLink: data.profileLink || undefined,
        profileLinks: validProfileLinks.length > 0 ? validProfileLinks : undefined,
        price: data.price || undefined,
        note: data.note || undefined,
      });
    }
    navigation.goBack();
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled">
          <Text style={styles.title}>
            {isEditMode ? 'Edit Organiser' : 'Add Organiser'}
          </Text>

          <Controller
            control={control}
            name="name"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                label="Name of Organiser *"
                placeholder="Enter organiser name"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.name?.message}
                autoFocus
              />
            )}
          />

          <Controller
            control={control}
            name="contact"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                label="Contact"
                placeholder="Phone number or email"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.contact?.message}
                keyboardType="phone-pad"
              />
            )}
          />

          <Controller
            control={control}
            name="locationName"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                label="Location Name"
                placeholder="e.g., Downtown Office"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.locationName?.message}
              />
            )}
          />

          <Controller
            control={control}
            name="locationLink"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                label="Location Link"
                placeholder="https://maps.google.com/..."
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.locationLink?.message}
                keyboardType="url"
                autoCapitalize="none"
              />
            )}
          />

          <Controller
            control={control}
            name="profileLink"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                label="Profile Link"
                placeholder="Instagram, YouTube, Website URL"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.profileLink?.message}
                keyboardType="url"
                autoCapitalize="none"
              />
            )}
          />

          {/* Multiple Profile Links Section */}
          <View style={styles.profileLinksSection}>
            <Text style={styles.sectionLabel}>Additional Profile Links</Text>
            
            {profileLinks.map((link, index) => (
              <View key={link.id} style={styles.profileLinkItem}>
                <View style={styles.profileLinkInputs}>
                  <Input
                    label={`Link ${index + 1} Name`}
                    placeholder="e.g., Instagram, YouTube"
                    value={link.name}
                    onChangeText={(text) => updateProfileLink(link.id, 'name', text)}
                    style={styles.profileLinkNameInput}
                  />
                  <Input
                    label="URL"
                    placeholder="https://..."
                    value={link.url}
                    onChangeText={(text) => updateProfileLink(link.id, 'url', text)}
                    keyboardType="url"
                    autoCapitalize="none"
                  />
                </View>
                <TouchableOpacity
                  onPress={() => removeProfileLink(link.id)}
                  style={styles.removeButton}>
                  <Text style={styles.removeButtonText}>✕</Text>
                </TouchableOpacity>
              </View>
            ))}

            <TouchableOpacity onPress={addProfileLink} style={styles.addLinkButton}>
              <Text style={styles.addLinkButtonText}>+ Add Profile Link</Text>
            </TouchableOpacity>
          </View>

          <Controller
            control={control}
            name="price"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                label="Price"
                placeholder="e.g., 5000"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.price?.message}
                keyboardType="numeric"
              />
            )}
          />

          <Controller
            control={control}
            name="note"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                label="Self Note"
                placeholder="Add your personal notes..."
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.note?.message}
                multiline
                numberOfLines={4}
                style={styles.noteInput}
              />
            )}
          />

          <Button
            title={isEditMode ? 'Update Organiser' : 'Save Organiser'}
            onPress={handleSubmit(onSubmit)}
            loading={isSubmitting}
            style={styles.button}
          />
        </ScrollView>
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
  scrollContent: {
    padding: spacing.lg,
  },
  title: {
    ...typography.h2,
    color: colors.text.primary,
    marginBottom: spacing.xl,
  },
  noteInput: {
    minHeight: 100,
    textAlignVertical: 'top',
  },
  button: {
    marginTop: spacing.lg,
    marginBottom: spacing.xl,
  },
  profileLinksSection: {
    marginTop: spacing.md,
    marginBottom: spacing.md,
  },
  sectionLabel: {
    ...typography.subtitle,
    color: colors.text.secondary,
    marginBottom: spacing.sm,
  },
  profileLinkItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: 8,
    padding: spacing.sm,
  },
  profileLinkInputs: {
    flex: 1,
  },
  profileLinkNameInput: {
    marginBottom: spacing.xs,
  },
  removeButton: {
    padding: spacing.sm,
    marginLeft: spacing.xs,
  },
  removeButtonText: {
    color: colors.error,
    fontSize: 18,
    fontWeight: '600',
  },
  addLinkButton: {
    paddingVertical: spacing.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: 8,
    borderStyle: 'dashed',
  },
  addLinkButtonText: {
    color: colors.primary,
    ...typography.button,
  },
});
