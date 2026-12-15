// dim_size_clipboard.js
// Framework-free node-size clipboard logic for Magik Dim Copypasta.
// Kept separate from the ComfyUI extension registration so it can be
// unit-tested with plain Node (node --test) without a browser.

export const STORAGE_KEY = "magik-dim-copypasta.sizeClipboard";

function isValidSize(value) {
    return (
        value &&
        Number.isFinite(value.width) &&
        Number.isFinite(value.height)
    );
}

/**
 * Create a clipboard instance.
 *
 * @param {object} [options]
 * @param {{getItem: Function, setItem: Function}} [options.storage]
 *   Optional Web Storage-like object (e.g. localStorage). All access is
 *   wrapped in try/catch so private-mode or restricted contexts never throw.
 */
export function createClipboard({ storage = null } = {}) {
    let size = null;

    // Restore a previously copied size, if any.
    try {
        const raw = storage?.getItem(STORAGE_KEY);
        if (raw) {
            const parsed = JSON.parse(raw);
            if (isValidSize(parsed)) size = { width: parsed.width, height: parsed.height };
        }
    } catch {
        // Corrupt or unavailable storage: start with an empty clipboard.
    }

    return {
        /** The copied { width, height }, or null. */
        get size() {
            return size;
        },

        /**
         * Copy a node's size. Accepts a litegraph-style [width, height] array.
         * @returns {{width: number, height: number} | null} the stored size, or null if invalid.
         */
        copy(nodeSize) {
            if (!Array.isArray(nodeSize) || nodeSize.length < 2) return null;
            const width = Number(nodeSize[0]);
            const height = Number(nodeSize[1]);
            if (!Number.isFinite(width) || !Number.isFinite(height)) return null;
            size = { width, height };
            try {
                storage?.setItem(STORAGE_KEY, JSON.stringify(size));
            } catch {
                // Persistence is best-effort; the in-memory copy still works.
            }
            return { ...size };
        },

        /**
         * Paste the copied size onto every given node that has a size.
         * @param {Array} nodes
         * @returns {{applied: Array, width: number|null, height: number|null, reason?: string}}
         */
        paste(nodes) {
            if (!size) return { applied: [], width: null, height: null, reason: "empty" };
            const applied = [];
            for (const node of nodes ?? []) {
                if (node?.size) {
                    node.size = [size.width, size.height];
                    applied.push(node);
                }
            }
            return { applied, width: size.width, height: size.height };
        },
    };
}