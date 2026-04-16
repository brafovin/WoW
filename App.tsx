/**
 * App.tsx - root component. Wraps the game in the navigation container,
 * sets the status bar and mounts the root stack navigator.
 */

import 'react-native-gesture-handler';
import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import type { RootStackParamList } from './src/types';
import { MainMenuScreen } from './src/screens/MainMenuScreen';
import { GarageScreen } from './src/screens/GarageScreen';
import { BattleScreen } from './src/screens/BattleScreen';
import { ResultScreen } from './src/screens/ResultScreen';
import { THEME } from './src/game/GameConfig';

const Stack = createStackNavigator<RootStackParamList>();

/** Root component mounted by Expo. */
const App: React.FC = () => {
  return (
    <NavigationContainer
      theme={{
        dark: true,
        colors: {
          primary: THEME.accent,
          background: THEME.background,
          card: THEME.panel,
          text: THEME.textPrimary,
          border: THEME.panelEdge,
          notification: THEME.danger,
        },
      }}
    >
      <StatusBar hidden />
      <Stack.Navigator
        initialRouteName="MainMenu"
        screenOptions={{ headerShown: false, cardStyle: { backgroundColor: THEME.background } }}
      >
        <Stack.Screen name="MainMenu" component={MainMenuScreen} />
        <Stack.Screen name="Garage" component={GarageScreen} />
        <Stack.Screen name="Battle" component={BattleScreen} />
        <Stack.Screen name="Result" component={ResultScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default App;
