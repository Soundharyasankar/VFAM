import React, { createContext, useContext } from "react";
import { useNotes, UseNotesReturnType } from "../hooks/useNotes";

const NotesContext = createContext<UseNotesReturnType | null>(null);

export const NotesProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const value = useNotes();
  return <NotesContext.Provider value={value}>{children}</NotesContext.Provider>;
};

export const useNotesContext = (): UseNotesReturnType => {
  const ctx = useContext(NotesContext);
  if (!ctx) {
    throw new Error("useNotesContext must be used within a NotesProvider");
  }
  return ctx;
};
