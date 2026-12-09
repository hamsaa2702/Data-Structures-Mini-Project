# 🥞 Interactive Stack Data Structure Visualizer (LIFO)

A modern, responsive, beginner-friendly web application that visually demonstrates the internal mechanics of a **Stack Data Structure** using the **LIFO (Last In, First Out)** principle.

Built with **pure HTML5, CSS3, and Vanilla JavaScript** — zero frameworks, zero external dependencies, 100% client-side.

---

## 📁 1. Project Folder Structure

```text
stack-visualizer/
│
├── index.html       # HTML structure, UI layout, controls, visual stage & cards
├── style.css        # Responsive styling, CSS variables, dark/light themes, animations
├── script.js        # Stack data structure logic, dynamic DOM updates, audio synthesis
└── README.md        # Documentation, testing guide, and deployment instructions
```

---

## ✨ 2. Key Features

- **Visual Stack Container:** U-shaped vertical bucket showing rectangular blocks inserted from bottom (index 0) up to the top.
- **Dynamic TOP Indicator:** Animated pointer arrow (`TOP -> [value] (index: X)`) tracks the current top element. Displays `TOP = -1` when empty.
- **Top Element Highlighting:** The topmost element features a vibrant gradient with a glowing accent and label.
- **Smooth Animations:**
  - **Push:** Blocks drop into the bucket from above with an authentic bounce effect.
  - **Pop:** Top block lifts upwards and fades out smoothly before being removed.
  - **Peek:** Top element pulses with a neon glow without modifying stack state.
  - **Overflow / Underflow:** Shakes container and triggers visual + audio alerts.
- **Full Set of 10 Stack Operations:**
  1. `Push`: Add elements (numbers or strings) with Enter key or button.
  2. `Pop`: Remove topmost element safely.
  3. `Peek`: Inspect topmost element.
  4. `Is Empty`: Instant check with badge indicators.
  5. `Is Full`: Instant capacity check with fill percentage.
  6. `Display Stack`: Formats elements from TOP to BOTTOM.
  7. `Change Maximum Size`: Dynamically resize stack capacity (1 to 12).
  8. `Clear Stack`: Removes all elements with confirmation prompt.
  9. `Stack Size`: Real-time count of current elements.
  10. `Reset`: Restores visualizer to default clean state.
- **Dynamic State Panel:**
  - Zero-based array representation: `[ val0, val1, ... ]`
  - Current TOP index (`0` to `size - 1` or `-1`)
  - Status badges for Empty and Full states
  - Execution history log with timestamps
  - Real-time capacity progress fill bar
- **Extra Perks:**
  - ↩️ **Undo Button:** Step backwards to restore previous stack states.
  - 🌓 **Dark / Light Mode:** Instant toggle with saved local preference.
  - 🔊 **Sound Effects:** Built-in interactive Web Audio API synthesized tones (no audio files needed, can be toggled on/off).
  - 📱 **Fully Responsive:** Adapts gracefully across smartphones, tablets, and desktops.

---

## 🚀 3. How to Run Locally

Because this project uses vanilla web standards, **no build step, NodeJS, or web server installation is required**.

### Option A: Direct Browser Launch (Simplest)
1. Navigate to the project directory:
   ```text
   C:\Users\harsh\.gemini\antigravity\scratch\stack-visualizer
   ```
2. Double-click **`index.html`** or right-click and choose **Open with > Google Chrome** (or Edge, Safari, Firefox).
3. The visualizer will launch and run immediately!

### Option B: Using Python's Built-in Server (Optional)
If you have Python installed:
```bash
cd C:\Users\harsh\.gemini\antigravity\scratch\stack-visualizer
python -m http.server 8000
```
Open your browser at `http://localhost:8000`.

### Option C: VS Code Live Server
If using VS Code or Cursor:
1. Open the `stack-visualizer` folder.
2. Click **Go Live** on the bottom status bar (or right-click `index.html` > **Open with Live Server**).

---

## 🧪 4. Testing & Verification Checklist

You can systematically verify every edge case requested:

