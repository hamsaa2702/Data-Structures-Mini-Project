/**
 * DS MODULE 3 – LINKED LISTS VISUALIZER
 * Interactive Educational Simulator for SLL, DLL, and CSLL
 * Standard Engineering Curriculum Compliance
 */

// ===================================================================
// Memory Address Simulator for Realistic C Pointers
// ===================================================================
let globalAddressCounter = 0x1000;
function allocateAddress() {
  const addr = "0x" + globalAddressCounter.toString(16).toUpperCase();
  globalAddressCounter += 0x20; // 32 bytes offset simulation
  return addr;
}

// ===================================================================
// Data Structures: Node Classes
// ===================================================================

/**
 * Singly Linked List Node
 * Fields: data, addr (pointer to next node or null)
 */
class SLLNode {
  constructor(data) {
    this.id = "sll-" + Math.random().toString(36).substring(2, 9);
    this.addr = allocateAddress(); // Simulated memory location
    this.data = data;
    this.next = null; // Pointer to next node
  }
}

/**
 * Doubly Linked List Node
 * Fields: prev, data, next
 */
class DLLNode {
  constructor(data) {
    this.id = "dll-" + Math.random().toString(36).substring(2, 9);
    this.addr = allocateAddress();
    this.data = data;
    this.prev = null; // Pointer to previous node
    this.next = null; // Pointer to next node
  }
}

/**
 * Circular Singly Linked List Node
 * Fields: data, addr (pointer to next node; loops back to first node)
 */
class CSLLNode {
  constructor(data) {
    this.id = "csll-" + Math.random().toString(36).substring(2, 9);
    this.addr = allocateAddress();
    this.data = data;
    this.next = null; // Points to next node (or to self if single node)
  }
}

// ===================================================================
// Linked List Manager Classes with Pure C-Style Algorithms
// ===================================================================

/**
 * Singly Linked List (SLL)
 * Managed via `START` pointer. Last node points to NULL.
 */
class SinglyLinkedList {
  constructor() {
    this.START = null;
  }

  // Restore initial state: 10 -> 20 -> 30 -> NULL
  resetToDefault() {
    const n1 = new SLLNode(10);
    const n2 = new SLLNode(20);
    const n3 = new SLLNode(30);
    n1.next = n2;
    n2.next = n3;
    n3.next = null;
    this.START = n1;
  }

  clear() {
    this.START = null;
  }

  toArray() {
    const nodes = [];
    let cur = this.START;
    while (cur !== null) {
      nodes.push(cur);
      cur = cur.next;
    }
    return nodes;
  }

  size() {
    return this.toArray().length;
  }

  /**
   * Operation A: Insertion at Beginning
   * 1. temp = new Node(data)
   * 2. temp.next = START
   * 3. START = temp
   */
  insertBeginning(data) {
    const temp = new SLLNode(data);
    temp.next = this.START;
    this.START = temp;
    return {
      success: true,
      newNodeId: temp.id,
      code: `// Insertion at Beginning
struct Node *temp = (struct Node*)malloc(sizeof(struct Node));
temp->data = ${data};
temp->addr = START;  // Connect new node to previous head
START = temp;        // Move START pointer to new node`,
      why: "The new node's address field (temp->addr) must first point to the current START before updating START. If START was updated first, the reference to the existing list would be permanently lost in memory (memory leak)."
    };
  }

  /**
   * Operation B: Insertion at End
   * 1. temp = new Node(data)
   * 2. If START == null: START = temp
   * 3. Else: traverse to last node, cur.next = temp
   * 4. temp.next = null
   */
  insertEnd(data) {
    const temp = new SLLNode(data);
    temp.next = null;

    if (this.START === null) {
      this.START = temp;
      return {
        success: true,
        newNodeId: temp.id,
        code: `// Insertion at End (Empty List case)
struct Node *temp = (struct Node*)malloc(sizeof(struct Node));
temp->data = ${data};
temp->addr = NULL;
START = temp;`,
        why: "When the list is empty (START == NULL), inserting at the end is identical to inserting at the beginning: START directly takes the address of the newly allocated node."
      };
    }

    let cur = this.START;
    while (cur.next !== null) {
      cur = cur.next;
    }
    cur.next = temp;

    return {
      success: true,
      newNodeId: temp.id,
      code: `// Insertion at End
struct Node *temp = (struct Node*)malloc(sizeof(struct Node));
temp->data = ${data};
temp->addr = NULL;

struct Node *cur = START;
while (cur->addr != NULL) {
    cur = cur->addr;  // Traverse until the last node
}
cur->addr = temp;     // Link old last node to new node`,
      why: "A singly linked list only provides forward navigation starting from START. To insert at the end, we must traverse from node to node until cur->addr == NULL, then link that final node to temp."
    };
  }

  /**
   * Operation C: Deletion at Beginning
   * 1. If START == null: error
   * 2. temp = START
   * 3. START = START.next
   * 4. free(temp)
   */
  deleteBeginning() {
    if (this.START === null) {
      return { success: false, error: "Underflow: Cannot delete from an empty list." };
    }
    const deletedNode = this.START;
    this.START = this.START.next;
    return {
      success: true,
      deletedNodeId: deletedNode.id,
      deletedValue: deletedNode.data,
      code: `// Deletion at Beginning
if (START == NULL) {
    printf("List is empty\\n");
    return;
}
struct Node *temp = START;
START = START->addr;  // Advance head pointer to second node
free(temp);           // Deallocate memory of old head`,
      why: "To remove the first node, START is moved to START->addr. The old first node is temporarily held in a pointer variable so its memory can be safely deallocated using free()."
    };
  }

  /**
   * Operation D: Deletion at End
   * 1. If empty: error
   * 2. If single node: START = null
   * 3. Else: find cur where cur.next.next == null; cur.next = null
   */
  deleteEnd() {
    if (this.START === null) {
      return { success: false, error: "Underflow: Cannot delete from an empty list." };
    }

    if (this.START.next === null) {
      const deletedNode = this.START;
      this.START = null;
      return {
        success: true,
        deletedNodeId: deletedNode.id,
        deletedValue: deletedNode.data,
        code: `// Deletion at End (Single Node case)
struct Node *temp = START;
START = NULL;  // List becomes empty
free(temp);`,
        why: "When only one node exists (START->addr == NULL), deleting the end leaves the list completely empty, so START must be set to NULL."
      };
    }

    let cur = this.START;
    while (cur.next.next !== null) {
      cur = cur.next;
    }
    const deletedNode = cur.next;
    cur.next = null;

    return {
      success: true,
      deletedNodeId: deletedNode.id,
      deletedValue: deletedNode.data,
      code: `// Deletion at End
struct Node *cur = START;
while (cur->addr->addr != NULL) {
    cur = cur->addr;  // Traverse to second-to-last node
}
struct Node *temp = cur->addr; // The last node
cur->addr = NULL;              // Break link to last node
free(temp);`,
      why: "Because singly linked lists cannot navigate backward from the last node, we must stop traversal at the second-to-last node (whose cur->addr->addr is NULL) so we can update its address field to NULL."
    };
  }

  /**
   * Operation E: Insertion at Given Position (1-Based)
   */
  insertAtPosition(data, pos) {
    const n = this.size();
    if (pos < 1 || pos > n + 1) {
      return {
        success: false,
        error: `Invalid position ${pos}. Valid position range is 1 to ${n + 1}.`
      };
    }

    if (pos === 1) {
      return this.insertBeginning(data);
    }
    if (pos === n + 1) {
      return this.insertEnd(data);
    }

    const temp = new SLLNode(data);
    let cur = this.START;
    // Traverse to node at pos - 1
    for (let i = 1; i < pos - 1; i++) {
      cur = cur.next;
    }
    temp.next = cur.next;
    cur.next = temp;

    return {
      success: true,
      newNodeId: temp.id,
      code: `// Insertion at Position ${pos}
struct Node *temp = (struct Node*)malloc(sizeof(struct Node));
temp->data = ${data};

struct Node *cur = START;
for (int i = 1; i < ${pos} - 1; i++) {
    cur = cur->addr;  // Reach node at index ${pos - 1}
}
temp->addr = cur->addr;  // Step 1: Connect temp to next node
cur->addr = temp;        // Step 2: Connect cur to temp`,
      why: `To insert at position ${pos}, we link temp->addr to cur->addr first, then update cur->addr = temp. This maintains chain integrity without breaking access to following nodes.`
    };
  }

