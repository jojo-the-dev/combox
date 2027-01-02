
import { supabase } from "../lib/supabase";


export async function generateTop100Draft() {
  const { data, error } = await supabase.functions.invoke(
    "ranking-engine",
    { body: {} }
  );

  if (error) {
    let message = error.message || "Could not contact the ranking engine.";
    let status = "";

    if (error.context) {
      status = error.context.status
        ? ` (HTTP ${error.context.status})`
        : "";

      try {
        const response = error.context.clone();
        const responseData = await response.json();

        if (responseData?.error) {
          message = responseData.error;
        } else if (responseData?.message) {
          message = responseData.message;
        }
      } catch {
        // Keep the original error message if the response
        // does not contain readable JSON.
      }
    }

    throw new Error(`${message}${status}`);
  }

  if (!data?.success) {
    throw new Error(
      data?.error || "Unable to generate the ranking draft."
    );
  }

  return data;
}

export async function getTop100Run(rankingRunId) {
  const { data: run, error: runError } = await supabase
    .from("ranking_runs")
    .select(`
      id,
      chart_key,
      period_start,
      period_end,
      algorithm_version,
      status,
      published_at,
      created_at
    `)
    .eq("id", rankingRunId)
    .single();

  if (runError) throw runError;

  const { data: entries, error: entriesError } = await supabase
    .from("ranking_entries")
    .select(`
      id,
      comic_id,
      rank_position,
      score,
      previous_rank,
      score_breakdown,
      source_confidence
    `)
    .eq("ranking_run_id", rankingRunId)
    .order("rank_position", { ascending: true });

  if (entriesError) throw entriesError;

  const comicIds = [...new Set(entries.map((entry) => entry.comic_id))];

  let comics = [];

  if (comicIds.length > 0) {
    const { data, error } = await supabase
      .from("comics")
      .select("id, title, cover_image_url")
      .in("id", comicIds);

    if (error) throw error;

    comics = data || [];
  }

  const comicById = new Map(
    comics.map((comic) => [comic.id, comic])
  );

  return {
    run,
    entries: entries.map((entry) => ({
      ...entry,
      comic: comicById.get(entry.comic_id) || null,
    })),
  };
}

export async function getLatestTop100Run() {
  const { data: run, error } = await supabase
    .from("ranking_runs")
    .select("id")
    .eq("chart_key", "combox_top_100")
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) throw error;

  if (!run) return null;

  return getTop100Run(run.id);
}
