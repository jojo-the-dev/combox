
import { supabase } from "../lib/supabase";

// Retrieve the public portfolio directory.
export async function getPortfolios() {
  const { data, error } = await supabase
    .from("creative_entities")
    .select(`
      id,
      entity_type,
      name,
      slug,
      bio,
      location,
      website_url,
      avatar_url,
      verification_status
    `)
    .order("name", { ascending: true });

  if (error) throw error;

  return data || [];
}

// Retrieve one portfolio and its published comics.
export async function getPortfolioBySlug(slug) {
  const { data: portfolio, error: portfolioError } = await supabase
    .from("creative_entities")
    .select(`
      id,
      entity_type,
      name,
      slug,
      bio,
      location,
      website_url,
      avatar_url,
      verification_status
    `)
    .eq("slug", slug)
    .maybeSingle();

  if (portfolioError) throw portfolioError;

  if (!portfolio) {
    return null;
  }

  // Find the comics connected to this creator, studio or publisher.
  const { data: credits, error: creditsError } = await supabase
    .from("comic_credits")
    .select(`
      id,
      credit_role,
      comic:comics (
        id,
        title,
        slug,
        synopsis,
        cover_image_url,
        status,
        release_date
      )
    `)
    .eq("entity_id", portfolio.id);

  if (creditsError) throw creditsError;

  // Only show published comics in public portfolios.
  const works = (credits || [])
    .filter((credit) => credit.comic?.status === "published")
    .map((credit) => ({
      ...credit.comic,
      credit_role: credit.credit_role,
    }));

  return {
    ...portfolio,
    works,
  };
}
