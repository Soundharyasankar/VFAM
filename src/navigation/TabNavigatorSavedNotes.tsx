import React, { createContext, useCallback, useContext, useMemo, useState } from "react";
import { NoteRecord } from "../api";

type RouteParamsByName = {
  NotesList: undefined;
  NoteEditor: { note?: NoteRecord | null } | undefined;
};

export type SavedNotesRoute =
  | { name: "NotesList"; params?: RouteParamsByName["NotesList"] }
  | { name: "NoteEditor"; params?: RouteParamsByName["NoteEditor"] };

type NavigationContextValue = {
  route: SavedNotesRoute;
  navigate: <Name extends keyof RouteParamsByName>(
    route: Name,
    params?: RouteParamsByName[Name]
  ) => void;
  goBack: () => void;
};

const SavedNotesNavigationContext = createContext<NavigationContextValue | null>(null);

export const SavedNotesNavigationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [route, setRoute] = useState<SavedNotesRoute>({ name: "NotesList" });

  const navigate = useCallback(
    <Name extends keyof RouteParamsByName>(name: Name, params?: RouteParamsByName[Name]) => {
      setRoute({ name, params } as SavedNotesRoute);
    },
    []
  );

  const goBack = useCallback(() => setRoute({ name: "NotesList" }), []);

  const value = useMemo(() => ({ route, navigate, goBack }), [goBack, navigate, route]);

  return <SavedNotesNavigationContext.Provider value={value}>{children}</SavedNotesNavigationContext.Provider>;
};

export const useSavedNotesNavigation = () => {
  const ctx = useContext(SavedNotesNavigationContext);
  if (!ctx) throw new Error("useSavedNotesNavigation must be used within SavedNotesNavigationProvider");
  return ctx;
};
