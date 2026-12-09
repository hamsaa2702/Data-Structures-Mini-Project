# Queue Visualizer

An interactive **FIFO (First In, First Out)** Queue visualizer supporting **Ordinary Queue**, **Circular Queue**, and **Priority Queue** modes.

## Features

- **Three Queue Modes**:
  - **Ordinary Linear Queue**: Track `FRONT` and `REAR` array indices with Overflow/Underflow checks
  - **Circular Queue**: Animated circular ring SVG/slot visualization showing `(rear + 1) % MAX` wrap-around
  - **Priority Queue**: Priority-ordered insertion and highest-priority dequeue
- **Synchronized C Code**: Highlights active C lines for `enqueue()`, `dequeue()`, `display()`, and overflow/underflow paths

## Screenshot

![Queue Visualizer](../screenshots/queue.png)

## Open Locally

Open [`index.html`](./index.html) directly in your browser or launch from the [central portal](../index.html).
