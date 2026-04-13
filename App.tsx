import "react-native-url-polyfill/auto";
import "react-native-reanimated";
import React, { useEffect, useState } from "react";
import { StatusBar, StyleSheet, useColorScheme, View, Text } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import SessionsTabNavigator from "./src/navigation/SessionsTabNavigator";
import VideoCallScreen from "./src/screens/VideoCallScreen";
import AskNowScreen from "./src/screens/Sessions/AskNowScreen";
import { SessionsStackParamList } from "./src/types";
import { logSupabaseConnection } from "./src/api";
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";

const Stack = createNativeStackNavigator<SessionsStackParamList>();

function App() {
  const isDarkMode = useColorScheme() === "dark";
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const init = async () => {
      setLoading(true);
      try {
        // Ensure vector icon font is loaded (fixes missing icons on some builds)
        await MaterialCommunityIcons.loadFont();
        logSupabaseConnection();
      } catch (error) {
        console.warn("Supabase init warning:", error);
      } finally {
        setLoading(false);
      }
    };

    init();
  }, []);

  if (loading) {
    return (
      <SafeAreaProvider>
        <View style={styles.loadingContainer}>
          <Text>Loading...</Text>
        </View>
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <StatusBar barStyle={isDarkMode ? "light-content" : "dark-content"} />
        <View style={styles.container}>
          <Stack.Navigator screenOptions={{ headerShown: false }}>
            <Stack.Screen name="SessionsHome" component={SessionsTabNavigator} />
            <Stack.Screen name="VideoCall" component={VideoCallScreen} />
            <Stack.Screen name="AskNow" component={AskNowScreen} />
          </Stack.Navigator>
        </View>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
});

export default App;



