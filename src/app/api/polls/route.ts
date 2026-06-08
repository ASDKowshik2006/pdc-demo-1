import { supabase } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const voterId = searchParams.get("voterId");

    const { data, error } = await supabase
      .from("polls")
      .select(`
        id,
        title,
        creator,
        created_at,
        poll_options (
          id,
          option_text,
          poll_votes (count)
        )
      `)
      .order("created_at", { ascending: false });

    if (error) return Response.json({ error: error.message }, { status: 500 });

    const formattedPolls = (data ?? []).map((poll: any) => {
      const options = (poll.poll_options ?? []).map((opt: any) => ({
        id: opt.id,
        optionText: opt.option_text,
        votes: opt.poll_votes?.[0]?.count ?? 0,
      }));
      const totalVotes = options.reduce((sum: number, opt: any) => sum + opt.votes, 0);

      return {
        id: poll.id,
        title: poll.title,
        creator: poll.creator,
        createdAt: poll.created_at,
        options,
        totalVotes,
      };
    });

    // Fetch this voter's historical votes on polls to render selected choices
    let userVotes: Record<string, string> = {};
    if (voterId) {
      const { data: votesData } = await supabase
        .from("poll_votes")
        .select("poll_id, option_id")
        .eq("voter_id", voterId);
      
      if (votesData) {
        votesData.forEach((v: any) => {
          userVotes[v.poll_id] = v.option_id;
        });
      }
    }

    return Response.json({ polls: formattedPolls, userVotes });
  } catch (error: any) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const { title, creator, options } = await req.json();

    if (!title || !title.trim()) {
      return Response.json({ error: "Poll title is required" }, { status: 400 });
    }
    const cleanOptions = (options ?? []).map((o: any) => String(o).trim()).filter((o: string) => o.length > 0);
    if (cleanOptions.length < 2) {
      return Response.json({ error: "At least two options are required" }, { status: 400 });
    }

    // Insert the poll
    const { data: poll, error: pollError } = await supabase
      .from("polls")
      .insert({ title: title.trim(), creator: creator?.trim() || null })
      .select()
      .single();

    if (pollError) return Response.json({ error: pollError.message }, { status: 500 });

    // Insert the options
    const optionRows = cleanOptions.map((opt: string) => ({
      poll_id: poll.id,
      option_text: opt,
    }));

    const { data: insertedOptions, error: optionsError } = await supabase
      .from("poll_options")
      .insert(optionRows)
      .select();

    if (optionsError) {
      // rollback poll creation
      await supabase.from("polls").delete().eq("id", poll.id);
      return Response.json({ error: optionsError.message }, { status: 500 });
    }

    return Response.json({
      id: poll.id,
      title: poll.title,
      creator: poll.creator,
      createdAt: poll.created_at,
      options: insertedOptions.map((opt: any) => ({
        id: opt.id,
        optionText: opt.option_text,
        votes: 0,
      })),
      totalVotes: 0,
    });
  } catch (error: any) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}
