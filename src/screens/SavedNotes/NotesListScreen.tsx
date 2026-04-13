import React, { useEffect, useRef, useState } from "react";
import { Alert, RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";
import { NoteRecord } from "../../api";
import NoteCard from "../../components/NoteCard";
import SearchBar from "../../components/SearchBar";
import FilterChips from "../../components/FilterChips";
import CalendarStrip, { CalendarItem } from "../../components/CalendarStrip";
import PreviewModal from "../../components/PreviewModal";
import FloatingActionButton from "../../components/FloatingActionButton";
import { useNotesContext } from "../../context/NotesContext";
import { useSavedNotesNavigation } from "../../navigation/TabNavigatorSavedNotes";
import { useDoubleTap } from "../../hooks/useDoubleTap";

const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const generateUpcomingDates = (): CalendarItem[] => {
  const today = new Date();
  return Array.from({ length: 7 }, (_, i) => {
    const date = new Date(today);
    date.setDate(today.getDate() + i);
    return {
      id: date.toISOString(),
      weekday: weekdays[date.getDay()],
      day: date.getDate(),
      month: months[date.getMonth()],
    };
  });
};

const NotesListScreen: React.FC = () => {
  const {
    importantNotes,
    normalNotes,
    loading,
    refreshing,
    fetchNotes,
    setRefreshing,
    searchQuery,
    setSearchQuery,
    selectedFilter,
    setSelectedFilter,
    toggleImportant,
    deleteById,
  } = useNotesContext();
  const { navigate } = useSavedNotesNavigation();

  const [calendar, setCalendar] = useState<CalendarItem[]>([]);
  const [previewNote, setPreviewNote] = useState<NoteRecord | null>(null);
  const activeNoteRef = useRef<NoteRecord | null>(null);

  const tapHandler = useDoubleTap({
    onSingleTap: () => {
      if (activeNoteRef.current) setPreviewNote(activeNoteRef.current);
    },
    onDoubleTap: () => {
      if (activeNoteRef.current) navigate("NoteEditor", { note: activeNoteRef.current });
    },
  });

  const handleNotePress = (note: NoteRecord) => {
    activeNoteRef.current = note;
    tapHandler();
  };

  useEffect(() => {
    setCalendar(generateUpcomingDates());
  }, []);

  const handleRefresh = () => {
    setRefreshing(true);
    fetchNotes();
  };

  const confirmDelete = (note: NoteRecord) => {
    Alert.alert(
      "Delete note?",
      "This note will be removed from your list.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => deleteById(note),
        },
      ],
      { cancelable: true }
    );
  };

  return (
    <View style={styles.screenRoot}>
      {loading ? (
        <View style={styles.loadingContainer}>
          <Text>Loading notes...</Text>
        </View>
      ) : (
        <View style={styles.container}>
          <View style={styles.searchHeaderOuter}>
            <SearchBar value={searchQuery} onChangeText={setSearchQuery} onSubmit={fetchNotes} />
          </View>

          <FilterChips
            options={[
              { label: "All", value: "All" },
              { label: "Important", value: "Important" },
            ]}
            selected={selectedFilter}
            onSelect={(value) => setSelectedFilter(value as "All" | "Important")}
          />

          <CalendarStrip data={calendar} />

          <ScrollView
            style={styles.notesSection}
            contentContainerStyle={styles.listContainer}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />}
          >
            {importantNotes.length > 0 && (
              <View>
                <Text style={styles.sectionTitle}>Important</Text>
                <View style={styles.notesGrid}>
                  {importantNotes.map((item) => (
                    <NoteCard
                      key={item.id}
                      note={item}
                      onPress={() => handleNotePress(item)}
                      onToggleImportant={() => toggleImportant(item)}
                      onDelete={() => confirmDelete(item)}
                    />
                  ))}
                </View>
              </View>
            )}

            {selectedFilter === "All" && (
              <>
                <Text style={styles.sectionTitle}>All Notes</Text>
                {normalNotes.length === 0 && <Text style={styles.emptySectionText}>No notes available</Text>}
                <View style={styles.notesGrid}>
                  {normalNotes.map((item) => (
                    <NoteCard
                      key={item.id}
                      note={item}
                      onPress={() => handleNotePress(item)}
                      onToggleImportant={() => toggleImportant(item)}
                      onDelete={() => confirmDelete(item)}
                    />
                  ))}
                </View>
              </>
            )}
          </ScrollView>

          <FloatingActionButton onPress={() => navigate("NoteEditor")} />

          {previewNote && <PreviewModal note={previewNote} onClose={() => setPreviewNote(null)} />}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  screenRoot: {
    flex: 1,
    backgroundColor: "#ffffff",
    marginTop: 30,
  },
  container: {
    flex: 1,
    backgroundColor: "#ffffff",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#ffffff",
  },
  listContainer: {
    paddingHorizontal: 12,
    paddingTop: 16,
    paddingBottom: 80,
    backgroundColor: "#ffffff",
  },
  notesSection: {
    flex: 1,
    backgroundColor: "#ffffff",
  },
  sectionTitle: {
    color: "#0f172a",
    fontSize: 16,
    fontWeight: "800",
    paddingHorizontal: 12,
    marginTop: 16,
    marginBottom: 8,
  },
  notesGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    alignItems: "flex-start",
    paddingHorizontal: 8,
  },
  emptySectionText: {
    color: "#94a3b8",
    paddingHorizontal: 12,
    marginBottom: 8,
  },
  searchHeaderOuter: {
    backgroundColor: "#ffffff",
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
});

export default NotesListScreen;
