/**
 * ============================================================================
 * QUEUE VISUALIZER — DATA STRUCTURES LAB
 * Complete Vanilla JavaScript Implementation
 * Covers:
 *   1. Linear Queue (FIFO with standard pointers & False Overflow detection)
 *   2. Circular Queue (Modulo arithmetic & Wraparound with ring visualization)
 *   3. Ascending Priority Queue (Smallest value first, right-shift insertion)
 *   4. Descending Priority Queue (Largest value first, right-shift insertion)
 *   5. Adjustable Capacity (1-20) with element preservation & safety guard
 *   6. Step-by-Step Simulation Mode (Next Step, Play, Pause, Reset Sim)
 *   7. History Logging & Live Status Badges
 *   8. Interactive Quiz with Instant Explanations
 *   9. Light & Dark Mode Theming
 * ============================================================================
 */

'use strict';

/* ==========================================================================
   GLOBAL UTILITIES: TOAST NOTIFICATIONS
   ========================================================================== */
function showToast(message, type = 'info', duration = 3500) {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;

  const iconMap = {
    success: '✅',
    error: '⛔',
    warn: '⚠️',
    info: 'ℹ️'
  };

  toast.innerHTML = `<span>${iconMap[type] || 'ℹ️'}</span> <span>${message}</span>`;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(100%)';
    toast.style.transition = 'all 0.3s ease-out';
    setTimeout(() => toast.remove(), 300);
  }, duration);
}

/* ==========================================================================
   CLASS 1: LINEAR QUEUE (FIFO)
   Standard Array-Based Implementation
   ========================================================================== */
class LinearQueue {
  constructor(capacity = 5) {
    this.capacity = capacity;
    this.front = -1;
    this.rear = -1;
    this.array = new Array(capacity).fill(null);
    this.wasted = new Array(capacity).fill(false);
    this.history = [];
    this.lastAction = 'Queue Initialized';
    this.lastResult = 'SUCCESS';
    this.stepExplanation = `Linear Queue initialized with capacity ${capacity}. FRONT = -1, REAR = -1.`;
  }

  isFull() {
    return this.rear === this.capacity - 1;
  }

  isEmpty() {
    return this.front === -1 || this.front > this.rear;
  }

  getOccupiedCount() {
    if (this.isEmpty()) return 0;
    return this.rear - this.front + 1;
  }

  enqueue(val) {
    const fBefore = this.front;
    const rBefore = this.rear;

    // Check Overflow condition
    if (this.isFull()) {
      const isFalseOverflow = this.front > 0;
      this.lastAction = `Enqueue(${val})`;
      this.lastResult = 'OVERFLOW';
      this.stepExplanation = isFalseOverflow
        ? `FALSE OVERFLOW! REAR has reached index ${this.capacity - 1}, but indices 0 to ${this.front - 1} are empty! Linear queues cannot reuse freed slots.`
        : `OVERFLOW! Linear Queue is completely full. REAR = ${this.rear}. Element ${val} rejected.`;
      
      this.recordHistory('ENQUEUE', val, null, fBefore, this.front, rBefore, this.rear, 'OVERFLOW');
      return { success: false, status: 'OVERFLOW', isFalseOverflow };
    }

    if (this.front === -1) {
      this.front = 0;
      this.rear = 0;
      this.array[0] = val;
      this.stepExplanation = `First element inserted: FRONT set to 0, REAR set to 0. Inserted "${val}" at index 0.`;
    } else {
      this.rear++;
      this.array[this.rear] = val;
      this.stepExplanation = `REAR incremented to ${this.rear}. Inserted "${val}" at array[${this.rear}].`;
    }

    this.lastAction = `Enqueue(${val})`;
    this.lastResult = 'SUCCESS';
    this.recordHistory('ENQUEUE', val, null, fBefore, this.front, rBefore, this.rear, 'SUCCESS');
    return { success: true, status: 'SUCCESS', targetIndex: this.rear };
  }

  dequeue() {
    const fBefore = this.front;
    const rBefore = this.rear;

    if (this.isEmpty()) {
      this.lastAction = 'Dequeue()';
      this.lastResult = 'UNDERFLOW';
      this.stepExplanation = 'UNDERFLOW! Cannot dequeue from an empty Linear Queue.';
      this.recordHistory('DEQUEUE', null, null, fBefore, this.front, rBefore, this.rear, 'UNDERFLOW');
      return { success: false, status: 'UNDERFLOW' };
    }

    const removedVal = this.array[this.front];
    const removedIdx = this.front;
    this.array[this.front] = null;
    this.wasted[this.front] = true; // Mark as dequeued / wasted

    if (this.front === this.rear) {
      // Last element dequeued -> reset pointers
      this.front = -1;
      this.rear = -1;
      this.stepExplanation = `Dequeued "${removedVal}" from index ${removedIdx}. That was the last item; FRONT and REAR reset to -1.`;
    } else {
      this.front++;
      this.stepExplanation = `Dequeued "${removedVal}" from index ${removedIdx}. FRONT advanced to ${this.front}. Slot ${removedIdx} cannot be reused.`;
    }

    this.lastAction = `Dequeue()`;
    this.lastResult = 'SUCCESS';
    this.recordHistory('DEQUEUE', null, removedVal, fBefore, this.front, rBefore, this.rear, 'SUCCESS');
    return { success: true, status: 'SUCCESS', removedVal, removedIdx };
  }

  peek() {
    if (this.isEmpty()) {
      this.stepExplanation = 'PEEK UNDERFLOW: Cannot peek into an empty queue.';
      return { success: false, status: 'UNDERFLOW' };
    }
    const val = this.array[this.front];
    this.stepExplanation = `PEEK: Front element is "${val}" at index ${this.front}. Pointers remain unchanged.`;
    this.recordHistory('PEEK', null, val, this.front, this.front, this.rear, this.rear, 'PEEK');
    return { success: true, status: 'SUCCESS', val, index: this.front };
  }

  clear() {
    this.front = -1;
    this.rear = -1;
    this.array = new Array(this.capacity).fill(null);
    this.wasted = new Array(this.capacity).fill(false);
    this.stepExplanation = `Queue cleared. Array reset to capacity ${this.capacity}. Both FRONT and REAR are -1.`;
    this.recordHistory('CLEAR', null, null, -1, -1, -1, -1, 'CLEARED');
  }

  reset() {
    this.capacity = 5;
    this.clear();
    this.history = [];
    this.stepExplanation = 'Linear Queue restored to default state (Capacity: 5, Empty).';
  }

  setCapacity(newCap) {
    newCap = parseInt(newCap, 10);
    if (isNaN(newCap) || newCap < 1 || newCap > 20) {
      return { success: false, message: 'Capacity must be between 1 and 20.' };
    }

    const occupied = this.getOccupiedCount();
    if (newCap < occupied) {
      return {
        success: false,
        message: `Cannot reduce capacity to ${newCap}: the queue currently holds ${occupied} elements. Please clear or dequeue elements first.`
      };
    }

    // Reallocate and preserve elements
    const newArray = new Array(newCap).fill(null);
    const newWasted = new Array(newCap).fill(false);

    if (!this.isEmpty()) {
      let writeIdx = 0;
      for (let i = this.front; i <= this.rear; i++) {
        newArray[writeIdx] = this.array[i];
        writeIdx++;
      }
      this.front = 0;
      this.rear = occupied - 1;
    } else {
      this.front = -1;
      this.rear = -1;
    }

    this.capacity = newCap;
    this.array = newArray;
    this.wasted = newWasted;
    this.stepExplanation = `Capacity updated to ${newCap}. Preserved ${occupied} existing element(s).`;
    return { success: true, capacity: newCap };
  }

  recordHistory(action, inputVal, removedVal, fBefore, fAfter, rBefore, rAfter, result) {
    this.history.unshift({
      id: this.history.length + 1,
      action,
      inputVal: inputVal !== null ? inputVal : '—',
      removedVal: removedVal !== null ? removedVal : '—',
      frontTransition: `${fBefore} ➔ ${fAfter}`,
      rearTransition: `${rBefore} ➔ ${rAfter}`,
      result
    });
  }
}

/* ==========================================================================
   CLASS 2: CIRCULAR QUEUE
   Modulo Arithmetic Wraparound Implementation
   ========================================================================== */
class CircularQueue {
  constructor(capacity = 5) {
    this.capacity = capacity;
    this.front = -1;
    this.rear = -1;
    this.array = new Array(capacity).fill(null);
    this.history = [];
    this.lastAction = 'Circular Queue Initialized';
    this.lastResult = 'SUCCESS';
    this.stepExplanation = `Circular Queue initialized with capacity ${capacity}. Pointers FRONT = -1, REAR = -1.`;
  }

  isFull() {
    if (this.front === -1) return false;
    return (this.rear + 1) % this.capacity === this.front;
  }

  isEmpty() {
    return this.front === -1;
  }

  getOccupiedCount() {
    if (this.isEmpty()) return 0;
    if (this.rear >= this.front) {
      return this.rear - this.front + 1;
    }
    return this.capacity - this.front + this.rear + 1;
  }

  enqueue(val) {
    const fBefore = this.front;
    const rBefore = this.rear;

    if (this.isFull()) {
      this.lastAction = `Enqueue(${val})`;
      this.lastResult = 'OVERFLOW';
      this.stepExplanation = `OVERFLOW! (rear + 1) % capacity = (${this.rear} + 1) % ${this.capacity} = ${this.front} == FRONT! Insertion rejected.`;
      this.recordHistory('ENQUEUE', val, null, fBefore, this.front, rBefore, this.rear, 'OVERFLOW');
      return { success: false, status: 'OVERFLOW' };
    }

    if (this.front === -1) {
      this.front = 0;
      this.rear = 0;
      this.array[0] = val;
      this.stepExplanation = `First element inserted: FRONT set to 0, REAR set to 0. array[0] = "${val}".`;
    } else {
      this.rear = (this.rear + 1) % this.capacity;
      this.array[this.rear] = val;
      this.stepExplanation = `REAR updated to (${rBefore} + 1) % ${this.capacity} = ${this.rear}. Inserted "${val}" at array[${this.rear}].`;
    }

    this.lastAction = `Enqueue(${val})`;
    this.lastResult = 'SUCCESS';
    this.recordHistory('ENQUEUE', val, null, fBefore, this.front, rBefore, this.rear, 'SUCCESS');
    return { success: true, status: 'SUCCESS', targetIndex: this.rear };
  }

