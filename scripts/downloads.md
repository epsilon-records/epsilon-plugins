# Suite release and activation

The checked-in null manifest keeps the site on the existing per-plugin release pages.
A new suite release cannot enable downloads by itself.

1. Reconcile catalogue tags and terms with #45 and #47. Use the reviewed installer workflow with publish off. Check the three native jobs and download staged-downloads. Match all 48 digests, inspect each bundle, manual and notice, and test upgrades with saved sessions and presets. Keep this artifact for testing only.
2. Hold distribution for item 327 and #49 preflight, identifier compatibility, signature and notarization checks for both individual macOS downloads and the PKG, host validation and distribution approval. Never rename an unsigned candidate into a release. Recheck all final bytes after any signing or packaging change.
3. After separate approval and publication of the exact reviewed files and checksum list under a fresh suite-YYYY.MM.DD tag, use the independently approved final SHA256SUMS.txt. In a clean checkout run the commands below. The verifier requests the pinned public URLs without credentials and writes the manifest only after every digest matches. Confirm the approved source tags match plugins.json before activation.

       node scripts/verify-downloads.mjs YYYY.MM.DD /path/to/approved/SHA256SUMS.txt
       node scripts/generate-plugin-pages.mjs
       node scripts/check-catalogue.mjs
       node scripts/test-downloads.mjs
       node scripts/test-license-generation.mjs

4. Review the manifest and generated HTML in a separate activation PR. Test keyboard override, desktop, mobile, no JavaScript and all-format links. Obtain deployment approval. To roll back, restore scripts/downloads.json to null and regenerate in a follow-up PR. Keep previous release files intact.
