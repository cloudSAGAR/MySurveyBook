import React, { useEffect, useCallback, useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  PanResponder,
  Animated,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import LinearGradient from 'react-native-linear-gradient';
import { FlashList } from '@shopify/flash-list';
import { useNavigation, useRoute, RouteProp, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../../navigation/types';
import { useSurveyStore } from '../store/useSurveyStore';
import { EmptyState } from '../../../components/EmptyState';
import { colors, typography, spacing } from '../../../core/theme';
import { SurveyItem } from '../../../domain/types/survey.types';

type OrganiserListScreenNavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  'OrganiserList'
>;

type OrganiserListScreenRouteProp = RouteProp<
  RootStackParamList,
  'OrganiserList'
>;

export const OrganiserListScreen: React.FC = () => {
  const [draggingIndex, setDraggingIndex] = useState<number | null>(null);
  const [panY] = useState(new Animated.Value(0));

  const navigation = useNavigation<OrganiserListScreenNavigationProp>();
  const route = useRoute<OrganiserListScreenRouteProp>();
  const { categoryId, categoryName } = route.params;

  const { loadItems, items, searchQuery, setSearchQuery, reorderItems } =
    useSurveyStore();

  const filteredItems = useMemo(() => {
    if (!searchQuery.trim()) {
      return items;
    }
    const lowerQuery = searchQuery.toLowerCase();
    return items.filter(item => item.name.toLowerCase().includes(lowerQuery));
  }, [items, searchQuery]);

  useFocusEffect(
    useCallback(() => {
      loadItems(categoryId);
    }, [categoryId, loadItems])
  );

  useEffect(() => {
    navigation.setOptions({ title: categoryName });
  }, [categoryName, navigation]);

  const handleItemPress = useCallback(
    (item: SurveyItem) => {
      navigation.navigate('OrganiserDetail', {
        categoryId,
        itemId: item.id,
      });
    },
    [navigation, categoryId]
  );

  const handleAddOrganiser = useCallback(() => {
    navigation.navigate('AddOrganiser', { categoryId });
  }, [navigation, categoryId]);

  const renderItem = useCallback(
    ({ item, index }: { item: SurveyItem; index: number }) => {
      const panResponder = PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: (_, gestureState) => {
          return Math.abs(gestureState.dy) > 15;
        },
        onPanResponderGrant: () => {
          setDraggingIndex(index);
        },
        onPanResponderMove: (_, gestureState) => {
          Animated.event([null, { dy: panY }], { useNativeDriver: false })(_, gestureState);
        },
        onPanResponderRelease: (_, gestureState) => {
          const dragDistance = gestureState.dy;
          const itemHeight = 100; // Approximate item height
          const newIndex = Math.round(index + dragDistance / itemHeight);
          
          if (newIndex !== index && newIndex >= 0 && newIndex < filteredItems.length) {
            reorderItems(categoryId, index, newIndex);
          }
          
          setDraggingIndex(null);
          panY.setValue(0);
        },
        onPanResponderTerminate: () => {
          setDraggingIndex(null);
          panY.setValue(0);
        },
      });

      const isDragging = draggingIndex === index;
      
      const cardColors = [
        ['#1a1a2e', '#16213e'],
        ['#1e1e30', '#252540'],
        ['#1a1a2e', '#2d2d44'],
      ];
      const colorSet = cardColors[index % cardColors.length];

      return (
        <Animated.View
          {...panResponder.panHandlers}
          style={[
            styles.itemTouchable,
            isDragging && styles.itemDragging,
            isDragging && { transform: [{ translateY: panY }] }
          ]}>
          <TouchableOpacity
            onPress={() => handleItemPress(item)}
            activeOpacity={0.9}
            disabled={isDragging}>
            <LinearGradient
              colors={isDragging ? ['#2a2a4a', '#3a3a5a'] : colorSet}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={[
                styles.itemCard,
                isDragging && styles.cardDragging
              ]}>
              <View style={styles.itemContent}>
                <View style={styles.itemLeft}>
                  <View style={styles.itemAvatar}>
                    <Text style={styles.itemAvatarText}>
                      {item.name.charAt(0).toUpperCase()}
                    </Text>
                  </View>
                </View>
                <View style={styles.itemRight}>
                  <Text style={styles.itemName}>{item.name}</Text>
                  {(item.price || item.locationName) && (
                    <View style={styles.metaRow}>
                      {item.price && (
                        <View style={styles.priceTag}>
                          <Text style={styles.itemPrice}>₹{item.price}</Text>
                        </View>
                      )}
                      {item.locationName && (
                        <View style={styles.locationTag}>
                          <Text style={styles.locationIcon}>📍</Text>
                          <Text style={styles.itemLocation}>{item.locationName}</Text>
                        </View>
                      )}
                    </View>
                  )}
                </View>
                <View style={styles.itemArrow}>
                  <Text style={styles.arrowIcon}>›</Text>
                </View>
              </View>
            </LinearGradient>
          </TouchableOpacity>
        </Animated.View>
      );
    },
    [handleItemPress, draggingIndex, panY, filteredItems.length, categoryId, reorderItems]
  );

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      {/* Gradient Header */}
      <View style={styles.header}>
        <LinearGradient
          colors={['#667eea', '#764ba2']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.headerGradient}>
          <View style={styles.headerRow}>
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => navigation.goBack()}
              activeOpacity={0.7}>
              <Text style={styles.backIcon}>←</Text>
            </TouchableOpacity>
            <View style={styles.headerTextContainer}>
              <Text style={styles.headerTitle}>{categoryName}</Text>
              <Text style={styles.headerSubtitle}>
                {filteredItems.length} {filteredItems.length === 1 ? 'organiser' : 'organisers'}
              </Text>
            </View>
          </View>
        </LinearGradient>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <View style={styles.searchBar}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search organisers..."
            placeholderTextColor="rgba(255,255,255,0.4)"
          />
        </View>
      </View>

      {filteredItems.length === 0 ? (
        <EmptyState
          title={searchQuery ? 'No results found' : 'No Organisers'}
          message={
            searchQuery
              ? 'Try a different search term'
              : 'Tap the + button to add your first organiser'
          }
        />
      ) : (
        <FlashList
          data={filteredItems}
          renderItem={renderItem}
          estimatedItemSize={120}
          contentContainerStyle={styles.listContent}
          keyExtractor={item => item.id}
          extraData={filteredItems}
        />
      )}

      {/* Glassy Footer */}
      <View style={styles.footerContainer}>
        <View style={styles.footer}>
          <TouchableOpacity
            style={styles.addButtonContainer}
            onPress={handleAddOrganiser}
            activeOpacity={0.8}>
            <View style={styles.addButtonOuter}>
              <LinearGradient
                colors={['#667eea', '#764ba2', '#6B46C1']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.addButton}>
                <Text style={styles.addButtonIcon}>+</Text>
              </LinearGradient>
            </View>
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
  header: {
    paddingHorizontal: 0,
  },
  headerGradient: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.sm,
  },
  backIcon: {
    fontSize: 18,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  headerTextContainer: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 0.3,
  },
  headerSubtitle: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.7)',
    marginTop: 2,
  },
  searchContainer: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 12,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  searchIcon: {
    fontSize: 16,
    marginRight: spacing.sm,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: colors.text.primary,
    padding: 0,
  },
  listContent: {
    padding: spacing.md,
    paddingBottom: 100,
  },
  itemTouchable: {
    marginBottom: spacing.md,
  },
  itemCard: {
    borderRadius: 16,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  itemContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  itemLeft: {
    marginRight: spacing.md,
  },
  itemAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(102, 126, 234, 0.3)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'rgba(102, 126, 234, 0.5)',
  },
  itemAvatarText: {
    fontSize: 20,
    fontWeight: '700',
    color: '#667eea',
  },
  itemRight: {
    flex: 1,
  },
  itemName: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: 6,
    letterSpacing: 0.3,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  priceTag: {
    backgroundColor: 'rgba(76, 175, 80, 0.2)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  itemPrice: {
    fontSize: 13,
    color: '#4CAF50',
    fontWeight: '700',
  },
  locationTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  locationIcon: {
    fontSize: 11,
    marginRight: 4,
  },
  itemLocation: {
    fontSize: 12,
    color: colors.text.secondary,
  },
  itemArrow: {
    marginLeft: spacing.sm,
  },
  arrowIcon: {
    fontSize: 24,
    color: 'rgba(255, 255, 255, 0.3)',
    fontWeight: '300',
  },
  itemDragging: {
    opacity: 0.9,
    zIndex: 1000,
    transform: [{ scale: 1.02 }],
  },
  cardDragging: {
    elevation: 12,
    shadowColor: '#667eea',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
  },
  footerContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(20, 20, 30, 0.95)',
    paddingVertical: spacing.md,
    paddingBottom: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.08)',
  },
  addButtonContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -35,
  },
  addButtonOuter: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(102, 126, 234, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'rgba(102, 126, 234, 0.4)',
    shadowColor: '#667eea',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.5,
    shadowRadius: 12,
    elevation: 10,
  },
  addButton: {
    width: 54,
    height: 54,
    borderRadius: 27,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  addButtonIcon: {
    fontSize: 32,
    color: '#FFFFFF',
    fontWeight: '300',
    marginTop: -2,
  },
});