  dequeue() {
    const fBefore = this.front;
    const rBefore = this.rear;

    if (this.isEmpty()) {
      this.lastAction = 'Dequeue()';
      this.lastResult = 'UNDERFLOW';
      this.stepExplanation = 'UNDERFLOW! Cannot dequeue from an empty Circular Queue.';
      this.recordHistory('DEQUEUE', null, null, fBefore, this.front, rBefore, this.rear, 'UNDERFLOW');
      return { success: false, status: 'UNDERFLOW' };
    }

    const removedVal = this.array[this.front];
    const removedIdx = this.front;
    this.array[this.front] = null;

    if (this.front === this.rear) {
      this.front = -1;
      this.rear = -1;
      this.stepExplanation = `Dequeued "${removedVal}" from index ${removedIdx}. Last element removed; FRONT and REAR reset to -1.`;
    } else {
      this.front = (this.front + 1) % this.capacity;
      this.stepExplanation = `Dequeued "${removedVal}" from index ${removedIdx}. FRONT advanced to (${fBefore} + 1) % ${this.capacity} = ${this.front}. Slot ${removedIdx} is now free for wraparound reuse!`;
    }

    this.lastAction = 'Dequeue()';
    this.lastResult = 'SUCCESS';
    this.recordHistory('DEQUEUE', null, removedVal, fBefore, this.front, rBefore, this.rear, 'SUCCESS');
    return { success: true, status: 'SUCCESS', removedVal, removedIdx };
  }

  peek() {
    if (this.isEmpty()) {
      this.stepExplanation = 'PEEK UNDERFLOW: Cannot peek into an empty Circular Queue.';
      return { success: false, status: 'UNDERFLOW' };
    }
    const val = this.array[this.front];
    this.stepExplanation = `PEEK: Front element is "${val}" at index ${this.front}. Pointers unchanged.`;
    this.recordHistory('PEEK', null, val, this.front, this.front, this.rear, this.rear, 'PEEK');
    return { success: true, status: 'SUCCESS', val, index: this.front };
  }

  clear() {
    this.front = -1;
    this.rear = -1;
    this.array = new Array(this.capacity).fill(null);
    this.stepExplanation = `Circular Queue cleared. Capacity: ${this.capacity}. Pointers reset to -1.`;
    this.recordHistory('CLEAR', null, null, -1, -1, -1, -1, 'CLEARED');
  }

  reset() {
    this.capacity = 5;
    this.clear();
    this.history = [];
    this.stepExplanation = 'Circular Queue restored to default state (Capacity: 5, Empty).';
  }

  setCapacity(newCap) {
    newCap = parseInt(newCap, 10);
    if (isNaN(newCap) || newCap < 1 || newCap > 20) {
      return { success: false, message: 'Capacity must be between 1 and 20.' };
    }

    const occupied = this.getOccupiedCount();
    if (newCap < occupied) {
      return {
        success: false,
        message: `Cannot reduce capacity to ${newCap}: the queue currently holds ${occupied} elements. Please clear or dequeue elements first.`
      };
    }

    // Unroll existing circular elements into index 0..occupied-1
    const newArray = new Array(newCap).fill(null);
    if (!this.isEmpty()) {
      let readIdx = this.front;
      for (let i = 0; i < occupied; i++) {
        newArray[i] = this.array[readIdx];
        readIdx = (readIdx + 1) % this.capacity;
      }
      this.front = 0;
      this.rear = occupied - 1;
    } else {
      this.front = -1;
      this.rear = -1;
    }

    this.capacity = newCap;
    this.array = newArray;
    this.stepExplanation = `Capacity updated to ${newCap}. Preserved ${occupied} element(s) with clean pointer realignment.`;
    return { success: true, capacity: newCap };
  }

  recordHistory(action, inputVal, removedVal, fBefore, fAfter, rBefore, rAfter, result) {
    this.history.unshift({
      id: this.history.length + 1,
      action,
      inputVal: inputVal !== null ? inputVal : '—',
      removedVal: removedVal !== null ? removedVal : '—',
      frontTransition: `${fBefore} ➔ ${fAfter}`,
      rearTransition: `${rBefore} ➔ ${rAfter}`,
      result
    });
  }
}

/* ==========================================================================
   CLASS 3: ASCENDING PRIORITY QUEUE
   Array-Based Shifting Implementation (Smallest Value at FRONT)
   ========================================================================== */
class AscendingPriorityQueue {
  constructor(capacity = 5) {
    this.capacity = capacity;
    this.front = -1;
    this.rear = -1;
    this.array = new Array(capacity).fill(null);
    this.history = [];
    this.stepExplanation = `Ascending Priority Queue initialized (Capacity: ${capacity}). Smallest element will be removed first.`;
  }

  isFull() {
    return this.rear === this.capacity - 1;
  }

  isEmpty() {
    return this.rear === -1;
  }

  getOccupiedCount() {
    return this.isEmpty() ? 0 : this.rear + 1;
  }

  enqueue(val) {
    const fBefore = this.front;
    const rBefore = this.rear;

    if (this.isFull()) {
      this.stepExplanation = `OVERFLOW! Ascending Priority Queue is full (REAR = ${this.rear}). Cannot insert "${val}".`;
      this.recordHistory('ENQUEUE', val, null, fBefore, this.front, rBefore, this.rear, 'OVERFLOW');
      return { success: false, status: 'OVERFLOW' };
    }

    val = Number(val);

    if (this.isEmpty()) {
      this.front = 0;
      this.rear = 0;
      this.array[0] = val;
      this.stepExplanation = `First element inserted: FRONT = 0, REAR = 0. array[0] = ${val}.`;
      this.recordHistory('ENQUEUE', val, null, fBefore, 0, rBefore, 0, 'SUCCESS');
      return { success: true, status: 'SUCCESS', targetIndex: 0 };
    }

    // In-place right-shift to keep array sorted ascending
    let i = this.rear;
    let shiftCount = 0;
    while (i >= 0 && this.array[i] > val) {
      this.array[i + 1] = this.array[i];
      i--;
      shiftCount++;
    }
    const insertIdx = i + 1;
    this.array[insertIdx] = val;
    this.rear++;
    this.front = 0;

    this.stepExplanation = shiftCount > 0
      ? `Shifted ${shiftCount} larger element(s) right. Inserted "${val}" at sorted index ${insertIdx}. REAR advanced to ${this.rear}.`
      : `Appended "${val}" at REAR (index ${insertIdx}) since it is >= all existing elements.`;

    this.recordHistory('ENQUEUE', val, null, fBefore, 0, rBefore, this.rear, 'SUCCESS');
    return { success: true, status: 'SUCCESS', targetIndex: insertIdx };
  }

  dequeue() {
    const fBefore = this.front;
    const rBefore = this.rear;

    if (this.isEmpty()) {
      this.stepExplanation = 'UNDERFLOW! Cannot dequeue from an empty Ascending Priority Queue.';
      this.recordHistory('DEQUEUE', null, null, fBefore, this.front, rBefore, this.rear, 'UNDERFLOW');
      return { success: false, status: 'UNDERFLOW' };
    }

    const removedVal = this.array[0]; // Smallest element is at FRONT = 0

    // Shift all remaining elements left
    for (let i = 0; i < this.rear; i++) {
      this.array[i] = this.array[i + 1];
    }
    this.array[this.rear] = null;
    this.rear--;

    if (this.rear === -1) {
      this.front = -1;
      this.stepExplanation = `Dequeued smallest element "${removedVal}" from FRONT (index 0). Queue is now empty (FRONT = -1, REAR = -1).`;
    } else {
      this.front = 0;
      this.stepExplanation = `Dequeued smallest element "${removedVal}" from FRONT (index 0). Remaining elements shifted left. New smallest element is "${this.array[0]}".`;
    }

    this.recordHistory('DEQUEUE', null, removedVal, fBefore, this.front, rBefore, this.rear, 'SUCCESS');
    return { success: true, status: 'SUCCESS', removedVal, removedIdx: 0 };
  }

  peek() {
    if (this.isEmpty()) {
      this.stepExplanation = 'PEEK UNDERFLOW: Cannot peek into empty queue.';
      return { success: false, status: 'UNDERFLOW' };
    }
    const val = this.array[0];
    this.stepExplanation = `PEEK: Smallest element at FRONT is "${val}" (index 0).`;
    this.recordHistory('PEEK', null, val, 0, 0, this.rear, this.rear, 'PEEK');
    return { success: true, status: 'SUCCESS', val, index: 0 };
  }

  clear() {
    this.front = -1;
    this.rear = -1;
    this.array = new Array(this.capacity).fill(null);
    this.stepExplanation = `Ascending Priority Queue cleared. Both FRONT and REAR are -1.`;
    this.recordHistory('CLEAR', null, null, -1, -1, -1, -1, 'CLEARED');
  }

  reset() {
    this.capacity = 5;
    this.clear();
    this.history = [];
    this.stepExplanation = 'Ascending Priority Queue restored to default state (Capacity: 5, Empty).';
  }

  setCapacity(newCap) {
    newCap = parseInt(newCap, 10);
    if (isNaN(newCap) || newCap < 1 || newCap > 20) {
      return { success: false, message: 'Capacity must be between 1 and 20.' };
    }

    const occupied = this.getOccupiedCount();
    if (newCap < occupied) {
      return {
        success: false,
        message: `Cannot reduce capacity to ${newCap}: the queue currently holds ${occupied} elements. Please clear or dequeue elements first.`
      };
    }

    const newArray = new Array(newCap).fill(null);
    for (let i = 0; i < occupied; i++) {
      newArray[i] = this.array[i];
    }

    this.capacity = newCap;
    this.array = newArray;
    this.stepExplanation = `Capacity updated to ${newCap}. Preserved sorted elements.`;
    return { success: true, capacity: newCap };
  }

