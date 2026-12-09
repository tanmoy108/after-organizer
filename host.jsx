/*  After Organizer — After Effects host script (ExtendScript, ES3)
    AO_reduce()       keep only selected comp(s)
    AO_removeUnused() File > Dependencies > Remove Unused Footage
    AO_organize()     every item -> folder by type, empty folders removed
    AO_collect()      save + open AE's Collect Files dialog                */

var AO_EXT = {
    video:  ["mp4","mov","avi","mkv","mxf","webm","m4v","mpg","mpeg","wmv","r3d","braw","flv","3gp","mts","m2ts"],
    image:  ["png","jpg","jpeg","tif","tiff","gif","bmp","webp","exr","tga","heic","dpx","hdr","cin","sgi","iff"],
    psd:    ["psd","psb"],
    vector: ["ai","eps","pdf","svg"],
    audio:  ["mp3","wav","aif","aiff","m4a","aac","ogg","flac","wma"],
    three:  ["obj","glb","gltf","fbx","c4d"],
    data:   ["json","csv","tsv","mgjson"]
};
var AO_F = {
    comps:   "01 Comps",
    precomp: "02 Precomps",
    video:   "03 Video",
    seq:     "04 Image Sequences",
    image:   "05 Images",
    psd:     "06 PSD",
    vector:  "07 Vector (AI-EPS-PDF-SVG)",
    audio:   "08 Audio",
    three:   "09 3D",
    data:    "10 Data",
    solids:  "11 Solids",
    other:   "12 Other",
    missing: "99 Missing"
};

function AO_has(a, v) { for (var i = 0; i < a.length; i++) if (a[i] === v) return true; return false; }
function AO_ext(n) { var m = /\.([^.\\\/]+)$/.exec(n || ""); return m ? m[1].toLowerCase() : ""; }
function AO_err(where, e) { return "ERROR (" + where + "): " + e.toString() + (e.line ? " line " + e.line : ""); }

function AO_category(item) {
    if (item instanceof CompItem) return (item.usedIn.length > 0) ? AO_F.precomp : AO_F.comps;
    if (!(item instanceof FootageItem)) return null;
    var src = item.mainSource;
    if (src instanceof SolidSource) return AO_F.solids;
    if (item.footageMissing) return AO_F.missing;
    if (!item.file) return AO_F.other;
    var e = AO_ext(item.file.name);
    if (AO_has(AO_EXT.image, e))  return src.isStill ? AO_F.image : AO_F.seq;
    if (AO_has(AO_EXT.video, e))  return AO_F.video;
    if (AO_has(AO_EXT.psd, e))    return AO_F.psd;
    if (AO_has(AO_EXT.vector, e)) return AO_F.vector;
    if (AO_has(AO_EXT.audio, e))  return AO_F.audio;
    if (AO_has(AO_EXT.three, e))  return AO_F.three;
    if (AO_has(AO_EXT.data, e))   return AO_F.data;
    return AO_F.other;
}

function AO_rootFolder(name) {
    var root = app.project.rootFolder;
    for (var i = 1; i <= root.numItems; i++) {
        var it = root.item(i);
        if (it instanceof FolderItem && it.name === name) return it;
    }
    return app.project.items.addFolder(name);
}

function AO_removeEmptyFolders() {
    var removed = 0, changed = true;
    while (changed) {
        changed = false;
        for (var i = app.project.numItems; i >= 1; i--) {
            var it = app.project.item(i);
            if (it instanceof FolderItem && it.numItems === 0) { it.remove(); removed++; changed = true; }
        }
    }
    return removed;
}

function AO_selectedComps() {
    var out = [], sel = app.project.selection;
    for (var i = 0; i < sel.length; i++) if (sel[i] instanceof CompItem) out.push(sel[i]);
    return out;
}

// ---------- steps (each returns a string; "ERROR..." on failure) ----------
function AO_hasSelection() { return AO_selectedComps().length ? "1" : "0"; }

function AO_reduce() {
    try {
        if (!app.project) return "ERROR: no project open";
        var comps = AO_selectedComps();
        if (!comps.length) return "Reduce skipped (no comp selected in Project panel)";
        app.beginUndoGroup("After Organizer - Reduce");
        var before = app.project.numItems;
        app.project.reduceProject(comps);
        app.endUndoGroup();
        var names = []; for (var i = 0; i < comps.length; i++) names.push(comps[i].name);
        return "Reduce Project: kept [" + names.join(", ") + "], removed " + (before - app.project.numItems) + " items";
    } catch (e) { try { app.endUndoGroup(); } catch (e2) {} return AO_err("reduce", e); }
}

function AO_removeUnused() {
    try {
        if (!app.project) return "ERROR: no project open";
        app.beginUndoGroup("After Organizer - Remove Unused");
        var before = app.project.numItems;
        app.project.removeUnusedFootage();
        app.endUndoGroup();
        return "Removed unused footage: " + (before - app.project.numItems);
    } catch (e) { try { app.endUndoGroup(); } catch (e2) {} return AO_err("unused", e); }
}

function AO_organize() {
    try {
        if (!app.project) return "ERROR: no project open";
        app.beginUndoGroup("After Organizer - Organize");
        var proj = app.project, list = [], i;
        for (i = 1; i <= proj.numItems; i++) { var it = proj.item(i); if (!(it instanceof FolderItem)) list.push(it); }
        var cache = {}, moved = 0;
        for (i = 0; i < list.length; i++) {
            var cat = AO_category(list[i]);
            if (!cat) continue;
            var fld = cache[cat] || (cache[cat] = AO_rootFolder(cat));
            if (list[i].parentFolder.id !== fld.id) { list[i].parentFolder = fld; moved++; }
        }
        var emptied = AO_removeEmptyFolders();
        app.endUndoGroup();
        return "Organized: " + moved + " items moved, " + emptied + " empty folders removed";
    } catch (e) { try { app.endUndoGroup(); } catch (e2) {} return AO_err("organize", e); }
}

function AO_collect() {
    try {
        var proj = app.project;
        if (!proj) return "ERROR: no project open";
        if (!proj.file) { if (!proj.saveWithDialog()) return "ERROR: Collect cancelled (project must be saved first)"; }
        else proj.save();
        var id = app.findMenuCommandId("Collect Files...");
        if (!id) id = app.findMenuCommandId("Collect Files…");
        if (!id) id = 2482;
        app.executeCommand(id);
        return "Collect Files dialog opened. Click Collect, then choose the folder name.";
    } catch (e) { return AO_err("collect", e); }
}