  /**
   * Operation F: Deletion at Given Position (1-Based)
   */
  deleteAtPosition(pos) {
    const n = this.size();
    if (n === 0) {
      return { success: false, error: "Underflow: Cannot delete from an empty list." };
    }
    if (pos < 1 || pos > n) {
      return {
        success: false,
        error: `Invalid position ${pos}. Valid position range is 1 to ${n}.`
      };
    }

    if (pos === 1) {
      return this.deleteBeginning();
    }
    if (pos === n) {
      return this.deleteEnd();
    }

    let cur = this.START;
    for (let i = 1; i < pos - 1; i++) {
      cur = cur.next;
    }
    const deletedNode = cur.next;
    cur.next = deletedNode.next;

    return {
      success: true,
      deletedNodeId: deletedNode.id,
      deletedValue: deletedNode.data,
      code: `// Deletion at Position ${pos}
struct Node *cur = START;
for (int i = 1; i < ${pos} - 1; i++) {
    cur = cur->addr;  // Reach node at index ${pos - 1}
}
struct Node *temp = cur->addr; // Node to delete
cur->addr = temp->addr;        // Bypass deleted node
free(temp);`,
      why: `The pointer cur->addr is reassigned to bypass the node at position ${pos} (cur->addr = temp->addr). Memory occupied by temp is then freed.`
    };
  }
}

/**
 * Doubly Linked List (DLL)
 * Managed via `START`. Each node contains `prev`, `data`, and `next`.
 * First node's prev == NULL, Last node's next == NULL.
 */
class DoublyLinkedList {
  constructor() {
    this.START = null;
  }

  resetToDefault() {
    const n1 = new DLLNode(10);
    const n2 = new DLLNode(20);
    const n3 = new DLLNode(30);

    n1.prev = null;
    n1.next = n2;

    n2.prev = n1;
    n2.next = n3;

    n3.prev = n2;
    n3.next = null;

    this.START = n1;
  }

  clear() {
    this.START = null;
  }

  toArray() {
    const nodes = [];
    let cur = this.START;
    while (cur !== null) {
      nodes.push(cur);
      cur = cur.next;
    }
    return nodes;
  }

  size() {
    return this.toArray().length;
  }

  /**
   * Operation A: Insertion at Beginning
   * 1. temp.prev = null, temp.next = START
   * 2. if (START != null) START.prev = temp
   * 3. START = temp
   */
  insertBeginning(data) {
    const temp = new DLLNode(data);
    temp.prev = null;
    temp.next = this.START;

    if (this.START !== null) {
      this.START.prev = temp;
    }
    this.START = temp;

    return {
      success: true,
      newNodeId: temp.id,
      code: `// DLL Insertion at Beginning
struct Node *temp = (struct Node*)malloc(sizeof(struct Node));
temp->data = ${data};
temp->prev = NULL;
temp->next = START;

if (START != NULL) {
    START->prev = temp; // Link old head back to new node
}
START = temp;           // Update START pointer`,
      why: "In a doubly linked list, both forward (next) and backward (prev) links must be initialized. When inserting at the beginning, the new node's prev is NULL, its next is old START, and if the list wasn't empty, old START's prev must point back to temp."
    };
  }

  /**
   * Operation B: Insertion at End
   * 1. temp.next = null
   * 2. If START == null: temp.prev = null, START = temp
   * 3. Else: traverse to last; last.next = temp; temp.prev = last
   */
  insertEnd(data) {
    const temp = new DLLNode(data);
    temp.next = null;

    if (this.START === null) {
      temp.prev = null;
      this.START = temp;
      return {
        success: true,
        newNodeId: temp.id,
        code: `// DLL Insertion at End (Empty List)
struct Node *temp = (struct Node*)malloc(sizeof(struct Node));
temp->data = ${data};
temp->prev = NULL;
temp->next = NULL;
START = temp;`,
        why: "When inserting into an empty doubly linked list, the single node has both its prev and next pointers set to NULL."
      };
    }

    let cur = this.START;
    while (cur.next !== null) {
      cur = cur.next;
    }
    cur.next = temp;
    temp.prev = cur;

    return {
      success: true,
      newNodeId: temp.id,
      code: `// DLL Insertion at End
struct Node *temp = (struct Node*)malloc(sizeof(struct Node));
temp->data = ${data};
temp->next = NULL;

struct Node *cur = START;
while (cur->next != NULL) {
    cur = cur->next;    // Traverse to last node
}
cur->next = temp;       // Old last points forward to temp
temp->prev = cur;       // Temp points backward to old last`,
      why: "Traverse to the current tail node (cur->next == NULL). Link cur->next = temp and establish the reverse connection temp->prev = cur to maintain bidirectional integrity."
    };
  }

  /**
   * Operation C: Deletion at Beginning
   * 1. If empty: error
   * 2. START = START.next
   * 3. if (START != null) START.prev = null
   */
  deleteBeginning() {
    if (this.START === null) {
      return { success: false, error: "Underflow: Cannot delete from an empty list." };
    }
    const deletedNode = this.START;
    this.START = this.START.next;
    if (this.START !== null) {
      this.START.prev = null;
    }

    return {
      success: true,
      deletedNodeId: deletedNode.id,
      deletedValue: deletedNode.data,
      code: `// DLL Deletion at Beginning
if (START == NULL) {
    printf("List is empty\\n");
    return;
}
struct Node *temp = START;
START = START->next;     // Advance START to second node

if (START != NULL) {
    START->prev = NULL;  // New first node's prev must be NULL
}
free(temp);`,
      why: "After advancing START to the second node, if that node exists, its prev pointer must be reset to NULL because the first node of a doubly linked list cannot have a previous node."
    };
  }

  /**
   * Operation D: Deletion at End
   * 1. If empty: error
   * 2. If single node: START = null
   * 3. Else: traverse to last; last.prev.next = null
   */
  deleteEnd() {
    if (this.START === null) {
      return { success: false, error: "Underflow: Cannot delete from an empty list." };
    }

    if (this.START.next === null) {
      const deletedNode = this.START;
      this.START = null;
      return {
        success: true,
        deletedNodeId: deletedNode.id,
        deletedValue: deletedNode.data,
        code: `// DLL Deletion at End (Single Node)
struct Node *temp = START;
START = NULL;
free(temp);`,
        why: "Deleting the only node resets the list to empty (START = NULL)."
      };
    }

    let cur = this.START;
    while (cur.next !== null) {
      cur = cur.next;
    }
    const deletedNode = cur;
    cur.prev.next = null; // Disconnect tail

    return {
      success: true,
      deletedNodeId: deletedNode.id,
      deletedValue: deletedNode.data,
      code: `// DLL Deletion at End
struct Node *cur = START;
while (cur->next != NULL) {
    cur = cur->next;     // Traverse to last node
}
cur->prev->next = NULL;  // Second-to-last node becomes the new tail
free(cur);`,
      why: "Because of the prev pointer, once we reach the last node (cur), we can directly access its predecessor (cur->prev) and set cur->prev->next = NULL without needing a secondary trailing pointer."
    };
  }

  /**
   * Operation E: Insertion at Position (1-Based)
   */
  insertAtPosition(data, pos) {
    const n = this.size();
    if (pos < 1 || pos > n + 1) {
      return {
        success: false,
        error: `Invalid position ${pos}. Valid position range is 1 to ${n + 1}.`
      };
    }

    if (pos === 1) {
      return this.insertBeginning(data);
    }
    if (pos === n + 1) {
      return this.insertEnd(data);
    }

    const temp = new DLLNode(data);
    let cur = this.START;
    for (let i = 1; i < pos; i++) {
      cur = cur.next;
    }
    // cur is currently at position `pos`. We insert `temp` before `cur`.
    temp.prev = cur.prev;
    temp.next = cur;
    cur.prev.next = temp;
    cur.prev = temp;

    return {
      success: true,
      newNodeId: temp.id,
      code: `// DLL Insertion at Position ${pos}
struct Node *temp = (struct Node*)malloc(sizeof(struct Node));
temp->data = ${data};

struct Node *cur = START;
for (int i = 1; i < ${pos}; i++) {
    cur = cur->next; // Reach node at position ${pos}
}
temp->prev = cur->prev;
temp->next = cur;
cur->prev->next = temp;
cur->prev = temp;`,
      why: `Four pointer assignments are strictly required: temp->prev connects to predecessor, temp->next connects to cur, predecessor's next connects to temp, and cur's prev connects to temp.`
    };
  }

