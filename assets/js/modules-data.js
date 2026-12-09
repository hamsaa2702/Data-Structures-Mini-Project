(function (global) {
  'use strict';

  var NS = global.DSAPortal = global.DSAPortal || {};

  NS.CATEGORY_FILTERS = [
    'All',
    'Linear Data Structures',
    'Matrix Representation',
    'Non-Linear Data Structures',
    'Tree Algorithms',
    'Recursive Algorithms'
  ];

  NS.MODULES = [
    {
      id: 'singly-linked-list',
      title: 'Singly Linked List',
      category: 'Linear Data Structures',
      description: 'Interactive singly linked list visualizer with HEAD and NULL pointers, step-by-step traversal, adjustable node capacity, operation history, and synchronized C code highlighting.',
      operations: ['Insert Beg / End / Pos', 'Delete Beg / End / Pos', 'Step-by-Step Mode', 'Capacity Control', 'Live C Code'],
      keywords: ['sll', 'linked list', 'head', 'null', 'malloc', 'free', 'pointer', 'node', 'c code'],
      url: 'https://singlyll-ds-1ga25ai013.netlify.app',
      fallbackUrl: './SINGLY%20LINKED%20LIST/index.html',
      screenshot: './screenshots/singly-linked-list.png',
      deploymentType: 'netlify',
      deploymentLabel: 'Live on Netlify',
      complexityNote: 'O(1) head insert/delete • O(n) tail & position',
      supports: {
        liveCCodeSync: true,
        stepByStep: true,
        complexity: true,
        themeSupport: true
      }
    },
    {
      id: 'circular-linked-list',
      title: 'Circular Linked List',
      category: 'Linear Data Structures',
      description: 'Explore circular pointer mechanics where LAST->next loops directly back to FRONT with zero NULL terminators, complete with animated loopback arcs and step controls.',
      operations: ['Insert Beg / End / Pos', 'Delete Beg / End / Pos', 'Search & Display', 'Count Nodes', 'Loopback SVG'],
      keywords: ['cll', 'circular', 'front', 'last', 'loop', 'pointer', 'malloc', 'free'],
      url: 'https://circularll-ds-1ga25ai013.netlify.app',
      fallbackUrl: './CIRCULAR%20LINKED%20LIST/index.html',
      screenshot: './screenshots/circular-linked-list.png',
      deploymentType: 'netlify',
      deploymentLabel: 'Live on Netlify',
      complexityNote: 'O(1) insert at head/tail via LAST pointer',
      supports: {
        liveCCodeSync: false,
        stepByStep: true,
        complexity: true,
        themeSupport: false
      }
    },
    {
      id: 'stack',
      title: 'Stack',
      category: 'Linear Data Structures',
      description: 'Demonstrates LIFO (Last In, First Out) execution with animated dropping blocks, live TOP pointer tracking, overflow/underflow guards, adjustable stack size, and C implementation.',
      operations: ['Push', 'Pop', 'Peek', 'Display', 'Custom Capacity'],
      keywords: ['lifo', 'top', 'overflow', 'underflow', 'push', 'pop', 'peek', 'c code'],
      url: 'https://stack-ds-1ga25ai013.netlify.app',
      fallbackUrl: './STACK/index.html',
      screenshot: './screenshots/stack.png',
      deploymentType: 'netlify',
      deploymentLabel: 'Live on Netlify',
      complexityNote: 'O(1) Push, Pop, and Peek',
      supports: {
        liveCCodeSync: true,
        stepByStep: true,
        complexity: true,
        themeSupport: false
      }
    },
    {
      id: 'queue',
      title: 'Queue',
      category: 'Linear Data Structures',
      description: 'Master FIFO principles across Ordinary Linear Queue, Circular Queue (with animated SVG ring layout), and Priority Queue with FRONT/REAR pointers and C program tracing.',
      operations: ['Ordinary Queue', 'Circular Queue', 'Priority Queue', 'Enqueue & Dequeue', 'Live C Code'],
      keywords: ['fifo', 'front', 'rear', 'circular queue', 'priority queue', 'enqueue', 'dequeue', 'c code'],
      url: 'https://queue-ds-1ga25ai013.netlify.app',
      fallbackUrl: './QUEUE/index.html',
      screenshot: './screenshots/queue.png',
      deploymentType: 'netlify',
      deploymentLabel: 'Live on Netlify',
      complexityNote: 'O(1) Enqueue & Dequeue (Linear & Circular)',
      supports: {
        liveCCodeSync: true,
        stepByStep: true,
        complexity: true,
        themeSupport: false
      }
    },
    {
      id: 'sparse-matrix',
      title: 'Sparse Matrix',
      category: 'Matrix Representation',
      description: 'Convert zero-heavy matrices into compressed Triplet (Row, Column, Value) form step by step, compute storage savings, verify sparsity, and generate the Triplet Transpose.',
      operations: ['Custom Rows & Cols', 'Triplet Conversion', 'Sparsity Verdict', 'Triplet Transpose', 'Copy Result'],
      keywords: ['matrix', 'triplet', '3-tuple', 'transpose', 'non-zero', 'compression', 'storage'],
      url: 'https://sparsematrix-ds-1ga25ai013.netlify.app',
      fallbackUrl: './SPARSE%20MATRIX/index.html',
      screenshot: './screenshots/sparse-matrix.png',
      deploymentType: 'netlify',
      deploymentLabel: 'Live on Netlify',
      complexityNote: 'O(m × n) scan • 3 × (t + 1) triplet cells',
      supports: {
        liveCCodeSync: false,
        stepByStep: true,
        complexity: true,
        themeSupport: false
      }
    },
    {
      id: 'bt-bst',
      title: 'Binary Tree & BST',
      category: 'Non-Linear Data Structures',
      description: 'Dual-mode studio for building level-order Binary Trees and manipulating Binary Search Trees (Insert, Delete, Search) with animated Inorder, Preorder, and Postorder call-stack tables.',
      operations: ['Level-Order BT', 'BST Insert / Delete', 'BST Search', 'Inorder / Pre / Post', 'Call Stack Table'],
      keywords: ['binary tree', 'bst', 'inorder', 'preorder', 'postorder', 'traversal', 'search', 'delete'],
      url: 'https://bt-bst-ds-1ga25ai013.netlify.app',
      fallbackUrl: './BT%20-%20BST/index.html',
      screenshot: './screenshots/bt-bst.png',
      deploymentType: 'netlify',
      deploymentLabel: 'Live on Netlify',
      complexityNote: 'O(h) BST ops • O(n) tree traversals',
      supports: {
        liveCCodeSync: false,
        stepByStep: true,
        complexity: true,
        themeSupport: false
      }
    },
    {
      id: 'avl-tree',
      title: 'AVL Tree',
      category: 'Tree Algorithms',
      description: 'Self-balancing Binary Search Tree visualizer showing live node heights, Balance Factors (BF), imbalance detection, and animated LL, RR, LR, and RL rotation presets.',
      operations: ['Insert / Delete / Search', 'LL & RR Rotations', 'LR & RL Rotations', 'Balance Factor Check', 'Rotation Demos'],
      keywords: ['avl', 'self-balancing', 'rotation', 'll', 'rr', 'lr', 'rl', 'balance factor', 'height'],
      url: 'https://avl-ds-1ga25ai013.netlify.app',
      fallbackUrl: './AVL/index.html',
      screenshot: './screenshots/avl-tree.png',
      deploymentType: 'netlify',
      deploymentLabel: 'Live on Netlify',
      complexityNote: 'Guaranteed O(log n) search, insert, delete',
      supports: {
        liveCCodeSync: false,
        stepByStep: true,
        complexity: true,
        themeSupport: false
      }
    },
    {
      id: 'tower-of-hanoi',
      title: 'Tower of Hanoi',
      category: 'Recursive Algorithms',
      description: 'Recursive puzzle visualizer supporting 1 to 15 disks with animated lifting/sliding moves, adjustable speed, Previous/Next step controls, live recursion stack, and C code highlighting.',
      operations: ['Auto Play & Pause', 'Next / Prev Move', '1–15 Disks', 'Recursion Call Stack', 'Live C Code'],
      keywords: ['recursion', 'hanoi', 'disks', 'pegs', 'call stack', 'exponential', 'c code'],
      url: 'https://towerofhanoi-ds-1ga25ai013.netlify.app',
      fallbackUrl: './TOWER%20OF%20HANOI/index.html',
      screenshot: './screenshots/tower-of-hanoi.png',
      deploymentType: 'netlify',
      deploymentLabel: 'Live on Netlify',
      complexityNote: 'O(2^n) moves • O(n) recursion stack',
      supports: {
        liveCCodeSync: true,
        stepByStep: true,
        complexity: true,
        themeSupport: true
      }
    }
  ];

  NS.getStats = function () {
    var modules = NS.MODULES;
    var uniqueCategories = new Set(modules.map(function (m) {
      return m.category;
    }));
    var deployedCount = modules.filter(function (m) {
      return m.deploymentType === 'netlify';
    }).length;
    return {
      totalModules: modules.length,
      totalCategories: uniqueCategories.size,
      deployedModules: deployedCount,
      frontendOnlyPercent: 100
    };
  };

})(window);