  recordHistory(action, inputVal, removedVal, fBefore, fAfter, rBefore, rAfter, result) {
    this.history.unshift({
      id: this.history.length + 1,
      action,
      inputVal: inputVal !== null ? inputVal : '—',
      removedVal: removedVal !== null ? removedVal : '—',
      frontTransition: `${fBefore} ➔ ${fAfter}`,
      rearTransition: `${rBefore} ➔ ${rAfter}`,
      result
    });
  }
}

/* ==========================================================================
   CLASS 4: DESCENDING PRIORITY QUEUE
   Array-Based Shifting Implementation (Largest Value at FRONT)
   ========================================================================== */
class DescendingPriorityQueue {
  constructor(capacity = 5) {
    this.capacity = capacity;
    this.front = -1;
    this.rear = -1;
    this.array = new Array(capacity).fill(null);
    this.history = [];
    this.stepExplanation = `Descending Priority Queue initialized (Capacity: ${capacity}). Largest element will be removed first.`;
  }

  isFull() {
    return this.rear === this.capacity - 1;
  }

  isEmpty() {
    return this.rear === -1;
  }

  getOccupiedCount() {
    return this.isEmpty() ? 0 : this.rear + 1;
  }

  enqueue(val) {
    const fBefore = this.front;
    const rBefore = this.rear;

    if (this.isFull()) {
      this.stepExplanation = `OVERFLOW! Descending Priority Queue is full (REAR = ${this.rear}). Cannot insert "${val}".`;
      this.recordHistory('ENQUEUE', val, null, fBefore, this.front, rBefore, this.rear, 'OVERFLOW');
      return { success: false, status: 'OVERFLOW' };
    }

    val = Number(val);

    if (this.isEmpty()) {
      this.front = 0;
      this.rear = 0;
      this.array[0] = val;
      this.stepExplanation = `First element inserted: FRONT = 0, REAR = 0. array[0] = ${val}.`;
      this.recordHistory('ENQUEUE', val, null, fBefore, 0, rBefore, 0, 'SUCCESS');
      return { success: true, status: 'SUCCESS', targetIndex: 0 };
    }

    // In-place right-shift to keep array sorted descending
    let i = this.rear;
    let shiftCount = 0;
    while (i >= 0 && this.array[i] < val) {
      this.array[i + 1] = this.array[i];
      i--;
      shiftCount++;
    }
    const insertIdx = i + 1;
    this.array[insertIdx] = val;
    this.rear++;
    this.front = 0;

    this.stepExplanation = shiftCount > 0
      ? `Shifted ${shiftCount} smaller element(s) right. Inserted "${val}" at sorted index ${insertIdx}. REAR advanced to ${this.rear}.`
      : `Appended "${val}" at REAR (index ${insertIdx}) since it is <= all existing elements.`;

    this.recordHistory('ENQUEUE', val, null, fBefore, 0, rBefore, this.rear, 'SUCCESS');
    return { success: true, status: 'SUCCESS', targetIndex: insertIdx };
  }

  dequeue() {
    const fBefore = this.front;
    const rBefore = this.rear;

    if (this.isEmpty()) {
      this.stepExplanation = 'UNDERFLOW! Cannot dequeue from an empty Descending Priority Queue.';
      this.recordHistory('DEQUEUE', null, null, fBefore, this.front, rBefore, this.rear, 'UNDERFLOW');
      return { success: false, status: 'UNDERFLOW' };
    }

    const removedVal = this.array[0]; // Largest element is at FRONT = 0

    // Shift remaining elements left
    for (let i = 0; i < this.rear; i++) {
      this.array[i] = this.array[i + 1];
    }
    this.array[this.rear] = null;
    this.rear--;

    if (this.rear === -1) {
      this.front = -1;
      this.stepExplanation = `Dequeued largest element "${removedVal}" from FRONT (index 0). Queue is now empty (FRONT = -1, REAR = -1).`;
    } else {
      this.front = 0;
      this.stepExplanation = `Dequeued largest element "${removedVal}" from FRONT (index 0). Remaining elements shifted left. New largest element is "${this.array[0]}".`;
    }

    this.recordHistory('DEQUEUE', null, removedVal, fBefore, this.front, rBefore, this.rear, 'SUCCESS');
    return { success: true, status: 'SUCCESS', removedVal, removedIdx: 0 };
  }

  peek() {
    if (this.isEmpty()) {
      this.stepExplanation = 'PEEK UNDERFLOW: Cannot peek into empty queue.';
      return { success: false, status: 'UNDERFLOW' };
    }
    const val = this.array[0];
    this.stepExplanation = `PEEK: Largest element at FRONT is "${val}" (index 0).`;
    this.recordHistory('PEEK', null, val, 0, 0, this.rear, this.rear, 'PEEK');
    return { success: true, status: 'SUCCESS', val, index: 0 };
  }

  clear() {
    this.front = -1;
    this.rear = -1;
    this.array = new Array(this.capacity).fill(null);
    this.stepExplanation = `Descending Priority Queue cleared. Both FRONT and REAR are -1.`;
    this.recordHistory('CLEAR', null, null, -1, -1, -1, -1, 'CLEARED');
  }

  reset() {
    this.capacity = 5;
    this.clear();
    this.history = [];
    this.stepExplanation = 'Descending Priority Queue restored to default state (Capacity: 5, Empty).';
  }

  setCapacity(newCap) {
    newCap = parseInt(newCap, 10);
    if (isNaN(newCap) || newCap < 1 || newCap > 20) {
      return { success: false, message: 'Capacity must be between 1 and 20.' };
    }

    const occupied = this.getOccupiedCount();
    if (newCap < occupied) {
      return {
        success: false,
        message: `Cannot reduce capacity to ${newCap}: the queue currently holds ${occupied} elements. Please clear or dequeue elements first.`
      };
    }

    const newArray = new Array(newCap).fill(null);
    for (let i = 0; i < occupied; i++) {
      newArray[i] = this.array[i];
    }

    this.capacity = newCap;
    this.array = newArray;
    this.stepExplanation = `Capacity updated to ${newCap}. Preserved sorted elements.`;
    return { success: true, capacity: newCap };
  }

  recordHistory(action, inputVal, removedVal, fBefore, fAfter, rBefore, rAfter, result) {
    this.history.unshift({
      id: this.history.length + 1,
      action,
      inputVal: inputVal !== null ? inputVal : '—',
      removedVal: removedVal !== null ? removedVal : '—',
      frontTransition: `${fBefore} ➔ ${fAfter}`,
      rearTransition: `${rBefore} ➔ ${rAfter}`,
      result
    });
  }
}

/* ==========================================================================
   SIMULATION ENGINE (STEP MODE CONTROLLER)
   Supports Step-by-Step execution with Next Step, Play, Pause, Reset
   ========================================================================== */
class SimulationEngine {
  constructor(renderCallback) {
    this.renderCallback = renderCallback;
    this.steps = [];
    this.currentStepIdx = 0;
    this.isPlaying = false;
    this.timerId = null;
    this.speedMs = 900;
  }

  loadSteps(stepsArray) {
    this.stopAutoPlay();
    this.steps = stepsArray;
    this.currentStepIdx = 0;
  }

  hasNext() {
    return this.currentStepIdx < this.steps.length;
  }

  next() {
    if (!this.hasNext()) {
      this.stopAutoPlay();
      return null;
    }
    const step = this.steps[this.currentStepIdx];
    step.action();
    this.currentStepIdx++;
    this.renderCallback(step, this.currentStepIdx, this.steps.length);
    if (!this.hasNext()) {
      this.stopAutoPlay();
    }
    return step;
  }

  play() {
    if (this.isPlaying) return;
    this.isPlaying = true;
    this.timerId = setInterval(() => {
      if (this.hasNext()) {
        this.next();
      } else {
        this.stopAutoPlay();
      }
    }, this.speedMs);
  }

  pause() {
    this.stopAutoPlay();
  }

  stopAutoPlay() {
    this.isPlaying = false;
    if (this.timerId) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
  }

  reset() {
    this.stopAutoPlay();
    this.steps = [];
    this.currentStepIdx = 0;
  }
}

/* ==========================================================================
   MAIN UI CONTROLLER & RENDERING LOGIC
   ========================================================================== */
