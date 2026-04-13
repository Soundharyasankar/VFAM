import React, { useState, useCallback } from "react";
import { View, StyleSheet } from "react-native";
import SessionsScreen from "../screens/Sessions/SessionsScreen";
import SavedNotesNavigator from "./SavedNotesNavigator";
import BottomTabBar from "../components/BottomTabBar";

type TabName = "home" | "notes" | "bookmark" | "session";

const SessionsTabNavigator: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabName>("session");

  const handleTabPress = useCallback((tabName: TabName) => {
    setActiveTab(tabName);
  }, []);

  return (
    <View style={styles.container}>
      <View style={styles.body}>
        {activeTab === "notes" ? <SavedNotesNavigator /> : <SessionsScreen />}
      </View>
      <BottomTabBar activeTab={activeTab} onTabPress={handleTabPress} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  body: {
    flex: 1,
  },
});

export default SessionsTabNavigator;
