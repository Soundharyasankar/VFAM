import { useEffect, useState } from "react";
import { Session } from "../../types";
import { supabase } from "../../services/supabaseClient";

export const useSessions = () => {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    const fetchSessions = async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from("sessions")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        console.log("[useSessions] fetch error", error.message);
        setSessions([]);
        setLoading(false);
        return;
      }

      console.log("[useSessions] Session from DB:", data);

      const normalized: Session[] =
        data?.map((row: any) => ({
          id: row.id,
          title: row.title,
          instructor: row.instructor_name,
          subject: row.subject ?? "General",
          date: row.session_date ?? "",
          startTime: row.start_time ?? "",
          duration: row.duration ?? 60,
          status: row.status ?? undefined,
          mode: row.status ?? "Live Interactive",
          imageUrl: row.tumbnail_url ?? undefined,
          enrolledCount: row.enrolled_count ?? 0,
        })) ?? [];

      setSessions(normalized);
      setLoading(false);
    };

    fetchSessions();
  }, []);

  return { sessions, loading };
};
