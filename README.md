# Magik Dim Copypasta

A frontend-only [ComfyUI](https://github.com/comfyanonymous/ComfyUI) custom node that adds **Copy Node Size** and **Paste Node Size** to the node right-click menu, so you can quickly make nodes the same dimensions.

## Features

- 📐 **Copy Node Size** — copies the width and height of the node you right-clicked.
- 📐 **Paste Node Size** — applies the copied size to the target node(s).
- **Multi-select support** — select several nodes, right-click one of them, and choose *Paste Node Size* to resize all selected nodes at once.
- **Keyboard shortcuts** — `Alt+C` copies the size of the first selected node; `Alt+V` pastes it onto all selected nodes.
- **Persistent clipboard** — the copied size is kept in `localStorage`, so it survives page refreshes (falls back to memory-only when storage is unavailable).
- Toast notifications confirm each copy/paste action.

## Installation

Clone this repository into your ComfyUI `custom_nodes` directory:

```bash
cd ComfyUI/custom_nodes
git clone https://github.com/IA-gyz/comfyui-magik-dim-copypasta.git
```

Then restart ComfyUI and refresh the browser tab.

The package metadata in `pyproject.toml` (`[tool.comfy]`) also makes it publishable to the ComfyUI Registry.

## Usage

1. Right-click a node → **📐 Copy Node Size** (or select a node and press `Alt+C`).
2. Right-click another node — or select multiple nodes and right-click one of them — → **📐 Paste Node Size** (or press `Alt+V` to paste onto all selected nodes).

The copied size is persisted in `localStorage` under the key `magik-dim-copypasta.sizeClipboard`, so it survives page refreshes. Shortcuts are ignored while typing in inputs, textareas, or other editable fields.

## Requirements

- ComfyUI with a current frontend (uses the `getNodeMenuItems` and `setup` extension hooks; verified against frontend 1.61.x).
- No Python dependencies.

## Tests

The clipboard logic is framework-free and unit-tested with Node's built-in test runner (no dependencies):

```bash
node --test tests/
```

Browser-level behavior (menu integration, toasts, shortcuts) is not covered by automated tests.

## License

[MIT](LICENSE)
