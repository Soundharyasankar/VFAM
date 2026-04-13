import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Alert, FlatList, ScrollView, StyleSheet, Text, View, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { createNativeStackNavigator, NativeStackScreenProps } from "@react-navigation/native-stack";
import SessionCard from "../../components/Sessions/SessionCard";
import AskQuestionModal from "../../components/AskQuestionModal";
import { useSessions } from "../../hooks/Sessions/useSessions";
import SessionDetailsScreen from "./SessionDetailsScreen";
import LiveSessionScreen from "./LiveSessionScreen";

interface Session {
  id: string;
  title: string;
  instructor: string;
  subject?: string;
  date: string;
  startTime?: string;
  status?: string;
  duration: number | string;
  mode?: string;
  imageUrl?: string;
  enrolledCount?: number;
}

type SessionsStackParamList = {
  SessionsHome: undefined;
  SessionDetails: { session: Session };
  LiveSession: { session: Session };
  VideoCall: { sessionId: string };
  AskNow: {
    question_id?: string | number;
    session_id?: string | number;
    question?: string;
    upvote_count?: number;
    startTime?: string;
    start_time?: string;
  };
};

const Stack = createNativeStackNavigator<SessionsStackParamList>();

type SessionsHomeProps = NativeStackScreenProps<SessionsStackParamList, "SessionsHome">;

