// The paid-plugin block and the email sign-up block for the free plugin pages, driven by
// scripts/paid-plugin.json. Pure functions, so scripts/paid-plugin.test.mjs can cover both states.
import { formatDate } from "../site/i18n.js";

const esc = (s) =>
  String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

export function validate(d) {
  if (typeof d.preview !== "boolean")
    throw new Error("paid-plugin.json: preview must be a boolean");
  if (!["coming", "on-sale"].includes(d.state))
    throw new Error("paid-plugin.json: state must be 'coming' or 'on-sale'");
  if (d.state === "on-sale" && d.onSaleApproved !== true)
    throw new Error("paid-plugin.json: the on-sale wording is not approved yet");
  if (d.date !== null && !/^\d{4}-\d{2}-\d{2}$/.test(d.date))
    throw new Error("paid-plugin.json: date must be YYYY-MM-DD or null");
  for (const key of ["link", "signupAction"])
    if (d[key] !== null && !/^https:\/\//.test(d[key]))
      throw new Error(`paid-plugin.json: ${key} must be an https URL`);
  if (!d.preview) {
    if (!d.signupAction) throw new Error("paid-plugin.json: signupAction is required");
    if (d.state === "on-sale")
      for (const key of ["name", "benefit", "price", "link"])
        if (!d[key]) throw new Error(`paid-plugin.json: on-sale needs ${key}`);
  }
  return d;
}

const placeholder = '<span class="placeholder">Placeholder: not decided</span>';

export function paidBlock(d) {
  const onSale = d.state === "on-sale";
  const date = d.date
    ? `<time datetime="${d.date}" data-i18n-date="${d.date}">${esc(formatDate(d.date, "en"))}</time>`
    : null;
  const facts = [
    ["Name", d.name && esc(d.name)],
    ["What it does", d.benefit && esc(d.benefit)],
    ["Price", d.price && esc(d.price)],
    ["Release date", date],
  ].filter(([, value]) => value || d.preview);
  const heading = onSale
    ? "The first paid Epsilon plugin is on sale."
    : "Like this one? The first paid Epsilon plugin is on its way.";
  const action = !onSale
    ? '<a class="btn" href="#signup-email">Tell me when it is out</a>'
    : d.link
      ? `<a class="btn" href="${esc(d.link)}">Get the paid plugin</a>`
      : '<a class="btn" role="link" aria-disabled="true">Get the paid plugin</a>';
  return `    <section class="promo" data-i18n-block aria-labelledby="paid-title">
      <h2 id="paid-title">${heading}</h2>
${onSale ? "" : "      <p>Leave your email and we will tell you when it is out.</p>\n"}${
    facts.length
      ? `      <dl>\n${facts.map(([k, v]) => `        <div><dt>${k}</dt><dd>${v || placeholder}</dd></div>`).join("\n")}\n      </dl>\n`
      : ""
  }      <p>${action}</p>
    </section>`;
}

export function signupBlock(d) {
  // The stub has no action and no field name, so even without JavaScript an address goes nowhere.
  const form = d.preview
    ? '<form id="signup-form" action="#signup" data-stub>'
    : `<form id="signup-form" action="${esc(d.signupAction)}" method="post">`;
  return `    <section class="promo" id="signup" data-i18n-block aria-labelledby="signup-title">
      <h2 id="signup-title">Hear about new plugins first</h2>
      <p>About once a month: new plugins, releases and presets. Unsubscribe in one click.</p>
${d.preview ? '      <p class="placeholder">Preview form: no address is sent or saved.</p>\n' : ""}      ${form}
        <label class="promo-label" for="signup-email">Email address</label>
        <div class="promo-row">
          <input type="email" id="signup-email"${d.preview ? "" : ' name="email_address"'} autocomplete="email" inputmode="email" maxlength="254" required aria-describedby="signup-error signup-consent">
          <button class="btn btn-primary" type="submit">Sign me up</button>
        </div>
        <p class="form-error" id="signup-error" hidden></p>
        <p class="form-status" id="signup-status" role="status"></p>
        <p class="promo-consent" id="signup-consent">By signing up you agree to get the Epsilon Records newsletter. We email you a link first, and you join only after you confirm. Your address goes to Epsilon Records and the newsletter and email delivery services we use. <a href="https://epsilonrecords.com/privacy/">Privacy</a></p>
        <div hidden>
          <span data-msg="empty">Error: enter your email address.</span>
          <span data-msg="invalid">Error: check the email address. It should look like you@example.com.</span>
${
  d.preview
    ? `          <span data-msg="failed">Error: sign-up is not available right now. Try again later.</span>
          <span data-msg="done">Check your inbox. If this address is not on the list yet, there is a link to confirm. (Preview: no email was sent.)</span>
`
    : ""
}        </div>
      </form>
    </section>`;
}
