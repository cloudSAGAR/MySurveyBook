import React, { useEffect, useCallback, useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Animated,
  Easing,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import LinearGradient from 'react-native-linear-gradient';
import { FlashList } from '@shopify/flash-list';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../../navigation/types';
import { useSurveyStore } from '../store/useSurveyStore';
import { EmptyState } from '../../../components/EmptyState';
import { colors, typography, spacing } from '../../../core/theme';
import { SurveyCategory } from '../../../domain/types/survey.types';
import { exportToCSV, saveToDevice } from '../../../utils/exportService';
import { parseExcelFile, parseCSVFile } from '../../../utils/importService';
import { pickFile } from '../../../utils/filePickerService';
import { surveyRepository } from '../../../data/repositories/SurveyRepository';

type HomeScreenNavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  'Home'
>;

export const HomeScreen: React.FC = () => {
  const navigation = useNavigation<HomeScreenNavigationProp>();
  const { categories, loadCategories, getItemCountForCategory } = useSurveyStore();
  const [isExporting, setIsExporting] = useState(false);
  const [isImporting, setIsImporting] = useState(false);

  // Animation values
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const shimmerAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Pulse animation for add button
    const pulseLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.08,
          duration: 1200,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1200,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    );
    pulseLoop.start();

    // Shimmer animation for header
    const shimmerLoop = Animated.loop(
      Animated.timing(shimmerAnim, {
        toValue: 1,
        duration: 3000,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    );
    shimmerLoop.start();

    return () => {
      pulseLoop.stop();
      shimmerLoop.stop();
    };
  }, [pulseAnim, shimmerAnim]);

  const getExportData = useCallback(() => {
    const allItems = categories.flatMap(cat => 
      surveyRepository.getItemsByCategory(cat.id)
    );
    return { categories, items: allItems };
  }, [categories]);

  const handleExport = useCallback(async () => {
    if (categories.length === 0) {
      Alert.alert('No Data', 'Add some categories and organisers first before exporting.');
      return;
    }

    Alert.alert(
      'Export Data',
      'Choose how you want to export your data:',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Save to Device',
          onPress: async () => {
            setIsExporting(true);
            try {
              const result = await saveToDevice(getExportData());
              if (result.success) {
                Alert.alert('Saved!', `Excel file saved to Downloads folder:\n${result.filePath?.split('/').pop()}`);
              } else {
                Alert.alert('Error', result.message);
              }
            } catch (error) {
              Alert.alert('Error', 'Failed to save file.');
            } finally {
              setIsExporting(false);
            }
          },
        },
        {
          text: 'Share',
          onPress: async () => {
            setIsExporting(true);
            try {
              await exportToCSV(getExportData());
            } catch (error) {
              Alert.alert('Export Failed', 'Could not export data.');
            } finally {
              setIsExporting(false);
            }
          },
        },
      ]
    );
  }, [categories, getExportData]);

  const handleImport = useCallback(async () => {
    try {
      setIsImporting(true);
      
      // Pick file from Downloads folder
      const file = await pickFile();
      
      if (!file) {
        setIsImporting(false);
        return;
      }

      console.log('Selected file:', file.name, file.type);

      let importResult;
      
      // Check file type and parse accordingly
      if (file.name.endsWith('.xlsx') || file.name.endsWith('.xls')) {
        importResult = await parseExcelFile(file.uri);
      } else if (file.name.endsWith('.csv')) {
        importResult = await parseCSVFile(file.uri);
      } else {
        Alert.alert('Invalid File', 'Please select an Excel (.xlsx) or CSV (.csv) file');
        setIsImporting(false);
        return;
      }

      if (importResult.success && importResult.categories && importResult.items) {
        // Ask user if they want to merge or replace
        Alert.alert(
          'Import Data',
          `Found ${importResult.categories.length} categories and ${importResult.items.length} organisers.\n\nHow do you want to import?`,
          [
            {
              text: 'Cancel',
              style: 'cancel',
              onPress: () => setIsImporting(false),
            },
            {
              text: 'Add to Existing',
              onPress: () => {
                // Add new categories and items using repository
                importResult.categories?.forEach(cat => {
                  surveyRepository.saveCategory(cat.name);
                });
                importResult.items?.forEach(item => {
                  const { id, createdAt, ...itemData } = item;
                  surveyRepository.saveItem(itemData);
                });
                setIsImporting(false);
                loadCategories();
                Alert.alert('Success!', importResult.message);
              },
            },
          ]
        );
      } else {
        Alert.alert('Import Failed', importResult.message);
        setIsImporting(false);
      }
    } catch (error: any) {
      console.error('Import error:', error);
      Alert.alert('Import Failed', 'Could not import file');
      setIsImporting(false);
    }
  }, [loadCategories]);

  useFocusEffect(
    useCallback(() => {
      loadCategories();
    }, [loadCategories])
  );

  const handleCategoryPress = useCallback(
    (category: SurveyCategory) => {
      navigation.navigate('OrganiserList', {
        categoryId: category.id,
        categoryName: category.name,
      });
    },
    [navigation]
  );

  const handleAddCategory = useCallback(() => {
    navigation.navigate('CreateCategory');
  }, [navigation]);

  const renderCategory = useCallback(
    ({ item, index }: { item: SurveyCategory; index: number }) => {
      const itemCount = getItemCountForCategory(item.id);
      const daysAgo = Math.floor((Date.now() - item.createdAt) / (1000 * 60 * 60 * 24));
      const timeText = daysAgo === 0 ? 'Today' : daysAgo === 1 ? '1d ago' : `${daysAgo}d ago`;
      
      const cardGradients = [
        ['#1a1a2e', '#16213e'],
        ['#1e1e30', '#252540'],
        ['#1a1a2e', '#2d2d44'],
      ];
      const gradientColors = cardGradients[index % cardGradients.length];

      return (
        <TouchableOpacity
          onPress={() => handleCategoryPress(item)}
          activeOpacity={0.9}
          style={styles.categoryTouchable}>
          <LinearGradient
            colors={gradientColors}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.categoryCard}>
            <View style={styles.categoryContent}>
              <View style={styles.categoryIcon}>
                <Text style={styles.categoryIconText}>📁</Text>
              </View>
              <View style={styles.categoryInfo}>
                <Text style={styles.categoryName}>{item.name}</Text>
                <View style={styles.categoryMetaRow}>
                  <View style={styles.countBadge}>
                    <Text style={styles.countText}>{itemCount}</Text>
                  </View>
                  <Text style={styles.categoryMeta}>
                    {itemCount === 1 ? 'organiser' : 'organisers'} • {timeText}
                  </Text>
                </View>
              </View>
              <View style={styles.categoryArrow}>
                <Text style={styles.arrowText}>›</Text>
              </View>
            </View>
          </LinearGradient>
        </TouchableOpacity>
      );
    },
    [handleCategoryPress, getItemCountForCategory]
  );

  const shimmerTranslate = shimmerAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [-200, 200],
  });

  return (
    <SafeAreaView style={styles.container}>
      {/* Animated Gradient Header */}
      <View style={styles.headerContainer}>
        <LinearGradient
          colors={['#667eea', '#764ba2', '#f093fb']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.headerGradient}>
          <Animated.View
            style={[
              styles.shimmerOverlay,
              { transform: [{ translateX: shimmerTranslate }] },
            ]}
          />
          <Text style={styles.headerWelcome}>Welcome to</Text>
          <Text style={styles.headerTitle}>MySurveyBook</Text>
          <Text style={styles.headerSubtitle}>
            {categories.length} {categories.length === 1 ? 'category' : 'categories'} • Organize your surveys
          </Text>
        </LinearGradient>
      </View>
      {categories.length === 0 ? (
        <EmptyState
          title="No Survey Categories"
          message="Tap the + button to create your first survey category"
        />
      ) : (
        <FlashList
          data={categories}
          renderItem={renderCategory}
          estimatedItemSize={100}
          contentContainerStyle={styles.listContent}
          keyExtractor={item => item.id}
          extraData={categories}
        />
      )}
      {/* Glassy Footer */}
      <View style={styles.footerContainer}>
        <View style={styles.footer}>
          {/* Import Button */}
          <TouchableOpacity
            style={styles.footerButton}
            onPress={handleImport}
            disabled={isImporting}
            activeOpacity={0.7}>
            <View style={styles.iconContainer}>
              {isImporting ? (
                <ActivityIndicator size="small" color={colors.primary} />
              ) : (
                <Text style={styles.footerIcon}>📥</Text>
              )}
            </View>
            <Text style={styles.footerButtonText}>Import</Text>
          </TouchableOpacity>

          {/* Add Button - Prominent with Animation */}
          <TouchableOpacity
            style={styles.addButtonContainer}
            onPress={handleAddCategory}
            activeOpacity={0.8}>
            <Animated.View
              style={[
                styles.addButtonOuter,
                { transform: [{ scale: pulseAnim }] },
              ]}>
              <LinearGradient
                colors={['#667eea', '#764ba2', '#f093fb']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.addButton}>
                <Text style={styles.addButtonIcon}>+</Text>
              </LinearGradient>
            </Animated.View>
            <Text style={styles.addButtonText}>Add New</Text>
          </TouchableOpacity>

          {/* Export Button */}
          <TouchableOpacity
            style={styles.footerButton}
            onPress={handleExport}
            disabled={isExporting}
            activeOpacity={0.7}>
            <View style={styles.iconContainer}>
              {isExporting ? (
                <ActivityIndicator size="small" color={colors.primary} />
              ) : (
                <Text style={styles.footerIcon}>📤</Text>
              )}
            </View>
            <Text style={styles.footerButtonText}>Export</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  headerContainer: {
    overflow: 'hidden',
  },
  headerGradient: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.lg,
    paddingTop: spacing.md,
  },
  shimmerOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: 100,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    transform: [{ skewX: '-20deg' }],
  },
  headerWelcome: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
    fontWeight: '500',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.5,
    marginTop: 4,
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  headerSubtitle: {
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.7)',
    marginTop: 6,
  },
  listContent: {
    padding: spacing.md,
    paddingBottom: 120,
  },
  categoryTouchable: {
    marginBottom: spacing.md,
  },
  categoryCard: {
    borderRadius: 16,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  categoryContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  categoryIcon: {
    width: 50,
    height: 50,
    borderRadius: 14,
    backgroundColor: 'rgba(102, 126, 234, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
    borderWidth: 1,
    borderColor: 'rgba(102, 126, 234, 0.3)',
  },
  categoryIconText: {
    fontSize: 24,
  },
  categoryInfo: {
    flex: 1,
  },
  categoryName: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text.primary,
    letterSpacing: 0.3,
    marginBottom: 6,
  },
  categoryMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  countBadge: {
    backgroundColor: 'rgba(102, 126, 234, 0.3)',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    marginRight: 8,
  },
  countText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#667eea',
  },
  categoryMeta: {
    fontSize: 12,
    color: colors.text.secondary,
  },
  categoryArrow: {
    marginLeft: spacing.sm,
  },
  arrowText: {
    fontSize: 24,
    color: 'rgba(255, 255, 255, 0.3)',
    fontWeight: '300',
  },
  footerContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-around',
    backgroundColor: 'rgba(30, 30, 40, 0.92)',
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
  },
  footerButton: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.md,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2,
  },
  footerIcon: {
    fontSize: 22,
  },
  footerButtonText: {
    ...typography.caption,
    color: colors.text.secondary,
    fontSize: 11,
  },
  addButtonContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -38,
  },
  addButtonOuter: {
    width: 62,
    height: 62,
    borderRadius: 31,
    backgroundColor: 'rgba(102, 126, 234, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'rgba(102, 126, 234, 0.4)',
    shadowColor: '#667eea',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.6,
    shadowRadius: 14,
    elevation: 12,
  },
  addButton: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  addButtonIcon: {
    fontSize: 30,
    color: '#FFFFFF',
    fontWeight: '300',
    marginTop: -2,
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  addButtonText: {
    ...typography.caption,
    color: '#667eea',
    fontSize: 10,
    marginTop: 4,
    fontWeight: '700',
  },
});
