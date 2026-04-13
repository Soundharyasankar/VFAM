import React, { useCallback, useEffect, useRef, useState } from "react";
import { Animated, Modal, Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type Props = {
  visible: boolean;
  onClose: () => void;
  onConfirm: () => void;
};

const AskQuestionModal: React.FC<Props> = ({ visible, onClose, onConfirm }) => {
  const opacity = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.95)).current;
  const [rendered, setRendered] = useState(visible);

  type SessionPhase = "scheduled" | "live" | "preview";

  // Session schedule: today 10:30 PM local time; preview begins 1 hour later
  const createSessionStart = () => {
    const today = new Date();
    today.setHours(22, 30, 0, 0);
    return today;
  };

  const sessionStartRef = useRef<Date>(createSessionStart());
  const previewStartRef = useRef<Date>(
    new Date(sessionStartRef.current.getTime() + 60 * 60 * 1000)
  );

  const getPhase = useCallback((now: number): SessionPhase => {
    const start = sessionStartRef.current.getTime();
    const preview = previewStartRef.current.getTime();
    if (now < start) return "scheduled";
    if (now < preview) return "live";
    return "preview";
  }, []);

  const [phase, setPhase] = useState<SessionPhase>(() => getPhase(Date.now()));
  const [timeToNext, setTimeToNext] = useState<number>(() =>
    Math.max(previewStartRef.current.getTime() - Date.now(), 0)
  );
  const [previewTriggered, setPreviewTriggered] = useState(false);

  const formatTime = (date: Date) => {
    const hours = date.getHours();
    const minutes = date.getMinutes().toString().padStart(2, "0");
    const isPM = hours >= 12;
    const displayHour = ((hours + 11) % 12) + 1; // 0 -> 12
    return `${displayHour}:${minutes} ${isPM ? "PM" : "AM"}`;
  };

  const formatDuration = (ms: number) => {
    const totalSeconds = Math.max(Math.floor(ms / 1000), 0);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    if (hours > 0) return `${hours}h ${minutes}m`;
    if (minutes > 0) return `${minutes}m ${seconds}s`;
    return `${seconds}s`;
  };

  useEffect(() => {
    if (visible) {
      setRendered(true);
      Animated.parallel([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.spring(scale, {
          toValue: 1,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(opacity, {
          toValue: 0,
          duration: 150,
          useNativeDriver: true,
        }),
      ]).start(() => setRendered(false));
    }
  }, [visible, opacity, scale]);

  // Drive phase changes and auto-transition to preview when the hour passes
  useEffect(() => {
    const timer = setInterval(() => {
      const now = Date.now();
      setPhase(getPhase(now));
      setTimeToNext(Math.max(previewStartRef.current.getTime() - now, 0));
    }, 1000);

    return () => clearInterval(timer);
  }, [getPhase]);

  useEffect(() => {
    if (phase === "preview" && !previewTriggered && visible) {
      setPreviewTriggered(true);
      onConfirm(); // move to Preview sessions
    }
  }, [phase, previewTriggered, onConfirm, visible]);

  useEffect(() => {
    if (phase !== "preview" && previewTriggered) {
      setPreviewTriggered(false);
    }
  }, [phase, previewTriggered]);

  if (!rendered) return null;

  return (
    <Modal
      visible={visible}
      transparent
      statusBarTranslucent
      animationType="fade"
    >
      <SafeAreaView style={styles.overlay}>
        
        {/* Background */}
        <Pressable style={styles.backdrop} onPress={onClose} />

        {/* Modal Card */}
        <Animated.View
          style={[
            styles.card,
            {
              opacity,
              transform: [{ scale }],
            },
          ]}
        >
          {/* Icon */}
          <View style={styles.iconWrap}>
            <View style={styles.iconCircle}>
              <Text style={styles.iconText}>{"\uD83D\uDCDD"}</Text>
            </View>
          </View>

          {/* Title */}
          <Text style={styles.title}>Ask Your Questions Early</Text>

          {/* Subtitle */}
          <Text style={styles.subtitle}>
            Session starts today at {formatTime(sessionStartRef.current)} and moves to Preview after 1 hour ({formatTime(previewStartRef.current)}).
          </Text>

          {/* Status */}
          {phase !== "preview" ? (
            <Text style={styles.statusText}>
              {phase === "scheduled"
                ? `Starts in ${formatDuration(sessionStartRef.current.getTime() - Date.now())}`
                : `Preview opens in ${formatDuration(timeToNext)}`}
            </Text>
          ) : (
            <Text style={styles.statusText}>Preview is now live.</Text>
          )}

          {/* Buttons */}
          <View style={styles.actionsRow}>
            <Pressable style={styles.secondaryButton} onPress={onClose}>
              <Text style={styles.secondaryText}>Maybe Later</Text>
            </Pressable>

            <Pressable style={styles.primaryButton} onPress={onConfirm}>
              <Text style={styles.primaryText}>
                {phase === "preview" ? "Preview Sessions" : "Ask Now"}
              </Text>
            </Pressable>
          </View>
        </Animated.View>

      </SafeAreaView>
    </Modal>
  );
};

export default AskQuestionModal;

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    zIndex: 9999, // keep on top
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  card: {
    width: "90%",
    maxWidth: 360,
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 20,
    zIndex: 10000, // ensure above everything
    elevation: 20, // Android shadow fix
  },
  iconWrap: {
    alignItems: "center",
    marginBottom: 12,
  },
  iconCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "#f2f2f2",
    justifyContent: "center",
    alignItems: "center",
  },
  iconText: {
    fontSize: 26,
  },
  title: {
    textAlign: "center",
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 6,
  },
  subtitle: {
    textAlign: "center",
    fontSize: 13,
    color: "#666",
    marginBottom: 20,
  },
  statusText: {
    textAlign: "center",
    fontSize: 12,
    color: "#444",
    marginBottom: 16,
  },
  actionsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  secondaryButton: {
    flex: 1,
    marginRight: 6,
    backgroundColor: "#e5e5e5",
    padding: 12,
    borderRadius: 10,
    alignItems: "center",
  },
  primaryButton: {
    flex: 1,
    marginLeft: 6,
    backgroundColor: "#2563eb",
    padding: 12,
    borderRadius: 10,
    alignItems: "center",
  },
  secondaryText: {
    color: "#000",
    fontWeight: "600",
  },
  primaryText: {
    color: "#fff",
    fontWeight: "700",
  },
});



