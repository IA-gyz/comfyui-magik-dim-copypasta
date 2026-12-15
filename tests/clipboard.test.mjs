// Unit tests for the framework-free clipboard logic.
// Run with: node --test tests/
import { test } from "node:test";
import assert from "node:assert/strict";
import { createClipboard, STORAGE_KEY } from "../js/dim_size_clipboard.js";

function fakeStorage(initial = {}) {
    const store = { ...initial };
    return {
        store,
        getItem: (k) => (k in store ? store[k] : null),
        setItem: (k, v) => {
            store[k] = String(v);
        },
    };
}

test("copy stores size and persists it", () => {
    const storage = fakeStorage();
    const cb = createClipboard({ storage });
    const copied = cb.copy([320, 240]);
    assert.deepEqual(copied, { width: 320, height: 240 });
    assert.deepEqual(cb.size, { width: 320, height: 240 });
    assert.equal(storage.store[STORAGE_KEY], '{"width":320,"height":240}');
});

test("copy rejects invalid sizes", () => {
    const cb = createClipboard();
    assert.equal(cb.copy(null), null);
    assert.equal(cb.copy([100]), null);
    assert.equal(cb.copy(["a", "b"]), null);
    assert.equal(cb.size, null);
});

test("paste applies size to nodes that have one and skips the rest", () => {
    const cb = createClipboard();
    cb.copy([100, 50]);
    const a = { size: [1, 1] };
    const b = { size: null };
    const c = null;
    const result = cb.paste([a, b, c]);
    assert.deepEqual(a.size, [100, 50]);
    assert.equal(b.size, null);
    assert.equal(result.applied.length, 1);
    assert.equal(result.width, 100);
    assert.equal(result.height, 50);
});

test("paste with empty clipboard reports reason", () => {
    const cb = createClipboard();
    const result = cb.paste([{ size: [1, 1] }]);
    assert.equal(result.reason, "empty");
    assert.equal(result.applied.length, 0);
});

test("paste handles missing/undefined node list", () => {
    const cb = createClipboard();
    cb.copy([10, 20]);
    assert.equal(cb.paste().applied.length, 0);
    assert.equal(cb.paste(null).applied.length, 0);
});

test("clipboard restores from storage on creation", () => {
    const storage = fakeStorage({ [STORAGE_KEY]: '{"width":64,"height":32}' });
    const cb = createClipboard({ storage });
    assert.deepEqual(cb.size, { width: 64, height: 32 });
});

test("corrupt or invalid storage payload is ignored", () => {
    assert.deepEqual(
        createClipboard({ storage: fakeStorage({ [STORAGE_KEY]: "not json" }) }).size,
        null
    );
    assert.deepEqual(
        createClipboard({
            storage: fakeStorage({ [STORAGE_KEY]: '{"width":"x","height":2}' }),
        }).size,
        null
    );
});

test("throwing storage never breaks the clipboard", () => {
    const hostile = {
        getItem() {
            throw new Error("denied");
        },
        setItem() {
            throw new Error("denied");
        },
    };
    const cb = createClipboard({ storage: hostile });
    assert.equal(cb.size, null);
    assert.deepEqual(cb.copy([8, 9]), { width: 8, height: 9 });
    assert.deepEqual(cb.size, { width: 8, height: 9 });
});

test("works without any storage (memory-only)", () => {
    const cb = createClipboard();
    cb.copy([1, 2]);
    assert.deepEqual(cb.size, { width: 1, height: 2 });
});