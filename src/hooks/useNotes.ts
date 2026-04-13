import { useCallback, useEffect, useMemo, useState } from "react";
import { Alert } from "react-native";
import { deleteNote, fetchNotes as fetchNotesFromApi, NoteRecord, updateNote } from "../api";

type FilterType = "All" | "Important";

type UseNotesReturn = {
  notes: NoteRecord[];
  loading: boolean;
  refreshing: boolean;
  searchQuery: string;
  selectedFilter: FilterType;
  importantNotes: NoteRecord[];
  normalNotes: NoteRecord[];
  fetchNotes: () => Promise<void>;
  setSearchQuery: (value: string) => void;
  setSelectedFilter: (value: FilterType) => void;
  setRefreshing: (value: boolean) => void;
  toggleImportant: (note: NoteRecord) => Promise<void>;
  deleteById: (note: NoteRecord) => Promise<void>;
};

const filterBySearch = (notes: NoteRecord[], query: string) => {
  if (!query.trim()) return notes;
  const lowered = query.toLowerCase();
  return notes.filter((note) => {
    const titleMatch = note.title?.toLowerCase().includes(lowered);
    const plainContent = note.content?.replace(/<[^>]*>/g, "") ?? "";
    const contentMatch = plainContent.toLowerCase().includes(lowered);
    return titleMatch || contentMatch;
  });
};

const splitImportant = (notes: NoteRecord[]) => {
  const important = notes.filter((note) => note.is_important || (note as any).isPinned || (note as any).important);
  const regular = notes.filter((note) => !(note.is_important || (note as any).isPinned || (note as any).important));
  return { important, regular };
};

export const useNotes = (): UseNotesReturn => {
  const [notes, setNotes] = useState<NoteRecord[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedFilter, setSelectedFilter] = useState<FilterType>("All");

  const fetchNotes = useCallback(async () => {
    setLoading(true);
    try {
      const result = await fetchNotesFromApi();
      if (result.error) {
        setNotes([]);
        Alert.alert("Error", `Failed to load notes from Supabase.\n\nDetails: ${result.error}`);
        return;
      }
      setNotes(result.notes);
    } catch (error) {
      console.error("useNotes fetchNotes error", error);
      Alert.alert("Error", "An unexpected error occurred while loading notes.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchNotes();
  }, [fetchNotes]);

  const filteredNotes = useMemo(() => {
    const bySearch = filterBySearch(notes, searchQuery);
    if (selectedFilter === "Important") {
      return bySearch.filter((note) => note.is_important || (note as any).isPinned || (note as any).important);
    }
    return bySearch;
  }, [notes, searchQuery, selectedFilter]);

  const { important: importantNotes, regular: normalNotes } = useMemo(
    () => splitImportant(filteredNotes),
    [filteredNotes]
  );

  const toggleImportant = useCallback(
    async (note: NoteRecord) => {
      const nextValue = !note.is_important;
      setNotes((prev) => prev.map((n) => (n.id === note.id ? { ...n, is_important: nextValue } : n)));
      const { note: updated, error } = await updateNote(note.id, { is_important: nextValue });
      if (error) {
        setNotes((prev) => prev.map((n) => (n.id === note.id ? { ...n, is_important: note.is_important } : n)));
        Alert.alert("Update failed", error);
        return;
      }
      if (updated) {
        setNotes((prev) => prev.map((n) => (n.id === note.id ? updated : n)));
      }
    },
    []
  );

  const deleteById = useCallback(async (note: NoteRecord) => {
    setNotes((prev) => prev.filter((n) => n.id !== note.id));
    const { error } = await deleteNote(note.id);
    if (error) {
      Alert.alert("Delete failed", error);
      await fetchNotes();
    }
  }, [fetchNotes]);

  return {
    notes,
    loading,
    refreshing,
    searchQuery,
    selectedFilter,
    importantNotes,
    normalNotes,
    fetchNotes,
    setSearchQuery,
    setSelectedFilter,
    setRefreshing,
    toggleImportant,
    deleteById,
  };
};

export type UseNotesReturnType = ReturnType<typeof useNotes>;
export type NotesFilterType = FilterType;
