import test from "node:test";
import assert from "node:assert/strict";
import { receiptMail } from "../worker/receipt-mail.ts";
import { OFFERS } from "../app/offers.ts";
test("every offer's receipt says what was bought, what it cost and where to use it", () => {
  for (const o of OFFERS) {
    const m = receiptMail({ order: "ord_1<b>", offer: o.id, amount_cents: o.priceUsd * 100, paid: Date.UTC(2026, 11, 28, 8) });
    assert.match(m.subject, new RegExp(`\\$${o.priceUsd.toFixed(2)}$`.replace(".", "\\.")));
    assert.ok(m.body.includes(o.name) && m.body.includes("28 December 2026") && m.body.includes("Total paid"));
    assert.ok(!m.body.includes("undefined") && !m.body.includes("ord_1<b>"), o.id);
    assert.equal(m.body.includes("renews every month"), o.interval === "month");
    assert.equal(m.body.includes("/goclip/app"), o.lane === "goclip");
  }
});
