import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

type FilterDropdownProps = {
  label: string;
  value: string;
  onPress?: () => void;
};

const FilterDropdown: React.FC<FilterDropdownProps> = ({ label, value, onPress }) => (
  <View style={styles.container}>
    <Text style={styles.label}>{label}</Text>
    <Pressable onPress={onPress} style={styles.button}>
      <Text style={styles.value}>{value}</Text>
      <Text style={styles.arrow}>▾</Text>
    </Pressable>
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  label: {
    fontSize: 12,
    fontWeight: "700",
    color: "#64748B",
    marginBottom: 8,
  },
  button: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  value: {
    fontSize: 14,
    fontWeight: "700",
    color: "#0F172A",
  },
  arrow: {
    fontSize: 16,
    color: "#94A3B8",
  },
});

export default FilterDropdown;
