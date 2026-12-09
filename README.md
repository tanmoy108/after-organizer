# After Organizer

One-click After Effects panel:

1. **Reduce Project** – keep only the comp(s) selected in the Project panel
2. **Remove Unused Footage**
3. **Organize** – every item into a folder by type (Comps, Precomps, Video, Image Sequences, Images, PSD, Vector, Audio, 3D, Data, Solids, Other, Missing); empty folders removed
4. **Collect** – saves the project and opens AE's own *Collect Files* dialog (click Collect → choose folder name)

The panel checks this repo's `version.json` on start and updates itself when a newer version is published.

## Install (Windows)
1. Download this repo as ZIP and extract.
2. Run `INSTALL.bat` (no admin needed — installs to `%APPDATA%\Adobe\CEP\extensions\AfterOrganizer`).
3. Restart After Effects → Window → Extensions → After Organizer.

## Publish an update
1. Edit the files, bump `version` in `version.json` and `CSXS/manifest.xml`.
2. Commit and push to `main`. Every installed panel offers the update on next launch.