  /**
   * Operation F: Deletion at Position (1-Based)
   */
  deleteAtPosition(pos) {
    const n = this.size();
    if (n === 0) {
      return { success: false, error: "Underflow: Cannot delete from an empty list." };
    }
    if (pos < 1 || pos > n) {
      return {
        success: false,
        error: `Invalid position ${pos}. Valid position range is 1 to ${n}.`
      };
    }

    if (pos === 1) {
      return this.deleteBeginning();
    }
    if (pos === n) {
      return this.deleteEnd();
    }

    let cur = this.START;
    for (let i = 1; i < pos; i++) {
      cur = cur.next;
    }
    // cur is the node to delete
    cur.prev.next = cur.next;
    cur.next.prev = cur.prev;

    return {
      success: true,
      deletedNodeId: cur.id,
      deletedValue: cur.data,
      code: `// DLL Deletion at Position ${pos}
struct Node *cur = START;
for (int i = 1; i < ${pos}; i++) {
    cur = cur->next; // Reach node to be deleted
}
cur->prev->next = cur->next; // Predecessor skips cur
cur->next->prev = cur->prev; // Successor skips cur
free(cur);`,
      why: `The node is unlinked by linking its predecessor directly to its successor (cur->prev->next = cur->next) and its successor directly to its predecessor (cur->next->prev = cur->prev).`
    };
  }
}

/**
 * Circular Singly Linked List (CSLL)
 * Managed via `LAST` pointer (Strict college notes specification).
 * - LAST points to the last node.
 * - LAST.next points to the first node.
 * - The last node must NEVER point to NULL.
 * - If list is empty: LAST = NULL.
 * - If single node: node.next points to itself.
 * - Single main Insert operation! (No separate Insert Beginning / End).
 */
class CircularSinglyLinkedList {
  constructor() {
    this.LAST = null;
  }

  resetToDefault() {
    const n1 = new CSLLNode(10);
    const n2 = new CSLLNode(20);
    const n3 = new CSLLNode(30);

    n1.next = n2;
    n2.next = n3;
    n3.next = n1; // Circular link back to first node!

    this.LAST = n3; // LAST points to 30
  }

  clear() {
    this.LAST = null;
  }

  /**
   * Traverse starting from first node (LAST.next) until we loop back to first node.
   * Guaranteed safe against infinite loops.
   */
  toArray() {
    if (this.LAST === null) return [];
    const nodes = [];
    let cur = this.LAST.next; // First node
    let count = 0;
    const maxSafety = 1000;

    do {
      nodes.push(cur);
      cur = cur.next;
      count++;
    } while (cur !== this.LAST.next && cur !== null && count < maxSafety);

    return nodes;
  }

  size() {
    return this.toArray().length;
  }

  /**
   * Main Operation A: Insert (Single operation as requested)
   * Algorithm from notes:
   * 1. temp = new Node(item)
   * 2. If LAST == NULL: temp.addr = temp; return temp as LAST.
   * 3. Else: temp.addr = LAST.addr; LAST.addr = temp; return LAST.
   * (Inserts immediately after LAST, which is the beginning of the list, without changing LAST).
   */
  insert(data) {
    const temp = new CSLLNode(data);

    if (this.LAST === null) {
      temp.next = temp; // Points to itself
      this.LAST = temp;
      return {
        success: true,
        newNodeId: temp.id,
        code: `// CSLL Insert (Empty List)
struct Node *temp = (struct Node*)malloc(sizeof(struct Node));
temp->data = ${data};
temp->addr = temp;  // Points to itself in circular form
LAST = temp;`,
        why: "In an empty circular list, the single node must point its address field back to itself so the circular traversal invariant (cur->addr != NULL) holds true."
      };
    }

    // Insert immediately after LAST (at the beginning of the list)
    temp.next = this.LAST.next;
    this.LAST.next = temp;
    // LAST remains unchanged!

    return {
      success: true,
      newNodeId: temp.id,
      code: `// CSLL Insert (After LAST -> At Beginning)
struct Node *temp = (struct Node*)malloc(sizeof(struct Node));
temp->data = ${data};
temp->addr = LAST->addr; // 1. temp points to current first node
LAST->addr = temp;       // 2. LAST connects to temp as new first node
// Note: LAST pointer remains unchanged!`,
      why: "Because LAST->addr represents the first node, inserting immediately after LAST effectively prepends the node to the list. Keeping LAST pointing to the same tail node preserves O(1) insertion at the beginning without needing a START pointer."
    };
  }

  /**
   * Operation B: Delete Beginning
   * 1. If LAST == null: show "List is empty"
   * 2. temp = LAST.addr
   * 3. If temp == LAST: single node; remove it; LAST = null
   * 4. Else: LAST.addr = temp.addr
   * 5. Remove old first node. Keep LAST unchanged.
   */
  deleteBeginning() {
    if (this.LAST === null) {
      return { success: false, error: "Underflow: List is empty." };
    }

    const temp = this.LAST.next; // First node

    if (temp === this.LAST) {
      // Only one node exists
      this.LAST = null;
      return {
        success: true,
        deletedNodeId: temp.id,
        deletedValue: temp.data,
        code: `// CSLL Delete Beginning (Single Node)
struct Node *temp = LAST->addr;
if (temp == LAST) {
    LAST = NULL; // List becomes empty
    free(temp);
}`,
        why: "When only one node exists, temp == LAST and temp->addr == temp. Deleting this single node reduces the list to empty, so LAST is set to NULL."
      };
    }

    // Multiple nodes: LAST.addr = temp.addr
    this.LAST.next = temp.next;
    // LAST remains unchanged

    return {
      success: true,
      deletedNodeId: temp.id,
      deletedValue: temp.data,
      code: `// CSLL Delete Beginning
struct Node *temp = LAST->addr; // First node
LAST->addr = temp->addr;        // LAST now points to the 2nd node
free(temp);                     // Free old first node
// LAST pointer remains unchanged`,
      why: "The last node's address field (LAST->addr) is updated to bypass the first node and point directly to the second node (temp->addr). The LAST pointer itself does not change."
    };
  }

  /**
   * Operation C: Delete End
   * 1. If LAST == null: show "List is empty"
   * 2. If LAST.addr == LAST: remove only node; LAST = null
   * 3. Else: traverse from first node LAST.addr. Find node cur where cur.addr == LAST.
   * 4. cur.addr = LAST.addr
   * 5. Remove old last node.
   * 6. Update LAST = cur.
   */
  deleteEnd() {
    if (this.LAST === null) {
      return { success: false, error: "Underflow: List is empty." };
    }

    if (this.LAST.next === this.LAST) {
      const deletedNode = this.LAST;
      this.LAST = null;
      return {
        success: true,
        deletedNodeId: deletedNode.id,
        deletedValue: deletedNode.data,
        code: `// CSLL Delete End (Single Node)
struct Node *temp = LAST;
LAST = NULL;
free(temp);`,
        why: "When only one node is in the list, removing the end leaves the list completely empty, setting LAST = NULL."
      };
    }

    // Traverse from first node (LAST.next) to find node whose next == LAST
    let cur = this.LAST.next;
    while (cur.next !== this.LAST) {
      cur = cur.next;
    }

    const oldLast = this.LAST;
    cur.next = this.LAST.next; // New last points to first node
    this.LAST = cur;           // Update LAST pointer to cur

    return {
      success: true,
      deletedNodeId: oldLast.id,
      deletedValue: oldLast.data,
      code: `// CSLL Delete End
struct Node *cur = LAST->addr; // Start traversal at first node
while (cur->addr != LAST) {
    cur = cur->addr;           // Find node before LAST
}
cur->addr = LAST->addr;        // cur points back to first node
free(LAST);                    // Deallocate old last node
LAST = cur;                    // LAST now points to cur`,
      why: "Because we have a singly linked circular structure, we must traverse around the circle from the first node until finding the node cur whose cur->addr == LAST. We link cur->addr back to the first node (LAST->addr) and update LAST = cur."
    };
  }

