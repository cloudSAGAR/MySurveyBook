import React, { useEffect, useState, useCallback, useLayoutEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Linking,
  Alert,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRoute, RouteProp, useNavigation, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../../navigation/types';
import { useSurveyStore } from '../store/useSurveyStore';
import { Card } from '../../../components/Card';
import { ChipButton } from '../../../components/ChipButton';
import { colors, typography, spacing } from '../../../core/theme';
import { SurveyItem } from '../../../domain/types/survey.types';

type OrganiserDetailScreenRouteProp = RouteProp<
  RootStackParamList,
  'OrganiserDetail'
>;

type OrganiserDetailScreenNavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  'OrganiserDetail'
>;

export const OrganiserDetailScreen: React.FC = () => {
  const route = useRoute<OrganiserDetailScreenRouteProp>();
  const navigation = useNavigation<OrganiserDetailScreenNavigationProp>();
  const { categoryId, itemId } = route.params;
  const { items, loadItems, deleteItem } = useSurveyStore();
  const [organiser, setOrganiser] = useState<SurveyItem | null>(null);

  useFocusEffect(
    useCallback(() => {
      loadItems(categoryId);
    }, [categoryId, loadItems])
  );

  useEffect(() => {
    const item = items.find(i => i.id === itemId);
    if (item) {
      setOrganiser(item);
    }
  }, [items, itemId]);

  const handleEdit = useCallback(() => {
    navigation.navigate('AddOrganiser', {
      categoryId,
      editItem: itemId,
    });
  }, [navigation, categoryId, itemId]);

  const handleDelete = useCallback(() => {
    Alert.alert(
      'Delete Organiser',
      `Are you sure you want to delete "${organiser?.name || 'this organiser'}"?`,
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            if (organiser) {
              deleteItem(categoryId, organiser.id);
              navigation.goBack();
            }
          },
        },
      ]
    );
  }, [organiser, categoryId, deleteItem, navigation]);

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <View style={styles.headerButtons}>
          <TouchableOpacity onPress={handleDelete} style={styles.deleteButton}>
            <Text style={styles.deleteButtonText}>Delete</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={handleEdit} style={styles.editButton}>
            <Text style={styles.editButtonText}>Edit</Text>
          </TouchableOpacity>
        </View>
      ),
    });
  }, [navigation, handleEdit, handleDelete]);

  const handleOpenLink = async (url: string | undefined, type: string) => {
    if (!url) {
      return;
    }

    // Ensure URL has proper protocol
    let formattedUrl = url.trim();
    if (!formattedUrl.startsWith('http://') && !formattedUrl.startsWith('https://')) {
      formattedUrl = `https://${formattedUrl}`;
    }

    try {
      const canOpen = await Linking.canOpenURL(formattedUrl);
      if (canOpen) {
        await Linking.openURL(formattedUrl);
      } else {
        Alert.alert('Error', `Cannot open ${type} link: ${formattedUrl}`);
      }
    } catch (error) {
      console.error('Link error:', error);
      Alert.alert('Error', `Failed to open ${type} link`);
    }
  };

  const handleCall = async (phoneNumber: string | undefined) => {
    if (!phoneNumber) {
      return;
    }

    const phoneUrl = `tel:${phoneNumber.trim()}`;

    try {
      const canOpen = await Linking.canOpenURL(phoneUrl);
      if (canOpen) {
        await Linking.openURL(phoneUrl);
      } else {
        Alert.alert('Error', 'Cannot make phone call');
      }
    } catch (error) {
      console.error('Call error:', error);
      Alert.alert('Error', 'Failed to initiate call');
    }
  };

  if (!organiser) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>Organiser not found</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Card style={styles.section}>
          <Text style={styles.sectionTitle}>Organiser Info</Text>
          <Text style={styles.name}>{organiser.name}</Text>
          <Text style={styles.date}>
            Added {new Date(organiser.createdAt).toLocaleDateString()}
          </Text>
        </Card>

        {organiser.contact && (
          <Card style={styles.section}>
            <Text style={styles.sectionTitle}>Contact</Text>
            <TouchableOpacity onPress={() => handleCall(organiser.contact)}>
              <Text style={[styles.value, styles.clickableContact]}>📞 {organiser.contact}</Text>
            </TouchableOpacity>
          </Card>
        )}

        {(organiser.locationName || organiser.locationLink) && (
          <Card style={styles.section}>
            <Text style={styles.sectionTitle}>Location</Text>
            {organiser.locationName && (
              <Text style={styles.value}>{organiser.locationName}</Text>
            )}
            {organiser.locationLink && (
              <ChipButton
                title="Open in Maps"
                icon="🗺️"
                onPress={() =>
                  handleOpenLink(organiser.locationLink, 'location')
                }
                style={styles.chipButton}
              />
            )}
          </Card>
        )}

        {(organiser.profileLink || (organiser.profileLinks && organiser.profileLinks.length > 0)) && (
          <Card style={styles.section}>
            <Text style={styles.sectionTitle}>Links</Text>
            {organiser.profileLink && (
              <ChipButton
                title="Open Profile"
                icon="🔗"
                onPress={() => handleOpenLink(organiser.profileLink, 'profile')}
                style={styles.chipButton}
              />
            )}
            {organiser.profileLinks?.map((link) => (
              <ChipButton
                key={link.id}
                title={link.name || 'Open Link'}
                icon="🔗"
                onPress={() => handleOpenLink(link.url, link.name)}
                style={styles.chipButton}
              />
            ))}
          </Card>
        )}

        {organiser.price && (
          <Card style={styles.section}>
            <Text style={styles.sectionTitle}>Pricing</Text>
            <Text style={styles.priceValue}>₹{organiser.price}</Text>
          </Card>
        )}

        {organiser.note && (
          <Card style={styles.section}>
            <Text style={styles.sectionTitle}>Notes</Text>
            <Text style={styles.noteValue}>{organiser.note}</Text>
          </Card>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    padding: spacing.md,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    ...typography.h3,
    color: colors.text.secondary,
  },
  section: {
    marginBottom: spacing.md,
  },
  sectionTitle: {
    ...typography.caption,
    color: colors.text.secondary,
    marginBottom: spacing.sm,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  name: {
    ...typography.h1,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  date: {
    ...typography.caption,
    color: colors.text.muted,
  },
  value: {
    ...typography.body,
    color: colors.text.primary,
    marginBottom: spacing.sm,
  },
  priceValue: {
    ...typography.h2,
    color: colors.primary,
    fontWeight: '700',
  },
  noteValue: {
    ...typography.body,
    color: colors.text.secondary,
    lineHeight: 24,
  },
  chipButton: {
    marginTop: spacing.xs,
  },
  clickableContact: {
    color: colors.primary,
    textDecorationLine: 'underline',
    fontWeight: '600',
  },
  headerButtons: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  deleteButton: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    marginRight: spacing.sm,
  },
  deleteButtonText: {
    ...typography.button,
    color: colors.error,
  },
  editButton: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  editButtonText: {
    ...typography.button,
    color: colors.primary,
  },
});
