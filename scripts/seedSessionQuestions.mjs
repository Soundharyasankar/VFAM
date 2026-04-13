import { createClient } from "@supabase/supabase-js";
import { randomUUID } from "crypto";

/**
 * Seed 10 rows into the `sessions_questions` table.
 *
 * Usage:
 * SUPABASE_URL="https://xxx.supabase.co" \
 * SUPABASE_SERVICE_ROLE_KEY="your-service-role-key" \
 *   node mobile/scripts/seedSessionQuestions.mjs
 *
 * Prefer the service role key so inserts bypass RLS. Falls back to SUPABASE_KEY
 * if you intentionally allow anon inserts.
 */
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey =
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error(
    "Missing env. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY (or SUPABASE_KEY)."
  );
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const sessionIds = {
  chemistry: "00000000-0000-4000-8000-000000000001",
  biology: "00000000-0000-4000-8000-000000000002",
  physics: "00000000-0000-4000-8000-000000000003",
};

const sessionRows = [
  { id: sessionIds.chemistry, title: "Chemistry Session" },
  { id: sessionIds.biology, title: "Biology Session" },
  { id: sessionIds.physics, title: "Physics Session" },
];

const seedQuestions = [
  {
    session_id: sessionIds.chemistry,
    question: "How do Newton’s three laws explain everyday motion examples?",
    upvote_count: 12,
  },
  {
    session_id: sessionIds.chemistry,
    question: "Does friction always oppose motion or can it aid movement?",
    upvote_count: 7,
  },
  {
    session_id: sessionIds.chemistry,
    question: "When is momentum conserved during collisions in class demos?",
    upvote_count: 4,
  },
  {
    session_id: sessionIds.biology,
    question: "How does ATP production change during intense exercise?",
    upvote_count: 9,
  },
  {
    session_id: sessionIds.biology,
    question: "What practical tips help memorize the stages of mitosis?",
    upvote_count: 3,
  },
  {
    session_id: sessionIds.biology,
    question: "Why are enzymes sensitive to temperature and pH shifts?",
    upvote_count: 6,
  },
  {
    session_id: sessionIds.physics,
    question: "When do we choose scalar vs vector treatment in problems?",
    upvote_count: 5,
  },
  {
    session_id: sessionIds.physics,
    question: "How to break complex forces into components efficiently?",
    upvote_count: 8,
  },
  {
    session_id: sessionIds.physics,
    question: "What’s the quickest way to sanity-check kinematics answers?",
    upvote_count: 10,
  },
  {
    session_id: sessionIds.physics,
    question: "How does air resistance change projectile motion outcomes?",
    upvote_count: 2,
  },
];

const main = async () => {
  // Ensure sessions exist (FK requirement)
  const { error: sessionError } = await supabase
    .from("sessions")
    .upsert(sessionRows, { onConflict: "id" });

  if (sessionError) {
    console.error("Session upsert failed:", sessionError.message);
    process.exit(1);
  }

  const rowsWithUuid = seedQuestions.map((q) => ({
    ...q,
    id: randomUUID(),
  }));

  const { data, error } = await supabase
    .from("sessions_questions")
    .insert(rowsWithUuid)
    .select();

  if (error) {
    console.error("Insert failed:", error.message);
    process.exit(1);
  }

  console.log(`Inserted ${data?.length ?? 0} rows into sessions_questions.`);
};

main();
