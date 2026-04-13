import React from "react";
import { Pressable, Text } from "react-native";

type FilterChipProps = {
  label: string;
  active?: boolean;
  showArrow?: boolean;
  onPress?: () => void;
};

const FilterChip: React.FC<FilterChipProps> = ({ label, active = false, showArrow = false, onPress }) => {
  return (
    <Pressable
      onPress={onPress}
      className={`flex-row items-center rounded-lg border px-3 py-2 ${
        active ? "border-indigo-500 bg-indigo-50" : "border-gray-200 bg-white"
      }`}
    >
      <Text className={`text-sm font-medium ${active ? "text-indigo-600" : "text-gray-700"}`} numberOfLines={1}>
        {label}
      </Text>
      {showArrow && <Text className="ml-2 text-gray-400 text-sm">⌄</Text>}
    </Pressable>
  );
};

export default FilterChip;
