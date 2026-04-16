import { storageService } from '../../core/storage/mmkv';
import { STORAGE_KEYS } from '../../core/constants/storage';
import { SurveyCategory, SurveyItem } from '../../domain/types/survey.types';
import { generateId } from '../../core/utils/id';

export class SurveyRepository {
  getCategories(): SurveyCategory[] {
    const categories = storageService.getObject<SurveyCategory[]>(
      STORAGE_KEYS.SURVEY_CATEGORIES
    );
    return categories || [];
  }

  saveCategory(name: string): SurveyCategory {
    const categories = this.getCategories();
    const newCategory: SurveyCategory = {
      id: generateId(),
      name,
      createdAt: Date.now(),
    };
    categories.push(newCategory);
    storageService.setObject(STORAGE_KEYS.SURVEY_CATEGORIES, categories);
    return newCategory;
  }

  deleteCategory(categoryId: string): void {
    const categories = this.getCategories();
    const filtered = categories.filter(cat => cat.id !== categoryId);
    storageService.setObject(STORAGE_KEYS.SURVEY_CATEGORIES, filtered);
    storageService.removeItem(`${STORAGE_KEYS.SURVEY_ITEMS_PREFIX}${categoryId}`);
  }

  getItemsByCategory(categoryId: string): SurveyItem[] {
    const items = storageService.getObject<SurveyItem[]>(
      `${STORAGE_KEYS.SURVEY_ITEMS_PREFIX}${categoryId}`
    );
    return items || [];
  }

  saveItem(item: Omit<SurveyItem, 'id' | 'createdAt'>): SurveyItem {
    const items = this.getItemsByCategory(item.categoryId);
    const newItem: SurveyItem = {
      ...item,
      id: generateId(),
      createdAt: Date.now(),
    };
    items.push(newItem);
    storageService.setObject(
      `${STORAGE_KEYS.SURVEY_ITEMS_PREFIX}${item.categoryId}`,
      items
    );
    return newItem;
  }

  updateItem(item: SurveyItem): void {
    const items = this.getItemsByCategory(item.categoryId);
    const index = items.findIndex(i => i.id === item.id);
    if (index !== -1) {
      items[index] = item;
      storageService.setObject(
        `${STORAGE_KEYS.SURVEY_ITEMS_PREFIX}${item.categoryId}`,
        items
      );
    }
  }

  deleteItem(categoryId: string, itemId: string): void {
    const items = this.getItemsByCategory(categoryId);
    const filtered = items.filter(item => item.id !== itemId);
    storageService.setObject(
      `${STORAGE_KEYS.SURVEY_ITEMS_PREFIX}${categoryId}`,
      filtered
    );
  }

  searchItems(categoryId: string, query: string): SurveyItem[] {
    const items = this.getItemsByCategory(categoryId);
    if (!query.trim()) {
      return items;
    }
    const lowerQuery = query.toLowerCase();
    return items.filter(item =>
      item.name.toLowerCase().includes(lowerQuery)
    );
  }

  reorderItems(categoryId: string, reorderedItems: SurveyItem[]): void {
    storageService.setObject(
      `${STORAGE_KEYS.SURVEY_ITEMS_PREFIX}${categoryId}`,
      reorderedItems
    );
  }
}

export const surveyRepository = new SurveyRepository();
