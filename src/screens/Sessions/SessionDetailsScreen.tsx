import React from "react";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SessionsStackParamList } from "../../types";

type Props = NativeStackScreenProps<SessionsStackParamList, "SessionDetails">;

const SessionDetailsScreen: React.FC<Props> = ({ route, navigation }) => {
  const { session } = route.params;

  return (
    <ScrollView style={styles.screen}>
      <View style={styles.container}>
        <Pressable onPress={() => navigation.goBack()} style={styles.backButton}>
          <Text style={styles.backText}>Back</Text>
        </Pressable>

        <Text style={styles.title}>{session.title}</Text>
        <Text style={styles.subtitle}>Led by {session.instructor}</Text>

        <View style={styles.card}>
          <Text style={styles.cardHeading}>Session details</Text>
          <View style={styles.cardRow}>
            <View>
              <Text style={styles.metaLabel}>Date</Text>
              <Text style={styles.metaValue}>{session.date}</Text>
            </View>
            <View>
              <Text style={styles.metaLabel}>Duration</Text>
              <Text style={styles.metaValue}>{session.duration}</Text>
            </View>
          </View>
          <Text style={styles.description}>
            Join this live study session to review key concepts, practice problems, and get your questions
            answered in real time with the instructor and peers.
          </Text>
        </View>

        <Pressable
          onPress={() => navigation.navigate("LiveSession", { session })}
          style={styles.ctaButton}
        >
          <Text style={styles.ctaText}>Join Live Session</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
};

export default SessionDetailsScreen;

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#f9fafb",
  },
  container: {
    paddingHorizontal: 20,
    paddingBottom: 32,
    paddingTop: 16,
  },
  backButton: {
    marginBottom: 16,
  },
  backText: {
    fontWeight: "600",
    color: "#7e22ce",
  },
  title: {
    fontSize: 30,
    fontWeight: "600",
    color: "#0f172a",
  },
  subtitle: {
    marginTop: 8,
    fontSize: 16,
    color: "#475569",
  },
  card: {
    marginTop: 20,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    backgroundColor: "#ffffff",
    padding: 16,
    shadowColor: "#cbd5e1",
    shadowOpacity: 0.35,
    shadowOffset: { width: 0, height: 8 },
    shadowRadius: 16,
    elevation: 4,
  },
  cardHeading: {
    marginBottom: 12,
    fontSize: 18,
    fontWeight: "600",
    color: "#0f172a",
  },
  cardRow: {
    marginBottom: 12,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  metaLabel: {
    fontSize: 12,
    textTransform: "uppercase",
    letterSpacing: 1,
    color: "#64748b",
  },
  metaValue: {
    marginTop: 4,
    fontSize: 16,
    color: "#1e293b",
  },
  description: {
    fontSize: 14,
    lineHeight: 20,
    color: "#475569",
  },
  ctaButton: {
    marginTop: 24,
    alignItems: "center",
    borderRadius: 9999,
    backgroundColor: "#9333ea",
    paddingVertical: 12,
    shadowColor: "#c084fc",
    shadowOpacity: 0.6,
    shadowOffset: { width: 0, height: 12 },
    shadowRadius: 18,
    elevation: 5,
  },
  ctaText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#ffffff",
  },
});
