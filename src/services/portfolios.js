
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

// Retrieve one public portfolio and its verified, published comics.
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
  if (!portfolio) return null;

  const { data: credits, error: creditsError } = await supabase
    .from("comic_credits")
    .select(`
      id,
      credit_role,
      verification_status,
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
    .eq("entity_id", portfolio.id)
    .eq("verification_status", "verified");

  if (creditsError) throw creditsError;

  // Keep one portfolio entry per series and combine verified roles.
  const worksById = new Map();

  (credits || []).forEach((credit) => {
    const comic = credit.comic;

    if (!comic || comic.status !== "published") return;

    const existing = worksById.get(comic.id);

    if (existing) {
      if (
        credit.credit_role &&
        !existing.credit_roles.includes(credit.credit_role)
      ) {
        existing.credit_roles.push(credit.credit_role);
      }
      return;
    }

    worksById.set(comic.id, {
      ...comic,
      credit_roles: credit.credit_role ? [credit.credit_role] : [],
    });
  });

  const works = Array.from(worksById.values()).map((comic) => ({
    ...comic,
    credit_role: comic.credit_roles.join(", "),
  }));

  return {
    ...portfolio,
    works,
  };
}

// Verify that the logged-in user owns this creative entity,
// then retrieve its active series-management permissions.

export async function getPortfolioManagement(portfolioId, userId) {
  if (!portfolioId || !userId) return [];

  const { data: ownedEntity, error: ownerError } = await supabase
    .from("creative_entities")
    .select("id")
    .eq("id", portfolioId)
    .eq("owner_user_id", userId)
    .maybeSingle();

  if (ownerError) throw ownerError;
  if (!ownedEntity) return [];

  const { data: permissions, error: permissionError } = await supabase
    .from("comic_series_permissions")
    .select(`
      id,
      comic_id,
      entity_id,
      can_manage_releases,
      can_manage_reading_links,
      notes,
      comic:comics (
        id,
        title,
        slug,
        status,
        cover_image_url
      )
    `)
    .eq("entity_id", portfolioId)
    .is("revoked_at", null);

  if (permissionError) throw permissionError;

  const manageablePermissions = (permissions || []).filter(
    (permission) =>
      permission.comic &&
      (permission.can_manage_releases ||
        permission.can_manage_reading_links)
  );

  const results = await Promise.all(
    manageablePermissions.map(async (permission) => {
      let releases = [];
      let links = [];

      if (
        permission.can_manage_releases ||
        permission.can_manage_reading_links
      ) {
        let releaseQuery = supabase
          .from("comic_releases")
          .select(`
            id,
            comic_id,
            title,
            release_type,
            issue_number,
            volume_number,
            synopsis,
            cover_image_url,
            release_date,
            status,
            created_at,
            updated_at
          `)
          .eq("comic_id", permission.comic_id)
          .order("release_date", {
            ascending: false,
            nullsFirst: false,
          })
          .order("created_at", { ascending: false });

        // Link-only managers can see published releases,
        // but cannot access drafts or manage release records.
        if (!permission.can_manage_releases) {
          releaseQuery = releaseQuery.eq("status", "published");
        }

        const { data, error } = await releaseQuery;

        if (error) throw error;
        releases = data || [];
      }

      if (permission.can_manage_reading_links) {
        const { data, error } = await supabase
          .from("comic_links")
          .select(`
            id,
            comic_id,
            release_id,
            link_type,
            label,
            url,
            created_at
          `)
          .eq("comic_id", permission.comic_id)
          .order("created_at", { ascending: false });

        if (error) throw error;
        links = data || [];
      }

      return {
        ...permission,
        releases,
        links,
      };
    })
  );

  return results;
}

// Confirm that the entity has the requested active permission.
// RLS remains the final security boundary in the database.
async function assertSeriesPermission({
  comicId,
  entityId,
  permission,
}) {
  const permissionColumn =
    permission === "releases"
      ? "can_manage_releases"
      : "can_manage_reading_links";

  const { data, error } = await supabase
    .from("comic_series_permissions")
    .select("id")
    .eq("comic_id", comicId)
    .eq("entity_id", entityId)
    .eq(permissionColumn, true)
    .is("revoked_at", null)
    .maybeSingle();

  if (error) throw error;

  if (!data) {
    throw new Error(
      permission === "releases"
        ? "You do not have permission to manage releases for this series."
        : "You do not have permission to manage reading links for this series."
    );
  }
}

// Create or update a release.
export async function saveComicRelease({
  comicId,
  entityId,
  userId,
  releaseId = null,
  release,
}) {
  await assertSeriesPermission({
    comicId,
    entityId,
    permission: "releases",
  });

  const releaseData = {
    comic_id: comicId,
    title: release.title?.trim() || null,
    release_type: release.release_type,
    issue_number: release.issue_number?.trim() || null,
    volume_number: release.volume_number?.trim() || null,
    synopsis: release.synopsis?.trim() || null,
    cover_image_url: release.cover_image_url?.trim() || null,
    release_date: release.release_date || null,
    status: release.status,
  };

  let query;

  if (releaseId) {
    query = supabase
      .from("comic_releases")
      .update(releaseData)
      .eq("id", releaseId)
      .eq("comic_id", comicId);
  } else {
    query = supabase
      .from("comic_releases")
      .insert({
        ...releaseData,
        created_by: userId,
      });
  }

  const { data, error } = await query.select().single();

  if (error) throw error;

  return data;
}

// Create or update a reading link attached to a specific release.
export async function saveComicReadingLink({
  comicId,
  entityId,
  releaseId,
  linkId = null,
  link,
}) {
  await assertSeriesPermission({
    comicId,
    entityId,
    permission: "links",
  });

  if (!releaseId) {
    throw new Error("Select a release before adding a reading link.");
  }

  const linkData = {
    comic_id: comicId,
    release_id: releaseId,
    link_type: link.link_type,
    label: link.label.trim(),
    url: link.url.trim(),
  };

  let query;

  if (linkId) {
    query = supabase
      .from("comic_links")
      .update(linkData)
      .eq("id", linkId)
      .eq("comic_id", comicId)
      .eq("release_id", releaseId);
  } else {
    query = supabase
      .from("comic_links")
      .insert(linkData);
  }

  const { data, error } = await query.select().single();

  if (error) throw error;

  return data;
}

// Remove a reading link.
export async function deleteComicReadingLink({
  comicId,
  entityId,
  releaseId,
  linkId,
}) {
  await assertSeriesPermission({
    comicId,
    entityId,
    permission: "links",
  });

  const { error } = await supabase
    .from("comic_links")
    .delete()
    .eq("id", linkId)
    .eq("comic_id", comicId)
    .eq("release_id", releaseId);

  if (error) throw error;
}