  /**
   * Position Operations for CSLL (Optional Feature)
   * 1-based positions.
   * pos 1 => same as main Insert (beginning)
   * pos n + 1 => inserts new last node and updates LAST!
   */
  insertAtPosition(data, pos) {
    const n = this.size();
    if (pos < 1 || pos > n + 1) {
      return {
        success: false,
        error: `Invalid position ${pos}. Valid position range is 1 to ${n + 1}.`
      };
    }

    if (pos === 1) {
      return this.insert(data);
    }

    if (pos === n + 1) {
      // Insert at End in CSLL:
      // temp.addr = LAST.addr; LAST.addr = temp; LAST = temp;
      const temp = new CSLLNode(data);
      if (this.LAST === null) {
        temp.next = temp;
        this.LAST = temp;
      } else {
        temp.next = this.LAST.next;
        this.LAST.next = temp;
        this.LAST = temp; // Note: updates LAST to temp!
      }
      return {
        success: true,
        newNodeId: temp.id,
        code: `// CSLL Insert at Position ${pos} (At End)
struct Node *temp = (struct Node*)malloc(sizeof(struct Node));
temp->data = ${data};
temp->addr = LAST->addr; // Connects to first node
LAST->addr = temp;       // Old last connects to temp
LAST = temp;             // Update LAST pointer to temp!`,
        why: `Inserting at position ${pos} (n + 1) makes the new node the tail of the list. We attach it after old LAST, maintain circular link to the first node, and advance LAST to temp.`
      };
    }

    // Intermediate position: traverse from first node
    const temp = new CSLLNode(data);
    let cur = this.LAST.next; // First node
    for (let i = 1; i < pos - 1; i++) {
      cur = cur.next;
    }
    temp.next = cur.next;
    cur.next = temp;

    return {
      success: true,
      newNodeId: temp.id,
      code: `// CSLL Insert at Position ${pos} (Intermediate)
struct Node *temp = (struct Node*)malloc(sizeof(struct Node));
temp->data = ${data};
struct Node *cur = LAST->addr;
for (int i = 1; i < ${pos} - 1; i++) {
    cur = cur->addr;
}
temp->addr = cur->addr;
cur->addr = temp;`,
      why: `Traverse to node at index ${pos - 1} starting from LAST->addr. Splice temp between cur and cur->addr, preserving the circular loop without modifying the LAST pointer.`
    };
  }

  deleteAtPosition(pos) {
    const n = this.size();
    if (n === 0) {
      return { success: false, error: "Underflow: List is empty." };
    }
    if (pos < 1 || pos > n) {
      return {
        success: false,
        error: `Invalid position ${pos}. Valid position range is 1 to ${n}.`
      };
    }

    if (pos === 1) {
      return this.deleteBeginning();
    }
    if (pos === n) {
      return this.deleteEnd();
    }

    // Intermediate deletion:
    let cur = this.LAST.next;
    for (let i = 1; i < pos - 1; i++) {
      cur = cur.next;
    }
    const deletedNode = cur.next;
    cur.next = deletedNode.next;

    return {
      success: true,
      deletedNodeId: deletedNode.id,
      deletedValue: deletedNode.data,
      code: `// CSLL Deletion at Position ${pos} (Intermediate)
struct Node *cur = LAST->addr;
for (int i = 1; i < ${pos} - 1; i++) {
    cur = cur->addr;
}
struct Node *temp = cur->addr;
cur->addr = temp->addr; // Bypass deleted node
free(temp);`,
      why: `Traverse from the first node to node at position ${pos - 1}. Relink its addr field to skip the target node, leaving the circular chain fully connected.`
    };
  }
}

// ===================================================================
// Educational Theory & Guide Database
// ===================================================================

const THEORY_CONTENT = {
  sll: [
    {
      title: "Structure & Definition",
      body: `A Singly Linked List (SLL) consists of nodes where each node contains two fields:
      <ul>
        <li><strong>data:</strong> The stored integer value or information.</li>
        <li><strong>addr (or next):</strong> Pointer containing memory address of the next node.</li>
      </ul>
      The sequence terminates with the last node pointing to <code>NULL</code>.`
    },
    {
      title: "Pointers & Traversal",
      body: `Managed by a single pointer named <code>START</code> (or <code>head</code>).
      <ul>
        <li><strong>Beginning Insertion/Deletion:</strong> O(1) time complexity — only requires updating <code>START</code>.</li>
        <li><strong>End/Position Operations:</strong> O(n) time complexity — requires sequential traversal from <code>START</code>.</li>
        <li><strong>Unidirectional:</strong> Navigation is strictly one-way (forward).</li>
      </ul>`
    },
    {
      title: "Common Exam Pitfalls",
      body: `<ul>
        <li>Updating <code>START = temp</code> before <code>temp->addr = START</code> results in losing access to the rest of the list.</li>
        <li>Forgetting to set the last node's <code>addr = NULL</code> causes undefined behavior and illegal memory access.</li>
        <li>Always free deallocated memory to prevent memory leaks in C.</li>
      </ul>`
    }
  ],
  dll: [
    {
      title: "Structure & Definition",
      body: `A Doubly Linked List (DLL) consists of nodes with three fields:
      <ul>
        <li><strong>prev:</strong> Pointer to the previous node (First node has <code>prev = NULL</code>).</li>
        <li><strong>data:</strong> The stored integer payload.</li>
        <li><strong>next:</strong> Pointer to the following node (Last node has <code>next = NULL</code>).</li>
      </ul>`
    },
    {
      title: "Bidirectional Traversal",
      body: `<ul>
        <li>Allows bidirectional traversal (forward and backward).</li>
        <li>Deletion of a node given its pointer is O(1) without needing a search for predecessor.</li>
        <li>Trade-off: Requires extra memory (an extra pointer per node) and 4 pointer assignments per insertion.</li>
      </ul>`
    },
    {
      title: "Pointer Invariant Checks",
      body: `After every operation, verify both directions:
      <ul>
        <li><code>node->next->prev == node</code> (for all interior nodes).</li>
        <li><code>START->prev == NULL</code> (head boundary).</li>
        <li><code>TAIL->next == NULL</code> (tail boundary).</li>
      </ul>`
    }
  ],
  csll: [
    {
      title: "LAST Pointer Representation",
      body: `Following our university curriculum notes:
      <ul>
        <li>Managed using a <code>LAST</code> pointer, <strong>not</strong> a <code>START</code> pointer!</li>
        <li><code>LAST</code> points directly to the last node.</li>
        <li><code>LAST->addr</code> points to the first node.</li>
        <li><strong>Zero NULL pointers:</strong> The last node NEVER points to NULL; it wraps around to the first node.</li>
      </ul>`
    },
    {
      title: "Unified O(1) Insert",
      body: `With the <code>LAST</code> pointer, inserting at the beginning is achieved with <strong>ONE</strong> single function:
      <ul>
        <li><code>temp->addr = LAST->addr;</code></li>
        <li><code>LAST->addr = temp;</code></li>
        <li>Leaving <code>LAST</code> unchanged inserts at the front in O(1) time!</li>
      </ul>`
    },
    {
      title: "Termination & Deletion Rules",
      body: `<ul>
        <li><strong>Empty List:</strong> <code>LAST == NULL</code>.</li>
        <li><strong>Single Node:</strong> <code>LAST->addr == LAST</code> (self-loop).</li>
        <li><strong>Delete End:</strong> Must traverse from <code>LAST->addr</code> to find the node before <code>LAST</code>.</li>
      </ul>`
    }
  ]
};

// ===================================================================
// Application Controller
// ===================================================================

class VisualizerApp {
  constructor() {
    // Current Active Tab: 'sll' | 'dll' | 'csll'
    this.currentType = "sll";

    // Linked List Instances
    this.sll = new SinglyLinkedList();
    this.dll = new DoublyLinkedList();
    this.csll = new CircularSinglyLinkedList();

    // Initialize Default Lists
    this.sll.resetToDefault();
    this.dll.resetToDefault();
    this.csll.resetToDefault();

    // DOM Elements
    this.cacheElements();

    // Bind Event Listeners
    this.initEventListeners();

    // Initial Render
    this.render();

    // Step Explainer Modal State
    this.modalSteps = [];
    this.currentModalStepIndex = 0;
  }

