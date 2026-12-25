// Unit tests for the paid-plugin and sign-up blocks. Run: node --test scripts/paid-plugin.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { validate, paidBlock, signupBlock } from "./paid-plugin.mjs";

const empty = {
  preview: true,
  state: "coming",
  onSaleApproved: false,
  name: null,
  benefit: null,
  price: null,
  date: null,
  link: null,
  signupAction: "https://epsilonrecords.com/api/records",
};
const full = {
  ...empty,
  preview: false,
  state: "on-sale",
  onSaleApproved: true,
  name: "Test <name>",
  benefit: "Test benefit",
  price: "Test price",
  date: "2027-01-31",
  link: "https://example.com/buy",
};

test("preview marks every undecided fact and sends nothing", () => {
  assert.equal(paidBlock(validate(empty)).match(/Placeholder: not decided/g)?.length, 4);
  const signup = signupBlock(empty);
  assert.match(signup, /data-stub/);
  assert.doesNotMatch(signup, /name="email_address"|method="post"|api\/records/);
});

test("a live coming block leaves undecided facts out", () => {
  const live = validate({ ...empty, preview: false });
  assert.doesNotMatch(paidBlock(live), /Placeholder|<dl>/);
  assert.match(paidBlock(live), /href="#signup-email"/);
  const signup = signupBlock(live);
  assert.match(signup, /action="https:\/\/epsilonrecords\.com\/api\/records" method="post"/);
  assert.match(signup, /name="email_address"/);
  assert.doesNotMatch(signup, /data-stub|Preview/);
});

test("on sale shows escaped facts and the buy link, and drops the coming copy", () => {
  const html = paidBlock(validate(full));
  assert.match(html, /Test &lt;name&gt;/);
  assert.match(html, /href="https:\/\/example\.com\/buy"/);
  assert.match(html, /January 31, 2027/);
  assert.doesNotMatch(html, /Leave your email|on its way|Placeholder/);
});

test("the on-sale wording is refused until it is approved, in preview too", () => {
  for (const preview of [true, false])
    assert.throws(() => validate({ ...full, preview, onSaleApproved: false }), /not approved/);
});

test("incomplete or malformed data is refused", () => {
  for (const key of ["name", "benefit", "price", "link"])
    assert.throws(() => validate({ ...full, [key]: null }), new RegExp(key));
  assert.throws(() => validate({ ...full, link: "http://example.com/buy" }), /https/);
  assert.throws(() => validate({ ...full, date: "31-01-2027" }), /date/);
  assert.throws(() => validate({ ...full, state: "sold" }), /state/);
});
