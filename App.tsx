import "react-native-gesture-handler";
import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { StatusBar } from "expo-status-bar";
import { AuthProvider, useAuth } from "./src/context/AuthContext";
import RootNavigator from "./src/navigation/RootNavigator";
import { DarkTheme } from "./src/theme/navigationTheme";

function AppShell() {
  const { initializing } = useAuth();
  if (initializing) return null;
  return <RootNavigator />;
}

export default function App() {
  return (
    <AuthProvider>
      <NavigationContainer theme={DarkTheme}>
        <StatusBar style="light" />
        <AppShell />
      </NavigationContainer>
    </AuthProvider>
  );
}