  cacheElements() {
    // Tabs
    this.tabSLL = document.getElementById("tab-sll");
    this.tabDLL = document.getElementById("tab-dll");
    this.tabCSLL = document.getElementById("tab-csll");

    // Stats
    this.nodeCountBadge = document.getElementById("node-count");
    this.primaryPtrLabel = document.getElementById("primary-ptr-label");
    this.primaryPtrVal = document.getElementById("primary-ptr-val");
    this.listPreviewText = document.getElementById("list-preview-text");
    this.statusPill = document.getElementById("status-pill");
    this.statusMessage = document.getElementById("status-message");

    // Canvas
    this.currentListTitle = document.getElementById("current-list-title");
    this.currentListRule = document.getElementById("current-list-rule");
    this.canvasViewport = document.getElementById("canvas-viewport");
    this.canvasSVG = document.getElementById("canvas-svg");
    this.nodesContainer = document.getElementById("nodes-container");
    this.stepNarration = document.getElementById("step-narration");
    this.stepBadge = document.getElementById("step-badge");
    this.stepText = document.getElementById("step-text");

    // Header Actions
    this.btnShowSteps = document.getElementById("btn-show-steps");
    this.btnReset = document.getElementById("btn-reset");
    this.btnClear = document.getElementById("btn-clear");

    // Controls
    this.nodeValueInput = document.getElementById("node-value");
    this.btnRandomVal = document.getElementById("btn-random-val");
    this.sllDllOps = document.getElementById("sll-dll-ops");
    this.csllOps = document.getElementById("csll-ops");

    // SLL/DLL Buttons
    this.btnInsertBeg = document.getElementById("btn-insert-beg");
    this.btnInsertEnd = document.getElementById("btn-insert-end");
    this.btnDelBeg = document.getElementById("btn-del-beg");
    this.btnDelEnd = document.getElementById("btn-del-end");
    this.btnTogglePosOps = document.getElementById("btn-toggle-pos-ops");

    // CSLL Buttons
    this.btnCSLLInsert = document.getElementById("btn-csll-insert");
    this.btnCSLLDelBeg = document.getElementById("btn-csll-del-beg");
    this.btnCSLLDelEnd = document.getElementById("btn-csll-del-end");
    this.btnCSLLTogglePosOps = document.getElementById("btn-csll-toggle-pos-ops");

    // Position Drawer
    this.positionDrawer = document.getElementById("position-drawer");
    this.nodePositionInput = document.getElementById("node-position");
    this.posRangeHint = document.getElementById("pos-range-hint");
    this.btnInsertPos = document.getElementById("btn-insert-pos");
    this.btnDelPos = document.getElementById("btn-del-pos");
    this.btnClosePosDrawer = document.getElementById("btn-close-pos-drawer");

    // Edu Panes
    this.eduTabBtns = document.querySelectorAll(".edu-tab-btn");
    this.eduPanes = document.querySelectorAll(".edu-content-pane");
    this.traceOpName = document.getElementById("trace-op-name");
    this.traceOpDesc = document.getElementById("trace-op-desc");
    this.traceCode = document.getElementById("trace-code");
    this.traceWhyText = document.getElementById("trace-why-text");
    this.structDefTitle = document.getElementById("struct-def-title");
    this.structCode = document.getElementById("struct-code");
    this.thPtrFields = document.getElementById("th-ptr-fields");
    this.memTableBody = document.getElementById("mem-table-body");
    this.theoryContainer = document.getElementById("theory-container");

    // Modal Explainer
    this.stepsModal = document.getElementById("steps-modal");
    this.modalCloseBtn = document.getElementById("modal-close-btn");
    this.modalOpTitle = document.getElementById("modal-op-title");
    this.modalStepCounter = document.getElementById("modal-step-counter");
    this.modalProgressFill = document.getElementById("modal-progress-fill");
    this.modalStepHeadline = document.getElementById("modal-step-headline");
    this.modalStepDesc = document.getElementById("modal-step-desc");
    this.modalStepCode = document.getElementById("modal-step-code");
    this.modalBtnPrev = document.getElementById("modal-btn-prev");
    this.modalBtnNext = document.getElementById("modal-btn-next");
    this.modalBtnApply = document.getElementById("modal-btn-apply");
  }

  getCurrentList() {
    if (this.currentType === "sll") return this.sll;
    if (this.currentType === "dll") return this.dll;
    return this.csll;
  }

