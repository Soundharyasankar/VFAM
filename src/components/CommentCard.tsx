import React, { useMemo } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import RenderHTML from "react-native-render-html";
import { useWindowDimensions } from "react-native";
import Icon from "react-native-vector-icons/MaterialIcons";

export type Discussion = {
  id: string | number;
  parent_id?: string | number | null;
  user_id?: string | null;
  question_id?: string | number;
  content: string;
  like_count?: number | null;
  dislike_count?: number | null;
  created_at?: string;
  user_email?: string | null;
};

type Props = {
  discussion: Discussion;
  onLike: () => void;
  onDislike?: () => void;
};

const CommentCard: React.FC<Props> = ({ discussion, onLike, onDislike }) => {
  const { width } = useWindowDimensions();

  const displayName = useMemo(() => {
    if (discussion.user_email) return discussion.user_email;
    if (discussion.user_id) return `user-${String(discussion.user_id).slice(0, 6)}`;
    return "Anonymous";
  }, [discussion.user_email, discussion.user_id]);

  const initials = useMemo(() => displayName.charAt(0).toUpperCase(), [displayName]);

  const timeLabel = useMemo(() => {
    if (!discussion.created_at) return "";
    const diffMs = Date.now() - new Date(discussion.created_at).getTime();
    const diffMins = Math.floor(diffMs / 60000);
    if (diffMins < 1) return "just now";
    if (diffMins < 60) return `${diffMins} min ago`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? "s" : ""} ago`;
    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays} day${diffDays > 1 ? "s" : ""} ago`;
  }, [discussion.created_at]);

  const formattedLikes = useMemo(() => {
    const count = discussion.like_count || 0;
    if (count >= 1000) {
      const units = ["", "K", "M"];
      const index = Math.min(2, Math.floor(Math.log10(count) / 3));
      const value = count / Math.pow(10, index * 3);
      return `${parseFloat(value.toFixed(1))}${units[index]}`;
    }
    return String(count);
  }, [discussion.like_count]);

  const formattedDislikes = useMemo(() => {
    const count = discussion.dislike_count || 0;
    if (count >= 1000) {
      const units = ["", "K", "M"];
      const index = Math.min(2, Math.floor(Math.log10(count) / 3));
      const value = count / Math.pow(10, index * 3);
      return `${parseFloat(value.toFixed(1))}${units[index]}`;
    }
    return String(count);
  }, [discussion.dislike_count]);

  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{initials}</Text>
        </View>
        <View style={styles.meta}>
          <Text style={styles.name} numberOfLines={1}>
            {displayName}
          </Text>
          {!!timeLabel && <Text style={styles.time}>{timeLabel}</Text>}
        </View>
      </View>

      <RenderHTML
        contentWidth={width - 64}
        source={{ html: `<div>${discussion.content || ""}</div>` }}
        baseStyle={styles.body}
      />

      <View style={styles.actionsRow}>
        <Pressable style={styles.action} onPress={onLike}>
          <Icon name="thumb-up-off-alt" size={18} color="#4b5563" />
          <Text style={styles.count}>{formattedLikes}</Text>
        </Pressable>
        <Pressable style={styles.action} onPress={onDislike} disabled={!onDislike}>
          <Icon name="thumb-down-off-alt" size={18} color="#9ca3af" />
          <Text style={styles.count}>{formattedDislikes}</Text>
        </Pressable>
        <Pressable style={styles.reply}>
          <Text style={styles.replyText}>Reply</Text>
        </Pressable>
      </View>
    </View>
  );
};

export default CommentCard;

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#ffffff",
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: "#f1f5f9",
    shadowColor: "#0f172a",
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
    marginBottom: 14,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
  avatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "#e2e8f0",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },
  avatarText: {
    fontWeight: "700",
    color: "#0f172a",
  },
  meta: {
    flex: 1,
  },
  name: {
    fontSize: 14,
    fontWeight: "700",
    color: "#0f172a",
  },
  time: {
    marginTop: 2,
    fontSize: 12,
    color: "#9ca3af",
  },
  body: {
    fontSize: 14,
    color: "#111827",
    lineHeight: 20,
  },
  actionsRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 8,
  },
  action: {
    flexDirection: "row",
    alignItems: "center",
    marginRight: 16,
  },
  count: {
    marginLeft: 6,
    fontSize: 13,
    color: "#4b5563",
  },
  reply: {
    marginLeft: 4,
    paddingVertical: 4,
    paddingHorizontal: 8,
  },
  replyText: {
    fontSize: 13,
    fontWeight: "700",
    color: "#374151",
  },
});
