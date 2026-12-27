import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  mock,
  spyOn,
} from "bun:test";
import {
  clearRating,
  forgetRatings,
  ratingOf,
  ratingsCell,
  reloadMyRatings,
  setRating,
} from "../src/lib/utils/ratings";
import { supabase } from "../src/lib/utils/supabase";

type Row = { item_id: string; tag: string; value: number };

// An answer the test gives by hand, so a read can be made to land after a
// thumb given while it was on its way.
function deferred<T>(): { promise: Promise<T>; resolve: (value: T) => void } {
  let resolve: (value: T) => void = () => {};
  const promise = new Promise<T>((done) => {
    resolve = done;
  });
  return { promise, resolve };
}

const settle = (): Promise<void> => new Promise((done) => setTimeout(done, 0));

type Answer<T> = { data?: T; error: { code: string } | null };

let reads: ReturnType<typeof deferred<Answer<Row[]>>>[] = [];
let write: () => Promise<Answer<null>>;

// A query is chained and then awaited, and only its last link matters here.
function chain(answer: () => Promise<unknown>): unknown {
  const links = {
    eq: () => links,
    order: () => links,
    range: answer,
    // biome-ignore lint/suspicious/noThenProperty: a PostgREST query is one.
    then: (done: (value: unknown) => void, fail: (error: unknown) => void) =>
      answer().then(done, fail),
  };
  return links;
}

const shown = (itemId: string) =>
  ratingOf(ratingsCell.get().ratings, itemId, "");

beforeEach(() => {
  forgetRatings();
  reads = [];
  write = async () => ({ error: null });
  spyOn(supabase().auth, "getSession").mockResolvedValue({
    data: { session: { user: { id: "me" } } },
    error: null,
  } as never);
  spyOn(supabase(), "from").mockReturnValue({
    select: () =>
      chain(() => {
        const read = deferred<Answer<Row[]>>();
        reads.push(read);
        return read.promise;
      }),
    insert: () => chain(() => write()),
    update: () => chain(() => write()),
    delete: () => chain(() => write()),
  } as never);
});

afterEach(() => {
  mock.restore();
  forgetRatings();
});

const tea: Row = { item_id: "tea", tag: "", value: 1 };

describe("a read of the viewer's thumbs", () => {
  it("keeps a thumb that landed while it was on its way", async () => {
    const read = reloadMyRatings();
    await settle();
    await setRating("coffee", "", 1);
    reads[0]?.resolve({ data: [tea], error: null });
    const ratings = await read;
    expect(ratingOf(ratings, "coffee", "")).toBe(1);
    expect(shown("coffee")).toBe(1);
    expect(shown("tea")).toBe(1);
  });

  it("keeps a thumb that is still being sent", async () => {
    const sending = deferred<Answer<null>>();
    write = () => sending.promise;
    const sent = setRating("coffee", "", -1);
    const read = reloadMyRatings();
    await settle();
    reads[0]?.resolve({ data: [tea], error: null });
    await read;
    expect(shown("coffee")).toBe(-1);
    sending.resolve({ error: null });
    await sent;
    expect(shown("coffee")).toBe(-1);
  });

  it("does not bring back a thumb cleared while it was on its way", async () => {
    const read = reloadMyRatings();
    await settle();
    await clearRating("tea", "");
    reads[0]?.resolve({ data: [tea], error: null });
    await read;
    expect(shown("tea")).toBeNull();
  });

  it("answers for a thumb the server refused", async () => {
    write = async () => ({ error: { code: "42501" } });
    const read = reloadMyRatings();
    await settle();
    await expect(setRating("tea", "", -1)).rejects.toEqual({ code: "42501" });
    reads[0]?.resolve({ data: [tea], error: null });
    await read;
    expect(shown("tea")).toBe(1);
  });

  it("puts nothing back after a sign-out", async () => {
    const read = reloadMyRatings();
    await settle();
    forgetRatings();
    reads[0]?.resolve({ data: [tea], error: null });
    await read;
    expect(ratingsCell.get().uid).toBeNull();
    expect(shown("tea")).toBeNull();
  });
});

it("shows a thumb on a thing named __proto__", async () => {
  await setRating("__proto__", "", 1);
  expect(shown("__proto__")).toBe(1);
});
