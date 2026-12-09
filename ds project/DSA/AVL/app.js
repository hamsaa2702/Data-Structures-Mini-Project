const { useState, useEffect, useRef } = React;

// ==========================================
// 1. GENUINE AVL TREE ALGORITHMS & HELPERS
// Height convention: null = 0, leaf = 1
// Balance Factor = Height(Left) - Height(Right)
// ==========================================

class AVLNode {
  constructor(value) {
    this.value = value;
    this.left = null;
    this.right = null;
    this.height = 1;
  }
}

const getHeight = (node) => (node ? node.height : 0);

const getBalance = (node) => (node ? getHeight(node.left) - getHeight(node.right) : 0);

const updateHeight = (node) => {
  if (node) {
    node.height = 1 + Math.max(getHeight(node.left), getHeight(node.right));
  }
};

const cloneTree = (node) => {
  if (!node) return null;
  const copy = new AVLNode(node.value);
  copy.height = node.height;
  copy.left = cloneTree(node.left);
  copy.right = cloneTree(node.right);
  return copy;
};

const containsValue = (node, val) => {
  let curr = node;
  while (curr) {
    if (val === curr.value) return true;
    curr = val < curr.value ? curr.left : curr.right;
  }
  return false;
};

const rightRotate = (y) => {
  const x = y.left;
  const T2 = x.right;
  x.right = y;
  y.left = T2;
  updateHeight(y);
  updateHeight(x);
  return x;
};

const leftRotate = (x) => {
  const y = x.right;
  const T2 = y.left;
  y.left = x;
  x.right = T2;
  updateHeight(x);
  updateHeight(y);
  return y;
};

// Generates step-by-step explanation frames for AVL Insertion
function buildInsertSteps(initialRoot, value, statsRef) {
  const frames = [];
  let root = cloneTree(initialRoot);

  const pushFrame = (desc, opts = {}) => {
    frames.push({
      tree: cloneTree(root),
      description: desc,
      visited: opts.visited || [],
      unbalanced: opts.unbalanced || [],
      rotating: opts.rotating || [],
      selected: opts.selected ?? null,
      rotationType: opts.rotationType || statsRef.lastRotation,
      rotationCount: statsRef.rotations,
    });
  };

  if (!root) {
    root = new AVLNode(value);
    pushFrame(`Tree is empty. Inserted ${value} as the root node (Height = 1, BF = 0).`, {
      selected: value,
    });
    return { finalTree: root, frames };
  }

  const path = [];
  let curr = root;
  while (curr) {
    path.push(curr.value);
    if (value < curr.value) {
      pushFrame(`Compare ${value} with ${curr.value}: ${value} < ${curr.value}, move left.`, {
        visited: [...path],
      });
      if (!curr.left) break;
      curr = curr.left;
    } else {
      pushFrame(`Compare ${value} with ${curr.value}: ${value} > ${curr.value}, move right.`, {
        visited: [...path],
      });
      if (!curr.right) break;
      curr = curr.right;
    }
  }

  const insertRec = (node) => {
    if (!node) return new AVLNode(value);
    if (value < node.value) node.left = insertRec(node.left);
    else if (value > node.value) node.right = insertRec(node.right);
    return node;
  };

  root = insertRec(root);
  pushFrame(
    `Inserted ${value} at its BST leaf position. Updating heights and checking balance factors bottom-up.`,
    { selected: value, visited: [...path] }
  );

  const rebalanceRec = (node) => {
    if (!node) return null;
    if (value < node.value) node.left = rebalanceRec(node.left);
    else if (value > node.value) node.right = rebalanceRec(node.right);

    updateHeight(node);
    const bf = getBalance(node);

    if (bf > 1 && value < node.left.value) {
      pushFrame(
        `Imbalance at node ${node.value} (BF = +${bf}). Left child ${node.left.value} is left-heavy → LL Case (Right Rotation).`,
        { unbalanced: [node.value], rotating: [node.value, node.left.value], selected: value }
      );
      statsRef.rotations += 1;
      statsRef.lastRotation = 'LL (Right Rotation)';
      return rightRotate(node);
    }

    if (bf < -1 && value > node.right.value) {
      pushFrame(
        `Imbalance at node ${node.value} (BF = ${bf}). Right child ${node.right.value} is right-heavy → RR Case (Left Rotation).`,
        { unbalanced: [node.value], rotating: [node.value, node.right.value], selected: value }
      );
      statsRef.rotations += 1;
      statsRef.lastRotation = 'RR (Left Rotation)';
      return leftRotate(node);
    }

    if (bf > 1 && value > node.left.value) {
      const leftChild = node.left;
      pushFrame(
        `Imbalance at node ${node.value} (BF = +${bf}) with right-leaning left child ${leftChild.value} → LR Case (Left rotation on ${leftChild.value}, then Right rotation on ${node.value}).`,
        { unbalanced: [node.value], rotating: [leftChild.value, leftChild.right.value], selected: value }
      );
      node.left = leftRotate(node.left);
      statsRef.rotations += 1;
      statsRef.lastRotation = 'LR (Left-Right Rotation)';
      return rightRotate(node);
    }

    if (bf < -1 && value < node.right.value) {
      const rightChild = node.right;
      pushFrame(
        `Imbalance at node ${node.value} (BF = ${bf}) with left-leaning right child ${rightChild.value} → RL Case (Right rotation on ${rightChild.value}, then Left rotation on ${node.value}).`,
        { unbalanced: [node.value], rotating: [rightChild.value, rightChild.left.value], selected: value }
      );
      node.right = rightRotate(node.right);
      statsRef.rotations += 1;
      statsRef.lastRotation = 'RL (Right-Left Rotation)';
      return leftRotate(node);
    }

    return node;
  };

  const beforeRotCount = statsRef.rotations;
  root = rebalanceRec(root);

  if (statsRef.rotations > beforeRotCount) {
    pushFrame(`Rotation complete! Tree is balanced with updated heights and balance factors.`, {
      selected: value,
    });
  } else {
    pushFrame(`All ancestor balance factors are in {-1, 0, +1}. No rotation needed.`, {
      selected: value,
    });
  }

  return { finalTree: root, frames };
}

