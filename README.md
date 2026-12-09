# DSA Visualizations — Data Structures Mini Project

### Learn Data Structures Through Interactive Visualizations

**DSA Visualizations** is a unified, frontend-only computer science learning platform designed to help students understand fundamental **Data Structures and Algorithms** through interactive visual demonstrations, step-by-step execution, synchronized C code traces, and classroom-ready presentation modes.

---

## Live Visualization Links

All eight visualization modules are launched from the central portal (`index.html`). The portal is published with **GitHub Pages** at `https://hamsaa2702.github.io/Data-Structures-Mini-Project/`. Each visualizer is hosted on its own Netlify site. The same modules also run offline from this repository.

| # | Module | Category | Live Visualizer | Local Path |
|---|---|---|---|---|
| 1 | **Singly Linked List Visualizer** | Linear Data Structures | [Launch Visualizer](https://singlyll-ds-1ga25ai013.netlify.app) | [`./SINGLY LINKED LIST/index.html`](./SINGLY%20LINKED%20LIST/index.html) |
| 2 | **Circular Linked List Visualizer** | Linear Data Structures | [Launch Visualizer](https://circularll-ds-1ga25ai013.netlify.app) | [`./CIRCULAR LINKED LIST/index.html`](./CIRCULAR%20LINKED%20LIST/index.html) |
| 3 | **Stack Visualizer** | Linear Data Structures | [Launch Visualizer](https://stack-ds-1ga25ai013.netlify.app) | [`./STACK/index.html`](./STACK/index.html) |
| 4 | **Queue Visualizer** | Linear Data Structures | [Launch Visualizer](https://queue-ds-1ga25ai013.netlify.app) | [`./QUEUE/index.html`](./QUEUE/index.html) |
| 5 | **Sparse Matrix Visualizer** | Matrix Representation | [Launch Visualizer](https://sparsematrix-ds-1ga25ai013.netlify.app) | [`./SPARSE MATRIX/index.html`](./SPARSE%20MATRIX/index.html) |
| 6 | **Binary Tree & BST Visualizer** | Non-Linear Data Structures | [Launch Visualizer](https://bt-bst-ds-1ga25ai013.netlify.app) | [`./BT - BST/index.html`](./BT%20-%20BST/index.html) |
| 7 | **AVL Tree Visualizer** | Tree Algorithms | [Launch Visualizer](https://avl-ds-1ga25ai013.netlify.app) | [`./AVL/index.html`](./AVL/index.html) |
| 8 | **Tower of Hanoi Visualizer** | Recursive Algorithms | [Launch Visualizer](https://towerofhanoi-ds-1ga25ai013.netlify.app) | [`./TOWER OF HANOI/index.html`](./TOWER%20OF%20HANOI/index.html) |

---

## Features

- **Central Interactive Portal (`index.html`)**: Unified homepage with glassmorphic 3D-styled workspace preview, animated SVG/CSS data structure previews, real-time search, category filtering, screenshot preview lightbox, Light/Dark themes (projector-friendly light theme by default), and full-screen **Presentation Mode**.
- **Interactive Learning**: Hands-on insertion, deletion, searching, traversal, AVL rotation, sparse matrix compression, stack push/pop, queue enqueue/dequeue, and recursive Tower of Hanoi disk transfers across **8 visualization modules**.
- **Step-by-Step Algorithm Execution**: Play, pause, next/previous step controls, and live operation logs across Lists, Trees, Sparse Matrix, and Tower of Hanoi.
- **Synchronized C Code Highlighting**: Active C implementation lines highlight in sync with operations in **Singly Linked List**, **Stack**, **Queue**, and **Tower of Hanoi**.
- **Pointer, Memory & Call-Stack Clarity**: Track `HEAD`, `FRONT`, `LAST`, `REAR`, `TOP`, and `NULL` pointers, AVL balance factors, dense vs. triplet byte storage, and live recursive call stacks.
- **Zero Backend Required**: 100% client-side Vanilla HTML5, CSS3, and JavaScript—no database, build tool, or API keys needed.

---

## Supported Modules

### 1. Singly Linked List (`SINGLY LINKED LIST/`)
Insert and delete at the Beginning, End, or any 1-based Position with animated `malloc()` staging, `HEAD` / `NULL` pointer indicators, Auto Play & Step-by-Step modes, adjustable node capacity, operation history, and live C code highlighting.

### 2. Circular Linked List (`CIRCULAR LINKED LIST/`)
Visualizes a circular linked list where `LAST->next` points back to `FRONT` via an animated SVG loopback arc—supporting Insert, Delete, Search, Display, Count Nodes, and a Singly vs. Circular comparison table.

### 3. Stack (`STACK/`)
Demonstrates **LIFO** operations (`Push`, `Pop`, `Peek`, `Display`) with animated dropping/popping blocks, live `TOP` pointer tracking, configurable stack size `n`, overflow/underflow checks, and synchronized C code.

### 4. Queue (`QUEUE/`)
Covers **Ordinary Queue**, **Circular Queue** (with animated ring layout), and **Priority Queue** modes with `FRONT` / `REAR` tracking, enqueue/dequeue animations, and line-highlighted C implementation.

### 5. Sparse Matrix (`SPARSE MATRIX/`)
Builds custom `1×1` to `8×8` matrices (or loads presets), scans non-zero values step by step into Triplet `(Row, Column, Value)` form, computes normal vs. triplet storage savings and sparsity verdict, and generates the sorted Triplet Transpose.

### 6. Binary Tree & BST (`BT - BST/`)
Dual-mode studio for level-order Binary Trees and Binary Search Trees (`Insert`, `Delete`, `Search`) with animated `Inorder`, `Preorder`, and `Postorder` traversals and a live Call Stack + Output table.

### 7. AVL Tree (`AVL/`)
Self-balancing Binary Search Tree visualizer showing live node **Balance Factors (`BF`)**, imbalance detection, step-by-step balance check table, and built-in `LL`, `RR`, `LR`, and `RL` rotation demos.

### 8. Tower of Hanoi (`TOWER OF HANOI/`)
Recursive puzzle visualizer supporting `1` to `15` disks with animated disk transfers, `Slow / Normal / Fast` speeds, `Next / Previous` step undo/redo, live recursion call stack, and C code highlighting.

---

## Tech Stack

| Technology | Role |
|---|---|
| **HTML5** | Semantic structure for the central portal and all 8 standalone visualizers |
| **CSS3** | Glassmorphism UI, Light/Dark theme variables, responsive grids, and keyframe animations |
| **Vanilla JavaScript** | Data structure engines, step timelines, search/filtering, and presentation mode |
| **Inline SVG** | Crisp vector tree/node diagrams, circular loopback arcs, and animated card previews |

---

## Project Structure

```text
Data-Structures-Mini-Project/
├── index.html                  # Central DSA Visualizations portal
├── README.md                   # Repository documentation
├── LICENSE                     # MIT License
├── .gitignore
├── assets/
│   ├── css/
│   │   └── styles.css          # Portal design system, themes & animations
│   ├── images/
│   │   └── favicon.svg         # Platform vector emblem
│   └── js/
│       ├── modules-data.js     # Module metadata, paths & category config
│       ├── previews.js         # Animated SVG/CSS module card previews
│       └── app.js              # Search, filters, theme toggle, lightbox & presentation mode
├── AVL/                        # Self-Balancing AVL Tree Visualizer
│   ├── index.html
│   └── README.md
├── BT - BST/                   # Binary Tree & BST Visualizer
│   ├── index.html
│   └── README.md
├── CIRCULAR LINKED LIST/       # Circular Linked List Visualizer
│   ├── index.html
│   └── README.md
├── QUEUE/                      # Ordinary, Circular & Priority Queue Visualizer
│   ├── index.html
│   └── README.md
├── SINGLY LINKED LIST/         # Singly Linked List Visualizer
│   ├── index.html
│   └── README.md
├── SPARSE MATRIX/              # Sparse Matrix & Triplet Transpose Visualizer
│   ├── index.html
│   └── README.md
├── STACK/                      # Stack (LIFO) Visualizer
│   ├── index.html
│   └── README.md
├── TOWER OF HANOI/             # Recursive Tower of Hanoi Visualizer
│   ├── index.html
│   └── README.md
└── screenshots/                # Screenshots of the portal & all 8 visualizers
    ├── homepage.png
    ├── singly-linked-list.png
    ├── circular-linked-list.png
    ├── stack.png
    ├── queue.png
    ├── sparse-matrix.png
    ├── bt-bst.png
    ├── avl-tree.png
    └── tower-of-hanoi.png
```

---

## Screenshots

### Central Portal
![DSA Visualizations Portal](screenshots/homepage.png)

### Linear & Matrix Visualizers
| Singly Linked List Visualizer | Circular Linked List Visualizer |
|---|---|
| ![Singly Linked List Visualizer](screenshots/singly-linked-list.png) | ![Circular Linked List Visualizer](screenshots/circular-linked-list.png) |

| Stack Visualizer | Queue Visualizer |
|---|---|
| ![Stack Visualizer](screenshots/stack.png) | ![Queue Visualizer](screenshots/queue.png) |

| Sparse Matrix Visualizer | Tower of Hanoi Visualizer |
|---|---|
| ![Sparse Matrix Visualizer](screenshots/sparse-matrix.png) | ![Tower of Hanoi Visualizer](screenshots/tower-of-hanoi.png) |

### Tree Visualizers
| Binary Tree & BST Visualizer | AVL Tree Visualizer |
|---|---|
| ![Binary Tree and BST Visualizer](screenshots/bt-bst.png) | ![AVL Tree Visualizer](screenshots/avl-tree.png) |

---

## Installation & Usage

### Prerequisites
- Any modern web browser (Chrome, Edge, Firefox, or Safari).

### Running Locally

1. **Clone the repository**
   ```bash
   git clone https://github.com/hamsaa2702/Data-Structures-Mini-Project.git
   cd Data-Structures-Mini-Project
   ```

2. **Open the central homepage**
   - Open `index.html` directly in your browser, **or** start a local static server:
     ```bash
     # Using Python 3
     python -m http.server 8080

     # Or using Node.js
     npx serve .
     ```
     Then visit `http://localhost:8080`.

3. **Using the Portal**
   - Use the **search bar** or **category filter pills** (`All`, `Linear Data Structures`, `Matrix Representation`, `Non-Linear Data Structures`, `Tree Algorithms`, `Recursive Algorithms`) to find modules.
   - Click **Launch Visualizer** to open any module in a new tab (each module also includes a `← DSA Hub` button to return).
   - Click **Preview** on any card to inspect its screenshot in a lightbox.
   - Toggle **Light / Dark** theme in the top bar or launch **Presentation Mode** (`←`, `→`, `Space`, `Esc`).

---

## Deployment Instructions

### GitHub Pages
Pushing to `main` runs `.github/workflows/deploy-pages.yml`, which publishes the repository root (no build step) to `https://hamsaa2702.github.io/Data-Structures-Mini-Project/`. `.nojekyll` is present so GitHub does not run Jekyll over the static files. The portal is a multi-page static site, so it does not need a single-page-app fallback.

### Netlify visualizers
Each module is already deployed as its own site. Those projects are separate from this portal repository. Publish directory for a single module is that module’s folder (it contains its own `index.html`). There is no shared build output directory.

---

## Developer Information

- **Developer:** Hamsa
- **GitHub:** [@hamsaa2702](https://github.com/hamsaa2702)
- **Repository:** [hamsaa2702/Data-Structures-Mini-Project](https://github.com/hamsaa2702/Data-Structures-Mini-Project)

---

## License

This project is licensed under the **MIT License**. See [LICENSE](LICENSE) for details.
