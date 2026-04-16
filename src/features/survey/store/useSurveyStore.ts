import { create } from 'zustand';
import { SurveyCategory, SurveyItem } from '../../../domain/types/survey.types';
import { surveyRepository } from '../../../data/repositories/SurveyRepository';

interface SurveyState {
  categories: SurveyCategory[];
  currentCategoryId: string | null;
  items: SurveyItem[];
  searchQuery: string;
  
  loadCategories: () => void;
  addCategory: (name: string) => void;
  deleteCategory: (categoryId: string) => void;
  
  setCurrentCategory: (categoryId: string) => void;
  loadItems: (categoryId: string) => void;
  addItem: (item: Omit<SurveyItem, 'id' | 'createdAt'>) => void;
  updateItem: (item: SurveyItem) => void;
  deleteItem: (categoryId: string, itemId: string) => void;
  reorderItems: (categoryId: string, fromIndex: number, toIndex: number) => void;
  
  setSearchQuery: (query: string) => void;
  getFilteredItems: () => SurveyItem[];
  getItemCountForCategory: (categoryId: string) => number;
}

export const useSurveyStore = create<SurveyState>((set, get) => ({
  categories: [],
  currentCategoryId: null,
  items: [],
  searchQuery: '',

  loadCategories: () => {
    const categories = surveyRepository.getCategories();
    set({ categories });
  },

  addCategory: (name: string) => {
    const newCategory = surveyRepository.saveCategory(name);
    set(state => ({
      categories: [...state.categories, newCategory],
    }));
  },

  deleteCategory: (categoryId: string) => {
    surveyRepository.deleteCategory(categoryId);
    set(state => ({
      categories: state.categories.filter(cat => cat.id !== categoryId),
    }));
  },

  setCurrentCategory: (categoryId: string) => {
    set({ currentCategoryId: categoryId });
  },

  loadItems: (categoryId: string) => {
    const items = surveyRepository.getItemsByCategory(categoryId);
    set({ items, currentCategoryId: categoryId, searchQuery: '' });
  },

  addItem: (item: Omit<SurveyItem, 'id' | 'createdAt'>) => {
    const newItem = surveyRepository.saveItem(item);
    set(state => ({
      items: [...state.items, newItem],
    }));
  },

  updateItem: (item: SurveyItem) => {
    surveyRepository.updateItem(item);
    set(state => ({
      items: state.items.map(i => (i.id === item.id ? item : i)),
    }));
  },

  deleteItem: (categoryId: string, itemId: string) => {
    surveyRepository.deleteItem(categoryId, itemId);
    set(state => ({
      items: state.items.filter(item => item.id !== itemId),
    }));
  },

  setSearchQuery: (query: string) => {
    set({ searchQuery: query });
  },

  getFilteredItems: () => {
    const { items, searchQuery } = get();
    if (!searchQuery.trim()) {
      return items;
    }
    const lowerQuery = searchQuery.toLowerCase();
    return items.filter(item =>
      item.name.toLowerCase().includes(lowerQuery)
    );
  },

  getItemCountForCategory: (categoryId: string) => {
    return surveyRepository.getItemsByCategory(categoryId).length;
  },

  reorderItems: (categoryId: string, fromIndex: number, toIndex: number) => {
    const { items } = get();
    const reorderedItems = [...items];
    const [movedItem] = reorderedItems.splice(fromIndex, 1);
    reorderedItems.splice(toIndex, 0, movedItem);
    
    // Update storage with new order
    surveyRepository.reorderItems(categoryId, reorderedItems);
    
    // Update state
    set({ items: reorderedItems });
  },
}));