const App = {
  // Instances
  linear: new LinearQueue(5),
  circular: new CircularQueue(5),
  pqAsc: new AscendingPriorityQueue(5),
  pqDesc: new DescendingPriorityQueue(5),

  // Simulation engines for each section
  simEngines: {
    linear: null,
    circular: null,
    pqAsc: null,
    pqDesc: null
  },

  // Active Tab
  activeTab: 'tab-linear',

  init() {
    this.initTheme();
    this.initTabNavigation();
    this.initSimulationEngines();
    this.bindEventsLinear();
    this.bindEventsCircular();
    this.bindEventsPqAsc();
    this.bindEventsPqDesc();
    this.initQuiz();

    // Initial render of all tabs
    this.renderLinear();
    this.renderCircular();
    this.renderPqAsc();
    this.renderPqDesc();

    // Bind Quick Chips and Presets universally
    this.bindGlobalChips();
  },

  /* ------------------------------------------------------------------------
     Theme Management (Light / Dark)
     ------------------------------------------------------------------------ */
  initTheme() {
    const themeBtn = document.getElementById('theme-toggle-btn');
    const themeIcon = document.getElementById('theme-icon');
    const savedTheme = localStorage.getItem('queue_visualizer_theme') || 'light';

    document.documentElement.setAttribute('data-theme', savedTheme);
    themeIcon.textContent = savedTheme === 'dark' ? '☀️' : '🌙';

    themeBtn.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme');
      const next = current === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      themeIcon.textContent = next === 'dark' ? '☀️' : '🌙';
      localStorage.setItem('queue_visualizer_theme', next);
      this.renderCircularSvg();
    });
  },

  /* ------------------------------------------------------------------------
     Tab Navigation
     ------------------------------------------------------------------------ */
  initTabNavigation() {
    const navButtons = document.querySelectorAll('.queue-nav-btn');
    navButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        const targetTabId = btn.getAttribute('data-tab');
        if (!targetTabId) return;

        navButtons.forEach(b => {
          b.classList.remove('active');
          b.setAttribute('aria-selected', 'false');
        });
        btn.classList.add('active');
        btn.setAttribute('aria-selected', 'true');

        const tabPanels = document.querySelectorAll('.content-tab-panel');
        tabPanels.forEach(panel => {
          if (panel.id === targetTabId) {
            panel.classList.add('active');
          } else {
            panel.classList.remove('active');
          }
        });

        this.activeTab = targetTabId;
        window.scrollTo({ top: 0, behavior: 'smooth' });

        if (targetTabId === 'tab-circular') {
          this.renderCircularSvg();
          this.renderCircularWraparoundArc();
        }
      });
    });

    document.querySelectorAll('.switch-to-circular-action').forEach(el => {
      el.addEventListener('click', () => {
        const circBtn = document.querySelector('.queue-nav-btn[data-tab="tab-circular"]');
        if (circBtn) circBtn.click();
      });
    });
  },

  /* ------------------------------------------------------------------------
     Simulation Engines Initialization
     ------------------------------------------------------------------------ */
  initSimulationEngines() {
    this.simEngines.linear = new SimulationEngine((step, current, total) => {
      this.renderLinear();
      this.updateSimBanner('lq', step.description, current, total);
    });

    this.simEngines.circular = new SimulationEngine((step, current, total) => {
      this.renderCircular();
      this.updateSimBanner('cq', step.description, current, total);
    });

    this.simEngines.pqAsc = new SimulationEngine((step, current, total) => {
      this.renderPqAsc();
      this.updateSimBanner('pq-asc', step.description, current, total);
    });

    this.simEngines.pqDesc = new SimulationEngine((step, current, total) => {
      this.renderPqDesc();
      this.updateSimBanner('pq-desc', step.description, current, total);
    });
  },

  updateSimBanner(prefix, desc, current, total) {
    const badge = document.getElementById(`${prefix}-sim-step-badge`);
    const text = document.getElementById(`${prefix}-sim-step-desc`);
    const nextBtn = document.getElementById(`${prefix}-sim-next-btn`);
    const playBtn = document.getElementById(`${prefix}-sim-play-btn`);

    if (badge) badge.textContent = `Step ${current}/${total}`;
    if (text) text.textContent = desc;

    if (current >= total) {
      if (nextBtn) nextBtn.disabled = true;
      if (playBtn) playBtn.disabled = true;
      showToast('Simulation complete!', 'success');
    }
  },

  /* ------------------------------------------------------------------------
     Global Quick Chips & Presets Binder
     ------------------------------------------------------------------------ */
  bindGlobalChips() {
    document.querySelectorAll('.val-chip').forEach(chip => {
      chip.addEventListener('click', () => {
        const targetId = chip.getAttribute('data-target');
        const val = chip.getAttribute('data-val');
        const input = document.getElementById(targetId);
        if (input) {
          input.value = val;
          input.focus();
        }
      });
    });

    document.querySelectorAll('.preset-chip').forEach(chip => {
      chip.addEventListener('click', () => {
        const targetId = chip.getAttribute('data-target');
        const applyId = chip.getAttribute('data-apply');
        const val = chip.getAttribute('data-val');
        const input = document.getElementById(targetId);
        if (input) {
          input.value = val;
          const applyBtn = document.getElementById(applyId);
          if (applyBtn) applyBtn.click();
        }
      });
    });
  },

  /* ========================================================================
     TAB 1: LINEAR QUEUE BINDINGS & RENDERING
     ======================================================================== */
  bindEventsLinear() {
    const valInput = document.getElementById('lq-val-input');
    const enqueueBtn = document.getElementById('lq-enqueue-btn');
    const dequeueBtn = document.getElementById('lq-dequeue-btn');
    const peekBtn = document.getElementById('lq-peek-btn');
    const clearBtn = document.getElementById('lq-clear-btn');
    const resetBtn = document.getElementById('lq-reset-btn');
    const applyCapBtn = document.getElementById('lq-apply-capacity-btn');
    const capInput = document.getElementById('lq-capacity-input');
    const clearHistBtn = document.getElementById('lq-clear-history-btn');
    const falseOverflowBtn = document.getElementById('lq-demo-false-overflow-btn');

    const toggle = document.getElementById('lq-step-mode-toggle');
    const nextBtn = document.getElementById('lq-sim-next-btn');
    const playBtn = document.getElementById('lq-sim-play-btn');
    const pauseBtn = document.getElementById('lq-sim-pause-btn');
    const resetSimBtn = document.getElementById('lq-sim-reset-btn');
    const activeBox = document.getElementById('lq-sim-active-box');

    toggle.addEventListener('change', () => {
      activeBox.classList.toggle('show', toggle.checked);
      if (!toggle.checked) {
        this.simEngines.linear.reset();
        nextBtn.disabled = true;
        playBtn.disabled = true;
        pauseBtn.disabled = true;
        resetSimBtn.disabled = true;
      }
    });

    nextBtn.addEventListener('click', () => this.simEngines.linear.next());
    playBtn.addEventListener('click', () => this.simEngines.linear.play());
    pauseBtn.addEventListener('click', () => this.simEngines.linear.pause());
    resetSimBtn.addEventListener('click', () => {
      this.simEngines.linear.reset();
      this.renderLinear();
      nextBtn.disabled = true;
      playBtn.disabled = true;
      pauseBtn.disabled = true;
      resetSimBtn.disabled = true;
    });

    const doEnqueue = () => {
      const val = valInput.value.trim();
      if (!val) {
        showToast('Please enter an element value to enqueue.', 'warn');
        valInput.focus();
        return;
      }

      if (toggle.checked) {
        const targetIdx = this.linear.front === -1 ? 0 : this.linear.rear + 1;
        const steps = [
          {
            description: `Step 1: Check overflow condition: rear == capacity - 1 (${this.linear.rear} == ${this.linear.capacity - 1}).`,
            action: () => {}
          },
          {
            description: `Step 2: Calculate pointer target index: ${this.linear.front === -1 ? 'first insertion (FRONT=0, REAR=0)' : `REAR = ${targetIdx}`}.`,
            action: () => {}
          },
          {
            description: `Step 3: Insert element "${val}" at array[${targetIdx}] and update pointers.`,
            action: () => {
              const res = this.linear.enqueue(val);
              if (res.success) {
                showToast(`Enqueued ${val} at index ${res.targetIndex}`, 'success');
              } else {
                showToast(res.isFalseOverflow ? 'False Overflow detected!' : 'Queue Overflow!', 'error');
              }
            }
          }
        ];
        this.simEngines.linear.loadSteps(steps);
        nextBtn.disabled = false;
        playBtn.disabled = false;
        pauseBtn.disabled = false;
        resetSimBtn.disabled = false;
        this.simEngines.linear.next();
      } else {
        const res = this.linear.enqueue(val);
        this.renderLinear();
        if (res.success) {
          showToast(`Enqueued ${val} at index ${res.targetIndex}`, 'success');
          this.flashCell('lq', res.targetIndex, 'anim-insert');
        } else {
          showToast(res.isFalseOverflow ? 'False Overflow detected!' : 'Queue Overflow!', 'error');
        }
      }
      valInput.value = '';
    };

    enqueueBtn.addEventListener('click', doEnqueue);
    valInput.addEventListener('keydown', e => { if (e.key === 'Enter') doEnqueue(); });

    dequeueBtn.addEventListener('click', () => {
      if (toggle.checked) {
        const steps = [
          {
            description: `Step 1: Check underflow condition: front == -1 (${this.linear.front} == -1).`,
            action: () => {}
          },
          {
            description: `Step 2: Read element from array[${this.linear.front}] and advance FRONT pointer.`,
            action: () => {
              const res = this.linear.dequeue();
              if (res.success) {
                showToast(`Dequeued "${res.removedVal}" from index ${res.removedIdx}`, 'info');
              } else {
                showToast('Queue Underflow!', 'error');
              }
            }
          }
        ];
        this.simEngines.linear.loadSteps(steps);
        nextBtn.disabled = false;
        playBtn.disabled = false;
        pauseBtn.disabled = false;
        resetSimBtn.disabled = false;
        this.simEngines.linear.next();
      } else {
        const res = this.linear.dequeue();
        this.renderLinear();
        if (res.success) {
          showToast(`Dequeued "${res.removedVal}" from index ${res.removedIdx}`, 'info');
          this.flashCell('lq', res.removedIdx, 'anim-remove');
        } else {
          showToast('Queue Underflow: cannot dequeue from empty queue.', 'error');
        }
      }
    });

    peekBtn.addEventListener('click', () => {
      const res = this.linear.peek();
      this.renderLinear();
      if (res.success) {
        showToast(`Front element is "${res.val}" at index ${res.index}`, 'info');
        this.flashCell('lq', res.index, 'anim-peek');
      } else {
        showToast('Queue is empty! Nothing to peek.', 'warn');
      }
    });

    clearBtn.addEventListener('click', () => {
      this.linear.clear();
      this.renderLinear();
      showToast('Linear Queue cleared.', 'info');
    });

    resetBtn.addEventListener('click', () => {
      this.linear.reset();
      capInput.value = 5;
      this.renderLinear();
      showToast('Linear Queue reset to default.', 'info');
    });

    applyCapBtn.addEventListener('click', () => {
      const newCap = capInput.value;
      const res = this.linear.setCapacity(newCap);
      if (res.success) {
        showToast(`Linear Queue capacity set to ${res.capacity}`, 'success');
        this.renderLinear();
      } else {
        showToast(res.message, 'warn', 5000);
      }
    });

    clearHistBtn.addEventListener('click', () => {
      this.linear.history = [];
      this.renderLinear();
    });

    falseOverflowBtn.addEventListener('click', () => {
      this.linear.clear();
      this.linear.setCapacity(5);
      capInput.value = 5;
      this.linear.enqueue(10);
      this.linear.enqueue(20);
      this.linear.enqueue(30);
      this.linear.dequeue();
      this.linear.dequeue();
      this.linear.enqueue(40);
      this.linear.enqueue(50);
      this.renderLinear();
      showToast('Demo Loaded: Queue is at index 4, but slots 0 and 1 are empty! Try to Enqueue now.', 'warn', 6000);
    });
  },

  renderLinear() {
    const q = this.linear;
    this.renderArrayArena('lq', q.capacity, q.array, q.front, q.rear, q.wasted);
    this.updateMetrics('lq', q.front, q.rear, q.array, q.getOccupiedCount(), q.capacity);
    document.getElementById('lq-step-text').textContent = q.stepExplanation;

    const isFalseOverflow = q.rear === q.capacity - 1 && q.front > 0;
    const alertBox = document.getElementById('lq-false-overflow-alert');
    if (alertBox) {
      alertBox.classList.toggle('show', isFalseOverflow);
    }

    this.renderHistoryTable('lq-history-body', q.history);
  },

  /* ========================================================================
     TAB 2: CIRCULAR QUEUE BINDINGS & RENDERING
     ======================================================================== */
  bindEventsCircular() {
    const valInput = document.getElementById('cq-val-input');
    const enqueueBtn = document.getElementById('cq-enqueue-btn');
    const dequeueBtn = document.getElementById('cq-dequeue-btn');
    const peekBtn = document.getElementById('cq-peek-btn');
    const clearBtn = document.getElementById('cq-clear-btn');
    const resetBtn = document.getElementById('cq-reset-btn');
    const applyCapBtn = document.getElementById('cq-apply-capacity-btn');
    const capInput = document.getElementById('cq-capacity-input');
    const clearHistBtn = document.getElementById('cq-clear-history-btn');
    const demoBtn = document.getElementById('cq-demo-wraparound-btn');

    const toggle = document.getElementById('cq-step-mode-toggle');
    const nextBtn = document.getElementById('cq-sim-next-btn');
    const playBtn = document.getElementById('cq-sim-play-btn');
    const pauseBtn = document.getElementById('cq-sim-pause-btn');
    const resetSimBtn = document.getElementById('cq-sim-reset-btn');
    const activeBox = document.getElementById('cq-sim-active-box');

    toggle.addEventListener('change', () => {
      activeBox.classList.toggle('show', toggle.checked);
      if (!toggle.checked) {
        this.simEngines.circular.reset();
        nextBtn.disabled = true;
        playBtn.disabled = true;
        pauseBtn.disabled = true;
        resetSimBtn.disabled = true;
      }
    });

    nextBtn.addEventListener('click', () => this.simEngines.circular.next());
    playBtn.addEventListener('click', () => this.simEngines.circular.play());
    pauseBtn.addEventListener('click', () => this.simEngines.circular.pause());
    resetSimBtn.addEventListener('click', () => {
      this.simEngines.circular.reset();
      this.renderCircular();
      nextBtn.disabled = true;
      playBtn.disabled = true;
      pauseBtn.disabled = true;
      resetSimBtn.disabled = true;
    });

    const doEnqueue = () => {
      const val = valInput.value.trim();
      if (!val) {
        showToast('Please enter an element value to enqueue.', 'warn');
        valInput.focus();
        return;
      }

      if (toggle.checked) {
        const nextRear = this.circular.front === -1 ? 0 : (this.circular.rear + 1) % this.circular.capacity;
        const steps = [
          {
            description: `Step 1: Check full condition: (rear + 1) % capacity == front. Evaluating (${this.circular.rear} + 1) % ${this.circular.capacity} = ${nextRear} == ${this.circular.front}.`,
            action: () => {}
          },
          {
            description: `Step 2: Advance REAR to index ${nextRear} (wraparound if nextRear < rear).`,
            action: () => {}
          },
          {
            description: `Step 3: Insert element "${val}" at array[${nextRear}].`,
            action: () => {
              const res = this.circular.enqueue(val);
              if (res.success) {
                showToast(`Enqueued ${val} at index ${res.targetIndex}`, 'success');
              } else {
                showToast('Circular Queue Overflow!', 'error');
              }
            }
          }
        ];
        this.simEngines.circular.loadSteps(steps);
        nextBtn.disabled = false;
        playBtn.disabled = false;
        pauseBtn.disabled = false;
        resetSimBtn.disabled = false;
        this.simEngines.circular.next();
      } else {
        const res = this.circular.enqueue(val);
        this.renderCircular();
        if (res.success) {
          showToast(`Enqueued ${val} at index ${res.targetIndex}`, 'success');
          this.flashCell('cq', res.targetIndex, 'anim-insert');
        } else {
          showToast('Circular Queue Overflow: queue is completely full.', 'error');
        }
      }
      valInput.value = '';
    };

    enqueueBtn.addEventListener('click', doEnqueue);
    valInput.addEventListener('keydown', e => { if (e.key === 'Enter') doEnqueue(); });

    dequeueBtn.addEventListener('click', () => {
      if (toggle.checked) {
        const nextFront = (this.circular.front + 1) % this.circular.capacity;
        const steps = [
          {
            description: `Step 1: Check empty condition: front == -1 (${this.circular.front} == -1).`,
            action: () => {}
          },
          {
            description: `Step 2: Read value from FRONT (index ${this.circular.front}) and advance FRONT to (${this.circular.front} + 1) % ${this.circular.capacity} = ${nextFront}.`,
            action: () => {
              const res = this.circular.dequeue();
              if (res.success) {
                showToast(`Dequeued "${res.removedVal}" from index ${res.removedIdx}`, 'info');
              } else {
                showToast('Circular Queue Underflow!', 'error');
              }
            }
          }
        ];
        this.simEngines.circular.loadSteps(steps);
        nextBtn.disabled = false;
        playBtn.disabled = false;
        pauseBtn.disabled = false;
        resetSimBtn.disabled = false;
        this.simEngines.circular.next();
      } else {
        const res = this.circular.dequeue();
        this.renderCircular();
        if (res.success) {
          showToast(`Dequeued "${res.removedVal}" from index ${res.removedIdx}`, 'info');
          this.flashCell('cq', res.removedIdx, 'anim-remove');
        } else {
          showToast('Circular Queue Underflow: queue is empty.', 'error');
        }
      }
    });

    peekBtn.addEventListener('click', () => {
      const res = this.circular.peek();
      this.renderCircular();
      if (res.success) {
        showToast(`Front element is "${res.val}" at index ${res.index}`, 'info');
        this.flashCell('cq', res.index, 'anim-peek');
      } else {
        showToast('Circular Queue is empty!', 'warn');
      }
    });

    clearBtn.addEventListener('click', () => {
      this.circular.clear();
      this.renderCircular();
      showToast('Circular Queue cleared.', 'info');
    });

    resetBtn.addEventListener('click', () => {
      this.circular.reset();
      capInput.value = 5;
      this.renderCircular();
      showToast('Circular Queue reset to default.', 'info');
    });

    applyCapBtn.addEventListener('click', () => {
      const newCap = capInput.value;
      const res = this.circular.setCapacity(newCap);
      if (res.success) {
        showToast(`Circular Queue capacity set to ${res.capacity}`, 'success');
        this.renderCircular();
      } else {
        showToast(res.message, 'warn', 5000);
      }
    });

    clearHistBtn.addEventListener('click', () => {
      this.circular.history = [];
      this.renderCircular();
    });

    demoBtn.addEventListener('click', () => {
      this.circular.clear();
      this.circular.setCapacity(5);
      capInput.value = 5;

      [10, 20, 30, 40, 50].forEach(v => this.circular.enqueue(v));
      this.circular.dequeue();
      this.circular.dequeue();
      this.circular.enqueue(60);
      this.circular.enqueue(70);

      this.renderCircular();
      showToast('Wraparound Demo complete! Notice elements 60 & 70 occupy reused indices 0 and 1.', 'success', 6000);
    });
  },

  renderCircular() {
    const q = this.circular;
    this.renderArrayArena('cq', q.capacity, q.array, q.front, q.rear, null);
    this.updateMetrics('cq', q.front, q.rear, q.array, q.getOccupiedCount(), q.capacity);
    document.getElementById('cq-step-text').textContent = q.stepExplanation;

    const formulaEval = document.getElementById('cq-formula-eval');
    if (formulaEval) {
      if (q.isEmpty()) {
        formulaEval.textContent = `(REAR + 1) % Capacity == FRONT  ➔  (-1 + 1) % ${q.capacity} == -1 (Queue Empty: FALSE)`;
      } else {
        const nextRear = (q.rear + 1) % q.capacity;
        const isFull = nextRear === q.front;
        formulaEval.textContent = `(${q.rear} + 1) % ${q.capacity} = ${nextRear} ${isFull ? '==' : '!='} FRONT (${q.front})  ➔  ${isFull ? 'FULL (TRUE)' : 'NOT FULL (FALSE)'}`;
      }
    }

    this.renderCircularSvg();
    this.renderCircularWraparoundArc();
    this.renderHistoryTable('cq-history-body', q.history);
  },

  renderCircularWraparoundArc() {
    const arcSvg = document.getElementById('cq-wraparound-arc-svg');
    const pathEl = document.getElementById('cq-arc-path');
    const textEl = document.getElementById('cq-arc-text');
    if (!arcSvg || !pathEl) return;

    const cellsRow = document.getElementById('cq-cells-row');
    if (!cellsRow) return;

    const firstCell = document.getElementById('cq-cell-0');
    const lastIdx = this.circular.capacity - 1;
    const lastCell = document.getElementById(`cq-cell-${lastIdx}`);

    if (firstCell && lastCell) {
      const containerRect = cellsRow.getBoundingClientRect();
      const firstRect = firstCell.getBoundingClientRect();
      const lastRect = lastCell.getBoundingClientRect();

      const cellW = 68;
      const gap = 12;
      const calcStartX = (lastIdx * (cellW + gap)) + (cellW / 2);
      const calcEndX = cellW / 2;
      const calcWidth = ((lastIdx + 1) * cellW) + (lastIdx * gap);

      const width = containerRect.width > 0 ? containerRect.width : calcWidth;
      const startX = (lastRect.width > 0 && containerRect.width > 0)
        ? (lastRect.left - containerRect.left + (lastRect.width / 2))
        : calcStartX;
      const endX = (firstRect.width > 0 && containerRect.width > 0)
        ? (firstRect.left - containerRect.left + (firstRect.width / 2))
        : calcEndX;

      arcSvg.setAttribute('viewBox', `0 0 ${width} 46`);
      const d = `M ${startX} 2 C ${startX} 34, ${endX} 34, ${endX} 6`;
      pathEl.setAttribute('d', d);

      if (textEl) {
        textEl.setAttribute('x', `${(startX + endX) / 2}`);
        textEl.textContent = `↺ Wraparound Connection: Index ${lastIdx} ➔ Index 0 (Modulo ${this.circular.capacity})`;
      }
    }
  },

  renderCircularSvg() {
    const svg = document.getElementById('cq-ring-svg');
    if (!svg) return;

    const q = this.circular;
    const capacity = q.capacity;
    const centerX = 120;
    const centerY = 120;
    const radius = 80;

    let html = '';

    html += `<circle cx="${centerX}" cy="${centerY}" r="${radius}" fill="none" stroke="var(--border-color)" stroke-width="6" stroke-dasharray="4 4" />`;

    for (let i = 0; i < capacity; i++) {
      const angle = (2 * Math.PI * i) / capacity - Math.PI / 2;
      const x = centerX + radius * Math.cos(angle);
      const y = centerY + radius * Math.sin(angle);

      const isOccupied = q.array[i] !== null;
      const isFront = q.front === i;
      const isRear = q.rear === i;

      let nodeFill = 'var(--cell-bg-empty)';
      let nodeStroke = 'var(--cell-border-empty)';
      let textColor = 'var(--text-muted)';

      if (isOccupied) {
        nodeFill = 'var(--cell-bg-occupied)';
        nodeStroke = 'var(--cell-border-occupied)';
        textColor = 'var(--primary-blue)';
      }

      if (isFront && isRear) {
        nodeStroke = 'var(--color-joint)';
      } else if (isFront) {
        nodeStroke = 'var(--color-front)';
      } else if (isRear) {
        nodeStroke = 'var(--color-rear)';
      }

      html += `<circle cx="${x}" cy="${y}" r="22" fill="${nodeFill}" stroke="${nodeStroke}" stroke-width="2.5" />`;

      const valText = isOccupied ? q.array[i] : '·';
      html += `<text x="${x}" y="${y + 5}" text-anchor="middle" font-family="var(--font-mono)" font-size="12" font-weight="700" fill="${textColor}">${valText}</text>`;

      const labelX = centerX + (radius + 28) * Math.cos(angle);
      const labelY = centerY + (radius + 28) * Math.sin(angle) + 4;
      html += `<text x="${labelX}" y="${labelY}" text-anchor="middle" font-family="var(--font-mono)" font-size="10" font-weight="700" fill="var(--text-muted)">[${i}]</text>`;
    }

    const centerText = q.isEmpty() ? 'EMPTY' : (q.isFull() ? 'FULL' : `${q.getOccupiedCount()} / ${q.capacity}`);
    html += `<text x="${centerX}" y="${centerY - 2}" text-anchor="middle" font-family="var(--font-mono)" font-size="12" font-weight="800" fill="var(--text-primary)">${centerText}</text>`;
    html += `<text x="${centerX}" y="${centerY + 14}" text-anchor="middle" font-family="var(--font-mono)" font-size="9" font-weight="600" fill="var(--text-muted)">CLOCKWISE</text>`;

    svg.innerHTML = html;
  },

  /* ========================================================================
     TAB 3: ASCENDING PRIORITY QUEUE BINDINGS & RENDERING
     ======================================================================== */
  bindEventsPqAsc() {
    const valInput = document.getElementById('pq-asc-val-input');
    const enqueueBtn = document.getElementById('pq-asc-enqueue-btn');
    const dequeueBtn = document.getElementById('pq-asc-dequeue-btn');
    const peekBtn = document.getElementById('pq-asc-peek-btn');
    const clearBtn = document.getElementById('pq-asc-clear-btn');
    const resetBtn = document.getElementById('pq-asc-reset-btn');
    const applyCapBtn = document.getElementById('pq-asc-apply-capacity-btn');
    const capInput = document.getElementById('pq-asc-capacity-input');
    const clearHistBtn = document.getElementById('pq-asc-clear-history-btn');
    const demoBtn = document.getElementById('pq-asc-demo-btn');

    const toggle = document.getElementById('pq-asc-step-mode-toggle');
    const nextBtn = document.getElementById('pq-asc-sim-next-btn');
    const playBtn = document.getElementById('pq-asc-sim-play-btn');
    const pauseBtn = document.getElementById('pq-asc-sim-pause-btn');
    const resetSimBtn = document.getElementById('pq-asc-sim-reset-btn');
    const activeBox = document.getElementById('pq-asc-sim-active-box');

    toggle.addEventListener('change', () => {
      activeBox.classList.toggle('show', toggle.checked);
      if (!toggle.checked) {
        this.simEngines.pqAsc.reset();
        nextBtn.disabled = true;
        playBtn.disabled = true;
        pauseBtn.disabled = true;
        resetSimBtn.disabled = true;
      }
    });

    nextBtn.addEventListener('click', () => this.simEngines.pqAsc.next());
    playBtn.addEventListener('click', () => this.simEngines.pqAsc.play());
    pauseBtn.addEventListener('click', () => this.simEngines.pqAsc.pause());
    resetSimBtn.addEventListener('click', () => {
      this.simEngines.pqAsc.reset();
      this.renderPqAsc();
      nextBtn.disabled = true;
      playBtn.disabled = true;
      pauseBtn.disabled = true;
      resetSimBtn.disabled = true;
    });

    const doEnqueue = () => {
      const val = valInput.value.trim();
      if (!val) {
        showToast('Please enter an integer priority value.', 'warn');
        valInput.focus();
        return;
      }

      if (toggle.checked) {
        const steps = [
          {
            description: `Step 1: Check capacity overflow (rear == capacity - 1).`,
            action: () => {}
          },
          {
            description: `Step 2: Find sorted position for "${val}" by comparing backwards from REAR.`,
            action: () => {}
          },
          {
            description: `Step 3: Shift larger elements right, insert "${val}", and update REAR.`,
            action: () => {
              const res = this.pqAsc.enqueue(val);
              if (res.success) {
                showToast(`Enqueued ${val} at sorted index ${res.targetIndex}`, 'success');
              } else {
                showToast('Ascending PQ Overflow!', 'error');
              }
            }
          }
        ];
        this.simEngines.pqAsc.loadSteps(steps);
        nextBtn.disabled = false;
        playBtn.disabled = false;
        pauseBtn.disabled = false;
        resetSimBtn.disabled = false;
        this.simEngines.pqAsc.next();
      } else {
        const res = this.pqAsc.enqueue(val);
        this.renderPqAsc();
        if (res.success) {
          showToast(`Enqueued ${val} at sorted index ${res.targetIndex}`, 'success');
          this.flashCell('pq-asc', res.targetIndex, 'anim-insert');
        } else {
          showToast('Ascending Priority Queue Overflow!', 'error');
        }
      }
      valInput.value = '';
    };

    enqueueBtn.addEventListener('click', doEnqueue);
    valInput.addEventListener('keydown', e => { if (e.key === 'Enter') doEnqueue(); });

    dequeueBtn.addEventListener('click', () => {
      if (toggle.checked) {
        const steps = [
          {
            description: `Step 1: Check underflow condition (rear == -1).`,
            action: () => {}
          },
          {
            description: `Step 2: Remove smallest element from FRONT (index 0) and shift remaining elements left.`,
            action: () => {
              const res = this.pqAsc.dequeue();
              if (res.success) {
                showToast(`Dequeued minimum value "${res.removedVal}"`, 'info');
              } else {
                showToast('Ascending PQ Underflow!', 'error');
              }
            }
          }
        ];
        this.simEngines.pqAsc.loadSteps(steps);
        nextBtn.disabled = false;
        playBtn.disabled = false;
        pauseBtn.disabled = false;
        resetSimBtn.disabled = false;
        this.simEngines.pqAsc.next();
      } else {
        const res = this.pqAsc.dequeue();
        this.renderPqAsc();
        if (res.success) {
          showToast(`Dequeued smallest value "${res.removedVal}" from index 0`, 'info');
          this.flashCell('pq-asc', 0, 'anim-remove');
        } else {
          showToast('Ascending Priority Queue Underflow: queue is empty.', 'error');
        }
      }
    });

    peekBtn.addEventListener('click', () => {
      const res = this.pqAsc.peek();
      this.renderPqAsc();
      if (res.success) {
        showToast(`Smallest element is "${res.val}" at FRONT (index 0)`, 'info');
        this.flashCell('pq-asc', 0, 'anim-peek');
      } else {
        showToast('Ascending Priority Queue is empty!', 'warn');
      }
    });

    clearBtn.addEventListener('click', () => {
      this.pqAsc.clear();
      this.renderPqAsc();
      showToast('Ascending Priority Queue cleared.', 'info');
    });

    resetBtn.addEventListener('click', () => {
      this.pqAsc.reset();
      capInput.value = 5;
      this.renderPqAsc();
      showToast('Ascending Priority Queue reset to default.', 'info');
    });

    applyCapBtn.addEventListener('click', () => {
      const newCap = capInput.value;
      const res = this.pqAsc.setCapacity(newCap);
      if (res.success) {
        showToast(`Ascending Priority Queue capacity set to ${res.capacity}`, 'success');
        this.renderPqAsc();
      } else {
        showToast(res.message, 'warn', 5000);
      }
    });

    clearHistBtn.addEventListener('click', () => {
      this.pqAsc.history = [];
      this.renderPqAsc();
    });

    demoBtn.addEventListener('click', () => {
      this.pqAsc.clear();
      this.pqAsc.setCapacity(5);
      capInput.value = 5;
      this.pqAsc.enqueue(30);
      this.pqAsc.enqueue(10);
      this.pqAsc.enqueue(20);
      this.renderPqAsc();
      showToast('Ascending Demo loaded: elements [30, 10, 20] automatically sorted into [10, 20, 30]!', 'success', 5000);
    });
  },

  renderPqAsc() {
    const q = this.pqAsc;
    this.renderArrayArena('pq-asc', q.capacity, q.array, q.front, q.rear, null);
    this.updateMetrics('pq-asc', q.front, q.rear, q.array, q.getOccupiedCount(), q.capacity);
    document.getElementById('pq-asc-step-text').textContent = q.stepExplanation;
    this.renderHistoryTable('pq-asc-history-body', q.history);
  },

  /* ========================================================================
     TAB 4: DESCENDING PRIORITY QUEUE BINDINGS & RENDERING
     ======================================================================== */
  bindEventsPqDesc() {
    const valInput = document.getElementById('pq-desc-val-input');
    const enqueueBtn = document.getElementById('pq-desc-enqueue-btn');
    const dequeueBtn = document.getElementById('pq-desc-dequeue-btn');
    const peekBtn = document.getElementById('pq-desc-peek-btn');
    const clearBtn = document.getElementById('pq-desc-clear-btn');
    const resetBtn = document.getElementById('pq-desc-reset-btn');
    const applyCapBtn = document.getElementById('pq-desc-apply-capacity-btn');
    const capInput = document.getElementById('pq-desc-capacity-input');
    const clearHistBtn = document.getElementById('pq-desc-clear-history-btn');
    const demoBtn = document.getElementById('pq-desc-demo-btn');

    const toggle = document.getElementById('pq-desc-step-mode-toggle');
    const nextBtn = document.getElementById('pq-desc-sim-next-btn');
    const playBtn = document.getElementById('pq-desc-sim-play-btn');
    const pauseBtn = document.getElementById('pq-desc-sim-pause-btn');
    const resetSimBtn = document.getElementById('pq-desc-sim-reset-btn');
    const activeBox = document.getElementById('pq-desc-sim-active-box');

    toggle.addEventListener('change', () => {
      activeBox.classList.toggle('show', toggle.checked);
      if (!toggle.checked) {
        this.simEngines.pqDesc.reset();
        nextBtn.disabled = true;
        playBtn.disabled = true;
        pauseBtn.disabled = true;
        resetSimBtn.disabled = true;
      }
    });

    nextBtn.addEventListener('click', () => this.simEngines.pqDesc.next());
    playBtn.addEventListener('click', () => this.simEngines.pqDesc.play());
    pauseBtn.addEventListener('click', () => this.simEngines.pqDesc.pause());
    resetSimBtn.addEventListener('click', () => {
      this.simEngines.pqDesc.reset();
      this.renderPqDesc();
      nextBtn.disabled = true;
      playBtn.disabled = true;
      pauseBtn.disabled = true;
      resetSimBtn.disabled = true;
    });

    const doEnqueue = () => {
      const val = valInput.value.trim();
      if (!val) {
        showToast('Please enter an integer priority value.', 'warn');
        valInput.focus();
        return;
      }

      if (toggle.checked) {
        const steps = [
          {
            description: `Step 1: Check capacity overflow (rear == capacity - 1).`,
            action: () => {}
          },
          {
            description: `Step 2: Find sorted position for "${val}" by comparing backwards from REAR (descending order).`,
            action: () => {}
          },
          {
            description: `Step 3: Shift smaller elements right, insert "${val}", and update REAR.`,
            action: () => {
              const res = this.pqDesc.enqueue(val);
              if (res.success) {
                showToast(`Enqueued ${val} at sorted index ${res.targetIndex}`, 'success');
              } else {
                showToast('Descending PQ Overflow!', 'error');
              }
            }
          }
        ];
        this.simEngines.pqDesc.loadSteps(steps);
        nextBtn.disabled = false;
        playBtn.disabled = false;
        pauseBtn.disabled = false;
        resetSimBtn.disabled = false;
        this.simEngines.pqDesc.next();
      } else {
        const res = this.pqDesc.enqueue(val);
        this.renderPqDesc();
        if (res.success) {
          showToast(`Enqueued ${val} at sorted index ${res.targetIndex}`, 'success');
          this.flashCell('pq-desc', res.targetIndex, 'anim-insert');
        } else {
          showToast('Descending Priority Queue Overflow!', 'error');
        }
      }
      valInput.value = '';
    };

    enqueueBtn.addEventListener('click', doEnqueue);
    valInput.addEventListener('keydown', e => { if (e.key === 'Enter') doEnqueue(); });

    dequeueBtn.addEventListener('click', () => {
      if (toggle.checked) {
        const steps = [
          {
            description: `Step 1: Check underflow condition (rear == -1).`,
            action: () => {}
          },
          {
            description: `Step 2: Remove largest element from FRONT (index 0) and shift remaining elements left.`,
            action: () => {
              const res = this.pqDesc.dequeue();
              if (res.success) {
                showToast(`Dequeued maximum value "${res.removedVal}"`, 'info');
              } else {
                showToast('Descending PQ Underflow!', 'error');
              }
            }
          }
        ];
        this.simEngines.pqDesc.loadSteps(steps);
        nextBtn.disabled = false;
        playBtn.disabled = false;
        pauseBtn.disabled = false;
        resetSimBtn.disabled = false;
        this.simEngines.pqDesc.next();
      } else {
        const res = this.pqDesc.dequeue();
        this.renderPqDesc();
        if (res.success) {
          showToast(`Dequeued largest value "${res.removedVal}" from index 0`, 'info');
          this.flashCell('pq-desc', 0, 'anim-remove');
        } else {
          showToast('Descending Priority Queue Underflow: queue is empty.', 'error');
        }
      }
    });

    peekBtn.addEventListener('click', () => {
      const res = this.pqDesc.peek();
      this.renderPqDesc();
      if (res.success) {
        showToast(`Largest element is "${res.val}" at FRONT (index 0)`, 'info');
        this.flashCell('pq-desc', 0, 'anim-peek');
      } else {
        showToast('Descending Priority Queue is empty!', 'warn');
      }
    });

    clearBtn.addEventListener('click', () => {
      this.pqDesc.clear();
      this.renderPqDesc();
      showToast('Descending Priority Queue cleared.', 'info');
    });

    resetBtn.addEventListener('click', () => {
      this.pqDesc.reset();
      capInput.value = 5;
      this.renderPqDesc();
      showToast('Descending Priority Queue reset to default.', 'info');
    });

    applyCapBtn.addEventListener('click', () => {
      const newCap = capInput.value;
      const res = this.pqDesc.setCapacity(newCap);
      if (res.success) {
        showToast(`Descending Priority Queue capacity set to ${res.capacity}`, 'success');
        this.renderPqDesc();
      } else {
        showToast(res.message, 'warn', 5000);
      }
    });

    clearHistBtn.addEventListener('click', () => {
      this.pqDesc.history = [];
      this.renderPqDesc();
    });

    demoBtn.addEventListener('click', () => {
      this.pqDesc.clear();
      this.pqDesc.setCapacity(5);
      capInput.value = 5;
      this.pqDesc.enqueue(30);
      this.pqDesc.enqueue(10);
      this.pqDesc.enqueue(20);
      this.renderPqDesc();
      showToast('Descending Demo loaded: elements [30, 10, 20] automatically sorted into [30, 20, 10]!', 'success', 5000);
    });
  },

  renderPqDesc() {
    const q = this.pqDesc;
    this.renderArrayArena('pq-desc', q.capacity, q.array, q.front, q.rear, null);
    this.updateMetrics('pq-desc', q.front, q.rear, q.array, q.getOccupiedCount(), q.capacity);
    document.getElementById('pq-desc-step-text').textContent = q.stepExplanation;
    this.renderHistoryTable('pq-desc-history-body', q.history);
  },

  /* ========================================================================
     SHARED RENDERING HELPERS: ARRAY ARENA & METRICS
     ======================================================================== */
  renderArrayArena(prefix, capacity, array, front, rear, wastedArr) {
    const indicesRow = document.getElementById(`${prefix}-indices-row`);
    const cellsRow = document.getElementById(`${prefix}-cells-row`);
    const pointersRow = document.getElementById(`${prefix}-pointers-row`);
    const emptyNote = document.getElementById(`${prefix}-empty-note`);

    if (!indicesRow || !cellsRow || !pointersRow) return;

    let indicesHtml = '';
    let cellsHtml = '';
    let pointersHtml = '';

    const isEmpty = front === -1 && rear === -1;

    for (let i = 0; i < capacity; i++) {
      // 1. Index
      indicesHtml += `<div class="array-index-cell">${i}</div>`;

      // 2. Cell
      const val = array[i];
      const isOccupied = val !== null && val !== undefined;
      const isWasted = wastedArr && wastedArr[i] && !isOccupied;

      let cellClass = 'array-cell-box';
      let contentHtml = '';

      if (isOccupied) {
        cellClass += ' occupied';
        contentHtml = `<span>${val}</span>`;
      } else if (isWasted) {
        cellClass += ' wasted';
        contentHtml = `<span class="empty-dash">✕</span>`;
      } else {
        cellClass += ' empty';
        contentHtml = `<span class="empty-dash">—</span>`;
      }

      cellsHtml += `<div id="${prefix}-cell-${i}" class="${cellClass}">${contentHtml}</div>`;

      // 3. Pointers
      let pointerContent = '';
      if (!isEmpty) {
        const isF = front === i;
        const isR = rear === i;

        if (isF && isR) {
          pointerContent = `<span class="pointer-badge joint">▲ FRONT &amp; REAR</span>`;
        } else if (isF) {
          pointerContent = `<span class="pointer-badge front">▲ FRONT</span>`;
        } else if (isR) {
          pointerContent = `<span class="pointer-badge rear">▲ REAR</span>`;
        }
      }

      pointersHtml += `<div class="array-pointer-cell">${pointerContent}</div>`;
    }

    indicesRow.innerHTML = indicesHtml;
    cellsRow.innerHTML = cellsHtml;
    pointersRow.innerHTML = pointersHtml;

    if (emptyNote) {
      emptyNote.style.display = isEmpty ? 'block' : 'none';
    }
  },

  updateMetrics(prefix, front, rear, array, count, capacity) {
    const mFront = document.getElementById(`${prefix}-m-front`);
    const mRear = document.getElementById(`${prefix}-m-rear`);
    if (mFront) mFront.textContent = front;
    if (mRear) mRear.textContent = rear;

    const mFrontVal = document.getElementById(`${prefix}-m-front-val`);
    const mRearVal = document.getElementById(`${prefix}-m-rear-val`);
    if (mFrontVal) {
      mFrontVal.textContent = (front !== -1 && array[front] !== null) ? array[front] : 'None';
    }
    if (mRearVal) {
      mRearVal.textContent = (rear !== -1 && array[rear] !== null) ? array[rear] : 'None';
    }

    const mCount = document.getElementById(`${prefix}-m-count`);
    if (mCount) mCount.textContent = `${count} / ${capacity}`;

    const statCap = document.getElementById(`${prefix}-stat-cap`);
    const statOcc = document.getElementById(`${prefix}-stat-occ`);
    const statEmpty = document.getElementById(`${prefix}-stat-empty`);
    if (statCap) statCap.textContent = capacity;
    if (statOcc) statOcc.textContent = count;
    if (statEmpty) statEmpty.textContent = capacity - count;

    const progressBar = document.getElementById(`${prefix}-progress-bar`);
    if (progressBar) {
      const pct = capacity > 0 ? Math.round((count / capacity) * 100) : 0;
      progressBar.style.width = `${pct}%`;
    }

    const statusBadge = document.getElementById(`${prefix}-status-badge`);
    if (statusBadge) {
      statusBadge.className = 'status-pill';
      if (count === 0) {
        statusBadge.classList.add('empty');
        statusBadge.textContent = 'EMPTY';
      } else if (count === capacity) {
        statusBadge.classList.add('full');
        statusBadge.textContent = 'FULL';
      } else {
        statusBadge.classList.add('partial');
        statusBadge.textContent = 'PARTIAL';
      }
    }
  },

  flashCell(prefix, index, animClass) {
    const el = document.getElementById(`${prefix}-cell-${index}`);
    if (el) {
      el.classList.add(animClass);
      setTimeout(() => el.classList.remove(animClass), 700);
    }
  },

  renderHistoryTable(tbodyId, historyArray) {
    const tbody = document.getElementById(tbodyId);
    if (!tbody) return;

    if (!historyArray || historyArray.length === 0) {
      tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; color:var(--text-muted); padding:1.25rem;">No operations recorded yet.</td></tr>`;
      return;
    }

    let rowsHtml = '';
    historyArray.forEach(item => {
      let badgeClass = 'op-badge';
      if (item.action.startsWith('ENQUEUE')) badgeClass += ' enqueue';
      else if (item.action.startsWith('DEQUEUE')) badgeClass += ' dequeue';
      else if (item.action.startsWith('PEEK')) badgeClass += ' peek';
      if (item.result === 'OVERFLOW') badgeClass = 'op-badge overflow';
      if (item.result === 'UNDERFLOW') badgeClass = 'op-badge underflow';

      rowsHtml += `
        <tr>
          <td><strong>#${item.id}</strong></td>
          <td><span class="${badgeClass}">${item.action}</span></td>
          <td><code>${item.inputVal}</code></td>
          <td><code>${item.removedVal}</code></td>
          <td><code>${item.frontTransition}</code></td>
          <td><code>${item.rearTransition}</code></td>
          <td><strong>${item.result}</strong></td>
        </tr>
      `;
    });

    tbody.innerHTML = rowsHtml;
  },

  /* ========================================================================
     INTERACTIVE QUIZ ENGINE
     ======================================================================== */
  initQuiz() {
    const questions = [
      {
        id: 1,
        question: 'In an array-based Linear Queue of capacity 5, elements are inserted until full (REAR = 4). Next, 2 elements are dequeued (FRONT becomes 2). What happens if another ENQUEUE is attempted?',
        options: [
          'It is placed at index 0 because index 0 is free.',
          'It triggers an OVERFLOW error because REAR == capacity - 1 (False Overflow).',
          'FRONT and REAR are both reset to 0.',
          'All elements shift left automatically by 2 positions.'
        ],
        correct: 1,
        explanation: 'Correct! In a standard array-based linear queue, elements are never automatically shifted left after deletion. Since REAR is at (capacity - 1), further insertions trigger OVERFLOW even though indices 0 and 1 are empty. This limitation is known as False Overflow.'
      },
      {
        id: 2,
        question: 'What is the standard modulo arithmetic condition to test if a Circular Queue is FULL?',
        options: [
          'rear == capacity - 1',
          '(rear + 1) % capacity == front',
          '(front + 1) % capacity == rear',
          'front == rear'
        ],
        correct: 1,
        explanation: 'Correct! In a Circular Queue, advancing REAR by 1 using (rear + 1) % capacity checks if the next position collides with FRONT. If it does, the queue has reached full capacity.'
      },
      {
        id: 3,
        question: 'When the VERY LAST remaining element is dequeued from a queue, what values should FRONT and REAR take?',
        options: [
          'FRONT = 0 and REAR = 0',
          'FRONT = capacity - 1 and REAR = 0',
          'FRONT = -1 and REAR = -1',
          'FRONT = 0 and REAR = -1'
        ],
        correct: 2,
        explanation: 'Correct! When front == rear, deleting that element empties the queue completely, so both FRONT and REAR reset to -1 indicating the empty queue state.'
      },
      {
        id: 4,
        question: 'In an Ascending Priority Queue implemented with an array, which element is removed when DEQUEUE is called?',
        options: [
          'The element with the smallest numerical value (at FRONT = 0).',
          'The element with the largest numerical value (at REAR).',
          'The most recently enqueued element regardless of value.',
          'A randomly selected element.'
        ],
        correct: 0,
        explanation: 'Correct! Under the standard ascending priority convention, "smallest value = highest priority". Elements are stored sorted ascendingly, so the smallest element resides at index 0 (FRONT) and is removed first.'
      },
      {
        id: 5,
        question: 'What is the worst-case time complexity of ENQUEUE in an array-based Priority Queue of size N?',
        options: [
          'O(1)',
          'O(log N)',
          'O(N)',
          'O(N^2)'
        ],
        correct: 2,
        explanation: 'Correct! Because the array must be kept sorted, inserting a new element may require shifting up to N existing elements to the right to make space for the incoming item, yielding O(N) worst-case time.'
      },
      {
        id: 6,
        question: 'What is the primary advantage of a Circular Queue over a Linear Queue?',
        options: [
          'It supports O(1) random access by value.',
          'It automatically reuses array slots freed by DEQUEUE operations, eliminating false overflow.',
          'It eliminates the need for array capacity bounds.',
          'It automatically sorts elements during insertion.'
        ],
        correct: 1,
        explanation: 'Correct! By wrapping around using modulo arithmetic, empty cells at the start of the array left behind by dequeue operations can be reused, achieving 100% array utilization.'
      }
    ];

    const container = document.getElementById('quiz-questions-list');
    const scoreBadge = document.getElementById('quiz-score-badge');
    const resetBtn = document.getElementById('quiz-reset-btn');

    if (!container) return;

    let userAnswers = {};

    const renderQuestions = () => {
      let html = '';
      questions.forEach((q, qIdx) => {
        html += `
          <div class="quiz-question-card" id="quiz-card-${q.id}">
            <div class="quiz-q-num">Question ${qIdx + 1} of ${questions.length}</div>
            <div class="quiz-q-text">${q.question}</div>
            <div class="quiz-options-list">
              ${q.options.map((opt, oIdx) => `
                <button class="quiz-opt-btn" data-qid="${q.id}" data-oidx="${oIdx}">
                  <strong>${String.fromCharCode(65 + oIdx)}.</strong> ${opt}
                </button>
              `).join('')}
            </div>
            <div id="quiz-feedback-${q.id}" class="quiz-feedback-box"></div>
          </div>
        `;
      });
      container.innerHTML = html;

      container.querySelectorAll('.quiz-opt-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const qid = parseInt(btn.getAttribute('data-qid'), 10);
          const oidx = parseInt(btn.getAttribute('data-oidx'), 10);

          if (userAnswers[qid] !== undefined) return;
          userAnswers[qid] = oidx;

          const qObj = questions.find(item => item.id === qid);
          const feedbackBox = document.getElementById(`quiz-feedback-${qid}`);
          const optionBtns = document.querySelectorAll(`button[data-qid="${qid}"]`);

          optionBtns.forEach((b, idx) => {
            b.disabled = true;
            if (idx === qObj.correct) {
              b.classList.add('correct');
            } else if (idx === oidx) {
              b.classList.add('wrong');
            }
          });

          const isCorrect = oidx === qObj.correct;
          feedbackBox.className = `quiz-feedback-box show ${isCorrect ? 'correct' : 'wrong'}`;
          feedbackBox.innerHTML = `
            <strong>${isCorrect ? '🎉 Correct!' : '❌ Incorrect.'}</strong>
            <p style="margin-top:0.3rem;">${qObj.explanation}</p>
          `;

          updateScore();
        });
      });
    };

    const updateScore = () => {
      let correctCount = 0;
      questions.forEach(q => {
        if (userAnswers[q.id] === q.correct) correctCount++;
      });
      scoreBadge.textContent = `Score: ${correctCount} / ${questions.length}`;
    };

    resetBtn.addEventListener('click', () => {
      userAnswers = {};
      renderQuestions();
      updateScore();
      showToast('Quiz reset. Good luck!', 'info');
    });

    renderQuestions();
    updateScore();
  }
};

/* ==========================================================================
   INITIALIZE APPLICATION ON DOM LOAD
   ========================================================================== */
document.addEventListener('DOMContentLoaded', () => {
  App.init();
});