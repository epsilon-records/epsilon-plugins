/** @type {import("stylelint").Config} */
export default {
  extends: ["stylelint-config-standard"],
  reportNeedlessDisables: true,
  rules: {
    // The token block is a verbatim mirror of the shared canon, which writes six-digit colours,
    // names a step below zero "--step--1" and capitalises font names.
    "color-hex-length": "long",
    "custom-property-pattern": "^([a-z][a-z0-9]*)(-{1,2}[a-z0-9]+)*$",
    "value-keyword-case": [
      "lower",
      { ignoreProperties: ["/^--font-/"], ignoreKeywords: ["currentColor"] },
    ],

    // The rewrites these suggest need newer browsers (range syntax) or change specificity
    // (:not() lists), so hold the site to the forms it already uses.
    "media-feature-range-notation": "prefix",
    "selector-not-notation": "simple",

    // Blank lines are layout, which Prettier and the author own.
    "at-rule-empty-line-before": null,
    "comment-empty-line-before": null,
    "custom-property-empty-line-before": null,
    "declaration-empty-line-before": null,
    "rule-empty-line-before": null,

    // pages.css layers later sections over earlier ones, so source order carries meaning and
    // merging selectors would change specificity. These stay visible as warnings and the
    // lint:css script caps the count, so it can only go down.
    "no-descending-specificity": [true, { severity: "warning" }],
    "no-duplicate-selectors": [true, { severity: "warning" }],
  },
};
