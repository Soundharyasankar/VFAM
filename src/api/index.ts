import { supabase } from "../services/supabaseClient";

export type NoteRow = {
  id: string;
  chapter_id?: string | null;
  title: string;
  content: string;
  color?: string | null;
  is_important?: boolean | null;
  created_at?: string;
  updated_at?: string;
  user_id?: string | null;
};

export type CreateNoteInput = Omit<NoteRow, "id" | "created_at" | "updated_at">;

export type NoteRecord = NoteRow & {
  preview: string;
  createdLabel: string;
  tag: "all" | "important" | "lecture" | "todo" | "other";
};

export type NotesFetchResult = {
  notes: NoteRecord[];
  error?: string;
};

const stripHtml = (html: string) => html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();

const colorNameToHex: Record<string, string> = {
  white: '#ffffff',
  green: '#dcfce7',
  blue: '#dbeafe',
  'light pink': '#fce7f3',
  orange: '#ffedd5',
  'dark pink': '#fbcfe8',
};

export const getColorHex = (colorName?: string | null): string => {
  if (!colorName) return '#ffffff';
  return colorNameToHex[colorName.toLowerCase()] || '#ffffff';
};

const formatDate = (value?: string) => {
  const date = value ? new Date(value) : new Date();
  const dd = date.getDate().toString().padStart(2, "0");
  const mm = (date.getMonth() + 1).toString().padStart(2, "0");
  const yyyy = date.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
};

const categorize = (title: string): NoteRecord["tag"] => {
  const lower = title.toLowerCase();
  if (lower.includes("important") || lower.includes("priority")) return "important";
  if (lower.includes("lecture")) return "lecture";
  if (lower.includes("todo") || lower.includes("to-do")) return "todo";
  return "other";
};

/**
 * Returns the current timestamp from the Supabase/Postgres server so all
 * created_at/updated_at values are consistent and not dependent on the device
 * clock or local timezone settings. Falls back to the device clock only if the
 * server call fails (e.g., offline mode).
 */
const getServerTimestamp = async (): Promise<string> => {
  const { data, error } = await supabase.from("notes").select("now()").limit(1).single();
  if (error || !data?.now) {
    console.warn("getServerTimestamp: falling back to device clock", error?.message);
    return new Date().toISOString();
  }
  return new Date(data.now as string).toISOString();
};

const mapRowToRecord = (row: NoteRow): NoteRecord => {
  const plain = stripHtml(row.content || "");
  const preview = plain.length > 140 ? `${plain.slice(0, 137)}...` : plain;

  return {
    ...row,
    is_important: !!row.is_important,
    preview,
    createdLabel: formatDate(row.created_at),
    tag: categorize(row.title),
  };
};

export const fetchNotes = async (): Promise<NotesFetchResult> => {
  try {
    // Try to get the current user; some flows may not authenticate.
    const { data: { user } } = await supabase.auth.getUser();

    let query = supabase.from("notes").select("*").order("created_at", { ascending: false });
    if (user?.id) {
      query = query.eq("user_id", user.id);
      console.log("fetchNotes: filtering by authenticated user", user.id);
    } else {
      console.log("fetchNotes: no authenticated user, fetching all notes");
    }

    const { data, error } = await query;
    if (error) {
      console.error("Supabase fetchNotes error:", error);
      throw error;
    }

    console.log("Fetched notes from Supabase:", data);
    const rows = data ?? [];

    if (rows.length === 0) {
      console.log("No notes found for user");
      return { notes: [] };
    }

    const normalized = rows.map(mapRowToRecord);
    console.log("Normalized notes:", normalized);
    return { notes: normalized };
  } catch (err: any) {
    const message = err?.message || "Unknown Supabase error";
    console.error("Supabase fetchNotes failed:", message);

    // If it's an RLS error, try to provide helpful guidance
    if (message.includes('permission denied') || message.includes('RLS')) {
      return {
        notes: [],
        error: "Database access denied. Please check Row Level Security policies in Supabase dashboard."
      };
    }

    return { notes: [], error: message };
  }
};

export const createNote = async (
  payload: CreateNoteInput
): Promise<{ note?: NoteRecord; error?: string }> => {
  const timestamp = await getServerTimestamp();
  const { data: { user } } = await supabase.auth.getUser();

  const insertPayload = {
    ...payload,
    user_id: payload.user_id || user?.id || null,
    created_at: timestamp,
    updated_at: timestamp,
  };

  const { data, error } = await supabase
    .from("notes")
    .insert([insertPayload])
    .select("*")
    .maybeSingle();

  if (error) {
    console.error("Supabase createNote error:", error);
    return { error: error.message };
  }

  return { note: mapRowToRecord(data as NoteRow) };
};

export const updateNote = async (
  noteId: string,
  payload: Partial<CreateNoteInput>
): Promise<{ note?: NoteRecord; error?: string }> => {
  const serverTimestamp = await getServerTimestamp();
  const { data, error } = await supabase
    .from("notes")
    .update({ ...payload, updated_at: serverTimestamp })
    .eq("id", noteId)
    .select("*")
    .maybeSingle();

  if (error) {
    console.error("Supabase updateNote error:", error.message);
    return { error: error.message };
  }

  return { note: data ? mapRowToRecord(data as NoteRow) : undefined };
};

export const deleteNote = async (
  noteId: string
): Promise<{ error?: string }> => {
  const { error } = await supabase.from("notes").delete().eq("id", noteId);
  if (error) {
    console.error("Supabase deleteNote error:", error.message);
    return { error: error.message };
  }
  return {};
};

export { logSupabaseConnection } from "../services/supabaseClient";
