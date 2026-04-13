import React from "react";
import { StyleSheet, Text, TouchableOpacity, View, useWindowDimensions } from "react-native";
import RenderHTML from "react-native-render-html";
import { NoteRecord, getColorHex } from "../api";

type Props = {
  note: NoteRecord;
  onClose: () => void;
};

const PreviewModal: React.FC<Props> = ({ note, onClose }) => {
  const { width } = useWindowDimensions();
  return (
    <View style={styles.overlay}>
      <View style={[styles.card, { backgroundColor: getColorHex(note.color) }]}>
        <TouchableOpacity style={styles.close} onPress={onClose}>
          <Text style={styles.closeText}>{"\u{2715}"}</Text>
        </TouchableOpacity>
        <Text style={styles.title}>{note.title || "Untitled"}</Text>
        <RenderHTML
          source={{ html: note.content || "<p></p>" }}
          contentWidth={width - 48}
          baseStyle={styles.htmlText}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  overlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.3)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 12,
  },
  card: {
    width: "100%",
    maxHeight: "80%",
    borderRadius: 16,
    padding: 16,
    shadowColor: "#000",
    shadowOpacity: 0.25,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8,
  },
  close: {
    position: "absolute",
    top: 10,
    right: 10,
    zIndex: 1,
  },
  closeText: {
    fontSize: 18,
    color: "#0f172a",
  },
  title: {
    fontSize: 18,
    fontWeight: "800",
    color: "#0f172a",
    marginBottom: 10,
    paddingRight: 24,
  },
  htmlText: {
    color: "#334155",
    fontSize: 14,
    lineHeight: 20,
  },
});

export default PreviewModal;
