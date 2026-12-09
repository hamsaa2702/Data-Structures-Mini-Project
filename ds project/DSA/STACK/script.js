/**
 * ============================================================================
 * Interactive Stack Data Structure Visualizer (LIFO)
 * ============================================================================
 * Implements a zero-based stack data structure with:
 * - Push, Pop, Peek, IsEmpty, IsFull, Display, Change Capacity, Clear, Undo, Reset
 * - Dynamic TOP pointer tracking (-1 when empty, size - 1 when populated)
 * - Smooth CSS animations for insertion, removal, and peeking
 * - Audio feedback (Web Audio API synthesized sounds)
 * - Light / Dark mode persistence
 */

'use strict';

class StackVisualizer {
  constructor() {
    // Core Stack Properties
    this.items = [];
    this.maxSize = 7;
    this.history = []; // For Undo functionality: stores snapshots of { items, maxSize, message }
    this.operationCount = 0;
    this.soundEnabled = true;
    this.isAnimating = false;

    // Web Audio Context for synthesized sound effects
    this.audioCtx = null;

    // Cache DOM Elements
    this.dom = {
      // Inputs & Buttons
      pushInput: document.getElementById('pushInput'),
      pushBtn: document.getElementById('pushBtn'),
      popBtn: document.getElementById('popBtn'),
      peekBtn: document.getElementById('peekBtn'),
      isEmptyBtn: document.getElementById('isEmptyBtn'),
      isFullBtn: document.getElementById('isFullBtn'),
      displayStackBtn: document.getElementById('displayStackBtn'),
      capacityInput: document.getElementById('capacityInput'),
      setCapacityBtn: document.getElementById('setCapacityBtn'),
      undoBtn: document.getElementById('undoBtn'),
      clearBtn: document.getElementById('clearBtn'),
      resetBtn: document.getElementById('resetBtn'),
      sampleDataBtn: document.getElementById('sampleDataBtn'),
      clearLogBtn: document.getElementById('clearLogBtn'),
      soundToggleBtn: document.getElementById('soundToggleBtn'),
      themeToggleBtn: document.getElementById('themeToggleBtn'),

      // Visual Stage Elements
      stackBucket: document.getElementById('stackBucket'),
      indicesColumn: document.getElementById('indicesColumn'),
      topPointer: document.getElementById('topPointer'),
      pointerIndexText: document.getElementById('pointerIndexText'),
      emptyPlaceholder: document.getElementById('emptyPlaceholder'),
      topBadgeValue: document.getElementById('topBadgeValue'),
      capacityBarFill: document.getElementById('capacityBarFill'),
      capacityFillText: document.getElementById('capacityFillText'),

      // Status & Dynamic State Metrics
      statusBanner: document.getElementById('statusBanner'),
      statusIcon: document.getElementById('statusIcon'),
      statusMessage: document.getElementById('statusMessage'),
      lastOpPill: document.getElementById('lastOpPill'),
      metricTop: document.getElementById('metricTop'),
      metricSize: document.getElementById('metricSize'),
      metricCapacity: document.getElementById('metricCapacity'),
      metricIsEmpty: document.getElementById('metricIsEmpty'),
      metricIsFull: document.getElementById('metricIsFull'),
      metricPeekValue: document.getElementById('metricPeekValue'),
      arrayItemsContainer: document.getElementById('arrayItemsContainer'),
      historyLog: document.getElementById('historyLog'),
      toastContainer: document.getElementById('toastContainer'),

      // Modal Elements
      confirmModal: document.getElementById('confirmModal'),
      modalTitle: document.getElementById('modalTitle'),
      modalMessage: document.getElementById('modalMessage'),
      modalConfirmBtn: document.getElementById('modalConfirmBtn'),
      modalCancelBtn: document.getElementById('modalCancelBtn')
    };

    // Pending callback for confirmation modal
    this.onModalConfirm = null;

    // Initialize
    this.init();
  }

  /**
   * Initializes event listeners, UI state, and themes.
   */
  init() {
    this.setupTheme();
    this.setupEventListeners();
    this.render();
    this.logHistory('INIT', 'Stack visualizer initialized with maximum capacity ' + this.maxSize);
  }

