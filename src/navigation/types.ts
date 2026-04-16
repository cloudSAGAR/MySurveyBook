import { NavigatorScreenParams } from '@react-navigation/native';

export type RootStackParamList = {
  Home: undefined;
  CreateCategory: undefined;
  OrganiserList: { categoryId: string; categoryName: string };
  AddOrganiser: { categoryId: string; editItem?: string };
  OrganiserDetail: { categoryId: string; itemId: string };
};

declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}
