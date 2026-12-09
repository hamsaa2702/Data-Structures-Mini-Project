# BINARY TREE & BST VISUALIZER

Build trees, search and delete in a BST, and watch every traversal step by step

## 🌳 Enter Binary Tree Nodes

Examples:

Enter the nodes level by level, separated by spaces. Use N for an empty place. The node at position k has its children at positions 2k and 2k+1. Use up to 4 letters or digits per node, maximum 31 positions.

## 🔍 Binary Search Tree Operations

Load sample:

Integers from -999 to 999. A BST keeps smaller values on the left and larger values on the right. Duplicates are not allowed, and the tree can hold up to 31 nodes.

## 🖼️ Tree

🟣 current node🔵 visited🟢 found🟦 new node⭕ in call stack

## 📋 Step-by-Step Traversal Table

| Node | Call Stack | Output |
| --- | --- | --- |

## ✅ Final Result

## 📚 Algorithm

### Inorder (Left, Root, Right)

1. Traverse the left subtree.
2. Visit the root.
3. Traverse the right subtree.

### Preorder (Root, Left, Right)

1. Visit the root.
2. Traverse the left subtree.
3. Traverse the right subtree.

### Postorder (Left, Right, Root)

1. Traverse the left subtree.
2. Traverse the right subtree.
3. Visit the root.

### BST Insert / Search

1. Start at the root.
2. If the value is smaller, go left. If larger, go right.
3. Insert at the first empty place, or stop when the value is found.

### BST Delete

1. Search for the node.
2. Leaf: remove it.
3. One child: replace it with its child.
4. Two children: copy the smallest value of the right subtree into it, then delete that smaller node.