
import { supabase } from "../lib/supabase";

// The number of rankings displayed on the page.
// Change this to 50 later if we decide to publish a Top 50.
export const CHART_LIMIT = 100;

// Retrieve the latest published ComBox Top 100 chart.
export async function getLatestTop100Chart() {
  const { data: chart, error: chartError } = await supabase
    .from("ranking_runs")
    .select(`
      id,
      chart_key,
      period_start,
      period_end,
      algorithm_version,
      published_at
    `)
    .eq("chart_key", "combox_top_100")
    .eq("status", "published")
    .order("published_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (chartError) {
    throw chartError;
  }

  // No published chart exists yet.
  if (!chart) {
    return {
      chart: null,
      entries: [],
    };
  }

  // Retrieve the first 100 positions in this chart.
  const { data: entries, error: entriesError } = await supabase
    .from("ranking_entries")
    .select(`
      id,
      comic_id,
      rank_position,
      score,
      previous_rank,
      source_confidence
    `)
    .eq("ranking_run_id", chart.id)
    .order("rank_position", { ascending: true })
    .limit(CHART_LIMIT);

  if (entriesError) {
    throw entriesError;
  }

  // Retrieve the corresponding published comic details.
  const comicIds = entries.map((entry) => entry.comic_id);

  if (comicIds.length === 0) {
    return { chart, entries: [] };
  }

  const { data: comics, error: comicsError } = await supabase
    .from("comics")
    .select(`
      id,
      title,
      slug,
      synopsis,
      cover_image_url
    `)
    .in("id", comicIds)
    .eq("status", "published");

  if (comicsError) {
    throw comicsError;
  }

  // Match each ranking entry with its comic.
  const comicMap = new Map(
    comics.map((comic) => [comic.id, comic])
  );

  const rankedComics = entries
    .map((entry) => ({
      ...entry,
      comic: comicMap.get(entry.comic_id),
    }))
    .filter((entry) => entry.comic);

  return {
    chart,
    entries: rankedComics,
  };
}
