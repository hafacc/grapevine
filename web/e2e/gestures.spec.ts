// Two ways to change one's mind that only a real browser can make: a swipe the
// browser takes back, and Enter on a question's cancel button.
//
// Run as `signin.spec.ts` is, against a local stack.

import { randomUUID } from "node:crypto";

import { check, press, stackTest as test } from "./harness.ts";
import {
  authUserRow,
  go,
  ownerSql,
  requireStack,
  signInAs,
} from "./local-session.ts";

const UID = randomUUID();
const EMAIL = `gestures-${Date.now()}@example.com`;
const FRIEND = randomUUID();

// Phone width: the rows are swiped rather than pressed.
test.use({ viewport: { width: 390, height: 844 } });

test("a swipe the browser cancels and a question answered cancel change nothing", async ({
  page,
  origin,
}) => {
  test.setTimeout(120_000);
  const sql = ownerSql();
  await requireStack(sql);
  try {
    await sql`insert into auth.users ${sql(authUserRow(UID, EMAIL, "Mover"))}`;
    await sql`insert into auth.users ${sql(authUserRow(FRIEND, `gestures-friend-${Date.now()}@example.com`, "Kept"))}`;
    await sql`insert into public.follows (follower_id, followed_id)
      values (${UID}::uuid, ${FRIEND}::uuid)`;
    await signInAs(page, origin, UID, EMAIL);
    await go(page, `${origin}/#/people`, 6000);

    await test.step("a swipe", async () => {
      const row = page.locator('[data-setting="lookups"]');
      await row.scrollIntoViewIfNeeded();
      const box = await row.boundingBox();
      if (!box) throw new Error("the lookups row is not drawn");
      const session = await page.context().newCDPSession(page);
      const swipeLeft = async (end: "touchEnd" | "touchCancel") => {
        const y = box.y + box.height / 2;
        const from = box.x + box.width - 40;
        await session.send("Input.dispatchTouchEvent", {
          type: "touchStart",
          touchPoints: [{ x: from, y }],
        });
        for (const across of [20, 60, 120, 180])
          await session.send("Input.dispatchTouchEvent", {
            type: "touchMove",
            touchPoints: [{ x: from - across, y }],
          });
        await session.send("Input.dispatchTouchEvent", {
          type: end,
          touchPoints: [],
        });
        await page.waitForTimeout(500);
      };
      await swipeLeft("touchCancel");
      const cancelled = (await row.textContent()) ?? "";
      check("cancelled, it turns nothing off", /are on/.test(cancelled));
      await swipeLeft("touchEnd");
      const lifted = (await row.textContent()) ?? "";
      check("lifted, the same swipe does", /are off/.test(lifted), lifted);
    });

    await test.step("a question", async () => {
      await page.setViewportSize({ width: 1024, height: 800 });
      await page.waitForTimeout(500);
      check(
        "removing somebody asks first",
        await press(page, 'button[aria-label="remove, Kept"]'),
      );
      await page
        .locator('[role="dialog"] button', { hasText: "cancel" })
        .press("Enter");
      await page.waitForTimeout(2500);
      const [kept] = await sql<{ count: number }[]>`
        select count(*)::int as count from public.follows
         where follower_id = ${UID}::uuid`;
      check("and Enter on cancel keeps them", kept?.count === 1);
      check(
        "with the question gone",
        (await page.locator('[role="dialog"]').count()) === 0,
      );
    });
  } finally {
    await sql.end();
  }
});
