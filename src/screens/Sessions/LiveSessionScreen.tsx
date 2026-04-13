import React from "react";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Pressable, SafeAreaView, Text, View } from "react-native";
import { SessionsStackParamList } from "../../types";

type Props = NativeStackScreenProps<SessionsStackParamList, "LiveSession">;

const LiveSessionScreen: React.FC<Props> = ({ route, navigation }) => {
  const { session } = route.params;

  return (
    <SafeAreaView className="flex-1 bg-gray-900">
      <View className="flex-1 px-5 pt-4">
        <Text className="text-white text-2xl font-semibold">{session.title}</Text>
        <Text className="text-white/80 text-base mt-2">Instructor: {session.instructor}</Text>
        <View className="flex-1 items-center justify-center">
          <Text className="text-white/70 text-center text-lg">
            Live meeting placeholder for {session.title}. Integrate your meeting/video component here.
          </Text>
        </View>
        <Pressable
          onPress={() => navigation.goBack()}
          className="mb-6 bg-white rounded-full py-3 items-center active:opacity-90"
        >
          <Text className="text-purple-700 font-semibold text-base">Back to Details</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
};

export default LiveSessionScreen;
