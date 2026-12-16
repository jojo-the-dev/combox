
import { supabase } from "../lib/supabase";

// Get all published comics for the homepage and directory.
export async function getPublishedComics() {
  const { data, error } = await supabase
    .from("comics")
    .select("*")
    .eq("status", "published")
    .order("created_at", { ascending: false });

  if (error) throw error;

  return data;
}

// Get one published comic and all its related database information.
export async function getComicBySlug(slug) {
  // First, retrieve the main comic record.
  const { data: comic, error: comicError } = await supabase
    .from("comics")
    .select("*")
    .eq("slug", slug)
    .eq("status", "published")
    .single();

  if (comicError) throw comicError;

  // Retrieve the related records.
  const [
    creditsResult,
    genresResult,
    linksResult,
    platformsResult,
  ] = await Promise.all([
    supabase
      .from("comic_credits")
      .select(`
        id,
        credit_role,
        creative_entity:creative_entities (
          id,
          name,
          slug,
          entity_type,
          bio,
          location,
          website_url,
          avatar_url,
          verification_status
        )
      `)
      .eq("comic_id", comic.id),

    supabase
      .from("comic_genres")
      .select("id, genre")
      .eq("comic_id", comic.id),

    supabase
      .from("comic_links")
      .select("id, link_type, label, url")
      .eq("comic_id", comic.id),

    supabase
      .from("comic_platforms")
      .select(`
        id,
        external_id,
        external_url,
        platform:platform_sources (
          id,
          name,
          base_url
        )
      `)
      .eq("comic_id", comic.id),
  ]);

  // Stop if any related database request fails.
  if (creditsResult.error) throw creditsResult.error;
  if (genresResult.error) throw genresResult.error;
  if (linksResult.error) throw linksResult.error;
  if (platformsResult.error) throw platformsResult.error;

  // Return one complete comic object to the page.
  return {
    ...comic,
    credits: creditsResult.data || [],
    genres: genresResult.data || [],
    links: linksResult.data || [],
    platforms: platformsResult.data || [],
  };
}
