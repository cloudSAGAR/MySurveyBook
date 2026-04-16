import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { RootStackParamList } from './types';
import { HomeScreen } from '../features/survey/screens/HomeScreen';
import { CreateCategoryScreen } from '../features/survey/screens/CreateCategoryScreen';
import { OrganiserListScreen } from '../features/survey/screens/OrganiserListScreen';
import { AddOrganiserScreen } from '../features/survey/screens/AddOrganiserScreen';
import { OrganiserDetailScreen } from '../features/survey/screens/OrganiserDetailScreen';
import { colors } from '../core/theme';

const Stack = createNativeStackNavigator<RootStackParamList>();

export const RootNavigator: React.FC = () => {
  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerStyle: {
            backgroundColor: colors.background,
          },
          headerTintColor: colors.primary,
          headerTitleStyle: {
            fontWeight: '600',
            fontSize: 18,
          },
          headerShadowVisible: false,
          contentStyle: {
            backgroundColor: colors.background,
          },
        }}>
        <Stack.Screen
          name="Home"
          component={HomeScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="CreateCategory"
          component={CreateCategoryScreen}
          options={{
            title: 'New Category',
            presentation: 'modal',
          }}
        />
        <Stack.Screen
          name="OrganiserList"
          component={OrganiserListScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="AddOrganiser"
          component={AddOrganiserScreen}
          options={{
            title: 'Add Organiser',
            presentation: 'modal',
          }}
        />
        <Stack.Screen
          name="OrganiserDetail"
          component={OrganiserDetailScreen}
          options={{
            title: 'Details',
          }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
};
