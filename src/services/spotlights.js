
import { supabase } from "../lib/supabase";

// Fields returned whenever a spotlight is retrieved.
const SPOTLIGHT_SELECT = `
  id,
  comic_id,
  created_by,
  title,
  description,
  image_url,
  destination_url,
  status,
  starts_at,
  ends_at,
  created_at,
  updated_at,
  comic:comics!comic_spotlights_comic_id_fkey (
    id,
    title,
    slug,
    synopsis,
    cover_image_url,
    country_code,
    status
  )
`;

// Fields creators are allowed to edit on their own
// pending campaigns.
const CREATOR_EDITABLE_FIELDS = [
  "title",
  "description",
  "image_url",
  "destination_url",
  "starts_at",
  "ends_at",
];

// Fields administrators can edit.
const ADMIN_EDITABLE_FIELDS = [
  ...CREATOR_EDITABLE_FIELDS,
  "status",
];

// Keep only permitted fields from an update object.
function pickFields(data, allowedFields) {
  return Object.fromEntries(
    Object.entries(data).filter(([key, value]) =>
      allowedFields.includes(key) && value !== undefined
    )
  );
}


// ==========================================
// 1. PUBLIC: GET ACTIVE COMIC SPOTLIGHTS
// ==========================================

export async function getActiveComicSpotlights() {
  const now = new Date().toISOString();

  const { data, error } = await supabase
    .from("comic_spotlights")
    .select(SPOTLIGHT_SELECT)
    .eq("status", "approved")
    .lte("starts_at", now)
    .gt("ends_at", now)
    .order("created_at", { ascending: false });

  if (error) throw error;

  // Only return placements whose associated comics
  // are still published.
  return (data || []).filter(
    (spotlight) => spotlight.comic?.status === "published"
  );
}


// ==========================================
// 2. CREATOR: GET OWN SPOTLIGHTS
// ==========================================

export async function getMyComicSpotlights() {
  const { data, error } = await supabase
    .from("comic_spotlights")
    .select(SPOTLIGHT_SELECT)
    .order("created_at", { ascending: false });

  if (error) throw error;

  // RLS ensures creators only receive their own
  // records, while administrators can see all.
  return data || [];
}


// ==========================================
// 3. ADMIN: GET ALL SPOTLIGHTS
// ==========================================

export async function getAllComicSpotlights() {
  const { data, error } = await supabase
    .from("comic_spotlights")
    .select(`
      ${SPOTLIGHT_SELECT},
      creator:profiles!comic_spotlights_created_by_fkey (
        id,
        display_name,
        avatar_url,
        account_type
      )
    `)
    .order("created_at", { ascending: false });

  if (error) throw error;

  return data || [];
}


// ==========================================
// 4. CREATOR: SUBMIT A SPOTLIGHT
// ==========================================

export async function createComicSpotlight({
  comic_id,
  title,
  description,
  image_url,
  destination_url,
  starts_at,
  ends_at,
}) {
  // Get the currently authenticated user.
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError) throw authError;

  if (!user) {
    throw new Error("You must be signed in to submit a Comic Spotlight.");
  }

  const { data, error } = await supabase
    .from("comic_spotlights")
    .insert({
      comic_id,
      created_by: user.id,
      title,
      description: description || null,
      image_url: image_url || null,
      destination_url: destination_url || null,
      starts_at,
      ends_at,
      status: "pending",
    })
    .select(SPOTLIGHT_SELECT)
    .single();

  if (error) throw error;

  return data;
}


// ==========================================
// 5. CREATOR: UPDATE OWN PENDING SPOTLIGHT
// ==========================================

export async function updatePendingComicSpotlight(id, updates) {
  const safeUpdates = pickFields(
    updates,
    CREATOR_EDITABLE_FIELDS
  );

  if (Object.keys(safeUpdates).length === 0) {
    throw new Error("No valid spotlight fields were provided.");
  }

  const { data, error } = await supabase
    .from("comic_spotlights")
    .update(safeUpdates)
    .eq("id", id)
    .eq("status", "pending")
    .select(SPOTLIGHT_SELECT)
    .single();

  if (error) throw error;

  return data;
}


// ==========================================
// 6. CREATOR: DELETE OWN PENDING SPOTLIGHT
// ==========================================

export async function deletePendingComicSpotlight(id) {
  const { error } = await supabase
    .from("comic_spotlights")
    .delete()
    .eq("id", id)
    .eq("status", "pending");

  if (error) throw error;

  return true;
}


// ==========================================
// 7. ADMIN: UPDATE ANY SPOTLIGHT
// ==========================================

export async function adminUpdateComicSpotlight(id, updates) {
  const safeUpdates = pickFields(
    updates,
    ADMIN_EDITABLE_FIELDS
  );

  if (Object.keys(safeUpdates).length === 0) {
    throw new Error("No valid spotlight fields were provided.");
  }

  const { data, error } = await supabase
    .from("comic_spotlights")
    .update(safeUpdates)
    .eq("id", id)
    .select(SPOTLIGHT_SELECT)
    .single();

  if (error) throw error;

  return data;
}


// ==========================================
// 8. ADMIN: DELETE ANY SPOTLIGHT
// ==========================================

export async function adminDeleteComicSpotlight(id) {
  const { error } = await supabase
    .from("comic_spotlights")
    .delete()
    .eq("id", id);

  if (error) throw error;

  return true;
}
