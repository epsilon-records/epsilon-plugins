# Standalone macOS distribution

No app is offered by default. Keep scripts/standalone.json empty until a separate reviewed public release. The site has no authenticated file service. Omit restricted products and keep their bytes outside this repository. A hidden link cannot protect a static file.

1. On a Mac, use the product team's reviewed, hardened, Developer ID Application signed universal app with its original entitlements and notices. Check bundle identity, entitlements, nested code, licences and upgrade behaviour against that product's release evidence. From the repository root run `node installers/standalone.mjs build /private/path/Name.app TEAMID1234 /private/path/unsigned.pkg`. This builds one unsigned component installer for /Applications. It does not re-sign the app or change plugin packages.
2. The release owner separately signs with Developer ID Installer, notarizes and staples. Retain the acceptance log for the submitted package and hash the **final stapled file** separately. Test clean install, upgrade, Gatekeeper and launch on Intel and Apple silicon before requesting public approval.
3. For each offered app record name and version exactly as in plugins.json, file as Name-version-standalone-macos-universal.pkg, sha256 as 64 lowercase hex characters, team as the ten-character Apple team ID, access as "public", approved as true and approval as a review reference. Reviewers must match the reference to the exact digest, team, product and authorization. The manifest is a reviewed allowlist, not proof of permission by itself.
4. In a clean private checkout run `node installers/standalone.mjs stage /private/path/packages` to validate all records before creating site/standalone. Use only separately authorized public bytes. Run `node installers/standalone.mjs verify`, then regenerate the site and run the catalogue checks. The site has no build step. A later activation change must include the verified files and generated pages together. Remove both the record and file and regenerate to withdraw an offer.
5. During authorized rollout verify a direct HTTPS 200 on plugins.epsilonrecords.com/standalone/ with the exact filename, attachment disposition, binary content type and pinned hash. Stop on any redirect or mismatch.

Run `node scripts/test-standalone.mjs` for offline fixtures. With Playwright and Chromium available add `--browser` for keyboard downloads at 375 and 1440 pixels. The local fixture server reads the configured headers. Production delivery requires separate verification.

For subsequent activations, stage the entire approved set from a private directory. After every package passes validation, staging replaces the previous package directory, including unchanged filenames, and removes retired versions. Unexpected entries stop replacement. An empty manifest does not remove files automatically. Withdraw the last package explicitly and run verify.

## Integration order

Integrate the catalogue licence changes in #45 before #53, then apply #56. In scripts/generate-plugin-pages.mjs retain #53’s release-specific licence and suite controls, append the standalone button after the product introduction and keep #56’s conditional plugin link. Run both test-downloads.mjs and test-standalone.mjs after regeneration. Keep the standalone manifest empty until separate approval.