// Generates step-by-step explanation frames for AVL Deletion
function buildDeleteSteps(initialRoot, value, statsRef) {
  const frames = [];
  let root = cloneTree(initialRoot);

  const pushFrame = (desc, opts = {}) => {
    frames.push({
      tree: cloneTree(root),
      description: desc,
      visited: opts.visited || [],
      unbalanced: opts.unbalanced || [],
      rotating: opts.rotating || [],
      selected: opts.selected ?? null,
      rotationType: opts.rotationType || statsRef.lastRotation,
      rotationCount: statsRef.rotations,
    });
  };

  const path = [];
  let curr = root;
  while (curr) {
    path.push(curr.value);
    if (value === curr.value) {
      pushFrame(`Found target node ${value} to delete.`, { visited: [...path], selected: value });
      break;
    } else if (value < curr.value) {
      pushFrame(`Searching for ${value}: ${value} < ${curr.value}, move left.`, { visited: [...path] });
      curr = curr.left;
    } else {
      pushFrame(`Searching for ${value}: ${value} > ${curr.value}, move right.`, { visited: [...path] });
      curr = curr.right;
    }
  }

  const getMinNode = (node) => {
    let current = node;
    while (current.left) current = current.left;
    return current;
  };

  const deleteRec = (node, key) => {
    if (!node) return null;

    if (key < node.value) {
      node.left = deleteRec(node.left, key);
    } else if (key > node.value) {
      node.right = deleteRec(node.right, key);
    } else {
      if (!node.left || !node.right) {
        const temp = node.left ? node.left : node.right;
        if (!temp) {
          pushFrame(`Node ${key} is a leaf node. Removing it directly.`, { visited: [...path] });
          return null;
        }
        pushFrame(`Node ${key} has one child (${temp.value}). Replacing ${key} with ${temp.value}.`, {
          visited: [...path],
          selected: temp.value,
        });
        return temp;
      } else {
        const successor = getMinNode(node.right);
        pushFrame(
          `Node ${key} has two children. Replacing ${key} with inorder successor ${successor.value}.`,
          { visited: [...path], selected: successor.value }
        );
        node.value = successor.value;
        node.right = deleteRec(node.right, successor.value);
      }
    }

    updateHeight(node);
    const bf = getBalance(node);

    if (bf > 1 && getBalance(node.left) >= 0) {
      pushFrame(`Unbalanced node ${node.value} (BF = +${bf}) after deletion → LL Case (Right Rotation).`, {
        unbalanced: [node.value],
        rotating: [node.value, node.left.value],
      });
      statsRef.rotations += 1;
      statsRef.lastRotation = 'LL (Right Rotation)';
      return rightRotate(node);
    }

    if (bf > 1 && getBalance(node.left) < 0) {
      pushFrame(`Unbalanced node ${node.value} (BF = +${bf}) after deletion → LR Case (Left-Right Rotation).`, {
        unbalanced: [node.value],
        rotating: [node.value, node.left.value],
      });
      node.left = leftRotate(node.left);
      statsRef.rotations += 1;
      statsRef.lastRotation = 'LR (Left-Right Rotation)';
      return rightRotate(node);
    }

    if (bf < -1 && getBalance(node.right) <= 0) {
      pushFrame(`Unbalanced node ${node.value} (BF = ${bf}) after deletion → RR Case (Left Rotation).`, {
        unbalanced: [node.value],
        rotating: [node.value, node.right.value],
      });
      statsRef.rotations += 1;
      statsRef.lastRotation = 'RR (Left Rotation)';
      return leftRotate(node);
    }

    if (bf < -1 && getBalance(node.right) > 0) {
      pushFrame(`Unbalanced node ${node.value} (BF = ${bf}) after deletion → RL Case (Right-Left Rotation).`, {
        unbalanced: [node.value],
        rotating: [node.value, node.right.value],
      });
      node.right = rightRotate(node.right);
      statsRef.rotations += 1;
      statsRef.lastRotation = 'RL (Right-Left Rotation)';
      return leftRotate(node);
    }

    return node;
  };

  root = deleteRec(root, value);
  pushFrame(
    root
      ? `Deletion of ${value} complete. All heights and balance factors are verified.`
      : `Deleted ${value}. The AVL tree is now empty.`
  );

  return { finalTree: root, frames };
}