const SessionsHome: React.FC<SessionsHomeProps> = ({ navigation }) => {
  const { sessions: fetchedSessions } = useSessions();
  const [sessions, setSessions] = useState<Session[]>([]);
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    setSessions(fetchedSessions);
  }, [fetchedSessions]);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const parseLocalDate = (raw: string) => {
    if (!raw) return null;
    const normalized = raw.trim().replace(/-/g, "/");
    const parsed = new Date(normalized);
    return isNaN(parsed.getTime()) ? null : parsed;
  };

  const getSessionStatus = useCallback((session: Session) => {
    const now = currentTime;
    const sessionDateRaw = session.date ?? (session as any).session_date ?? "";
    const startRaw = (session as any).start_time ?? session.startTime ?? "";

    let startDateTime: Date | null = null;
    const sessionDate = parseLocalDate(sessionDateRaw);

    if (sessionDate && startRaw && /^[0-2]?\d:[0-5]\d$/.test(startRaw)) {
      const [hours, minutes] = startRaw.split(":").map(Number);
      startDateTime = new Date(sessionDate);
      startDateTime.setHours(hours, minutes, 0, 0);
    } else if (sessionDateRaw && !startRaw) {
      const parsed = new Date(sessionDateRaw.replace(/\s+/g, "T"));
      if (!isNaN(parsed.getTime())) {
        startDateTime = parsed;
      }
    } else if (startRaw) {
      const parsed = new Date(startRaw.replace(/\s+/g, "T"));
      if (!isNaN(parsed.getTime())) {
        startDateTime = parsed;
      }
    }

    const durationHours = typeof session.duration === "number"
      ? session.duration
      : typeof session.duration === "string"
        ? Number(session.duration.match(/^(\d+)/)?.[1] ?? 1)
        : 1;

    const endDateTime = startDateTime
      ? new Date(startDateTime.getTime() + durationHours * 60 * 60 * 1000)
      : null;

    if (!startDateTime || !endDateTime) {
      return "ENROLL";
    }

    if (now < startDateTime) {
      return "ENROLL";
    }

    if (now >= endDateTime) {
      return "ENDED";
    }

    return "JOIN";
  }, [currentTime]);

  const upcomingSessions = useMemo(
    () => sessions.filter((session) => {
      const status = getSessionStatus(session);
      return status === "ENROLL" || status === "JOIN";
    }),
    [sessions, getSessionStatus]
  );

  const previousSessions = useMemo(
    () => sessions.filter((session) => getSessionStatus(session) === "ENDED"),
    [sessions, getSessionStatus]
  );

  const [modalVisible, setModalVisible] = useState(false);
  const [selectedSession, setSelectedSession] = useState<Session | null>(null);

  const handleAskQuestions = (session: Session) => {
    setSelectedSession(session);
    setModalVisible(true);
  };

  const handleJoin = (session: Session) => {
    navigation.navigate("LiveSession", { session });
  };

  const openAskNow = (session: Session) => {
    navigation.navigate("AskNow", {
      session_id: session.id,
      question: session.title,
      upvote_count: session.enrolledCount ?? 0,
      startTime: (session as any).start_time ?? session.startTime ?? session.date,
    });
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.container}>
          <View style={styles.header}>
            <Text style={styles.title}>Learn from live and past Sessions</Text>
          </View>

          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Upcoming Sessions</Text>
          </View>

          <FlatList
            data={upcomingSessions}
            keyExtractor={(item) => item.id.toString()}
            renderItem={({ item }) => (
              <View style={styles.sessionCardItem}>
                <SessionCard
                  session={item}
                  onEnroll={(session) => handleAskQuestions(session)}
                  onJoin={(session: Session) => handleJoin(session)}
                  onPress={() => openAskNow(item)}
                />
              </View>
            )}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.upcomingList}
          />

          <View style={[styles.sectionHeader, styles.previewHeaderSpacing]}>
            <Text style={styles.sectionTitle}>Previous Sessions</Text>
          </View>
          <FlatList
            data={previousSessions}
            keyExtractor={(item) => item.id.toString()}
            renderItem={({ item }) => (
              <View style={styles.sessionCardItem}>
                <SessionCard
                  session={item}
                  onEnroll={(session: Session) => handleAskQuestions(session)}
                  onJoin={(session: Session) => handleJoin(session)}
                  onPress={() => openAskNow(item)}
                  isPastSession={true}
                />
              </View>
            )}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={[styles.upcomingList, { marginTop: 10 }]}
            ListEmptyComponent={
              <Text style={{ paddingHorizontal: 16, color: "#6b7280" }}>No previous sessions</Text>
            }
          />
        </View>
      </ScrollView>
      <AskQuestionModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        onConfirm={() => {
          // If we don't have a session, just close the modal quietly
          if (!selectedSession) {
            setModalVisible(false);
            return;
          }

          setModalVisible(false);

          navigation.navigate("AskNow", {
            session_id: selectedSession.id,
            question: selectedSession.title,
            upvote_count: selectedSession.enrolledCount ?? 0,
            startTime: (selectedSession as any).start_time ?? selectedSession.startTime ?? selectedSession.date,
          });
        }}
      />
    </SafeAreaView>
  );
};

const SessionsScreen: React.FC = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="SessionsHome" component={SessionsHome} />
      <Stack.Screen name="SessionDetails" component={SessionDetailsScreen} />
      <Stack.Screen name="LiveSession" component={LiveSessionScreen} />
    </Stack.Navigator>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#ffffff",
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 5,
    paddingTop: 5,
    paddingBottom: 80, // ensure the final session cards are fully visible while scrolling
  },
  container: {
    paddingHorizontal: 5,
    paddingBottom: 0,
    paddingTop: 5,
  },
  header: {
    marginBottom: 24,
    marginTop: 4,
  },
  subtitle: {
    fontSize: 18,
    fontWeight: "400",
    color: "#1f2937",
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    color: "#111827",
  },
  titleHighlight: {
    color: "#6366f1",
  },
  sectionHeader: {
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#111827",
  },
  upcomingList: {
    paddingVertical: 4,
    paddingRight: 12,
  },
  sessionCardItem: {
    width: 320,
    minHeight: 220,
    marginRight: 12,
  },
  previewHeader: {
    marginVertical: 12,
  },
  previewHeaderSpacing: {
    marginTop: 10,
  },
});

export default SessionsScreen;
