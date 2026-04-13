import React from "react";
import NoteEditorScreen from "../screens/SavedNotes/NoteEditorScreen";
import NotesListScreen from "../screens/SavedNotes/NotesListScreen";
import { NotesProvider, useNotesContext } from "../context/NotesContext";
import {
  SavedNotesNavigationProvider,
  useSavedNotesNavigation,
} from "./TabNavigatorSavedNotes";

const SavedNotesNavigator: React.FC = () => {
  return (
    <NotesProvider>
      <SavedNotesNavigationProvider>
        <NavigatorBody />
      </SavedNotesNavigationProvider>
    </NotesProvider>
  );
};

const NavigatorBody: React.FC = () => {
  const { route, goBack } = useSavedNotesNavigation();
  const { fetchNotes } = useNotesContext();

  if (route.name === "NoteEditor") {
    const note = route.params?.note ?? null;
    return (
      <NoteEditorScreen
        note={note}
        onBack={goBack}
        onSaved={async () => {
          await fetchNotes();
          goBack();
        }}
      />
    );
  }

  return <NotesListScreen />;
};

export default SavedNotesNavigator;