// Search steps
function buildSearchSteps(root, target, statsRef) {
  const frames = [];
  const visited = [];
  let curr = root;

  if (!root) {
    frames.push({
      tree: null,
      description: `Tree is empty. Value ${target} not found.`,
      visited: [],
      unbalanced: [],
      rotating: [],
      selected: null,
      rotationType: statsRef.lastRotation,
      rotationCount: statsRef.rotations,
    });
    return frames;
  }

  while (curr) {
    visited.push(curr.value);
    if (target === curr.value) {
      frames.push({
        tree: cloneTree(root),
        description: `Compare ${target} with ${curr.value}: Match found!`,
        visited: [...visited],
        unbalanced: [],
        rotating: [],
        selected: curr.value,
        rotationType: statsRef.lastRotation,
        rotationCount: statsRef.rotations,
      });
      return frames;
    } else if (target < curr.value) {
      frames.push({
        tree: cloneTree(root),
        description: `Compare ${target} with ${curr.value}: ${target} < ${curr.value}, go left.`,
        visited: [...visited],
        unbalanced: [],
        rotating: [],
        selected: null,
        rotationType: statsRef.lastRotation,
        rotationCount: statsRef.rotations,
      });
      curr = curr.left;
    } else {
      frames.push({
        tree: cloneTree(root),
        description: `Compare ${target} with ${curr.value}: ${target} > ${curr.value}, go right.`,
        visited: [...visited],
        unbalanced: [],
        rotating: [],
        selected: null,
        rotationType: statsRef.lastRotation,
        rotationCount: statsRef.rotations,
      });
      curr = curr.right;
    }
  }

  frames.push({
    tree: cloneTree(root),
    description: `Reached null pointer. Value ${target} does NOT exist in the AVL tree.`,
    visited: [...visited],
    unbalanced: [],
    rotating: [],
    selected: null,
    rotationType: statsRef.lastRotation,
    rotationCount: statsRef.rotations,
  });

  return frames;
}

// Traversals
function computeTraversal(root, type) {
  const result = [];
  if (!root) return result;

  if (type === 'inorder') {
    const dfs = (n) => {
      if (!n) return;
      dfs(n.left);
      result.push(n.value);
      dfs(n.right);
    };
    dfs(root);
  } else if (type === 'preorder') {
    const dfs = (n) => {
      if (!n) return;
      result.push(n.value);
      dfs(n.left);
      dfs(n.right);
    };
    dfs(root);
  } else if (type === 'postorder') {
    const dfs = (n) => {
      if (!n) return;
      dfs(n.left);
      dfs(n.right);
      result.push(n.value);
    };
    dfs(root);
  } else if (type === 'levelorder') {
    const queue = [root];
    while (queue.length > 0) {
      const node = queue.shift();
      result.push(node.value);
      if (node.left) queue.push(node.left);
      if (node.right) queue.push(node.right);
    }
  }
  return result;
}

// Tree Statistics
function computeStats(root) {
  if (!root) {
    return { count: 0, rootVal: '—', height: 0, leaves: 0, min: '—', max: '—' };
  }
  let count = 0;
  let leaves = 0;
  let min = root.value;
  let max = root.value;

  const traverse = (n) => {
    if (!n) return;
    count++;
    if (!n.left && !n.right) leaves++;
    if (n.value < min) min = n.value;
    if (n.value > max) max = n.value;
    traverse(n.left);
    traverse(n.right);
  };
  traverse(root);

  return {
    count,
    rootVal: root.value,
    height: root.height,
    leaves,
    min,
    max,
  };
}

