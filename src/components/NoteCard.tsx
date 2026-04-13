import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { NoteRecord, getColorHex } from "../api";

export type NoteCardProps = {
  note: NoteRecord;
  onPress?: () => void;
  onDelete?: () => void;
  onToggleImportant?: () => void;
};

const NoteCard: React.FC<NoteCardProps> = ({ note, onPress, onDelete, onToggleImportant }) => {
  const isImportant = note.is_important || (note as any).isPinned || (note as any).important;

  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={onPress}
      style={[styles.cardShadow, styles.card, { backgroundColor: getColorHex(note.color) }]}
    >
      <View style={styles.cardHeader}>
        {onToggleImportant ? (
          <TouchableOpacity style={styles.pinBadge} onPress={onToggleImportant}>
            <Text>{isImportant ? "\u{1F4CC}" : "  "}</Text>
          </TouchableOpacity>
        ) : (
          <View style={styles.pinBadgePlaceholder} />
        )}
        {onDelete && (
          <TouchableOpacity style={styles.deleteBadge} onPress={onDelete}>
            <Text style={styles.deleteBadgeText}>{"\u{2715}"}</Text>
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.noteBody}>
        <Text style={styles.title} numberOfLines={1} ellipsizeMode="tail">
          {note.title || "Untitled"}
        </Text>
        <Text style={styles.preview} numberOfLines={3} ellipsizeMode="tail">
          {note.preview || note.content?.replace(/<[^>]*>/g, " ").trim()}
        </Text>
        <Text style={styles.dateText}>{note.createdLabel}</Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    width: "48%",
    minHeight: 240,
    marginBottom: 14,
    borderRadius: 16,
    padding: 22,
    overflow: "hidden",
  },
  cardShadow: {
    shadowColor: "#000",
    shadowOpacity: 0.12,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 6 },
    elevation: 5,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },
  title: {
    color: "#0f172a",
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 8,
  },
  preview: {
    color: "#334155",
    fontSize: 13,
    lineHeight: 18,
    width: "100%",
    flex: 1,
  },
  dateText: {
    color: "#64748b",
    fontSize: 12,
    marginTop: 12,
    fontWeight: "600",
  },
  noteBody: {
    flex: 1,
    justifyContent: "space-between",
    gap: 10,
    paddingTop: 4,
  },
  pinBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  pinBadgePlaceholder: {
    width: 28,
    height: 28,
  },
  deleteBadge: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: "#000000",
    alignItems: "center",
    justifyContent: "center",
  },
  deleteBadgeText: {
    color: "#ffffff",
    fontSize: 12,
    fontWeight: "700",
  },
});

export default NoteCard;
