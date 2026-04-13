import React, { useEffect, useMemo, useState } from "react";
import {
  Image,
  Pressable,
  Text,
  View,
  StyleSheet,
} from "react-native";
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";
import { Session } from "../../types";

// 👉 Replace with your real image
const teacherImage = require("../../assets/images/teacher.webp");

type SessionCardProps = {
  session: Session & { startsIn?: string };
  onPress?: (session: Session) => void;
  onEnroll?: (session: Session) => void;
  onJoin?: (session: Session) => void;
  isPastSession?: boolean;
};

const styles = StyleSheet.create({
  card: {
    width: "100%",
    minHeight: 220,
    backgroundColor: "#fff",
    borderRadius: 10,
    padding: 12,
    marginBottom: 12,
    overflow: "hidden",
    shadowColor: "#0f172a",
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 6 },
    elevation: 2,
  },
  cardContent: {
    flex: 1,
  },
  cardFooter: {
    alignItems: 'center',
    marginTop: 10,
  },
  thumbnailContainer: {
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 10,
    height: 140,
    backgroundColor: '#ede9fe',
  },
  image: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 8,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 4,
  },
  metaText: {
    marginLeft: 6,
    fontSize: 14,
    color: "#555",
  },
  button: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 12,
    alignItems: 'center',
  },
  askButton: {
    backgroundColor: '#6366f1',
  },
  joinButton: {
    backgroundColor: '#dcfce7',
    borderWidth: 1,
    borderColor: '#16a34a',
  },
  disabledButton: {
    backgroundColor: "#d1d5db",
  },
  askText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  joinText: {
    color: '#166534',
    fontSize: 14,
    fontWeight: '600',
  },
  disabledText: {
    color: "#6b7280",
  },
});

const SessionCard: React.FC<SessionCardProps> = ({
  session,
  onPress,
  onEnroll: _onEnroll,
  onJoin,
  isPastSession = false,
}) => {
  const [currentTime, setCurrentTime] = useState(new Date());

  const parseLocalDate = (raw?: string) => {
    if (!raw) return null;
    const normalized = raw.trim().replace(/-/g, "/");
    const parsed = new Date(normalized);
    return isNaN(parsed.getTime()) ? null : parsed;
  };

  const sessionDate = useMemo(() => {
    return parseLocalDate(session.date ?? undefined);
  }, [session.date]);

  const startDateTime = useMemo(() => {
    if (!session.date && !session.startTime) return null;

    const dateCandidate = sessionDate;
    const timeCandidate = session.startTime ? new Date(session.startTime) : null;

    let candidate = null;
    if (timeCandidate && !isNaN(timeCandidate.getTime())) {
      candidate = timeCandidate;
    } else if (dateCandidate && !isNaN(dateCandidate.getTime())) {
      candidate = dateCandidate;
    }

    if (!candidate) return null;

    if (session.startTime && /^[0-2]?\d:[0-5]\d$/.test(session.startTime) && dateCandidate && !isNaN(dateCandidate.getTime())) {
      const [hours, minutes] = session.startTime.split(":").map(Number);
      const combined = new Date(dateCandidate);
      combined.setHours(hours, minutes, 0, 0);
      return combined;
    }

    return candidate;
  }, [sessionDate, session.startTime, session.date]);

  const sessionDurationMinutes = useMemo(() => {
    if (typeof session.duration === "number") {
      return session.duration * 60;
    }
    if (typeof session.duration === "string") {
      const match = session.duration.match(/^(\d+)/);
      if (match) return Number(match[1]) * 60;
    }
    return 60;
  }, [session.duration]);

  const endDateTime = useMemo(() => {
    if (!startDateTime) return null;
    const end = new Date(startDateTime);
    end.setMinutes(end.getMinutes() + sessionDurationMinutes);
    return end;
  }, [startDateTime, sessionDurationMinutes]);

  const sessionStatus = useMemo(() => {
    if (isPastSession) return "ENDED";
    if (!startDateTime || !endDateTime) return "UPCOMING";
    if (currentTime < startDateTime) return "UPCOMING";
    if (currentTime >= endDateTime) return "ENDED";
    return "LIVE";
  }, [currentTime, isPastSession, startDateTime, endDateTime]);

  const isUpcoming = sessionStatus === "UPCOMING";
  const isLive = sessionStatus === "LIVE";
  const isEnded = sessionStatus === "ENDED";

  const formattedDate = useMemo(() => {
    const parsed = sessionDate ?? new Date(session.startTime || "");
    if (parsed && !isNaN(parsed.getTime())) {
      try {
        return new Intl.DateTimeFormat("en-GB", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        }).format(parsed);
      } catch {
        // ignore and fall back
      }
    }
    return session.date || session.startTime || "—";
  }, [sessionDate, session.date, session.startTime]);

  const startTimeLabel = useMemo(() => {
    if (!session.startTime) return "";
    if (/^[0-2]?\d:[0-5]\d$/.test(session.startTime)) {
      return session.startTime;
    }
    const parsed = new Date(session.startTime);
    if (isNaN(parsed.getTime())) return session.startTime;

    try {
      return new Intl.DateTimeFormat("en-GB", {
        hour: "numeric",
        minute: "2-digit",
      }).format(parsed);
    } catch {
      return session.startTime;
    }
  }, [session.startTime]);

  useEffect(() => {
    const interval = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <Pressable
      onPress={() => onPress?.(session)}
      style={styles.card}
    >
      <View style={styles.cardContent}>
        {/* Thumbnail */}
        <View style={styles.thumbnailContainer}>
          <Image
            source={teacherImage}
            style={styles.image}
            resizeMode="cover"
          />
        </View>

        {/* Title */}
        <Text style={styles.title} numberOfLines={2}>
          {session.title}
        </Text>

        <View style={styles.row}>
          <MaterialCommunityIcons name="calendar" size={16} color="#4CAF50" />
          <Text style={styles.metaText}>{formattedDate}</Text>
        </View>

        {!!startTimeLabel && (
          <View style={styles.row}>
            <MaterialCommunityIcons name="clock-outline" size={16} color="#FF9800" />
            <Text style={styles.metaText}>{startTimeLabel}</Text>
          </View>
        )}
      </View>

      <View style={styles.cardFooter}>
        <Pressable
          onPress={() => {
            if (isEnded) return;
            if (isUpcoming && _onEnroll) {
              _onEnroll(session);
              return;
            }
            if (isLive && onJoin) {
              onJoin(session);
            }
          }}
          style={[
            styles.button,
            isUpcoming ? styles.askButton : isLive ? styles.joinButton : styles.disabledButton,
            isEnded && styles.disabledButton,
          ]}
          disabled={isEnded}
        >
          <Text style={[
            isUpcoming ? styles.askText : isLive ? styles.joinText : styles.disabledText,
            isEnded && styles.disabledText,
          ]}>
            {isEnded ? "Session Ended" : isUpcoming ? "Ask Questions" : "Join Now"}
          </Text>
        </Pressable>
      </View>
    </Pressable>
  );
};

export default SessionCard;

