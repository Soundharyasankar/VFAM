import React from "react";
import { Image, Pressable, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type TabName = "home" | "notes" | "bookmark" | "session";

type BottomTabBarProps = {
  activeTab: TabName;
  onTabPress: (tabName: TabName) => void;
};

const homeIcon = require("../assets/icons/home.png");
const notesIcon = require("../assets/icons/notes.png");
const bookmarkIcon = require("../assets/icons/bookmark.png");
const sessionIcon = require("../assets/icons/session.png");

const tabs: Array<{ name: TabName; icon: any }> = [
  { name: "home", icon: homeIcon },
  { name: "notes", icon: notesIcon },
  { name: "bookmark", icon: bookmarkIcon },
  { name: "session", icon: sessionIcon },
];

const BottomTabBar: React.FC<BottomTabBarProps> = ({ activeTab, onTabPress }) => {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { paddingBottom: Math.max(insets.bottom, 8) }]}>
      {tabs.map(({ name, icon }) => {
        const isActive = activeTab === name;
        const size = name === "home" ? 36 : 24;
        return (
          <Pressable
            key={name}
            onPress={() => onTabPress(name)}
            style={styles.tabButton}
          >
            <Image
              source={icon}
              style={[
                styles.icon,
                { width: size, height: size, tintColor: isActive ? "#0B1220" : "#1F2937" },
              ]}
              resizeMode="contain"
            />
          </Pressable>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    backgroundColor: "#ffffff",
    borderTopWidth: 1,
    borderTopColor: "#e5e7eb",
    paddingVertical: 6,
    zIndex: 10,
  },
  tabButton: {
    alignItems: "center",
    justifyContent: "center",
    padding: 10,
  },
  icon: {
    width: 24,
    height: 24,
  },
});

export default BottomTabBar;
