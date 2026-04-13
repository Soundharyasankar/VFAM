import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import LinearGradient from "react-native-linear-gradient";

type SessionBannerProps = {
  onPress: () => void;
};

const SessionBanner: React.FC<SessionBannerProps> = ({ onPress }) => {
  return (
    <LinearGradient
      colors={["#8B5CF6", "#7C3AED"]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.banner}
    >
      <View style={styles.row}>
        <View style={styles.bannerTextContainer}>
          <Text style={styles.bannerTitle}>Join Live Study Sessions</Text>
          <Text style={styles.bannerSubtitle}>Collaborate with peers in real time</Text>
        </View>
        <Pressable
          onPress={onPress}
          style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]}
        >
          <Text style={styles.buttonText}>Explore Sessions</Text>
        </Pressable>
      </View>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  banner: {
    width: "100%",
    borderRadius: 28,
    padding: 20,
    marginBottom: 24,
    shadowColor: "#8B5CF6",
    shadowOpacity: 0.25,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 10 },
    elevation: 8,
  },
  row: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
  },
  bannerTextContainer: {
    flex: 1,
    paddingRight: 16,
  },
  bannerTitle: {
    color: "#FFFFFF",
    fontSize: 24,
    fontWeight: "700",
  },
  bannerSubtitle: {
    color: "rgba(255,255,255,0.8)",
    fontSize: 14,
    marginTop: 8,
  },
  button: {
    alignSelf: "flex-start",
    backgroundColor: "#FFFFFF",
    borderRadius: 999,
    paddingHorizontal: 16,
    paddingVertical: 10,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  buttonPressed: {
    opacity: 0.85,
  },
  buttonText: {
    color: "#6D28D9",
    fontSize: 14,
    fontWeight: "700",
  },
});

export default SessionBanner;
