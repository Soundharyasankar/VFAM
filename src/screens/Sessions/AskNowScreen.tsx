import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import {
  NavigationProp,
  RouteProp,
  useNavigation,
  useRoute,
} from "@react-navigation/native";
import { supabase } from "../../services/supabaseClient";
import { logSupabaseConnection } from "../../api";
import { SessionsStackParamList } from "../../types";
import QuestionInput from "../../components/QuestionInput";
import QuestionItem, { QuestionType } from "../../components/QuestionItem";
import QuestionList from "../../components/QuestionList";

type AskNowRoute = RouteProp<SessionsStackParamList, "AskNow">;

const AskNowScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp<SessionsStackParamList>>();
  const { params } = useRoute<AskNowRoute>();

  const selectedSessionId = useMemo(() => {
    return (
      params?.session_id ||
      (params as any)?.question_id ||
      (params as any)?.sessionId ||
      ""
    );
  }, [params]);

  const headerTitle = params?.question ?? "Ask Questions";
  const startTimeRaw = params?.startTime ?? (params as any)?.start_time ?? "";
  const startTimeLabel = useMemo(() => {
    if (!startTimeRaw) return "";
    const parsed = new Date(startTimeRaw.replace(" ", "T"));
    if (isNaN(parsed.getTime())) return startTimeRaw;

    try {
      const datePart = new Intl.DateTimeFormat("en-US", {
        month: "short",
        day: "numeric",
      }).format(parsed);
      const timePart = new Intl.DateTimeFormat("en-US", {
        hour: "numeric",
        minute: "2-digit",
      }).format(parsed);
      return `${datePart} • ${timePart}`;
    } catch {
      return startTimeRaw;
    }
  }, [startTimeRaw]);

  const [questions, setQuestions] = useState<QuestionType[]>([]);
  const [questionText, setQuestionText] = useState("");
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [posting, setPosting] = useState(false);
  const [liked, setLiked] = useState<Record<string, boolean>>({});

  const stripHtml = useCallback((value: string) => {
    return value.replace(/<[^>]*>/g, "").trim();
  }, []);

  const hasContent = useMemo(
    () => stripHtml(questionText).length > 0,
    [questionText, stripHtml]
  );

  const sortQuestions = useCallback((items: QuestionType[]) => {
    return [...items].sort((a, b) => b.upvote_count - a.upvote_count);
  }, []);

  const fetchQuestions = useCallback(async () => {
    console.log("Fetching questions for session:", selectedSessionId);
    setLoading(true);

    try {
      if (!selectedSessionId) {
        setQuestions([]);
        return;
      }

      const { data, error } = await supabase
        .from("sessions_questions")
        .select("id, session_id, question, upvote_count, created_at")
        .eq("session_id", selectedSessionId)
        .order("upvote_count", { ascending: false });

      console.log("Fetched data:", data);
      console.log("Fetch error:", error);

      if (!error && data) {
        const normalized = data.map((row) => ({
          id: String(row.id),
          session_id: String(row.session_id),
          question: String(row.question),
          upvote_count: Number(row.upvote_count ?? 0),
          created_at: String(row.created_at ?? new Date().toISOString()),
        }));
        setQuestions(sortQuestions(normalized));
      }
    } catch (err) {
      console.error("Fetch failed:", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [selectedSessionId, sortQuestions]);

  useEffect(() => {
    fetchQuestions();
  }, [fetchQuestions]);

  useEffect(() => {
    logSupabaseConnection();
  }, []);

  const handleSubmit = useCallback(async () => {
    const trimmed = stripHtml(questionText);

    console.log("Submit button clicked");
    console.log("Question:", trimmed);
    console.log("Session ID:", selectedSessionId);

    if (!trimmed) {
      console.log("Validation failed: Empty question");
      return;
    }

    if (!selectedSessionId) {
      console.log("Validation failed: Missing session id");
      Alert.alert("Failed to post question");
      return;
    }

    setPosting(true);

    try {
      const { data, error } = await supabase
        .from("sessions_questions")
        .insert([
          {
            session_id: selectedSessionId,
            question: trimmed,
            upvote_count: 0,
          },
        ])
        .select()
        .single();

      console.log("Supabase response:", data);
      console.log("Supabase error:", error);

      if (error || !data) {
        console.error("Insert failed:", error?.message ?? "No data returned");
        Alert.alert("Failed to post question");
        return;
      }

      const inserted: QuestionType = {
        id: String(data.id),
        session_id: String(data.session_id),
        question: String(data.question),
        upvote_count: Number(data.upvote_count ?? 0),
        created_at: String(data.created_at ?? new Date().toISOString()),
      };

      Alert.alert("Question posted successfully");
      setQuestionText("");
      console.log("Insert successful, updating UI");

      setQuestions((prev) => {
        const updated = sortQuestions([inserted, ...prev]);
        console.log("Updated questions list:", updated);
        return updated;
      });
    } catch (err) {
      console.error("Insert failed:", err);
      Alert.alert("Failed to post question");
    } finally {
      setPosting(false);
    }
  }, [questionText, selectedSessionId, sortQuestions, stripHtml]);

  const handleRefresh = useCallback(() => {
    setRefreshing(true);
    fetchQuestions();
  }, [fetchQuestions]);

  const handleLikeToggle = useCallback(
    (question: QuestionType) => {
      const currentlyLiked = liked[question.id];

      setLiked((prev) => {
        const next = { ...prev };
        if (currentlyLiked) {
          delete next[question.id];
        } else {
          next[question.id] = true;
        }
        return next;
      });

      setQuestions((prev) =>
        sortQuestions(
          prev.map((item) =>
            item.id === question.id
              ? {
                  ...item,
                  upvote_count: Math.max(
                    item.upvote_count + (currentlyLiked ? -1 : 1),
                    0
                  ),
                }
              : item
          )
        )
      );
    },
    [liked, sortQuestions]
  );

  const renderItem = useCallback(
    ({ item }: { item: QuestionType }) => (
      <QuestionItem
        question={item}
        liked={Boolean(liked[item.id])}
        onLike={() => handleLikeToggle(item)}
      />
    ),
    [handleLikeToggle, liked]
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={styles.flex}
        keyboardVerticalOffset={Platform.OS === "ios" ? 12 : 0}
      >
        <View style={styles.header}>
          <View style={styles.headerRow}>
            <Pressable
              onPress={() => navigation.canGoBack() && navigation.goBack()}
              style={styles.backButton}
            >
              <Text style={styles.backButtonText}>{"\u2190"}</Text>
            </Pressable>
            <View style={styles.headerTitleWrap}>
              <Text style={styles.headerTitle} numberOfLines={1}>
                {headerTitle}
              </Text>
              {!!startTimeLabel && (
                <Text style={styles.headerSubtitle} numberOfLines={1}>
                  Starts {startTimeLabel}
                </Text>
              )}
            </View>
          </View>

          <QuestionInput
            questionText={questionText}
            onChangeText={setQuestionText}
            onSubmit={handleSubmit}
            loading={posting}
            disabled={!hasContent}
          />
        </View>

        <View style={styles.listHeader}>
          <Text style={styles.commentsTitle}>Ask Questions</Text>
        </View>

        <QuestionList
          questions={questions}
          loading={loading}
          refreshing={refreshing}
          onRefresh={handleRefresh}
          renderItem={renderItem}
        />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default AskNowScreen;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#ffffff",
  },
  flex: { flex: 1 },
  header: {
    backgroundColor: "#ffffff",
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderColor: "#f3f4f6",
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  backButton: {
    marginRight: 12,
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: "#e2e8f0",
    alignItems: "center",
    justifyContent: "center",
  },
  backButtonText: {
    fontSize: 26,
    fontWeight: "800",
    color: "#0f172a",
  },
  headerTitleWrap: { flex: 1 },
  headerTitle: { fontSize: 16, fontWeight: "700", color: "#0f172a" },
  headerSubtitle: { marginTop: 2, fontSize: 13, color: "#475569" },
  listHeader: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 8,
    backgroundColor: "#ffffff",
  },
  commentsTitle: { fontSize: 16, fontWeight: "700", color: "#0f172a" },
});
