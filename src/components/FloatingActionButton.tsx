import React from "react";
import { StyleSheet, Text, TouchableOpacity } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type Props = {
  onPress: () => void;
};

const FloatingActionButton: React.FC<Props> = ({ onPress }) => {
  const insets = useSafeAreaInsets();
  const bottomOffset = insets.bottom + 64; // keep button clear of the bottom tab bar

  return (
    <TouchableOpacity style={[styles.fab, { bottom: bottomOffset }]} onPress={onPress}>
      <Text style={styles.icon}>+</Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  fab: {
    position: "absolute",
    right: 20,
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: "#1f2937",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.3,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 10,
    zIndex: 20,
  },
  icon: {
    color: "#ffffff",
    fontSize: 30,
    fontWeight: "700",
  },
});

export default FloatingActionButton;
