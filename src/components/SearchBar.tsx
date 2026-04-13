import React from "react";
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";

type Props = {
  value: string;
  onChangeText: (text: string) => void;
  onSubmit?: () => void;
};

const SearchBar: React.FC<Props> = ({ value, onChangeText, onSubmit }) => {
  return (
    <View style={styles.container}>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder="Search notes"
        placeholderTextColor="#cbd5e1"
        style={styles.input}
        returnKeyType="search"
        onSubmitEditing={onSubmit}
      />
      <TouchableOpacity style={styles.icon} onPress={onSubmit}>
        <Text style={styles.iconText}>{"\u{1F50D}"}</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#ffffff",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#cbd5e1",
    paddingHorizontal: 12,
    height: 40,
  },
  input: {
    flex: 1,
    color: "#000000",
    fontSize: 14,
  },
  icon: {
    width: 28,
    height: 28,
    justifyContent: "center",
    alignItems: "center",
  },
  iconText: {
    color: "#475569",
    fontSize: 14,
  },
});

export default SearchBar;
