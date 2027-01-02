
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return Response.json(
      { success: false, error: "Method not allowed." },
      { status: 405, headers: corsHeaders },
    );
  }

  try {
    const authorization = req.headers.get("Authorization");

    if (!authorization) {
      return Response.json(
        { success: false, error: "Authentication required." },
        { status: 401, headers: corsHeaders },
      );
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const supabaseKey = Deno.env.get("SUPABASE_ANON_KEY");

    if (!supabaseUrl || !supabaseKey) {
      throw new Error("Supabase environment configuration is missing.");
    }

    const supabase = createClient(supabaseUrl, supabaseKey, {
      global: {
        headers: {
          Authorization: authorization,
        },
      },
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });

    // Verify the signed-in user.
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return Response.json(
        { success: false, error: "Invalid or expired session." },
        { status: 401, headers: corsHeaders },
      );
    }

    // The database function independently checks administrator access.
    const { data: rankingRunId, error: rankingError } =
      await supabase.rpc("generate_combox_top100_draft");

    if (rankingError) {
      return Response.json(
        {
          success: false,
          error: rankingError.message,
        },
        { status: 400, headers: corsHeaders },
      );
    }

    return Response.json(
      {
        success: true,
        message: "ComBox Top 100 draft generated successfully.",
        ranking_run_id: rankingRunId,
        status: "draft",
      },
      { status: 200, headers: corsHeaders },
    );
  } catch (error) {
    console.error("Ranking engine error:", error);

    return Response.json(
      {
        success: false,
        error: "The ranking engine encountered an internal error.",
      },
      { status: 500, headers: corsHeaders },
    );
  }
});
