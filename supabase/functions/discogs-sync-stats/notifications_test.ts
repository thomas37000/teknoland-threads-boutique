import { assertEquals, assertStringIncludes } from "https://deno.land/std@0.224.0/assert/mod.ts";
import {
  buildDiscogsNotificationEmail,
  buildDiscogsNotificationLines,
  DISCOGS_NOTIFICATION_RECIPIENT,
  sendDiscogsNotificationEmail,
  type DiscogsEmailPayload,
  type DiscogsNotificationDelta,
} from "./notifications.ts";

const release = (overrides: Partial<DiscogsNotificationDelta> = {}): DiscogsNotificationDelta => ({
  release_id: 1,
  title: "Doomland",
  artist: null,
  delta_collection: 0,
  delta_wantlist: 0,
  delta_for_sale: 0,
  ...overrides,
});

Deno.test("ignore les baisses et les releases sans changement", () => {
  const email = buildDiscogsNotificationEmail([
    release({ delta_collection: -2, delta_wantlist: -1, delta_for_sale: -3 }),
    release({ release_id: 2, title: "Rave System" }),
  ]);

  assertEquals(email, null);
});

Deno.test("formate une ligne par release et par type d'augmentation", () => {
  const lines = buildDiscogsNotificationLines([
    release({ delta_collection: 1 }),
    release({ release_id: 2, title: "Rave System", delta_for_sale: 1 }),
    release({ release_id: 3, title: "Tribeland", delta_wantlist: 1 }),
  ]);

  assertEquals(lines, [
    "Doomland - +1 en collection",
    "Rave System - +1 en vente",
    "Tribeland - +1 en Wantlist",
  ]);
});

Deno.test("regroupe plusieurs augmentations d'une même release et échappe le HTML", () => {
  const email = buildDiscogsNotificationEmail([
    release({ title: "A <B>", artist: "Teknoland", delta_collection: 2, delta_wantlist: 3, delta_for_sale: 4 }),
  ]);

  assertEquals(email?.lines, [
    "Teknoland - A <B> - +2 en collection",
    "Teknoland - A <B> - +3 en Wantlist",
    "Teknoland - A <B> - +4 en vente",
  ]);
  assertStringIncludes(email?.html ?? "", "Teknoland - A &lt;B&gt; - +2 en collection");
  assertStringIncludes(email?.text ?? "", ". Teknoland - A <B> - +2 en collection");
});

Deno.test("n'appelle pas Resend lorsqu'il n'y a aucune augmentation", async () => {
  let calls = 0;
  const result = await sendDiscogsNotificationEmail([release({ delta_collection: -1 })], {
    sender: async () => {
      calls += 1;
      return { id: "should-not-send" };
    },
  });

  assertEquals(result, { sent: false, reason: "no_changes", lines: [] });
  assertEquals(calls, 0);
});

Deno.test("envoie un seul récapitulatif à l'adresse Teknoland", async () => {
  const payloads: DiscogsEmailPayload[] = [];
  const result = await sendDiscogsNotificationEmail([
    release({ delta_collection: 1 }),
    release({ release_id: 2, title: "Rave System", delta_for_sale: 1 }),
    release({ release_id: 3, title: "Tribeland", delta_wantlist: 1 }),
  ], {
    sender: async (payload) => {
      payloads.push(payload);
      return { id: "email-123" };
    },
  });

  assertEquals(payloads.length, 1);
  assertEquals(payloads[0].to, [DISCOGS_NOTIFICATION_RECIPIENT]);
  assertEquals(payloads[0].subject, "[Teknoland] Nouvelles notifications Discogs");
  assertStringIncludes(payloads[0].text, ". Doomland - +1 en collection");
  assertStringIncludes(payloads[0].text, ". Rave System - +1 en vente");
  assertStringIncludes(payloads[0].text, ". Tribeland - +1 en Wantlist");
  assertEquals(result.sent, true);
  assertEquals(result.id, "email-123");
});
