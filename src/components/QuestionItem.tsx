import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import MaterialIcons from "react-native-vector-icons/MaterialIcons";

export type QuestionType = {
  id: string;
  session_id: string;
  question: string;
  upvote_count: number;
  created_at: string;
};

type Props = {
  question: QuestionType;
  liked: boolean;
  onLike: () => void;
};

const QuestionItem: React.FC<Props> = ({ question, liked, onLike }) => {
  const timeAgo = (iso?: string) => {
    if (!iso) return "";
    const diffMs = Date.now() - new Date(iso).getTime();
    const mins = Math.floor(diffMs / 60000);
    if (mins < 1) return "just now";
    if (mins < 60) return `${mins} min ago`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours} hour${hours > 1 ? "s" : ""} ago`;
    const days = Math.floor(hours / 24);
    return `${days} day${days > 1 ? "s" : ""} ago`;
  };

  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <View style={styles.avatar} />
        <View style={styles.meta}>
          <Text style={styles.title} numberOfLines={1}>
            user-{question.id.slice(0, 6)}@mail.com
          </Text>
          <Text style={styles.time}>{timeAgo(question.created_at)}</Text>
        </View>
      </View>

      <Text style={styles.body}>{question.question}</Text>

      <View style={styles.actionsRow}>
        <TouchableOpacity style={styles.action} onPress={onLike} activeOpacity={0.7}>
          <MaterialIcons
            name={liked ? "thumb-up" : "thumb-up-off-alt"}
            size={18}
            color={liked ? "#3b82f6" : "#6b7280"}
          />
          <Text style={styles.count}>{question.upvote_count}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#ffffff",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#f1f5f9",
    padding: 16,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOpacity: 0.03,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 1,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#e2e8f0",
    marginRight: 10,
  },
  meta: {
    flex: 1,
  },
  title: {
    fontSize: 14,
    fontWeight: "700",
    color: "#0f172a",
  },
  time: {
    marginTop: 2,
    fontSize: 12,
    color: "#94a3b8",
  },
  body: {
    fontSize: 14,
    lineHeight: 20,
    color: "#111827",
    marginBottom: 12,
  },
  actionsRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  action: {
    flexDirection: "row",
    alignItems: "center",
  },
  count: {
    marginLeft: 8,
    fontSize: 13,
    color: "#4b5563",
  },
});

export default QuestionItem;
