import React, { useEffect, useRef, useState } from "react";
import { SafeAreaView, StyleSheet, Text, View, Pressable } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { mediaDevices, RTCView } from "react-native-webrtc";

const VideoCallScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const streamRef = useRef<MediaStream | null>(null);
  const [micEnabled, setMicEnabled] = useState(true);
  const [cameraEnabled, setCameraEnabled] = useState(true);
  const [hasStream, setHasStream] = useState(false);

  useEffect(() => {
    let mounted = true;

    const initStream = async () => {
      try {
        const stream = await mediaDevices.getUserMedia({
          video: true,
          audio: true,
        });

        if (!mounted) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }

        streamRef.current = stream;
        setHasStream(true);
      } catch (err) {
        console.log("Media stream error:", err);
      }
    };

    initStream(); // ask permissions + attach stream

    return () => {
      mounted = false;
      if (streamRef.current) {
        (streamRef.current as any).getTracks().forEach((t: any) => t.stop());
      }
    };
  }, []);

  const toggleMic = () => {
    const stream = streamRef.current;
    if (!stream) return;
    const next = !micEnabled;
    (stream as any).getAudioTracks().forEach((track: any) => {
      track.enabled = next;
    });
    setMicEnabled(next);
  };

  const toggleCamera = () => {
    const stream = streamRef.current;
    if (!stream) return;
    const next = !cameraEnabled;
    (stream as any).getVideoTracks().forEach((track: any) => {
      track.enabled = next;
    });
    setCameraEnabled(next);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.videoWrap}>
        {hasStream && streamRef.current ? (
          <RTCView streamURL={(streamRef.current as any).toURL()} style={styles.video} />
        ) : (
          <View style={styles.placeholder}>
            <Text style={styles.placeholderText}>Connecting video...</Text>
          </View>
        )}
      </View>

      <View style={styles.controls}>
        <Pressable style={styles.controlButton} onPress={toggleMic}>
          <Text style={styles.controlText}>{micEnabled ? "Mute" : "Unmute"}</Text>
        </Pressable>
        <Pressable style={styles.controlButton} onPress={toggleCamera}>
          <Text style={styles.controlText}>{cameraEnabled ? "Camera Off" : "Camera On"}</Text>
        </Pressable>
        <Pressable
          style={[styles.controlButton, styles.leaveButton]}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.controlText}>Leave</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
  },
  videoWrap: {
    flex: 1,
    backgroundColor: "#111",
  },
  video: {
    flex: 1,
  },
  placeholder: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  placeholderText: {
    color: "#fff",
    fontSize: 16,
  },
  controls: {
    flexDirection: "row",
    justifyContent: "space-around",
    padding: 16,
    backgroundColor: "#0f172a",
  },
  controlButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: "#1f2937",
  },
  controlText: {
    color: "#fff",
    fontWeight: "700",
  },
  leaveButton: {
    backgroundColor: "#ef4444",
  },
});

export default VideoCallScreen;