  /**
   * Configure Web Audio API for interactive clicks, pushes, pops, peeks and errors.
   */
  getAudioContext() {
    if (!this.audioCtx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.audioCtx = new AudioCtx();
      }
    }
    if (this.audioCtx && this.audioCtx.state === 'suspended') {
      this.audioCtx.resume();
    }
    return this.audioCtx;
  }

  playSound(type) {
    if (!this.soundEnabled) return;
    try {
      const ctx = this.getAudioContext();
      if (!ctx) return;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      const now = ctx.currentTime;

      switch (type) {
        case 'push':
          // Pleasant ascending drop chime
          osc.type = 'sine';
          osc.frequency.setValueAtTime(320, now);
          osc.frequency.exponentialRampToValueAtTime(580, now + 0.15);
          gain.gain.setValueAtTime(0.25, now);
          gain.gain.exponentialRampToValueAtTime(0.01, now + 0.18);
          osc.start(now);
          osc.stop(now + 0.2);
          break;

        case 'pop':
          // Crisp pop tone
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(650, now);
          osc.frequency.exponentialRampToValueAtTime(280, now + 0.15);
          gain.gain.setValueAtTime(0.3, now);
          gain.gain.exponentialRampToValueAtTime(0.01, now + 0.18);
          osc.start(now);
          osc.stop(now + 0.2);
          break;

        case 'peek':
          // Gentle twin chime
          osc.type = 'sine';
          osc.frequency.setValueAtTime(520, now);
          osc.frequency.setValueAtTime(780, now + 0.08);
          gain.gain.setValueAtTime(0.2, now);
          gain.gain.exponentialRampToValueAtTime(0.01, now + 0.25);
          osc.start(now);
          osc.stop(now + 0.27);
          break;

        case 'error':
          // Low alert tone
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(160, now);
          osc.frequency.setValueAtTime(130, now + 0.1);
          gain.gain.setValueAtTime(0.25, now);
          gain.gain.exponentialRampToValueAtTime(0.01, now + 0.25);
          osc.start(now);
          osc.stop(now + 0.26);
          break;

        case 'success':
          // Happy notification
          osc.type = 'sine';
          osc.frequency.setValueAtTime(440, now);
          osc.frequency.setValueAtTime(660, now + 0.1);
          gain.gain.setValueAtTime(0.2, now);
          gain.gain.exponentialRampToValueAtTime(0.01, now + 0.25);
          osc.start(now);
          osc.stop(now + 0.26);
          break;
      }
    } catch (e) {
      console.warn('Audio playback not supported or blocked:', e);
    }
  }

  /**
   * Save current state snapshot before performing a mutating operation.
   */
  saveSnapshot(actionName) {
    this.history.push({
      action: actionName,
      items: [...this.items],
      maxSize: this.maxSize
    });
    // Keep max 20 undo states
    if (this.history.length > 20) {
      this.history.shift();
    }
    this.dom.undoBtn.disabled = this.history.length === 0;
  }

  /* ==========================================================================
     Stack Operations Logic
     ========================================================================== */

  /**
   * Push operation: Add an element to the top of the stack.
   */
  push(val) {
    if (this.isAnimating) return;

    // Validate Input
    const rawVal = val !== undefined ? val : this.dom.pushInput.value.trim();
    if (rawVal === '') {
      this.setStatus('error', '⚠️ Please enter a value before pushing to the stack.', 'PUSH');
      this.triggerShake();
      this.playSound('error');
      this.dom.pushInput.focus();
      return;
    }

    // Check Stack Overflow
    if (this.isFull()) {
      this.setStatus('error', `🚫 Stack Overflow! Maximum capacity of ${this.maxSize} reached. Pop elements first.`, 'STACK OVERFLOW');
      this.triggerShake();
      this.playSound('error');
      this.showToast('Stack Overflow: Capacity reached!', 'error');
      return;
    }

    // Save undo state
    this.saveSnapshot(`PUSH('${rawVal}')`);

    // Mutate Stack
    this.items.push(rawVal);
    this.dom.pushInput.value = '';
    this.dom.pushInput.focus();

    // Trigger visual rendering with Push animation flag
    this.isAnimating = true;
    this.playSound('push');
    this.render(true, 'push');

    const topIndex = this.items.length - 1;
    this.setStatus('success', `✅ Pushed "${rawVal}" onto stack at TOP index [${topIndex}].`, `PUSH(${rawVal})`);
    this.logHistory('PUSH', `Pushed "${rawVal}" onto stack (Index: ${topIndex}, Size: ${this.items.length})`);
    this.showToast(`Pushed "${rawVal}" (Index: ${topIndex})`, 'success');

    setTimeout(() => {
      this.isAnimating = false;
    }, 450);
  }

  /**
   * Pop operation: Remove the topmost element.
   */
  pop() {
    if (this.isAnimating) return;

    // Check Stack Underflow
    if (this.isEmpty()) {
      this.setStatus('error', '🚫 Stack Underflow! Cannot pop from an empty stack (TOP = -1).', 'STACK UNDERFLOW');
      this.triggerShake();
      this.playSound('error');
      this.showToast('Stack Underflow: Stack is empty!', 'error');
      return;
    }

    this.isAnimating = true;
    this.playSound('pop');

    // Find the topmost element in DOM to animate removal
    const topElementDom = this.dom.stackBucket.querySelector('.stack-element.is-top');
    if (topElementDom) {
      topElementDom.classList.add('animate-pop');
    }

    setTimeout(() => {
      this.saveSnapshot('POP');
      const removedVal = this.items.pop();
      const newTop = this.items.length - 1;

      this.render();
      this.isAnimating = false;

      this.setStatus('warning', `⬆️ Popped "${removedVal}" from top of stack. New TOP = ${newTop >= 0 ? newTop : '-1 (Empty)'}.`, `POP(${removedVal})`);
      this.logHistory('POP', `Popped "${removedVal}" from top. (Remaining size: ${this.items.length})`);
      this.showToast(`Popped "${removedVal}"`, 'warning');
    }, 380);
  }

  /**
   * Peek operation: Inspect the topmost element without removing it.
   */
  peek() {
    if (this.isEmpty()) {
      this.setStatus('error', '🚫 Cannot peek! Stack is currently empty (TOP = -1).', 'PEEK');
      this.triggerShake();
      this.playSound('error');
      this.showToast('Cannot peek: Stack is empty!', 'error');
      return;
    }

    const topIndex = this.items.length - 1;
    const topValue = this.items[topIndex];

    this.playSound('peek');

    // Trigger visual pulse on topmost block
    const topElementDom = this.dom.stackBucket.querySelector('.stack-element.is-top');
    if (topElementDom) {
      topElementDom.classList.remove('animate-peek');
      void topElementDom.offsetWidth; // Force reflow
      topElementDom.classList.add('animate-peek');
    }

    this.setStatus('info', `👁️ Peeked TOP element: "${topValue}" at index [${topIndex}]. (Stack unchanged)`, `PEEK(${topValue})`);
    this.logHistory('PEEK', `Inspected top element "${topValue}" at index [${topIndex}]`);
    this.showToast(`TOP Element: "${topValue}" (Index: ${topIndex})`, 'info');

    // Update peek metric box
    this.dom.metricPeekValue.textContent = `"${topValue}"`;
    this.dom.metricPeekValue.style.color = 'var(--top-highlight)';
  }

  /**
   * Is Empty check: Returns boolean and provides immediate user feedback.
   */
  isEmpty() {
    return this.items.length === 0;
  }

  checkIsEmpty() {
    const empty = this.isEmpty();
    if (empty) {
      this.setStatus('info', '❓ Check: Stack is EMPTY (Size: 0, TOP: -1). Ready for elements.', 'IS_EMPTY? TRUE');
      this.showToast('Stack is EMPTY (size = 0)', 'info');
    } else {
      this.setStatus('info', `❓ Check: Stack is NOT empty. Contains ${this.items.length} element(s). TOP = ${this.items.length - 1}.`, 'IS_EMPTY? FALSE');
      this.showToast(`Stack is NOT empty (${this.items.length} elements)`, 'info');
    }
    this.highlightMetric(this.dom.metricIsEmpty);
    this.logHistory('CHECK', `isEmpty check returned: ${empty ? 'TRUE' : 'FALSE'}`);
  }

  /**
   * Is Full check: Returns boolean and provides immediate user feedback.
   */
  isFull() {
    return this.items.length >= this.maxSize;
  }

  checkIsFull() {
    const full = this.isFull();
    if (full) {
      this.setStatus('warning', `🛑 Check: Stack is FULL! (${this.items.length}/${this.maxSize} slots filled). Next push will cause overflow.`, 'IS_FULL? TRUE');
      this.showToast(`Stack is FULL (${this.maxSize}/${this.maxSize})`, 'warning');
    } else {
      const remaining = this.maxSize - this.items.length;
      this.setStatus('info', `🛑 Check: Stack is NOT full. ${remaining} slot(s) remaining (${this.items.length}/${this.maxSize}).`, 'IS_FULL? FALSE');
      this.showToast(`Stack has ${remaining} slots available`, 'info');
    }
    this.highlightMetric(this.dom.metricIsFull);
    this.logHistory('CHECK', `isFull check returned: ${full ? 'TRUE' : 'FALSE'}`);
  }

  /**
   * Display Stack: Show all elements from top to bottom.
   */
  displayStack() {
    if (this.isEmpty()) {
      this.setStatus('info', '📋 Stack is empty: [ ] (Zero elements to display)', 'DISPLAY_STACK');
      this.showToast('Stack is empty', 'info');
      this.logHistory('DISPLAY', 'Display requested: Stack is empty [ ]');
      return;
    }

    // Top to Bottom list
    const topToBottom = [...this.items].reverse();
    const formatted = topToBottom.map((item, idx) => `[${this.items.length - 1 - idx}]: "${item}"`).join('  ➡️  ');

    this.setStatus('info', `📋 Elements (TOP ➡️ BOTTOM): ${formatted}`, 'DISPLAY_STACK');
    this.logHistory('DISPLAY', `TOP ➡️ BOTTOM: ${topToBottom.join(', ')}`);
    this.showToast(`Displaying ${this.items.length} items (Top to Bottom)`, 'info');
  }

  /**
   * Change Maximum Size: Sets stack capacity with strict validation.
   */
  changeMaxSize() {
    const newSizeVal = parseInt(this.dom.capacityInput.value, 10);

    if (isNaN(newSizeVal) || newSizeVal < 1) {
      this.setStatus('error', '⚠️ Please enter a valid capacity of at least 1.', 'INVALID CAPACITY');
      this.triggerShake();
      this.playSound('error');
      return;
    }

    if (newSizeVal > 12) {
      this.setStatus('warning', '⚠️ Maximum recommended capacity for visual clarity is 12.', 'CAPACITY LIMIT');
      this.dom.capacityInput.value = 12;
      return;
    }

    // Edge case: Cannot decrease capacity lower than current element count without user handling
    if (newSizeVal < this.items.length) {
      this.showConfirmModal(
        'Capacity Smaller Than Current Elements',
        `Current stack has ${this.items.length} elements, but you requested a capacity of ${newSizeVal}. You must either pop elements first or confirm truncating the topmost ${this.items.length - newSizeVal} element(s).`,
        () => {
          this.saveSnapshot(`REDUCE_CAPACITY(${newSizeVal})`);
          // Truncate down to new size
          this.items = this.items.slice(0, newSizeVal);
          this.maxSize = newSizeVal;
          this.render();
          this.setStatus('warning', `⚠️ Capacity set to ${newSizeVal}. Stack was truncated to fit.`, 'CAPACITY MODIFIED');
          this.logHistory('CAPACITY', `Max size reduced to ${newSizeVal} with elements truncated.`);
          this.showToast(`Max capacity changed to ${newSizeVal}`, 'warning');
        }
      );
      return;
    }

    this.saveSnapshot(`SET_CAPACITY(${newSizeVal})`);
    this.maxSize = newSizeVal;
    this.render();
    this.setStatus('success', `⚙️ Maximum capacity successfully updated to ${this.maxSize}.`, 'CAPACITY CHANGED');
    this.logHistory('CAPACITY', `Capacity set to ${this.maxSize}`);
    this.playSound('success');
    this.showToast(`Capacity set to ${this.maxSize}`, 'success');
  }

  /**
   * Clear Stack: Remove all elements after confirmation.
   */
  clearStack() {
    if (this.isEmpty()) {
      this.setStatus('info', 'ℹ️ Stack is already empty.', 'CLEAR_STACK');
      return;
    }

    this.showConfirmModal(
      'Clear All Stack Elements?',
      `Are you sure you want to remove all ${this.items.length} element(s) from the stack? This action can be undone via the Undo button.`,
      () => {
        this.saveSnapshot('CLEAR_STACK');
        const count = this.items.length;
        this.items = [];
        this.render();
        this.setStatus('warning', `🗑️ Stack cleared! Removed all ${count} element(s). TOP is now -1.`, 'CLEAR_STACK');
        this.logHistory('CLEAR', `Stack cleared (${count} items removed)`);
        this.playSound('pop');
        this.showToast('Stack cleared', 'warning');
      }
    );
  }

  /**
   * Reset All: Restores stack to fresh initial state.
   */
  reset() {
    this.showConfirmModal(
      'Reset Visualizer?',
      'This will clear the stack, reset maximum capacity to 7, and reset all indicators. Continue?',
      () => {
        this.items = [];
        this.maxSize = 7;
        this.history = [];
        this.dom.capacityInput.value = 7;
        this.dom.pushInput.value = '';
        this.dom.undoBtn.disabled = true;
        this.render();
        this.setStatus('info', '🔄 Stack reset to default initial state (Capacity: 7, TOP: -1).', 'RESET');
        this.logHistory('RESET', 'Visualizer reset to initial defaults');
        this.playSound('success');
        this.showToast('Reset to initial state', 'info');
      }
    );
  }

  /**
   * Undo: Restores the previous stack state.
   */
  undo() {
    if (this.history.length === 0) return;

    const lastState = this.history.pop();
    this.items = [...lastState.items];
    this.maxSize = lastState.maxSize;
    this.dom.capacityInput.value = this.maxSize;
    this.dom.undoBtn.disabled = this.history.length === 0;

    this.render();
    this.setStatus('info', `↩️ Undid last operation: "${lastState.action}". Stack restored.`, 'UNDO');
    this.logHistory('UNDO', `Reverted operation: "${lastState.action}" (Size: ${this.items.length})`);
    this.playSound('push');
    this.showToast('Operation undone', 'info');
  }

  /**
   * Loads sample data for quick testing.
   */
  loadDemo() {
    this.saveSnapshot('LOAD_DEMO');
    this.maxSize = Math.max(this.maxSize, 5);
    this.dom.capacityInput.value = this.maxSize;
    this.items = ['10', '25', '42', '99'];
    this.render();
    this.setStatus('success', '📦 Loaded 4 demo elements: [10, 25, 42, 99]. TOP is index 3 ("99").', 'LOAD_DEMO');
    this.logHistory('DEMO', 'Loaded demo dataset [10, 25, 42, 99]');
    this.playSound('success');
    this.showToast('Demo data loaded', 'success');
  }

  /* ==========================================================================
     Rendering and UI Updates
     ========================================================================== */

  /**
   * Main render function that synchronizes all visual representations.
   */
  render(animate = false, animType = 'push') {
    const size = this.items.length;
    const topIndex = size - 1;
    const isEmpty = size === 0;
    const isFull = size >= this.maxSize;

    // 1. Update Metrics Panel
    this.dom.metricTop.textContent = isEmpty ? '-1' : `${topIndex}`;
    this.dom.metricSize.textContent = `${size}`;
    this.dom.metricCapacity.textContent = `${this.maxSize}`;
    this.dom.pointerIndexText.textContent = isEmpty ? '-1 (Empty)' : `[${topIndex}]`;

    // Is Empty Badge
    if (isEmpty) {
      this.dom.metricIsEmpty.textContent = 'YES';
      this.dom.metricIsEmpty.className = 'metric-value status-badge badge-yes';
    } else {
      this.dom.metricIsEmpty.textContent = 'NO';
      this.dom.metricIsEmpty.className = 'metric-value status-badge badge-no';
    }

    // Is Full Badge
    if (isFull) {
      this.dom.metricIsFull.textContent = 'YES';
      this.dom.metricIsFull.className = 'metric-value status-badge badge-yes';
    } else {
      this.dom.metricIsFull.textContent = 'NO';
      this.dom.metricIsFull.className = 'metric-value status-badge badge-no';
    }

    // Peek Value metric
    this.dom.metricPeekValue.textContent = isEmpty ? 'None' : `"${this.items[topIndex]}"`;
    this.dom.metricPeekValue.style.color = isEmpty ? 'var(--text-muted)' : 'var(--top-highlight)';

    // 2. Update Top Badge
    if (isEmpty) {
      this.dom.topBadgeValue.textContent = '-1 (Empty)';
      this.dom.topBadgeValue.style.color = 'var(--text-muted)';
    } else {
      this.dom.topBadgeValue.textContent = `${topIndex} ("${this.items[topIndex]}")`;
      this.dom.topBadgeValue.style.color = 'var(--top-highlight)';
    }

    // 3. Update Capacity Fill Bar
    const pct = Math.min(100, Math.round((size / this.maxSize) * 100));
    this.dom.capacityBarFill.style.width = `${pct}%`;
    this.dom.capacityFillText.textContent = `${size} / ${this.maxSize} (${pct}%)`;
    if (isFull) {
      this.dom.capacityBarFill.classList.add('full');
    } else {
      this.dom.capacityBarFill.classList.remove('full');
    }

    // 4. Render Index Markers (Left Column)
    this.renderIndices();

    // 5. Render Stack Bucket Elements (Center Column)
    this.renderBucket(animate, animType);

    // 6. Update TOP Pointer Position
    this.updatePointerPosition();

    // 7. Render Array Representation Box (Right Column)
    this.renderArrayView();
  }

  /**
   * Render index labels corresponding to the stack's current capacity.
   */
  renderIndices() {
    this.dom.indicesColumn.innerHTML = '';
    const topIndex = this.items.length - 1;

    for (let i = 0; i < this.maxSize; i++) {
      const idxLabel = document.createElement('div');
      idxLabel.className = 'index-label';
      idxLabel.textContent = `[${i}]`;

      if (i <= topIndex) {
        idxLabel.classList.add('active');
      }
      if (i === topIndex) {
        idxLabel.classList.add('is-top');
      }

      this.dom.indicesColumn.appendChild(idxLabel);
    }
  }

  /**
   * Render the rectangular stack element cards inside the bucket.
   */
  renderBucket(animate = false, animType = 'push') {
    // Clear elements except empty placeholder
    const existingElements = this.dom.stackBucket.querySelectorAll('.stack-element');
    existingElements.forEach(el => el.remove());

    const size = this.items.length;
    const topIndex = size - 1;

    if (size === 0) {
      this.dom.emptyPlaceholder.style.display = 'flex';
    } else {
      this.dom.emptyPlaceholder.style.display = 'none';

      // Insert elements from bottom (index 0) to top
      this.items.forEach((item, index) => {
        const block = document.createElement('div');
        block.className = 'stack-element';
        block.dataset.index = index;

        const isTop = index === topIndex;
        if (isTop) {
          block.classList.add('is-top');
        }

        // Animate newly pushed topmost element
        if (animate && animType === 'push' && isTop) {
          block.classList.add('animate-push');
        }

        // Content
        const contentSpan = document.createElement('span');
        contentSpan.className = 'element-content';
        contentSpan.textContent = item;
        contentSpan.title = item;

        // Index tag
        const chipSpan = document.createElement('span');
        chipSpan.className = 'element-idx-chip';
        chipSpan.textContent = isTop ? `TOP [${index}]` : `[${index}]`;

        block.appendChild(contentSpan);
        block.appendChild(chipSpan);
        this.dom.stackBucket.appendChild(block);
      });
    }

    // Set bucket height dynamically based on capacity (48px block + 8px gap + padding)
    const minHeight = Math.max(320, (this.maxSize * 56) + 24);
    this.dom.stackBucket.style.minHeight = `${minHeight}px`;
  }

  /**
   * Aligns the TOP pointer marker smoothly with the topmost element or base.
   */
  updatePointerPosition() {
    const size = this.items.length;

    if (size === 0) {
      // Empty position: point near the base
      this.dom.topPointer.style.bottom = '22px';
      this.dom.topPointer.style.opacity = '0.7';
      this.dom.pointerIndexText.textContent = '-1';
    } else {
      // Calculate height based on number of elements
      // Each element is 48px + 8px gap, starting 22px from bottom
      const targetBottom = 22 + ((size - 1) * 56) + 12;
      this.dom.topPointer.style.bottom = `${targetBottom}px`;
      this.dom.topPointer.style.opacity = '1';
      this.dom.pointerIndexText.textContent = `[${size - 1}]`;
    }
  }

  /**
   * Render zero-based array representation: [ val0, val1, ... ]
   */
  renderArrayView() {
    this.dom.arrayItemsContainer.innerHTML = '';

    if (this.items.length === 0) {
      this.dom.arrayItemsContainer.innerHTML = '<span class="empty-array-text">&lt; empty &gt;</span>';
      return;
    }

    const topIndex = this.items.length - 1;

    this.items.forEach((item, index) => {
      const pill = document.createElement('span');
      pill.className = 'array-pill';
      if (index === topIndex) {
        pill.classList.add('is-top');
      }

      pill.innerHTML = `<span>"${item}"</span><span class="array-pill-idx">#${index}${index === topIndex ? ' TOP' : ''}</span>`;
      this.dom.arrayItemsContainer.appendChild(pill);
    });
  }

  /**
   * Update Status Banner with message, type, and operation tag.
   */
  setStatus(type, message, lastOp = null) {
    this.dom.statusBanner.className = `status-banner ${type}`;
    this.dom.statusMessage.innerHTML = message;

    const icons = {
      success: '✅',
      error: '❌',
      warning: '⚠️',
      info: 'ℹ️'
    };
    this.dom.statusIcon.textContent = icons[type] || 'ℹ️';

    if (lastOp) {
      this.dom.lastOpPill.innerHTML = `Last Op: <strong>${lastOp}</strong>`;
    }
  }

  /**
   * Add entry into Execution History log.
   */
  logHistory(type, message) {
    this.operationCount++;
    const entry = document.createElement('div');
    entry.className = `history-entry ${type.toLowerCase()}`;

    const now = new Date();
    const timeStr = now.toTimeString().split(' ')[0];

    entry.innerHTML = `
      <span class="history-text"><strong>#${this.operationCount} [${type}]:</strong> ${message}</span>
      <span class="history-time">${timeStr}</span>
    `;

    this.dom.historyLog.insertBefore(entry, this.dom.historyLog.firstChild);
  }

  /**
   * Shake animation for errors (Stack Overflow / Underflow).
   */
  triggerShake() {
    this.dom.stackBucket.classList.remove('overflow-shake');
    void this.dom.stackBucket.offsetWidth; // Force reflow
    this.dom.stackBucket.classList.add('overflow-shake');
    setTimeout(() => {
      this.dom.stackBucket.classList.remove('overflow-shake');
    }, 450);
  }

  /**
   * Flash a metric card for visual feedback.
   */
  highlightMetric(el) {
    el.style.transform = 'scale(1.25)';
    el.style.transition = 'transform 0.2s ease';
    setTimeout(() => {
      el.style.transform = 'scale(1)';
    }, 250);
  }

  /**
   * Show a transient toast message.
   */
  showToast(text, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.textContent = text;
    this.dom.toastContainer.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(100%)';
      toast.style.transition = 'all 0.3s ease';
      setTimeout(() => toast.remove(), 300);
    }, 2600);
  }

  /**
   * Show styled confirmation modal.
   */
  showConfirmModal(title, message, onConfirm) {
    this.dom.modalTitle.textContent = title;
    this.dom.modalMessage.textContent = message;
    this.onModalConfirm = onConfirm;
    this.dom.confirmModal.classList.add('active');
    this.dom.confirmModal.setAttribute('aria-hidden', 'false');
  }

  closeModal() {
    this.dom.confirmModal.classList.remove('active');
    this.dom.confirmModal.setAttribute('aria-hidden', 'true');
    this.onModalConfirm = null;
  }

  /**
   * Setup Event Listeners for buttons and key shortcuts.
   */
  setupEventListeners() {
    // Push on click or Enter key
    this.dom.pushBtn.addEventListener('click', () => this.push());
    this.dom.pushInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        this.push();
      }
    });

    // Stack Actions
    this.dom.popBtn.addEventListener('click', () => this.pop());
    this.dom.peekBtn.addEventListener('click', () => this.peek());
    this.dom.isEmptyBtn.addEventListener('click', () => this.checkIsEmpty());
    this.dom.isFullBtn.addEventListener('click', () => this.checkIsFull());
    this.dom.displayStackBtn.addEventListener('click', () => this.displayStack());

    // Capacity Change
    this.dom.setCapacityBtn.addEventListener('click', () => this.changeMaxSize());
    this.dom.capacityInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        this.changeMaxSize();
      }
    });

    // Reset, Undo, Clear, Demo
    this.dom.undoBtn.addEventListener('click', () => this.undo());
    this.dom.clearBtn.addEventListener('click', () => this.clearStack());
    this.dom.resetBtn.addEventListener('click', () => this.reset());
    this.dom.sampleDataBtn.addEventListener('click', () => this.loadDemo());
    this.dom.clearLogBtn.addEventListener('click', () => {
      this.dom.historyLog.innerHTML = '';
      this.showToast('Log cleared', 'info');
    });

    // Modal Actions
    this.dom.modalConfirmBtn.addEventListener('click', () => {
      if (typeof this.onModalConfirm === 'function') {
        this.onModalConfirm();
      }
      this.closeModal();
    });
    this.dom.modalCancelBtn.addEventListener('click', () => this.closeModal());
    this.dom.confirmModal.addEventListener('click', (e) => {
      if (e.target === this.dom.confirmModal) {
        this.closeModal();
      }
    });

    // Sound Toggle
    this.dom.soundToggleBtn.addEventListener('click', () => {
      this.soundEnabled = !this.soundEnabled;
      const icon = this.dom.soundToggleBtn.querySelector('.sound-icon');
      const text = this.dom.soundToggleBtn.querySelector('.sound-text');
      if (this.soundEnabled) {
        icon.textContent = '🔊';
        text.textContent = 'Sound ON';
        this.playSound('push');
        this.showToast('Sound enabled', 'info');
      } else {
        icon.textContent = '🔇';
        text.textContent = 'Sound OFF';
        this.showToast('Sound muted', 'info');
      }
    });

    // Theme Toggle
    this.dom.themeToggleBtn.addEventListener('click', () => this.toggleTheme());
  }

  /**
   * Theme configuration (Dark / Light mode).
   */
  setupTheme() {
    const savedTheme = localStorage.getItem('stack-visualizer-theme') || 'dark';
    document.body.setAttribute('data-theme', savedTheme);
    this.updateThemeButton(savedTheme);
  }

  toggleTheme() {
    const currentTheme = document.body.getAttribute('data-theme') || 'dark';
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    document.body.setAttribute('data-theme', newTheme);
    localStorage.setItem('stack-visualizer-theme', newTheme);
    this.updateThemeButton(newTheme);
    this.playSound('peek');
  }

  updateThemeButton(theme) {
    const icon = this.dom.themeToggleBtn.querySelector('.theme-icon');
    const text = this.dom.themeToggleBtn.querySelector('.theme-text');
    if (theme === 'light') {
      icon.textContent = '🌙';
      text.textContent = 'Dark Mode';
    } else {
      icon.textContent = '☀️';
      text.textContent = 'Light Mode';
    }
  }
}

// Initialize when DOM content is loaded
document.addEventListener('DOMContentLoaded', () => {
  window.stackApp = new StackVisualizer();
});