// Dynamic non-overlapping layout using inorder horizontal slot assignment
function computeLayout(root) {
  const nodes = [];
  const edges = [];
  if (!root) return { nodes, edges, width: 800, height: 480 };

  let slot = 0;
  const xSpacing = 78;
  const ySpacing = 92;

  const assignPositions = (node, depth) => {
    if (!node) return null;
    const leftPos = assignPositions(node.left, depth + 1);
    const x = slot * xSpacing + 70;
    const y = depth * ySpacing + 65;
    slot += 1;
    const rightPos = assignPositions(node.right, depth + 1);

    const current = {
      value: node.value,
      height: node.height,
      bf: getBalance(node),
      x,
      y,
      isRoot: depth === 0,
    };
    nodes.push(current);

    if (leftPos) edges.push({ from: current, to: leftPos });
    if (rightPos) edges.push({ from: current, to: rightPos });
    return current;
  };

  assignPositions(root, 0);
  const totalWidth = Math.max(800, slot * xSpacing + 140);
  const maxDepth = Math.max(...nodes.map((n) => n.y)) + 80;
  return { nodes, edges, width: totalWidth, height: Math.max(480, maxDepth) };
}

// ==========================================
// 2. MAIN REACT COMPONENT
// ==========================================

function AVLTreeVisualizer() {
  const [treeRoot, setTreeRoot] = useState(null);
  const [bulkInput, setBulkInput] = useState('');
  const [singleInput, setSingleInput] = useState('');
  const [status, setStatus] = useState({
    type: 'info',
    msg: 'Enter numbers separated by commas or spaces and click "Generate AVL Tree".',
  });

  // Step explanation state (starts paused so the full tree renders immediately)
  const [frames, setFrames] = useState([]);
  const [frameIdx, setFrameIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speedMs, setSpeedMs] = useState(750);

  // Rotation stats tracker
  const statsTracker = useRef({ rotations: 0, lastRotation: 'None' });
  const [rotationInfo, setRotationInfo] = useState({ count: 0, type: 'None' });

  // Traversal state
  const [traversalType, setTraversalType] = useState('inorder');
  const [traversalSeq, setTraversalSeq] = useState([]);

  // Pan & Zoom state
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStart = useRef({ x: 0, y: 0 });

  // Always show the full generated/updated tree immediately; highlight steps on the tree
  const displayedTree = treeRoot;
  const activeStep = frames.length > 0 ? frames[frameIdx] : null;

  useEffect(() => {
    if (!isPlaying || frames.length === 0) return;
    if (frameIdx >= frames.length - 1) {
      setIsPlaying(false);
      return;
    }
    const timer = setTimeout(() => {
      setFrameIdx((prev) => Math.min(prev + 1, frames.length - 1));
    }, speedMs);
    return () => clearTimeout(timer);
  }, [isPlaying, frameIdx, frames, speedMs]);

  const parseNumbers = (raw) => {
    const tokens = raw
      .split(/[\s,]+/)
      .map((t) => t.trim())
      .filter((t) => t !== '');
    if (tokens.length === 0) return { error: 'Please enter at least one valid integer.' };
    const nums = [];
    for (const tok of tokens) {
      if (!/^-?\d+$/.test(tok)) {
        return { error: `Invalid number "${tok}". Please enter integers only.` };
      }
      nums.push(parseInt(tok, 10));
    }
    return { nums };
  };

  // Renders the complete resulting tree right away without auto-playing steps
  const applyInstantTree = (newFrames, finalTree, successMsg) => {
    setTreeRoot(finalTree);
    setFrames(newFrames);
    setFrameIdx(newFrames.length > 0 ? newFrames.length - 1 : 0);
    setIsPlaying(false);
    setTraversalSeq([]);
    setRotationInfo({
      count: statsTracker.current.rotations,
      type: statsTracker.current.lastRotation,
    });
    if (successMsg) setStatus({ type: 'success', msg: successMsg });
  };

  const handleGenerateBulk = (overrideStr) => {
    const raw = typeof overrideStr === 'string' ? overrideStr : bulkInput;
    const { nums, error } = parseNumbers(raw);
    if (error) {
      setStatus({ type: 'error', msg: error });
      return;
    }

    statsTracker.current = { rotations: 0, lastRotation: 'None' };
    let currentTree = null;
    let allFrames = [];
    const seen = new Set();

    for (const num of nums) {
      if (seen.has(num)) {
        setStatus({ type: 'error', msg: `Duplicate value ${num} rejected! AVL trees require unique keys.` });
        return;
      }
      seen.add(num);
      const { finalTree, frames: stepFrames } = buildInsertSteps(currentTree, num, statsTracker.current);
      currentTree = finalTree;
      allFrames = allFrames.concat(stepFrames);
    }

    setPan({ x: 0, y: 0 });
    setZoom(1);
    applyInstantTree(allFrames, currentTree, `Generated full AVL Tree from [${nums.join(', ')}].`);
  };

  const handleLoadCase = (label, seqStr) => {
    setBulkInput(seqStr);
    handleGenerateBulk(seqStr);
    setStatus({ type: 'info', msg: `Generated ${label} tree (${seqStr}).` });
  };

  const handleRandomTree = () => {
    const set = new Set();
    while (set.size < 7) {
      set.add(Math.floor(Math.random() * 120) - 20);
    }
    const str = Array.from(set).join(', ');
    setBulkInput(str);
    handleGenerateBulk(str);
  };

  const handleSingleInsert = () => {
    const { nums, error } = parseNumbers(singleInput);
    if (error || nums.length !== 1) {
      setStatus({ type: 'error', msg: 'Enter a single valid integer to insert.' });
      return;
    }
    const val = nums[0];
    if (containsValue(treeRoot, val)) {
      setStatus({ type: 'error', msg: `Duplicate value ${val} rejected! It already exists in the tree.` });
      return;
    }
    const { finalTree, frames: stepFrames } = buildInsertSteps(treeRoot, val, statsTracker.current);
    setSingleInput('');
    applyInstantTree(stepFrames, finalTree, `Inserted ${val} and updated the AVL tree.`);
  };

  const handleSingleSearch = () => {
    const { nums, error } = parseNumbers(singleInput);
    if (error || nums.length !== 1) {
      setStatus({ type: 'error', msg: 'Enter a single valid integer to search.' });
      return;
    }
    const val = nums[0];
    const searchFrames = buildSearchSteps(treeRoot, val, statsTracker.current);
    const found = containsValue(treeRoot, val);
    setFrames(searchFrames);
    setFrameIdx(searchFrames.length - 1);
    setIsPlaying(false);
    setStatus({
      type: found ? 'success' : 'error',
      msg: found ? `Value ${val} found in the AVL tree!` : `Value ${val} was not found in the AVL tree.`,
    });
  };

  const handleSingleDelete = () => {
    const { nums, error } = parseNumbers(singleInput);
    if (error || nums.length !== 1) {
      setStatus({ type: 'error', msg: 'Enter a single valid integer to delete.' });
      return;
    }
    const val = nums[0];
    if (!containsValue(treeRoot, val)) {
      setStatus({ type: 'error', msg: `Cannot delete ${val}: value does not exist in the tree.` });
      return;
    }
    const { finalTree, frames: delFrames } = buildDeleteSteps(treeRoot, val, statsTracker.current);
    setSingleInput('');
    applyInstantTree(delFrames, finalTree, `Deleted ${val} and rebalanced the AVL tree.`);
  };

  const handleReset = () => {
    setTreeRoot(null);
    setBulkInput('');
    setSingleInput('');
    setFrames([]);
    setFrameIdx(0);
    setIsPlaying(false);
    setTraversalSeq([]);
    statsTracker.current = { rotations: 0, lastRotation: 'None' };
    setRotationInfo({ count: 0, type: 'None' });
    setPan({ x: 0, y: 0 });
    setZoom(1);
    setStatus({ type: 'info', msg: 'Tree cleared. Enter your own values to build a new AVL tree.' });
  };

  const handleStartTraversal = () => {
    if (!treeRoot) {
      setStatus({ type: 'error', msg: 'Tree is empty. Insert nodes before running a traversal.' });
      return;
    }
    const seq = computeTraversal(treeRoot, traversalType);
    setTraversalSeq(seq);
    const travFrames = seq.map((val, idx) => ({
      tree: cloneTree(treeRoot),
      description: `${traversalType.toUpperCase()} Traversal Step ${idx + 1}/${seq.length}: Visiting node ${val}.`,
      visited: seq.slice(0, idx + 1),
      unbalanced: [],
      rotating: [],
      selected: val,
      rotationType: statsTracker.current.lastRotation,
      rotationCount: statsTracker.current.rotations,
    }));
    setFrames(travFrames);
    setFrameIdx(0);
    setIsPlaying(true);
    setStatus({ type: 'info', msg: `Stepping through ${traversalType.toUpperCase()} traversal...` });
  };

  const stats = computeStats(displayedTree);
  const layout = computeLayout(displayedTree);

  const getNodeStyle = (node) => {
    const visited = activeStep?.visited || [];
    const unbalanced = activeStep?.unbalanced || [];
    const rotating = activeStep?.rotating || [];
    const selected = activeStep?.selected;

    if (unbalanced.includes(node.value)) {
      return { fill: '#e11d48', stroke: '#fda4af', strokeWidth: 3.5 };
    }
    if (rotating.includes(node.value)) {
      return { fill: '#d97706', stroke: '#fde68a', strokeWidth: 3.5 };
    }
    if (selected === node.value) {
      return { fill: '#059669', stroke: '#6ee7b7', strokeWidth: 3.5 };
    }
    if (visited.includes(node.value)) {
      return { fill: '#7c3aed', stroke: '#ddd6fe', strokeWidth: 3 };
    }
    if (node.isRoot) {
      return { fill: '#2563eb', stroke: '#93c5fd', strokeWidth: 3 };
    }
    return { fill: '#1e293b', stroke: '#475569', strokeWidth: 2 };
  };

  return (
    <div className="app-container">
      <header className="header">
        <div>
          <h1>AVL Tree Demo – Interactive Visualizer</h1>
          <p>Self-Balancing Binary Search Tree • Real-Time Heights, Balance Factors & Rotations</p>
        </div>
        <div className="btn-row">
          <button className="btn btn-secondary" onClick={() => handleLoadCase('LL Case', '30, 20, 10')}>LL (30,20,10)</button>
          <button className="btn btn-secondary" onClick={() => handleLoadCase('RR Case', '10, 20, 30')}>RR (10,20,30)</button>
          <button className="btn btn-secondary" onClick={() => handleLoadCase('LR Case', '30, 10, 20')}>LR (30,10,20)</button>
          <button className="btn btn-secondary" onClick={() => handleLoadCase('RL Case', '10, 30, 20')}>RL (10,30,20)</button>
        </div>
      </header>

      <div className="dashboard-grid">
        <div>
          <div className="card">
            <div className="card-title">1. Construct AVL Tree</div>
            <div className="input-group">
              <input
                type="text"
                value={bulkInput}
                onChange={(e) => setBulkInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleGenerateBulk()}
                placeholder="Type numbers, e.g. 50, 25, 75, 10"
              />
            </div>
            <div className="btn-row">
              <button className="btn btn-primary" onClick={() => handleGenerateBulk()}>Generate AVL Tree</button>
              <button className="btn btn-secondary" onClick={handleRandomTree}>Random</button>
              <button className="btn btn-rose" onClick={handleReset}>Reset</button>
            </div>
          </div>

          <div className="card">
            <div className="card-title">2. Node Operations</div>
            <div className="input-group">
              <input
                type="number"
                value={singleInput}
                onChange={(e) => setSingleInput(e.target.value)}
                placeholder="Enter integer (e.g. 15 or -5)"
              />
            </div>
            <div className="btn-row">
              <button className="btn btn-emerald" onClick={handleSingleInsert}>Insert</button>
              <button className="btn btn-cyan" onClick={handleSingleSearch}>Search</button>
              <button className="btn btn-rose" onClick={handleSingleDelete}>Delete</button>
            </div>
          </div>

          <div className="card">
            <div className="card-title">3. Animated Traversals</div>
            <div className="input-group">
              <select value={traversalType} onChange={(e) => setTraversalType(e.target.value)}>
                <option value="inorder">Inorder (Left → Root → Right)</option>
                <option value="preorder">Preorder (Root → Left → Right)</option>
                <option value="postorder">Postorder (Left → Right → Root)</option>
                <option value="levelorder">Level Order (Breadth-First)</option>
              </select>
              <button className="btn btn-primary" onClick={handleStartTraversal}>Start</button>
            </div>
            {traversalSeq.length > 0 && (
              <div className="traversal-chips">
                {traversalSeq.map((val, i) => {
                  const isDone = activeStep && i <= frameIdx;
                  return (
                    <span
                      key={i}
                      className="chip"
                      style={{
                        opacity: isDone ? 1 : 0.35,
                        background: activeStep?.selected === val ? '#059669' : undefined,
                      }}
                    >
                      {val}
                    </span>
                  );
                })}
              </div>
            )}
          </div>

          <div className="card">
            <div className="card-title">4. Time Complexity</div>
            <table>
              <thead>
                <tr>
                  <th>Operation</th>
                  <th>AVL Tree</th>
                </tr>
              </thead>
              <tbody>
                <tr><td>Search</td><td><strong>O(log n)</strong></td></tr>
                <tr><td>Insertion</td><td><strong>O(log n)</strong></td></tr>
                <tr><td>Deletion</td><td><strong>O(log n)</strong></td></tr>
                <tr><td>Traversal</td><td><strong>O(n)</strong></td></tr>
              </tbody>
            </table>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.6rem' }}>
              Where <strong>n</strong> is the number of nodes. Automatic rotations keep height strictly O(log n).
            </p>
          </div>
        </div>

        <div>
          <div className={`status-banner ${status.type}`}>{status.msg}</div>

          <div className="card">
            <div className="card-title">
              <span>Live AVL Tree Visualization</span>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Drag to pan • Use buttons to zoom
              </span>
            </div>

            <div
              className="canvas-wrapper"
              onMouseDown={(e) => {
                setIsDragging(true);
                dragStart.current = { x: e.clientX - pan.x, y: e.clientY - pan.y };
              }}
              onMouseMove={(e) => {
                if (isDragging) {
                  setPan({ x: e.clientX - dragStart.current.x, y: e.clientY - dragStart.current.y });
                }
              }}
              onMouseUp={() => setIsDragging(false)}
              onMouseLeave={() => setIsDragging(false)}
            >
              <div className="canvas-toolbar">
                <button className="btn btn-secondary" onClick={() => setZoom((z) => Math.min(z + 0.15, 2))}>+</button>
                <button className="btn btn-secondary" onClick={() => setZoom((z) => Math.max(z - 0.15, 0.45))}>−</button>
                <button className="btn btn-secondary" onClick={() => { setZoom(1); setPan({ x: 0, y: 0 }); }}>Center</button>
              </div>

              {layout.nodes.length === 0 ? (
                <div style={{ display: 'flex', height: '100%', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
                  Tree is empty. Type numbers on the left and click "Generate AVL Tree".
                </div>
              ) : (
                <svg
                  width="100%"
                  height="100%"
                  viewBox={`0 0 ${layout.width} ${layout.height}`}
                  style={{
                    transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                    transformOrigin: 'center top',
                    transition: isDragging ? 'none' : 'transform 0.2s ease',
                  }}
                >
                  {layout.edges.map((edge, idx) => (
                    <line
                      key={idx}
                      className="branch-line"
                      x1={edge.from.x}
                      y1={edge.from.y}
                      x2={edge.to.x}
                      y2={edge.to.y}
                      stroke="#475569"
                      strokeWidth="2.5"
                    />
                  ))}

                  {layout.nodes.map((node) => {
                    const style = getNodeStyle(node);
                    const bfColor = Math.abs(node.bf) > 1 ? '#fb7185' : '#34d399';
                    return (
                      <g key={node.value} transform={`translate(${node.x}, ${node.y})`}>
                        <circle
                          className="node-circle"
                          r="24"
                          fill={style.fill}
                          stroke={style.stroke}
                          strokeWidth={style.strokeWidth}
                        />
                        <text
                          textAnchor="middle"
                          dy="5"
                          fill="#ffffff"
                          fontWeight="700"
                          fontSize="14"
                        >
                          {node.value}
                        </text>
                        <rect
                          x="-34"
                          y="-42"
                          width="68"
                          height="16"
                          rx="6"
                          fill="#0f172a"
                          stroke="#334155"
                          strokeWidth="1"
                        />
                        <text
                          textAnchor="middle"
                          y="-31"
                          fontSize="10"
                          fontWeight="600"
                          fill={bfColor}
                        >
                          h:{node.height} | bf:{node.bf > 0 ? `+${node.bf}` : node.bf}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              )}
            </div>

            <div className="legend">
              <div className="legend-item"><span className="dot" style={{ background: '#2563eb' }}></span>Root</div>
              <div className="legend-item"><span className="dot" style={{ background: '#7c3aed' }}></span>Visited Path</div>
              <div className="legend-item"><span className="dot" style={{ background: '#059669' }}></span>Target / Inserted</div>
              <div className="legend-item"><span className="dot" style={{ background: '#e11d48' }}></span>Unbalanced (|BF| &gt; 1)</div>
              <div className="legend-item"><span className="dot" style={{ background: '#d97706' }}></span>Rotation Pivot</div>
            </div>
          </div>

          <div className="card">
            <div className="card-title">
              <span>Step-by-Step Algorithm Explanation</span>
              {frames.length > 0 && (
                <span style={{ fontSize: '0.82rem', color: '#a5b4fc' }}>
                  Step {frameIdx + 1} of {frames.length}
                </span>
              )}
            </div>
            <div className="step-box">
              <div className="step-text">
                {activeStep ? activeStep.description : 'The full AVL tree appears immediately above. Use step controls to trace individual steps.'}
              </div>
              <div className="btn-row" style={{ alignItems: 'center' }}>
                <button
                  className="btn btn-secondary"
                  disabled={frameIdx <= 0}
                  onClick={() => { setIsPlaying(false); setFrameIdx((i) => Math.max(0, i - 1)); }}
                >
                  ◀ Prev
                </button>
                <button
                  className="btn btn-primary"
                  disabled={frames.length === 0}
                  onClick={() => setIsPlaying((p) => !p)}
                >
                  {isPlaying ? 'Pause' : 'Play Steps'}
                </button>
                <button
                  className="btn btn-secondary"
                  disabled={frameIdx >= frames.length - 1}
                  onClick={() => { setIsPlaying(false); setFrameIdx((i) => Math.min(frames.length - 1, i + 1)); }}
                >
                  Next ▶
                </button>
                <button
                  className="btn btn-secondary"
                  disabled={frames.length === 0}
                  onClick={() => { setIsPlaying(false); setFrameIdx(0); }}
                >
                  First Step
                </button>
                <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.82rem' }}>
                  <span>Speed:</span>
                  <select
                    style={{ width: 'auto', padding: '0.35rem' }}
                    value={speedMs}
                    onChange={(e) => setSpeedMs(Number(e.target.value))}
                  >
                    <option value={1300}>0.5x</option>
                    <option value={750}>1.0x</option>
                    <option value={350}>2.0x</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-title">Live Tree Statistics</div>
            <div className="stats-grid">
              <div className="stat-box"><div className="stat-label">Total Nodes</div><div className="stat-value">{stats.count}</div></div>
              <div className="stat-box"><div className="stat-label">Root Value</div><div className="stat-value">{stats.rootVal}</div></div>
              <div className="stat-box"><div className="stat-label">Tree Height</div><div className="stat-value">{stats.height}</div></div>
              <div className="stat-box"><div className="stat-label">Leaf Nodes</div><div className="stat-value">{stats.leaves}</div></div>
              <div className="stat-box"><div className="stat-label">Min / Max</div><div className="stat-value">{stats.min} / {stats.max}</div></div>
              <div className="stat-box"><div className="stat-label">Rotations</div><div className="stat-value">{rotationInfo.count}</div></div>
              <div className="stat-box" style={{ gridColumn: 'span 2' }}>
                <div className="stat-label">Last Rotation Case</div>
                <div className="stat-value" style={{ fontSize: '1rem', color: '#c084fc' }}>{rotationInfo.type}</div>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-title">AVL Concepts & The Four Rotation Cases</div>
            <p style={{ fontSize: '0.9rem', marginBottom: '0.6rem' }}>
              <strong>An AVL tree is a self-balancing Binary Search Tree in which the balance factor of every node is -1, 0, or +1.</strong> Whenever an insertion or deletion causes a node's balance factor to become +2 or -2, the tree automatically performs rotations to restore O(log n) height.
            </p>
            <div className="formula-box">
              Balance Factor (BF) = Height of Left Subtree − Height of Right Subtree
            </div>
            <div className="edu-grid" style={{ marginTop: '0.85rem' }}>
              <div className="step-box">
                <strong>1. LL Case (Right Rotation)</strong>
                <p style={{ fontSize: '0.83rem', color: 'var(--text-muted)', margin: '0.3rem 0' }}>
                  Triggered when inserting into the left subtree of a left-heavy node (BF = +2). Fixed by a single Right Rotation.
                </p>
                <button className="btn btn-secondary" onClick={() => handleLoadCase('LL Case', '30, 20, 10')}>Demo: 30, 20, 10</button>
              </div>
              <div className="step-box">
                <strong>2. RR Case (Left Rotation)</strong>
                <p style={{ fontSize: '0.83rem', color: 'var(--text-muted)', margin: '0.3rem 0' }}>
                  Triggered when inserting into the right subtree of a right-heavy node (BF = −2). Fixed by a single Left Rotation.
                </p>
                <button className="btn btn-secondary" onClick={() => handleLoadCase('RR Case', '10, 20, 30')}>Demo: 10, 20, 30</button>
              </div>
              <div className="step-box">
                <strong>3. LR Case (Left-Right Rotation)</strong>
                <p style={{ fontSize: '0.83rem', color: 'var(--text-muted)', margin: '0.3rem 0' }}>
                  Left child is right-heavy (BF = +2, child BF = −1). Left rotate the left child, then right rotate the unbalanced parent.
                </p>
                <button className="btn btn-secondary" onClick={() => handleLoadCase('LR Case', '30, 10, 20')}>Demo: 30, 10, 20</button>
              </div>
              <div className="step-box">
                <strong>4. RL Case (Right-Left Rotation)</strong>
                <p style={{ fontSize: '0.83rem', color: 'var(--text-muted)', margin: '0.3rem 0' }}>
                  Right child is left-heavy (BF = −2, child BF = +1). Right rotate the right child, then left rotate the unbalanced parent.
                </p>
                <button className="btn btn-secondary" onClick={() => handleLoadCase('RL Case', '10, 30, 20')}>Demo: 10, 30, 20</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<AVLTreeVisualizer />);