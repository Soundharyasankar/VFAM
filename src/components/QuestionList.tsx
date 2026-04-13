import React from "react";
import {
  ActivityIndicator,
  FlatList,
  ListRenderItem,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { QuestionType } from "./QuestionItem";

type Props = {
  questions: QuestionType[];
  loading: boolean;
  refreshing: boolean;
  onRefresh: () => void;
  renderItem: ListRenderItem<QuestionType>;
};

const QuestionList: React.FC<Props> = ({
  questions,
  loading,
  refreshing,
  onRefresh,
  renderItem,
}) => {
  return (
    <FlatList
      data={questions}
      keyExtractor={(item) => item.id}
      renderItem={renderItem}
      refreshing={refreshing}
      onRefresh={onRefresh}
      contentContainerStyle={[styles.list, questions.length === 0 && !loading ? styles.emptyList : undefined]}
      ListEmptyComponent={
        loading ? (
          <View style={styles.emptyState}>
            <ActivityIndicator size="large" color="#3b82f6" />
          </View>
        ) : (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>No questions yet</Text>
          </View>
        )
      }
    />
  );
};

const styles = StyleSheet.create({
  list: {
    paddingHorizontal: 16,
    paddingBottom: 64,
  },
  emptyList: {
    flex: 1,
  },
  emptyState: {
    paddingVertical: 48,
    alignItems: "center",
  },
  emptyText: {
    fontSize: 14,
    color: "#94a3b8",
  },
});

export default QuestionList;
