# Releases without embedded notices

The 15 releases in releases.json predate the archive notice checks. Each
entry records a tag, the commit whose root LICENSE was checked, and the
three GitHub release asset SHA-256 digests. All 15 license files matched
the MIT text here byte for byte. The fetcher permits these fallback files
only when both notices are absent and the plugin, tag, asset name and
digest match. New archives must ship both notices.

The supplemental DPF, ResizeHandle and NanoVG notices match the notice
files from the first notice-bearing builds (for example, [Basalt](https://github.com/epsilon-records/basalt/actions/runs/50629617310)).
The ResizeHandle notice was checked against all 15 tagged plugin sources.
The older builds fetched DPF without recording a revision, so those builds
cannot independently establish the precise DPF and NanoVG revision.
Do not substitute the index license or a plugin's current main branch.
