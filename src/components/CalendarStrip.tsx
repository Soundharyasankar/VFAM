import React from "react";
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from "react-native";

export type CalendarItem = {
  id: string;
  weekday: string;
  day: number;
  month: string;
};

type Props = {
  data: CalendarItem[];
};

const CalendarStrip: React.FC<Props> = ({ data }) => {
  return (
    <View style={styles.container}>
      <FlatList
        data={data}
        horizontal
        showsHorizontalScrollIndicator={false}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => {
          const isToday = data[0]?.id === item.id;
          return (
            <TouchableOpacity style={[styles.dateChip, isToday && styles.dateChipActive]}>
              <Text style={[styles.dateWeekday, isToday && styles.dateTextActive]}>{item.weekday}</Text>
              <Text style={[styles.dateNumber, isToday && styles.dateTextActive]}>{item.day}</Text>
              <Text style={[styles.dateMonth, isToday && styles.dateTextActive]}>{item.month}</Text>
            </TouchableOpacity>
          );
        }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingVertical: 10,
    backgroundColor: "#ffffff",
  },
  list: {
    paddingHorizontal: 16,
    gap: 8,
  },
  dateChip: {
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 18,
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#e5e7eb",
    alignItems: "center",
    minWidth: 68,
  },
  dateChipActive: {
    backgroundColor: "#111827",
    borderColor: "#111827",
  },
  dateWeekday: {
    color: "#6b7280",
    fontSize: 12,
    fontWeight: "600",
    marginBottom: 4,
  },
  dateNumber: {
    color: "#0f172a",
    fontSize: 20,
    fontWeight: "800",
  },
  dateMonth: {
    color: "#9ca3af",
    fontSize: 12,
    fontWeight: "600",
    marginTop: 2,
  },
  dateTextActive: {
    color: "#ffffff",
    fontWeight: "800",
  },
});

export default CalendarStrip;
