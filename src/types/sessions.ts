export interface Session {
  id: string;
  title: string;
  instructor: string;
  subject?: string;
  date: string;
  startTime?: string;
  status?: string;
  duration: number | string;
  mode?: string;
  imageUrl?: string;
  enrolledCount?: number;
}

export type SessionsStackParamList = {
  SessionsHome: undefined;
  SessionDetails: { session: Session };
  LiveSession: { session: Session };
  VideoCall: { sessionId: string };
  AskNow: {
    question_id?: string | number;
    session_id?: string | number;
    question?: string;
    upvote_count?: number;
    startTime?: string;
    start_time?: string;
  };
};