import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import { sendDiscogsNotificationEmail, type DiscogsNotificationDelta } from "./notifications.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-cron-secret",
};

const USER_AGENT = "TeknolandApp/1.0 +https://teknoland.app";
const BATCH_SIZE = 40; // releases per invocation
const REQUEST_DELAY_MS = 1100;

function authHeaders() {
  const token = Deno.env.get("DISCOGS_USER_TOKEN");
  const h: Record<string, string> = { "User-Agent": USER_AGENT };
  if (token) h["Authorization"] = `Discogs token=${token}`;
  return h;
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  const startedAt = Date.now();
  let callerId = "cron";

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  );

  const cronSecret = req.headers.get("x-cron-secret");
  let isCron = false;
  if (cronSecret) {
    const { data: expected } = await supabase.rpc("get_discogs_cron_secret");
    isCron = !!expected && cronSecret === expected;
  }

  if (!isCron) {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const userClient = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
      { global: { headers: { Authorization: authHeader } } },
    );
    const { data: { user } } = await userClient.auth.getUser();
    if (!user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const { data: isAdmin } = await userClient.rpc("has_role", {
      _user_id: user.id,
      _role: "admin",
    });
    if (!isAdmin) {
      return new Response(JSON.stringify({ error: "Forbidden" }), {
        status: 403,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    callerId = user.id;
  }

  console.log(`[discogs-sync-stats] start caller=${callerId} at=${new Date().toISOString()}`);

  try {
    const { data: state } = await supabase
      .from("discogs_sync_state")
      .select("*")
      .eq("singleton", true)
      .maybeSingle();

    const cursor = state?.last_stats_cursor ?? 0;

    const { data: releases, error: relErr } = await supabase
      .from("discogs_releases")
      .select("release_id, title, artist, current_collection_count, current_wantlist_count, num_for_sale")
      .order("release_id", { ascending: true })
      .range(cursor, cursor + BATCH_SIZE - 1);

    if (relErr) throw relErr;

    let processed = 0;
    let totalDeltaCollection = 0;
    let totalDeltaWantlist = 0;
    let totalDeltaForSale = 0;
    const historyRows: any[] = [];
    const notificationDeltas: DiscogsNotificationDelta[] = [];
    const updates: {
      release_id: number;
      have: number;
      want: number;
      forSale: number;
      lowest: number | null;
    }[] = [];

    for (const rel of releases ?? []) {
      const url = `https://api.discogs.com/releases/${rel.release_id}`;
      const res = await fetch(url, { headers: authHeaders() });

      if (res.status === 429) {
        console.warn("Rate limited, sleeping 60s");
        await sleep(60_000);
        continue;
      }
      if (!res.ok) {
        console.warn(`Skip release ${rel.release_id}: ${res.status}`);
        await sleep(REQUEST_DELAY_MS);
        continue;
      }

      const remaining = Number(res.headers.get("X-Discogs-Ratelimit-Remaining") ?? "60");
      const data = await res.json();
      const have = Number(data?.community?.have ?? 0);
      const want = Number(data?.community?.want ?? 0);
      // Nombre d'exemplaires actuellement en vente sur la marketplace Discogs
      const forSale = Number(data?.num_for_sale ?? 0);
      const lowest =
        data?.lowest_price === null || data?.lowest_price === undefined
          ? null
          : Number(data.lowest_price);

      const dColl = have - (rel.current_collection_count ?? 0);
      const dWant = want - (rel.current_wantlist_count ?? 0);
      const dSale = forSale - (rel.num_for_sale ?? 0);

      historyRows.push({
        release_id: rel.release_id,
        collection_count: have,
        wantlist_count: want,
        delta_collection: dColl,
        delta_wantlist: dWant,
        for_sale_count: forSale,
        delta_for_sale: dSale,
      });
      updates.push({ release_id: rel.release_id, have, want, forSale, lowest });

      if (dColl > 0) totalDeltaCollection += dColl;
      if (dWant > 0) totalDeltaWantlist += dWant;
      if (dSale > 0) totalDeltaForSale += dSale;

      if (dColl > 0 || dWant > 0 || dSale > 0) {
        notificationDeltas.push({
          release_id: rel.release_id,
          title: rel.title ?? null,
          artist: rel.artist ?? null,
          delta_collection: dColl,
          delta_wantlist: dWant,
          delta_for_sale: dSale,
        });
      }

      processed += 1;

      if (remaining < 5) await sleep(60_000);
      else await sleep(REQUEST_DELAY_MS);
    }

    if (historyRows.length) {
      await supabase.from("discogs_stats_history").insert(historyRows);
    }

    for (const u of updates) {
      await supabase
        .from("discogs_releases")
        .update({
          current_collection_count: u.have,
          current_wantlist_count: u.want,
          num_for_sale: u.forSale,
          lowest_price: u.lowest,
          last_synced_at: new Date().toISOString(),
        })
        .eq("release_id", u.release_id);
    }

    // Advance cursor; reset if batch under-filled
    const nextCursor = (releases?.length ?? 0) < BATCH_SIZE ? 0 : cursor + BATCH_SIZE;

    await supabase
      .from("discogs_sync_state")
      .update({
        last_stats_sync_at: new Date().toISOString(),
        last_stats_cursor: nextCursor,
        unseen_collection_delta: (state?.unseen_collection_delta ?? 0) + totalDeltaCollection,
        unseen_wantlist_delta: (state?.unseen_wantlist_delta ?? 0) + totalDeltaWantlist,
        unseen_for_sale_delta: (state?.unseen_for_sale_delta ?? 0) + totalDeltaForSale,
      })
      .eq("singleton", true);

    let emailSent = false;
    let emailError: string | null = null;
    try {
      const emailResult = await sendDiscogsNotificationEmail(notificationDeltas);
      emailSent = emailResult.sent;
      if (emailResult.sent) {
        console.log(`[discogs-sync-stats] notification email sent lines=${emailResult.lines.length} id=${emailResult.id ?? "unknown"}`);
      }
    } catch (error) {
      emailError = error instanceof Error ? error.message : String(error);
      console.error(`[discogs-sync-stats] notification email failed: ${emailError}`);
    }

    console.log(`[discogs-sync-stats] done caller=${callerId} processed=${processed} email_sent=${emailSent} duration_ms=${Date.now() - startedAt}`);
    return new Response(
      JSON.stringify({ ok: true, processed, totalDeltaCollection, totalDeltaWantlist, totalDeltaForSale, nextCursor, emailSent, emailError }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (e) {
    console.error(`[discogs-sync-stats] error caller=${callerId} duration_ms=${Date.now() - startedAt}`, e);
    return new Response(JSON.stringify({ ok: false, error: String(e) }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});