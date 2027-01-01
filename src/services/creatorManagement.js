
import { supabase } from "../lib/supabase";

// ============================================
// ADMIN: CREATOR CREDIT VERIFICATION
// ============================================

export async function getAdminCreditReview({
  status = "all",
  search = "",
} = {}) {
  let query = supabase
    .from("comic_credits")
    .select(`
      id,
      comic_id,
      entity_id,
      manual_name,
      credit_role,
      verification_status,
      verified_by,
      verified_at,
      created_at,
      comic:comics (
        id,
        title,
        slug
      ),
      entity:creative_entities (
        id,
        name,
        entity_type,
        slug
      )
    `)
    .order("created_at", { ascending: false });

  if (status !== "all") {
    query = query.eq("verification_status", status);
  }

  if (search.trim()) {
    query = query.or(
      `manual_name.ilike.%${search.trim()}%,credit_role.ilike.%${search.trim()}%`
    );
  }

  const { data, error } = await query;

  if (error) throw error;

  return data ?? [];
}

export async function updateCreditVerification({
  creditId,
  status,
  adminUserId,
}) {
  const allowedStatuses = ["pending", "verified", "rejected"];

  if (!allowedStatuses.includes(status)) {
    throw new Error("Invalid verification status.");
  }

  const updates = {
    verification_status: status,
    verified_by: status === "verified" ? adminUserId : null,
    verified_at:
      status === "verified" ? new Date().toISOString() : null,
  };

  const { data, error } = await supabase
    .from("comic_credits")
    .update(updates)
    .eq("id", creditId)
    .select()
    .single();

  if (error) throw error;

  return data;
}

// ============================================
// ADMIN: SERIES MANAGEMENT PERMISSIONS
// ============================================

// Get verified registered creators and their active permissions.
// Each creative entity appears only once, even if it has multiple credits.
export async function getSeriesCreatorManagement(comicId) {
  const { data: credits, error: creditsError } = await supabase
    .from("comic_credits")
    .select(`
      id,
      entity_id,
      credit_role,
      verification_status,
      entity:creative_entities (
        id,
        name,
        entity_type,
        slug
      )
    `)
    .eq("comic_id", comicId)
    .eq("verification_status", "verified")
    .not("entity_id", "is", null);

  if (creditsError) throw creditsError;

  const { data: permissions, error: permissionsError } = await supabase
    .from("comic_series_permissions")
    .select(`
      id,
      comic_id,
      entity_id,
      can_manage_releases,
      can_manage_reading_links,
      granted_by,
      granted_at,
      revoked_at,
      notes
    `)
    .eq("comic_id", comicId)
    .is("revoked_at", null);

  if (permissionsError) throw permissionsError;

  const uniqueEntities = new Map();

  for (const credit of credits ?? []) {
    if (!credit.entity?.id) continue;

    const existing = uniqueEntities.get(credit.entity_id);

    if (existing) {
      existing.credits.push(credit);
    } else {
      uniqueEntities.set(credit.entity_id, {
        entity_id: credit.entity_id,
        entity: credit.entity,
        credits: [credit],
        permission:
          (permissions ?? []).find(
            (permission) => permission.entity_id === credit.entity_id
          ) ?? null,
      });
    }
  }

  return Array.from(uniqueEntities.values());
}

// Grant or update permissions for a verified creative entity.
export async function grantSeriesPermissions({
  comicId,
  entityId,
  canManageReleases,
  canManageReadingLinks,
  adminUserId,
  notes = null,
}) {
  if (!comicId || !entityId) {
    throw new Error("A series and creator must be selected.");
  }

  if (!adminUserId) {
    throw new Error("Your administrator session could not be verified.");
  }

  if (!canManageReleases && !canManageReadingLinks) {
    throw new Error("Select at least one management permission.");
  }

  // Confirm that this entity has at least one verified credit.
  // limit(1) handles creators with multiple verified roles on one series.
  const { data: verifiedCredit, error: creditError } = await supabase
    .from("comic_credits")
    .select("id")
    .eq("comic_id", comicId)
    .eq("entity_id", entityId)
    .eq("verification_status", "verified")
    .limit(1)
    .maybeSingle();

  if (creditError) throw creditError;

  if (!verifiedCredit) {
    throw new Error(
      "Only a registered entity with a verified credit can receive permissions."
    );
  }

  const { data: existing, error: existingError } = await supabase
    .from("comic_series_permissions")
    .select("id")
    .eq("comic_id", comicId)
    .eq("entity_id", entityId)
    .is("revoked_at", null)
    .maybeSingle();

  if (existingError) throw existingError;

  const permissionData = {
    can_manage_releases: canManageReleases,
    can_manage_reading_links: canManageReadingLinks,
    granted_by: adminUserId,
    granted_at: new Date().toISOString(),
    notes: notes?.trim() || null,
  };

  let result;

  if (existing) {
    result = await supabase
      .from("comic_series_permissions")
      .update(permissionData)
      .eq("id", existing.id)
      .select()
      .single();
  } else {
    result = await supabase
      .from("comic_series_permissions")
      .insert({
        comic_id: comicId,
        entity_id: entityId,
        ...permissionData,
      })
      .select()
      .single();
  }

  if (result.error) throw result.error;

  return result.data;
}

// Revoke all management permissions for an entity on a series.
export async function revokeSeriesPermissions(permissionId) {
  const { data, error } = await supabase
    .from("comic_series_permissions")
    .update({
      revoked_at: new Date().toISOString(),
    })
    .eq("id", permissionId)
    .is("revoked_at", null)
    .select()
    .single();

  if (error) throw error;

  return data;
}
