// magik_dim_copypasta.js
import { app } from "../../scripts/app.js";
import { createClipboard } from "./dim_size_clipboard.js";

// Clipboard survives page refreshes via localStorage (best-effort; falls back
// to memory-only when storage is unavailable).
const clipboard = createClipboard({ storage: globalThis.localStorage });

function toast(severity, summary, detail, life = 2000) {
    app.extensionManager?.toast?.add({ severity, summary, detail, life });
}

function selectedNodes() {
    return app.canvas?.selected_nodes
        ? Object.values(app.canvas.selected_nodes)
        : [];
}

// Route size mutations through the graph change lifecycle so pastes are
// undoable and the workflow is marked modified (same pattern as the
// auto-arrange / bundles sibling packs).
function pasteSize(targets) {
    const graph = app.graph;
    graph?.beforeChange?.();
    const result = clipboard.paste(targets);
    graph?.afterChange?.();
    graph?.change?.();
    return result;
}

function isTypingTarget(target) {
    const tag = target?.tagName;
    return (
        tag === "INPUT" ||
        tag === "TEXTAREA" ||
        tag === "SELECT" ||
        target?.isContentEditable
    );
}

app.registerExtension({
    name: "Magik Dim CopyPasta",

    // Node right-click menu — ComfyUI merges these into the built-in options itself,
    // no need to chain onto LGraphCanvas.prototype.getNodeMenuOptions.
    getNodeMenuItems(node) {
        // Only add if the node has a valid size
        if (!node?.size) return [];

        return [
            null, // separator
            {
                content: "📐 Copy Node Size",
                callback: () => {
                    const copied = clipboard.copy(node.size);
                    if (!copied) return;
                    toast(
                        "info",
                        "Copied Node Size",
                        `${copied.width} × ${copied.height}`,
                        3000
                    );
                },
            },
            {
                content: "📐 Paste Node Size",
                callback: () => {
                    if (!clipboard.size) {
                        toast("warn", "Nothing to paste", "Copy a node size first.");
                        return;
                    }
                    const selected = selectedNodes();
                    const targets =
                        selected.length > 1 && selected.includes(node) ? selected : [node];
                    const { applied, width, height } = pasteSize(targets);
                    app.canvas?.setDirty(true, true);
                    toast(
                        "success",
                        "Node Size Pasted",
                        `${width} × ${height} on ${applied.length} node${applied.length === 1 ? "" : "s"}`
                    );
                },
                // Disable if clipboard is empty
                disabled: !clipboard.size,
            },
        ];
    },

    setup() {
        // Keyboard shortcuts: Alt+C copies the size of the first selected node,
        // Alt+V pastes it onto all selected nodes. Alt avoids browser-reserved
        // combinations like Ctrl+Shift+C (DevTools).
        const onKeyDown = (e) => {
            if (!e.altKey || e.ctrlKey || e.metaKey || isTypingTarget(e.target)) return;
            const key = e.key.toLowerCase();
            if (key !== "c" && key !== "v") return;

            const selected = selectedNodes();
            if (selected.length === 0) {
                toast("warn", "No nodes selected", "Select at least one node first.");
                return;
            }

            if (key === "c") {
                const source = selected[0];
                const copied = clipboard.copy(source?.size);
                if (!copied) return;
                toast(
                    "info",
                    "Copied Node Size",
                    `${copied.width} × ${copied.height}`,
                    3000
                );
            } else {
                if (!clipboard.size) {
                    toast("warn", "Nothing to paste", "Copy a node size first.");
                    return;
                }
                const { applied, width, height } = pasteSize(selected);
                app.canvas?.setDirty(true, true);
                toast(
                    "success",
                    "Node Size Pasted",
                    `${width} × ${height} on ${applied.length} node${applied.length === 1 ? "" : "s"}`
                );
            }
            e.preventDefault();
        };

        document.addEventListener("keydown", onKeyDown);
        // No unload hook exists for extensions; the listener lives for the
        // page lifetime, which matches the extension's own lifetime.
    },
});