| # | Test Scenario | Action | Expected Result |
|---|---|---|---|
| 1 | **Push into Empty Stack** | Enter `10` and click **Push** | Element appears at bottom with index `[0]`. `TOP` changes from `-1` to `0`. `Is Empty` becomes `NO`. |
| 2 | **Push Multiple Elements** | Push `20`, `30`, `42` | Elements stack on top. `TOP` updates to `3`. Topmost element is highlighted in bright magenta. |
| 3 | **Stack Overflow (Push when full)** | Push until size = 7, then try pushing one more | Input is blocked; error banner appears ("Stack Overflow! Maximum capacity reached"); bucket shakes; error tone plays. |
| 4 | **Peek Operation** | Click **Peek** | Top element pulses with glow; banner announces the top value; stack size and contents remain identical. |
| 5 | **Pop Operation** | Click **Pop** | Topmost element lifts up and disappears; `TOP` decrements by 1; success message updates. |
| 6 | **Pop to Empty** | Pop until size = 0 | Last element is removed; placeholder "Stack is Empty" displays; `TOP` reverts to `-1`. |
| 7 | **Stack Underflow (Pop when empty)** | Click **Pop** on empty stack | Blocked; warning banner ("Stack Underflow! Cannot pop from an empty stack"); bucket shakes. |
| 8 | **Peek into Empty Stack** | Click **Peek** on empty stack | Blocked; error message ("Cannot peek! Stack is empty, TOP = -1"). |
| 9 | **Change Maximum Capacity** | Set capacity to `10` | Bucket slots expand; capacity bar updates to `x / 10`; left index markers expand to `[0]` through `[9]`. |
| 10 | **Reduce Capacity Below Size** | Push 5 items, try setting capacity to `3` | Confirmation modal alerts user that capacity is smaller than current elements, offering safe resolution. |
| 11 | **Clear Stack** | Click **Clear Stack** | Confirmation dialog appears. On confirm, all elements are cleared and `TOP = -1`. |
| 12 | **Undo Operation** | Click **Undo** | Reverts the last push, pop, or clear operation back to its exact previous state. |
| 13 | **Dark / Light Mode** | Click the **Light/Dark Mode** button in header | Smooth color scheme transition with crisp high-contrast readability. |

---

## 🌐 5. Step-by-Step Deployment Guide (Public HTTPS Link)

To share your visualizer with classmates, teachers, or friends so they can open it on their phones or laptops without installing anything:

### Method 1: Deploy with Netlify Drop (Easiest - 60 seconds)
1. Open your browser and go to [app.netlify.com/drop](https://app.netlify.com/drop).
2. If prompted, create a free Netlify account or sign in with GitHub/Google.
3. Open your computer's file explorer to `C:\Users\harsh\.gemini\antigravity\scratch\stack-visualizer`.
4. Drag and drop the **`stack-visualizer`** folder directly into the Netlify Drop area in your browser.
5. In 5 seconds, Netlify generates a live, public HTTPS link (e.g. `https://stack-visualizer-demo.netlify.app`).
6. You can customize the subdomain name under **Site settings > Change site name**.

### Method 2: Deploy with GitHub Pages (Standard Developer Workflow)
1. Go to [github.com](https://github.com) and create a free account if you haven't already.
2. Click **New Repository**, name it `stack-visualizer`, set visibility to **Public**, and click **Create repository**.
3. Upload the files:
   - On the new repository page, click **uploading an existing file**.
   - Drag `index.html`, `style.css`, `script.js`, and `README.md` into GitHub.
   - Click **Commit changes**.
4. Enable GitHub Pages:
   - In your repository, click **Settings** (tab on the top right).
   - In the left sidebar under "Code and automation", click **Pages**.
   - Under **Build and deployment > Branch**, select `main` (or `master`) and folder `/ (root)`.
   - Click **Save**.
5. Within 1 minute, GitHub will display your live link:
   `https://<your-username>.github.io/stack-visualizer/`.
6. Share this link with anyone! It runs on all modern mobile phones, tablets, and computers.

---

## 🧠 6. How the Stack Data Structure is Implemented

### 1. Conceptual Principle: LIFO
A Stack operates on the **Last-In, First-Out** rule:
- The element added most recently is the first to be accessed or removed.
- Insertions and deletions only occur at one designated end: the **`TOP`**.

### 2. Zero-Based Array Implementation
In `script.js`, the stack is maintained as an array:
```javascript
this.items = []; // Index 0 is the base of the stack
this.maxSize = 7; // Fixed or user-configured upper bound
```

- When the stack is empty:
  $$\text{TOP} = -1, \quad \text{size} = 0$$
- When an element $x$ is pushed:
  $$\text{items}[\text{TOP} + 1] = x, \quad \text{TOP} = \text{size} - 1$$
- When an element is popped:
  $$\text{popped} = \text{items}[\text{TOP}], \quad \text{TOP} = \text{size} - 2$$

### 3. Big-O Complexity
- **`Push(x)`**: $\mathcal{O}(1)$ Constant Time — inserting at array tail.
- **`Pop()`**: $\mathcal{O}(1)$ Constant Time — removing from array tail.
- **`Peek()`**: $\mathcal{O}(1)$ Constant Time — direct index access at `items[TOP]`.
- **`isEmpty()` & `isFull()`**: $\mathcal{O}(1)$ Constant Time — length comparison.
- **Space Complexity**: $\mathcal{O}(N)$ where $N$ is the number of stored items.

---

## 🛡️ License
Open source and free for educational use.
