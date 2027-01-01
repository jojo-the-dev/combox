
import { supabase } from "../lib/supabase";

// Retrieve the complete comic catalogue.
export async function getAdminComics({
  search = "",
  status = "all",
} = {}) {
  let query = supabase
    .from("comics")
    .select(`
      id,
      title,
      slug,
      synopsis,
      cover_image_url,
      release_date,
      country_code,
      status,
      created_at,
      updated_at
    `)
    .order("created_at", { ascending: false });

  if (search.trim()) {
    query = query.ilike("title", `%${search.trim()}%`);
  }

  if (status !== "all") {
    query = query.eq("status", status);
  }

  const { data, error } = await query;

  if (error) throw error;

  return data ?? [];
}


// Add a new comic.
export async function createAdminComic(comic, adminUserId) {
  if (!adminUserId) {
    throw new Error("Your administrator session could not be verified. Please sign in again.");
  }

  const { data, error } = await supabase
    .from("comics")
    .insert({
      title: comic.title,
      slug: comic.slug,
      synopsis: comic.synopsis || null,
      cover_image_url: comic.cover_image_url || null,
      release_date: comic.release_date || null,
      country_code: comic.country_code || "NG",
      status: comic.status || "draft",
      created_by: adminUserId,
    })
    .select()
    .single();

  if (error) throw error;

  return data;
}

// Update an existing comic.
export async function updateAdminComic(id, updates) {
  const { data, error } = await supabase
    .from("comics")
    .update({
      title: updates.title,
      slug: updates.slug,
      synopsis: updates.synopsis || null,
      cover_image_url: updates.cover_image_url || null,
      release_date: updates.release_date || null,
      country_code: updates.country_code || "NG",
      status: updates.status,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;

  return data;
}


// Retrieve registered creators and studios.
export async function getAdminCreativeEntities() {
  const { data, error } = await supabase
    .from("creative_entities")
    .select("id, name, entity_type")
    .order("name", { ascending: true });

  if (error) throw error;

  return data ?? [];
}


// Retrieve registered and manual credits, including
// private contact details visible to administrators.
export async function getComicCredits(comicId) {
  const { data, error } = await supabase
    .from("comic_credits")
    .select(`
      entity_id,
      manual_name,
      credit_role,
      comic_credit_contacts (
        contact_email,
        social_handle
      )
    `)
    .eq("comic_id", comicId);

  if (error) throw error;

  return (data ?? []).map((credit) => {
    const contact = Array.isArray(credit.comic_credit_contacts)
      ? credit.comic_credit_contacts[0]
      : credit.comic_credit_contacts;

    return {
      entity_id: credit.entity_id || "",
      manual_name: credit.manual_name || "",
      credit_role: credit.credit_role || "",
      contact_email: contact?.contact_email || "",
      social_handle: contact?.social_handle || "",
    };
  });
}


// Save registered and manual credits through the secure
// database function.
export async function saveComicCredits(comicId, credits) {
  const payload = credits.map((credit) => ({
    entity_id: credit.entity_id || null,
    manual_name: credit.entity_id
      ? null
      : credit.manual_name.trim(),
    credit_role: credit.credit_role.trim(),
    contact_email: credit.entity_id
      ? null
      : credit.contact_email.trim() || null,
    social_handle: credit.entity_id
      ? null
      : credit.social_handle.trim() || null,
  }));

  const { error } = await supabase.rpc(
    "admin_replace_comic_credits",
    {
      p_comic_id: comicId,
      p_credits: payload,
    }
  );

  if (error) throw error;
}