  initEventListeners() {
    // Tab Switching
    this.tabSLL.addEventListener("click", () => this.switchTab("sll"));
    this.tabDLL.addEventListener("click", () => this.switchTab("dll"));
    this.tabCSLL.addEventListener("click", () => this.switchTab("csll"));

    // Reset and Clear
    this.btnReset.addEventListener("click", () => this.handleReset());
    this.btnClear.addEventListener("click", () => this.handleClear());

    // Random Number Generator
    this.btnRandomVal.addEventListener("click", () => {
      const rand = Math.floor(Math.random() * 90) + 10;
      this.nodeValueInput.value = rand;
      this.setStatus(`Generated random integer: ${rand}`, "ready");
    });

    // SLL & DLL Operations
    this.btnInsertBeg.addEventListener("click", () => this.executeOperation("insertBeg"));
    this.btnInsertEnd.addEventListener("click", () => this.executeOperation("insertEnd"));
    this.btnDelBeg.addEventListener("click", () => this.executeOperation("delBeg"));
    this.btnDelEnd.addEventListener("click", () => this.executeOperation("delEnd"));
    this.btnTogglePosOps.addEventListener("click", () => this.togglePositionDrawer());

    // CSLL Operations (College Notes Compliance)
    this.btnCSLLInsert.addEventListener("click", () => this.executeOperation("csllInsert"));
    this.btnCSLLDelBeg.addEventListener("click", () => this.executeOperation("delBeg"));
    this.btnCSLLDelEnd.addEventListener("click", () => this.executeOperation("delEnd"));
    this.btnCSLLTogglePosOps.addEventListener("click", () => this.togglePositionDrawer());

    // Position Operations
    this.btnInsertPos.addEventListener("click", () => this.executeOperation("insertPos"));
    this.btnDelPos.addEventListener("click", () => this.executeOperation("delPos"));
    this.btnClosePosDrawer.addEventListener("click", () => this.togglePositionDrawer(false));

    // Educational Tabs
    this.eduTabBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        this.eduTabBtns.forEach((b) => b.classList.remove("active"));
        this.eduPanes.forEach((p) => p.classList.remove("active"));
        btn.classList.add("active");
        const paneId = `edu-pane-${btn.dataset.edu}`;
        document.getElementById(paneId)?.classList.add("active");
      });
    });

    // Step Explainer Modal
    this.btnShowSteps.addEventListener("click", () => this.openStepExplainer());
    this.modalCloseBtn.addEventListener("click", () => this.closeStepExplainer());
    this.stepsModal.addEventListener("click", (e) => {
      if (e.target === this.stepsModal) this.closeStepExplainer();
    });
    this.modalBtnPrev.addEventListener("click", () => this.prevModalStep());
    this.modalBtnNext.addEventListener("click", () => this.nextModalStep());
    this.modalBtnApply.addEventListener("click", () => {
      this.closeStepExplainer();
      this.executeOperation(this.currentModalOpKey);
    });

    // Handle Window Resize and Canvas Scroll for SVG redraw
    window.addEventListener("resize", () => {
      this.drawCircularArrow();
    });
    this.canvasViewport.addEventListener("scroll", () => {
      this.drawCircularArrow();
    });
  }

  // =================================================================
  // Tab Management
  // =================================================================

  switchTab(type) {
    if (this.currentType === type) return;
    this.currentType = type;

    // Update active tab buttons
    [this.tabSLL, this.tabDLL, this.tabCSLL].forEach((btn) => {
      const isActive = btn.dataset.type === type;
      btn.classList.toggle("active", isActive);
      btn.setAttribute("aria-selected", isActive);
    });

    // Toggle Operations UI (SLL/DLL vs CSLL)
    if (type === "csll") {
      this.sllDllOps.classList.add("hidden");
      this.csllOps.classList.remove("hidden");
      this.primaryPtrLabel.textContent = "LAST Pointer:";
      this.currentListTitle.textContent = "Circular Singly Linked List (CSLL)";
      this.currentListRule.textContent = "University rule: Managed by LAST pointer; LAST.addr points to first node";
    } else {
      this.sllDllOps.classList.remove("hidden");
      this.csllOps.classList.add("hidden");
      this.primaryPtrLabel.textContent = "START Pointer:";
      if (type === "sll") {
        this.currentListTitle.textContent = "Singly Linked List (SLL)";
        this.currentListRule.textContent = "Pointer rule: Last node points to NULL";
      } else {
        this.currentListTitle.textContent = "Doubly Linked List (DLL)";
        this.currentListRule.textContent = "Pointer rule: First node's prev = NULL, Last node's next = NULL";
      }
    }

    // Hide position drawer upon tab switch
    this.togglePositionDrawer(false);

    // Update Edu Theory & Struct views
    this.updateStructView();
    this.updateTheoryView();

    this.setStatus(`Switched to ${type.toUpperCase()} mode.`, "ready");
    this.render();
  }

  togglePositionDrawer(forceState) {
    const isCurrentlyHidden = this.positionDrawer.classList.contains("hidden");
    const shouldShow = forceState !== undefined ? forceState : isCurrentlyHidden;

    if (shouldShow) {
      this.positionDrawer.classList.remove("hidden");
      const list = this.getCurrentList();
      const n = list.size();
      this.posRangeHint.textContent = `(Valid: 1 to ${n + 1} for insert, 1 to ${Math.max(1, n)} for delete)`;
      this.nodePositionInput.focus();
    } else {
      this.positionDrawer.classList.add("hidden");
    }
  }

  // =================================================================
  // Operations Execution Handler
  // =================================================================

  getInputValue() {
    const rawVal = this.nodeValueInput.value.trim();
    if (rawVal === "" || isNaN(rawVal)) {
      this.setStatus("Please enter a valid integer for the node data.", "error");
      this.nodeValueInput.focus();
      return null;
    }
    return parseInt(rawVal, 10);
  }

  getPositionValue() {
    const rawPos = this.nodePositionInput.value.trim();
    if (rawPos === "" || isNaN(rawPos)) {
      this.setStatus("Please enter a valid integer position.", "error");
      this.nodePositionInput.focus();
      return null;
    }
    return parseInt(rawPos, 10);
  }

  async executeOperation(opName) {
    const list = this.getCurrentList();
    let result = null;
    let opTitle = "";

    // 1. Validate & Execute
    if (opName === "insertBeg") {
      const val = this.getInputValue();
      if (val === null) return;
      opTitle = `Insert ${val} at Beginning`;
      result = list.insertBeginning(val);
    } else if (opName === "insertEnd") {
      const val = this.getInputValue();
      if (val === null) return;
      opTitle = `Insert ${val} at End`;
      result = list.insertEnd(val);
    } else if (opName === "csllInsert") {
      // CSLL Main single insert
      const val = this.getInputValue();
      if (val === null) return;
      opTitle = `CSLL Insert ${val} (After LAST)`;
      result = list.insert(val);
    } else if (opName === "delBeg") {
      opTitle = "Delete Beginning";
      // Animate node deletion if list is not empty
      if (list.size() > 0) {
        const firstNode = this.getFirstNode();
        if (firstNode) await this.animateNodeDeletion(firstNode.id);
      }
      result = list.deleteBeginning();
    } else if (opName === "delEnd") {
      opTitle = "Delete End";
      if (list.size() > 0) {
        const lastNode = this.getLastNode();
        if (lastNode) await this.animateNodeDeletion(lastNode.id);
      }
      result = list.deleteEnd();
    } else if (opName === "insertPos") {
      const val = this.getInputValue();
      if (val === null) return;
      const pos = this.getPositionValue();
      if (pos === null) return;
      opTitle = `Insert ${val} at Position ${pos}`;
      result = list.insertAtPosition(val, pos);
    } else if (opName === "delPos") {
      const pos = this.getPositionValue();
      if (pos === null) return;
      opTitle = `Delete at Position ${pos}`;
      const nodes = list.toArray();
      if (pos >= 1 && pos <= nodes.length) {
        await this.animateNodeDeletion(nodes[pos - 1].id);
      }
      result = list.deleteAtPosition(pos);
    }

    if (!result) return;

    // 2. Handle Errors
    if (!result.success) {
      this.setStatus(result.error, "error");
      return;
    }

    // 3. Handle Success
    const successMsg = opName.toLowerCase().includes("del")
      ? `Node deleted successfully. (Deleted value: ${result.deletedValue})`
      : `Node inserted successfully.`;

    this.setStatus(successMsg, "success");

    // 4. Update Educational Trace Panel
    this.updateTracePanel(opTitle, result);

    // 5. Render Canvas & State
    this.render(result.newNodeId);

    // Update position hint
    const n = list.size();
    this.posRangeHint.textContent = `(Valid: 1 to ${n + 1} for insert, 1 to ${Math.max(1, n)} for delete)`;
  }

  getFirstNode() {
    const list = this.getCurrentList();
    if (this.currentType === "csll") {
      return list.LAST ? list.LAST.next : null;
    }
    return list.START;
  }

  getLastNode() {
    const list = this.getCurrentList();
    if (this.currentType === "csll") {
      return list.LAST;
    }
    const nodes = list.toArray();
    return nodes.length > 0 ? nodes[nodes.length - 1] : null;
  }

  async animateNodeDeletion(nodeId) {
    const nodeEl = document.getElementById(`node-box-${nodeId}`);
    if (nodeEl) {
      nodeEl.classList.remove("state-new");
      nodeEl.classList.add("state-deleting");
      // Short delay for the red pulse & scale down animation to be visible
      await new Promise((r) => setTimeout(r, 400));
    }
  }

  handleReset() {
    this.sll.resetToDefault();
    this.dll.resetToDefault();
    this.csll.resetToDefault();
    this.setStatus("List reset to initial default state.", "ready");
    this.updateTracePanel("Reset to Default Initial State", {
      code: `// Initial List State Loaded
Nodes 10, 20, 30 initialized and linked.`,
      why: "Restores standard test list values (10, 20, 30) with simulated starting addresses."
    });
    this.render();
  }

  handleClear() {
    const list = this.getCurrentList();
    list.clear();
    this.setStatus("List cleared. Structure is now empty.", "ready");
    this.updateTracePanel("Clear List Executed", {
      code: `// All nodes freed
${this.currentType === "csll" ? "LAST = NULL;" : "START = NULL;"}`,
      why: "Sets head/last pointer to NULL. In C, all existing nodes must also be deallocated via free() to prevent memory leaks."
    });
    this.render();
  }

  setStatus(message, type = "ready") {
    this.statusMessage.textContent = message;
    this.statusPill.className = `status-pill status-${type}`;
  }

  // =================================================================
  // Visualization Canvas Rendering
  // =================================================================

  render(highlightNewId = null) {
    const list = this.getCurrentList();
    const nodes = list.toArray();
    const count = nodes.length;

    // 1. Update Stats Bar
    this.nodeCountBadge.textContent = count;

    if (this.currentType === "csll") {
      this.primaryPtrVal.textContent = list.LAST ? `${list.LAST.addr} (Data: ${list.LAST.data})` : "NULL";
    } else {
      this.primaryPtrVal.textContent = list.START ? `${list.START.addr} (Data: ${list.START.data})` : "NULL";
    }

    // 2. Readable Format String
    this.updateReadablePreview(nodes);

    // 3. Clear and Rebuild Visual Nodes
    this.nodesContainer.innerHTML = "";
    this.canvasSVG.innerHTML = ""; // Clear SVG overlay

    if (count === 0) {
      this.renderEmptyState();
      this.updateMemoryTable(nodes);
      return;
    }

    // If DLL, prepend a terminal NULL indicator for the first node's prev
    if (this.currentType === "dll") {
      const nullPrev = document.createElement("div");
      nullPrev.className = "null-terminal null-prev";
      nullPrev.textContent = "NULL";
      this.nodesContainer.appendChild(nullPrev);

      const nullConn = document.createElement("div");
      nullConn.className = "dll-arrows-connector";
      nullConn.innerHTML = `
        <div class="dll-arrow-backward" style="width:100%;">
          <div class="arrow-head-left"></div>
          <span class="dll-arrow-tag tag-prev">prev</span>
        </div>
      `;
      this.nodesContainer.appendChild(nullConn);
    }

    // Render Each Node
    nodes.forEach((node, index) => {
      const isFirst = index === 0;
      const isLast = index === count - 1;
      const isNew = node.id === highlightNewId;

      const nodeWrapper = document.createElement("div");
      nodeWrapper.className = "node-wrapper";
      nodeWrapper.id = `wrapper-${node.id}`;

      // Floating START or LAST pointer flag
      if (this.currentType === "csll") {
        if (isLast) {
          nodeWrapper.appendChild(this.createPointerFlag("LAST", "flag-last"));
        }
      } else {
        if (isFirst) {
          nodeWrapper.appendChild(this.createPointerFlag("START", "flag-start"));
        }
      }

      // Node Box
      const nodeBox = document.createElement("div");
      nodeBox.className = `node-box ${isNew ? "state-new" : ""} ${isFirst ? "state-head" : ""} ${isLast ? "state-last" : ""}`;
      nodeBox.id = `node-box-${node.id}`;

      // Node Header (Index & Memory Address)
      const header = document.createElement("div");
      header.className = "node-header";
      header.innerHTML = `
        <span class="node-idx-label">Node ${index + 1}</span>
        <span class="node-addr-label">${node.addr}</span>
      `;
      nodeBox.appendChild(header);

      // Node Body Fields
      const body = document.createElement("div");
      body.className = "node-body";

      if (this.currentType === "dll") {
        // Prev pointer field
        const prevField = document.createElement("div");
        prevField.className = "node-field node-ptr-field prev-field";
        const prevAddr = node.prev ? node.prev.addr : "NULL";
        prevField.innerHTML = `
          <span class="field-title">prev</span>
          <span class="ptr-value ${!node.prev ? "ptr-null" : ""}">${prevAddr}</span>
        `;
        body.appendChild(prevField);
      }

      // Data field
      const dataField = document.createElement("div");
      dataField.className = "node-field node-data-field";
      dataField.innerHTML = `
        <span class="field-title">data</span>
        <span class="data-value">${node.data}</span>
      `;
      body.appendChild(dataField);

      // Next / Addr pointer field
      const nextField = document.createElement("div");
      nextField.className = "node-field node-ptr-field";
      let nextDisplayAddr = "NULL";
      let isNullPtr = false;

      if (this.currentType === "csll") {
        nextDisplayAddr = node.next ? node.next.addr : "NULL";
      } else {
        nextDisplayAddr = node.next ? node.next.addr : "NULL";
        isNullPtr = !node.next;
      }

      const ptrLabel = this.currentType === "dll" ? "next" : "addr";
      nextField.innerHTML = `
        <span class="field-title">${ptrLabel}</span>
        <span class="ptr-value ${isNullPtr ? "ptr-null" : ""}">${nextDisplayAddr}</span>
      `;
      body.appendChild(nextField);

      nodeBox.appendChild(body);
      nodeWrapper.appendChild(nodeBox);

      // Arrow Connectors between nodes
      if (this.currentType === "sll") {
        if (!isLast) {
          nodeWrapper.appendChild(this.createForwardArrow());
        } else {
          // Terminal NULL connector
          nodeWrapper.appendChild(this.createForwardArrow());
          const nullTerminal = document.createElement("div");
          nullTerminal.className = "null-terminal";
          nullTerminal.textContent = "NULL";
          nodeWrapper.appendChild(nullTerminal);
        }
      } else if (this.currentType === "dll") {
        if (!isLast) {
          nodeWrapper.appendChild(this.createDLLConnector());
        } else {
          // Terminal NULL connector
          const nullConn = document.createElement("div");
          nullConn.className = "arrow-connector";
          nullConn.innerHTML = `
            <div class="arrow-line">
              <div class="arrow-head"></div>
            </div>
          `;
          nodeWrapper.appendChild(nullConn);

          const nullTerminal = document.createElement("div");
          nullTerminal.className = "null-terminal";
          nullTerminal.textContent = "NULL";
          nodeWrapper.appendChild(nullTerminal);
        }
      } else if (this.currentType === "csll") {
        if (!isLast) {
          nodeWrapper.appendChild(this.createForwardArrow());
        }
      }

      this.nodesContainer.appendChild(nodeWrapper);
    });

    // 4. For CSLL, draw the circular loop-back arrow in SVG!
    if (this.currentType === "csll") {
      // Small timeout to allow DOM layout reflow
      setTimeout(() => this.drawCircularArrow(), 40);
    }

    // 5. Update Memory Table
    this.updateMemoryTable(nodes);
  }

  renderEmptyState() {
    const ptrName = this.currentType === "csll" ? "LAST" : "START";
    this.nodesContainer.innerHTML = `
      <div class="empty-list-placeholder">
        <span class="empty-icon">📭</span>
        <span class="empty-title">The list is currently empty</span>
        <span class="empty-desc">${ptrName} == NULL</span>
      </div>
    `;
  }

  createPointerFlag(text, flagClass) {
    const flag = document.createElement("div");
    flag.className = "pointer-flag";
    flag.innerHTML = `
      <span class="pointer-flag-badge ${flagClass}">${text}</span>
      <div class="pointer-flag-arrow"></div>
    `;
    return flag;
  }

  createForwardArrow() {
    const connector = document.createElement("div");
    connector.className = "arrow-connector";
    connector.innerHTML = `
      <div class="arrow-line">
        <div class="arrow-head"></div>
      </div>
    `;
    return connector;
  }

  createDLLConnector() {
    const connector = document.createElement("div");
    connector.className = "dll-arrows-connector";
    connector.innerHTML = `
      <div class="dll-arrow-forward">
        <div class="arrow-head"></div>
        <span class="dll-arrow-tag tag-next">next</span>
      </div>
      <div class="dll-arrow-backward">
        <div class="arrow-head-left"></div>
        <span class="dll-arrow-tag tag-prev">prev</span>
      </div>
    `;
    return connector;
  }

  /**
   * CSLL Circular Return Arrow:
   * Draws a smooth curved loop-back arrow connecting the last node's addr field
   * back to the first node (LAST.addr).
   */
  drawCircularArrow() {
    if (this.currentType !== "csll") return;
    const list = this.csll;
    const nodes = list.toArray();
    if (nodes.length === 0) return;

    const firstBox = document.getElementById(`node-box-${nodes[0].id}`);
    const lastBox = document.getElementById(`node-box-${nodes[nodes.length - 1].id}`);

    if (!firstBox || !lastBox) return;

    // Dynamically adjust SVG overlay to match scrollable canvas bounds
    const scrollW = Math.max(this.canvasViewport.scrollWidth, this.canvasViewport.clientWidth, 800);
    const scrollH = Math.max(this.canvasViewport.scrollHeight, this.canvasViewport.clientHeight, 350);
    this.canvasSVG.setAttribute("width", scrollW);
    this.canvasSVG.setAttribute("height", scrollH);
    this.canvasSVG.style.width = scrollW + "px";
    this.canvasSVG.style.height = scrollH + "px";

    const containerRect = this.canvasViewport.getBoundingClientRect();
    const firstRect = firstBox.getBoundingClientRect();
    const lastRect = lastBox.getBoundingClientRect();

    // Coordinates relative to canvas viewport
    const x1 = lastRect.left + lastRect.width * 0.75 - containerRect.left + this.canvasViewport.scrollLeft;
    const y1 = lastRect.bottom - containerRect.top + this.canvasViewport.scrollTop;

    const x2 = firstRect.left + firstRect.width * 0.25 - containerRect.left + this.canvasViewport.scrollLeft;
    const y2 = firstRect.bottom - containerRect.top + this.canvasViewport.scrollTop;

    let pathD = "";
    let labelX = 0;
    let labelY = 0;

    if (nodes.length === 1) {
      // Single node self-loop
      const cx = firstRect.left + firstRect.width / 2 - containerRect.left + this.canvasViewport.scrollLeft;
      const cy = y1;
      pathD = `M ${cx + 25} ${cy} C ${cx + 60} ${cy + 40}, ${cx - 60} ${cy + 40}, ${cx - 25} ${cy}`;
      labelX = cx;
      labelY = cy + 42;
    } else {
      // Multi-node loop back underneath all intermediate nodes
      const dropY = Math.max(y1, y2) + 38;
      pathD = `M ${x1} ${y1} 
               C ${x1} ${dropY}, ${x2} ${dropY}, ${x2} ${y2}`;
      labelX = (x1 + x2) / 2;
      labelY = dropY + 12;
    }

    this.canvasSVG.innerHTML = `
      <defs>
        <marker id="arrow-csll" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#c084fc"/>
        </marker>
        <filter id="csll-glow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="3" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <path d="${pathD}" 
            fill="none" 
            stroke="#c084fc" 
            stroke-width="2.5" 
            stroke-dasharray="6,4"
            marker-end="url(#arrow-csll)" 
            filter="url(#csll-glow)"/>
      <text x="${labelX}" y="${labelY}" 
            fill="#e9d5ff" 
            font-size="11" 
            font-family="Fira Code, monospace" 
            font-weight="600"
            text-anchor="middle">
        LAST.addr ➔ First Node (${nodes[0].addr})
      </text>
    `;
  }

  updateReadablePreview(nodes) {
    if (nodes.length === 0) {
      this.listPreviewText.textContent = this.currentType === "csll" ? "LAST = NULL (Empty)" : "START = NULL (Empty)";
      return;
    }

    if (this.currentType === "sll") {
      const str = nodes.map((n) => n.data).join(" → ") + " → NULL";
      this.listPreviewText.textContent = str;
    } else if (this.currentType === "dll") {
      const str = "NULL ← " + nodes.map((n) => n.data).join(" ⇄ ") + " → NULL";
      this.listPreviewText.textContent = str;
    } else if (this.currentType === "csll") {
      const listStr = nodes.map((n) => n.data).join(" → ");
      this.listPreviewText.textContent = `LAST → ${nodes[nodes.length - 1].data} [ ${listStr} → ↺${nodes[0].data} ]`;
    }
  }

  // =================================================================
  // Educational Trace & Struct Panels
  // =================================================================

  updateTracePanel(title, result) {
    this.traceOpName.textContent = title;
    this.traceOpDesc.textContent = `Operation executed on ${this.currentType.toUpperCase()}. Dynamic links and simulated memory pointers updated.`;
    this.traceCode.textContent = result.code || "// Pointers updated.";
    this.traceWhyText.textContent = result.why || "Preserves linked list integrity and pointer consistency.";
  }

  updateStructView() {
    if (this.currentType === "sll") {
      this.structDefTitle.textContent = "Singly Linked List Node (C Definition)";
      this.structCode.textContent = `struct Node {
    int data;           // 4 bytes: integer value
    struct Node *addr;  // 8 bytes: pointer to next node
};

// Head Pointer:
struct Node *START = NULL;`;
      this.thPtrFields.textContent = "Pointer (addr)";
    } else if (this.currentType === "dll") {
      this.structDefTitle.textContent = "Doubly Linked List Node (C Definition)";
      this.structCode.textContent = `struct Node {
    struct Node *prev;  // 8 bytes: pointer to previous node
    int data;           // 4 bytes: integer value
    struct Node *next;  // 8 bytes: pointer to next node
};

// Head Pointer:
struct Node *START = NULL;`;
      this.thPtrFields.textContent = "Pointers (prev, next)";
    } else if (this.currentType === "csll") {
      this.structDefTitle.textContent = "Circular Singly Linked List Node (C Definition)";
      this.structCode.textContent = `struct Node {
    int data;           // 4 bytes: integer value
    struct Node *addr;  // 8 bytes: pointer to next node
};

// University Curriculum Invariant:
// Managed strictly using LAST pointer (never START)
struct Node *LAST = NULL;
// LAST->addr points directly to the first node!`;
      this.thPtrFields.textContent = "Pointer (addr)";
    }
  }

  updateMemoryTable(nodes) {
    this.memTableBody.innerHTML = "";
    if (nodes.length === 0) {
      const row = document.createElement("tr");
      row.innerHTML = `<td colspan="4" style="text-align:center; color:var(--text-muted);">No allocated memory blocks (List is empty)</td>`;
      this.memTableBody.appendChild(row);
      return;
    }

    nodes.forEach((n, idx) => {
      const row = document.createElement("tr");
      const isFirst = idx === 0;
      const isLast = idx === nodes.length - 1;

      let roleBadge = "Interior Node";
      if (this.currentType === "csll") {
        if (isLast) roleBadge = `<span style="color:#c084fc; font-weight:700;">LAST Node</span>`;
        else if (isFirst) roleBadge = `<span style="color:#38bdf8; font-weight:700;">First Node (LAST.addr)</span>`;
      } else {
        if (isFirst && isLast) roleBadge = `<span style="color:#38bdf8; font-weight:700;">START & Tail</span>`;
        else if (isFirst) roleBadge = `<span style="color:#38bdf8; font-weight:700;">START Node</span>`;
        else if (isLast) roleBadge = `<span style="color:#c084fc; font-weight:700;">Tail Node</span>`;
      }

      let ptrs = "";
      if (this.currentType === "dll") {
        const prevA = n.prev ? n.prev.addr : "NULL";
        const nextA = n.next ? n.next.addr : "NULL";
        ptrs = `prev: ${prevA} | next: ${nextA}`;
      } else {
        const nextA = n.next ? n.next.addr : "NULL";
        ptrs = `addr: ${nextA}`;
      }

      row.innerHTML = `
        <td style="color:var(--cyan-primary);">${n.addr}</td>
        <td style="font-weight:700;">${n.data}</td>
        <td>${ptrs}</td>
        <td>${roleBadge}</td>
      `;
      this.memTableBody.appendChild(row);
    });
  }

  updateTheoryView() {
    this.theoryContainer.innerHTML = "";
    const items = THEORY_CONTENT[this.currentType] || [];
    items.forEach((item) => {
      const card = document.createElement("div");
      card.className = "theory-card";
      card.innerHTML = `
        <h4 class="theory-card-title">${item.title}</h4>
        <div class="theory-card-body">${item.body}</div>
      `;
      this.theoryContainer.appendChild(card);
    });
  }

  // =================================================================
  // Step-by-Step Explainer Walkthrough
  // =================================================================

  openStepExplainer() {
    const list = this.getCurrentList();
    const val = this.getInputValue() || 45;

    if (this.currentType === "sll") {
      this.currentModalOpKey = "insertBeg";
      this.modalOpTitle.textContent = "SLL: Insertion at Beginning (Step-by-Step)";
      this.modalSteps = [
        {
          headline: "Step 1: Allocate memory for the new node",
          desc: `Create new node <code>temp</code> dynamically using <code>malloc</code> and store the integer data <code>${val}</code>.`,
          code: `struct Node *temp = (struct Node*)malloc(sizeof(struct Node));\ntemp->data = ${val};\ntemp->addr = NULL;`
        },
        {
          headline: "Step 2: Link new node to current START",
          desc: "Set <code>temp->addr = START</code> so the new node points to the existing first node.",
          code: `temp->addr = START; // Connects to ${list.START ? list.START.addr : "NULL"}`
        },
        {
          headline: "Step 3: Reposition START pointer to temp",
          desc: "Update the head pointer <code>START = temp</code>. The new node is now officially the first node.",
          code: `START = temp;\nprintf("Node ${val} inserted at beginning successfully.\\n");`
        }
      ];
    } else if (this.currentType === "dll") {
      this.currentModalOpKey = "insertBeg";
      this.modalOpTitle.textContent = "DLL: Insertion at Beginning (Step-by-Step)";
      this.modalSteps = [
        {
          headline: "Step 1: Allocate node and initialize pointers",
          desc: `Allocate memory for <code>temp</code>, set <code>temp->data = ${val}</code>, and set <code>temp->prev = NULL</code>.`,
          code: `struct Node *temp = (struct Node*)malloc(sizeof(struct Node));\ntemp->data = ${val};\ntemp->prev = NULL;`
        },
        {
          headline: "Step 2: Connect forward link to START",
          desc: "Set <code>temp->next = START</code>. If the list is not empty, set <code>START->prev = temp</code>.",
          code: `temp->next = START;\nif (START != NULL) {\n    START->prev = temp;\n}`
        },
        {
          headline: "Step 3: Update START to point to temp",
          desc: "Update <code>START = temp</code>. Both forward and backward links are now synchronized.",
          code: `START = temp;\n// Now NULL <- temp <=> old_head`
        }
      ];
    } else if (this.currentType === "csll") {
      this.currentModalOpKey = "csllInsert";
      this.modalOpTitle.textContent = "CSLL: Unified Insert After LAST (Step-by-Step)";
      this.modalSteps = [
        {
          headline: "Step 1: Allocate new node temp",
          desc: `Create node <code>temp</code> with data <code>${val}</code>. Check if <code>LAST == NULL</code>.`,
          code: `struct Node *temp = (struct Node*)malloc(sizeof(struct Node));\ntemp->data = ${val};\nif (LAST == NULL) {\n    temp->addr = temp;\n    LAST = temp;\n    return;\n}`
        },
        {
          headline: "Step 2: Connect temp to first node (LAST->addr)",
          desc: "Set <code>temp->addr = LAST->addr</code> so the new node points to the first node of the circle.",
          code: `temp->addr = LAST->addr; // Points to ${list.LAST ? list.LAST.next.addr : "itself"}`
        },
        {
          headline: "Step 3: Connect LAST->addr to temp",
          desc: "Update <code>LAST->addr = temp</code>. The node is now inserted at the front of the circle, while LAST stays pointing to the end!",
          code: `LAST->addr = temp;\n// LAST pointer remains unchanged! O(1) time.`
        }
      ];
    }

    this.currentModalStepIndex = 0;
    this.renderModalStep();
    this.stepsModal.classList.remove("hidden");
  }

  renderModalStep() {
    const step = this.modalSteps[this.currentModalStepIndex];
    const total = this.modalSteps.length;

    this.modalStepCounter.textContent = `Step ${this.currentModalStepIndex + 1} of ${total}`;
    this.modalProgressFill.style.width = `${((this.currentModalStepIndex + 1) / total) * 100}%`;
    this.modalStepHeadline.textContent = step.headline;
    this.modalStepDesc.innerHTML = step.desc;
    this.modalStepCode.textContent = step.code;

    this.modalBtnPrev.disabled = this.currentModalStepIndex === 0;
    this.modalBtnNext.disabled = this.currentModalStepIndex === total - 1;
  }

  nextModalStep() {
    if (this.currentModalStepIndex < this.modalSteps.length - 1) {
      this.currentModalStepIndex++;
      this.renderModalStep();
    }
  }

  prevModalStep() {
    if (this.currentModalStepIndex > 0) {
      this.currentModalStepIndex--;
      this.renderModalStep();
    }
  }

  closeStepExplainer() {
    this.stepsModal.classList.add("hidden");
  }
}

// ===================================================================
// Initialize App on DOM Ready
// ===================================================================
document.addEventListener("DOMContentLoaded", () => {
  window.visualizer = new VisualizerApp();
});
