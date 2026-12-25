# macOS distribution preflight

Use Python 3.9 or later. These optional checks read local files. They cannot sign,
submit, publish or establish trust. A nonzero exit blocks the proposed distribution
path. Existing release jobs run independently.

## Before signing

Use a fresh, trusted stage with Unix modes intact. Compare each original archive
digest to the approved release record before extracting. Preserve the manual,
LICENSE and THIRD-PARTY-NOTICES.txt from the exact release through every repack.
Never substitute the index license. Use independently reviewed SHA-256 values
for both files in a JSON object keyed by filename.

    python3 scripts/macos_preflight.py dist/macos-universal --plugin Mica --notices hashes.json
    python3 scripts/macos_preflight.py installers/build/macos-universal/stage
    python3 scripts/test_macos_preflight.py

Single-product mode defaults to all four formats. Use e.g. `--formats vst3 clap`
only for a product targeting those formats. The suite requires every catalogue
product, all four formats, manuals and the adjacent versions.json with per-release
`notices` hash maps from the notice-aware fetcher. Older stages lack this evidence.

The checker supports the current flat plugin layout and direct universal dylibs
in Contents/Frameworks. It checks fat and inner headers, executable names, package
type, build version syntax and unique identifiers under com.epsilonrecords.
Review ownership, exact product mapping, build number progression and compatibility
with saved sessions independently. Keep format-specific plugin IDs stable.
Review any identifier migration before changing the build. Inspect dependencies
with `otool -L` and load paths with `otool -l` for both architectures. Reject
unexpected code, development paths and unavailable dependencies. Review complex
nested bundles separately. No framework symlinks are supported here.

## Later authorized direct distribution

1. Require one approved team, valid Developer ID Application and, for the suite,
   Developer ID Installer identities, current tools and authorized notary access.
   Stop on ambiguity, missing prerequisites or any command failure. Keep credentials
   out of arguments and logs. Review the [signing guidance](https://developer.apple.com/documentation/xcode/creating-distribution-signed-code-for-the-mac).
2. Sign dependencies first, then each containing bundle. Use `codesign --options runtime
   --timestamp --sign "$APPLICATION_IDENTITY" "$item"` on clean inputs. Avoid recursive
   signing. Apply no entitlements to plugin libraries. Verify each item with
   `codesign --verify --strict --all-architectures --verbose=4`. Inspect
   `codesign -dvvv` and entitlements for both slices for the expected identifier,
   authority, team, runtime flag, secure timestamp and absence of debug exceptions.
3. For ZIP distribution use `ditto -c -k --keepParent` on the complete stage.
   For the suite, inspect each payload, version, choice, destination and notice.
   Build components with pkgbuild and the distribution with productbuild, then
   productsign with Developer ID Installer and `--timestamp`. Verify with
   `pkgutil --check-signature` and expand a copy with `pkgutil --expand-full` to
   recheck every nested signature and notice. See [packaging](https://developer.apple.com/documentation/xcode/packaging-mac-software-for-distribution).
4. Submit each distinct outer distribution via `xcrun notarytool submit` with
   authorized authentication, `--wait --timeout 30m --output-format json`.
   Save the ID and retrieve `xcrun notarytool log` for that ID. On timeout check
   the existing job. Require Accepted, review warnings and verify ticket contents.
   Compare trusted saved JSON with the original submitted bytes before stapling.

       python3 scripts/macos_preflight.py original.pkg --receipt submission.json log.json

   This checks consistency only. Local JSON cannot authenticate an Apple response.
5. Staple and validate the final PKG with `xcrun stapler staple` and
   `xcrun stapler validate`, then repeat signature checks and run
   `spctl --assess --type install --verbose=4`. ZIPs cannot be stapled.
   For a ZIP, staple and validate supported enclosed bundles before recreating
   the archive and verifying extracted signatures and notices. If ticket attachment
   is unsupported, require a stapled package for offline delivery. Record the
   final download digest. Follow [Apple notarization guidance](https://developer.apple.com/documentation/security/notarizing-macos-software-before-distribution).
6. In a separately authorized clean environment test quarantined downloads,
   online and offline, fresh and upgrade installs and per-format selections.
   Exercise native arm64 and Intel hosts, rescan, instantiate, process audio,
   reopen the editor and recall existing sessions. Check the VST3 validator,
   AU validation, host diagnostics and removal. Gatekeeper assessment of the
   installer alone cannot establish plugin compatibility.

## Store assessment

The catalogue ships in-process plugins and a system-wide installer. Neither is
a standalone Store app. Any future standalone needs a separate app target,
registered identifier, Store signing and provisioning, sandboxed storage and
user-selected file access. Review audio input permission and purpose text only
where recording is required. Test permission denial, presets, MIDI, offline
operation and restore. Exclude external installers and self-updates. Review
licensing, purchases and privacy before submission under the
[review guidelines](https://developer.apple.com/app-store/review/guidelines/#software-requirements)
and [App Sandbox](https://developer.apple.com/documentation/security/app-sandbox).
