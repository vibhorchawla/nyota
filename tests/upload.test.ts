import { mkdtempSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { restoreCard } from "@/lib/card";
import { createCard, getCard, getMedia, removeCard, saveMedia, updateCard } from "@/lib/server/store";
import { TEMPLATES } from "@/lib/templates";

const base = TEMPLATES[0].card;
const jpg = (n: number) => `data:image/jpeg;base64,${Buffer.from(`photo ${n}`).toString("base64")}`;
let dir = "";
beforeAll(() => { process.env.DATA_DIR = dir = mkdtempSync(path.join(tmpdir(), "nyota-")); });
afterAll(() => { delete process.env.DATA_DIR; rmSync(dir, { recursive: true, force: true }); });

describe("files kept beside a card", () => {
  it("saves, serves, replaces and deletes them", async () => {
    const { id } = await createCard(base);
    const [a, b] = await Promise.all([saveMedia(id, jpg(1)), saveMedia(id, jpg(2))]);
    await updateCard((await getCard(id))!, restoreCard({ ...base, photos: [a, b] }, base));
    expect((await getCard(id))!.card.photos).toEqual([a, b]);
    const name = (u: string | null) => u!.split("/").pop()!;
    expect((await getMedia(id, name(a)))!.bytes.toString()).toBe("photo 1");
    await updateCard((await getCard(id))!, restoreCard({ ...base, photos: [b] }, base));
    expect(await getMedia(id, name(a))).toBeNull();
    expect(await getMedia(id, name(b))).not.toBeNull();
    await removeCard((await getCard(id))!);
    expect(readdirSync(dir)).toEqual([]);
  });
  it("refuses other file types, odd names and other people's files", async () => {
    const mine = await createCard(base);
    const theirs = await createCard(base);
    expect(await saveMedia(mine.id, "data:image/svg+xml;base64,AAAA")).toBeNull();
    expect(await getMedia(mine.id, "../../secret")).toBeNull();
    const url = await saveMedia(theirs.id, jpg(3));
    await updateCard((await getCard(mine.id))!, restoreCard({ ...base, photos: [url], backdrop: url }, base));
    const { card } = (await getCard(mine.id))!;
    expect(card.photos).toEqual([]);
    expect(card.backdrop).toBeUndefined();
  });
});
