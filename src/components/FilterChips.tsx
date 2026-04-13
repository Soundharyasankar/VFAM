import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

type FilterOption = {
  label: string;
  value: string;
};

type Props = {
  options: FilterOption[];
  selected: string;
  onSelect: (value: string) => void;
};

const FilterChips: React.FC<Props> = ({ options, selected, onSelect }) => {
  return (
    <View style={styles.container}>
      {options.map((option) => {
        const isActive = option.value === selected;
        return (
          <TouchableOpacity
            key={option.value}
            style={[styles.chip, isActive && styles.chipActive]}
            onPress={() => onSelect(option.value)}
          >
            <Text style={[styles.chipText, isActive && styles.chipTextActive]}>{option.label}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingTop: 10,
    paddingBottom: 8,
    backgroundColor: "#ffffff",
  },
  chip: {
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#cbd5e1",
    backgroundColor: "#ffffff",
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginRight: 8,
  },
  chipActive: {
    backgroundColor: "#000000",
    borderColor: "#000000",
  },
  chipText: {
    color: "#000000",
    fontSize: 12,
  },
  chipTextActive: {
    color: "#ffffff",
  },
});

export default FilterChips;
