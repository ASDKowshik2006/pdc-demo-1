import { supabase } from "@/lib/supabase";

export async function getQuestionsPage(
  offset: number,
  limit: number,
  sortBy = "newest"
) {
  try {
    // Try to query from the view questions_with_votes
    let query = supabase
      .from("questions_with_votes")
      .select("id, body, author, created_at, vote_count");

    if (sortBy === "alpha-asc") {
      query = query.order("body", { ascending: true });
    } else if (sortBy === "alpha-desc") {
      query = query.order("body", { ascending: false });
    } else if (sortBy === "votes-asc") {
      query = query.order("vote_count", { ascending: true });
    } else if (sortBy === "votes-desc") {
      query = query.order("vote_count", { ascending: false });
    } else {
      // newest
      query = query.order("created_at", { ascending: false });
    }

    const { data, error } = await query.range(offset, offset + limit);

    if (!error && data) {
      const rows = data.map((q: any) => ({
        id: q.id,
        body: q.body,
        author: q.author,
        votes: Number(q.vote_count ?? 0),
      }));
      const hasMore = rows.length > limit;
      return { questions: rows.slice(0, limit), hasMore };
    }

    console.warn("View questions_with_votes not queryable, using fallback:", error?.message);
  } catch (err) {
    console.warn("Error querying view, falling back to table query:", err);
  }

  // Fallback: Query questions and votes table directly, sort in-memory.
  // We fetch a larger slice (200 records) to make sure pagination works reasonably well.
  const { data, error } = await supabase
    .from("questions")
    .select("id, body, author, created_at, votes(count)")
    .limit(200);

  if (error) throw new Error(error.message);

  const rows = (data ?? []).map((q: any) => ({
    id: q.id,
    body: q.body,
    author: q.author,
    created_at: q.created_at,
    votes: q.votes?.[0]?.count ?? 0,
  }));

  // Sort in memory
  if (sortBy === "alpha-asc") {
    rows.sort((a, b) => a.body.localeCompare(b.body));
  } else if (sortBy === "alpha-desc") {
    rows.sort((a, b) => b.body.localeCompare(a.body));
  } else if (sortBy === "votes-asc") {
    rows.sort((a, b) => a.votes - b.votes);
  } else if (sortBy === "votes-desc") {
    rows.sort((a, b) => b.votes - a.votes);
  } else {
    // newest
    rows.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  }

  const paginatedRows = rows.slice(offset, offset + limit + 1);
  const hasMore = paginatedRows.length > limit;
  return { questions: paginatedRows.slice(0, limit), hasMore };
}

export async function searchQuestions(q: string, limit: number, sortBy = "newest") {
  const { data, error } = await supabase
    .from("questions")
    .select("id, body, author, created_at, votes(count)")
    .textSearch("body", q, { type: "websearch", config: "english" })
    .limit(limit);

  if (error) throw new Error(error.message);

  const rows = (data ?? []).map((row: any) => ({
    id: row.id,
    body: row.body,
    author: row.author,
    created_at: row.created_at,
    votes: row.votes?.[0]?.count ?? 0,
  }));

  // Sort
  if (sortBy === "alpha-asc") {
    rows.sort((a, b) => a.body.localeCompare(b.body));
  } else if (sortBy === "alpha-desc") {
    rows.sort((a, b) => b.body.localeCompare(a.body));
  } else if (sortBy === "votes-asc") {
    rows.sort((a, b) => a.votes - b.votes);
  } else if (sortBy === "votes-desc") {
    rows.sort((a, b) => b.votes - a.votes);
  } else {
    // newest
    rows.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  }

  return rows;
}
