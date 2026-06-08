import { supabase } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const [qCount, vCount, pCount] = await Promise.all([
      supabase.from("questions").select("*", { count: "exact", head: true }),
      supabase.from("votes").select("*", { count: "exact", head: true }),
      supabase.from("polls").select("*", { count: "exact", head: true }),
    ]);

    return Response.json({
      questions: qCount.count ?? 0,
      votes: vCount.count ?? 0,
      polls: pCount.count ?? 0,
    });
  } catch (error: any) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}
