# AVL TREE VISUALIZER

A self-balancing binary search tree: watch balance factors and rotations

## ⚖️ AVL Operations

Try:

Integers from -999 to 999. Duplicates are not allowed. Maximum 31 nodes. The balance factor (BF) of a node is the height of its left subtree minus the height of its right subtree. An AVL tree always keeps BF at -1, 0 or +1.

## 🖼️ AVL Tree

🟣 current node🟦 new / rotated node🟥 unbalanced node🟢 foundBF = balance factor (under each node)

Insert a number to begin.

Nodes**0**

Height**0**

Root**NULL**

Status**EMPTY**

## 📋 Step-by-Step Balance Check

| Node | Balance Factor | Action |
| --- | --- | --- |

## 📚 Algorithm

1. Insert or delete the node as in a normal binary search tree.
2. Go back up from that place to the root. For every node on the way, find the balance factor: `BF = height(left) − height(right)`.
3. If BF is -1, 0 or +1, the node is balanced. Move up.
4. If BF is +2 or -2, the node is unbalanced. Fix it with a rotation:

| Case | When | Fix |
| --- | --- | --- |
| LL | BF = +2 and the left child has BF ≥ 0 | Right rotation |
| RR | BF = -2 and the right child has BF ≤ 0 | Left rotation |
| LR | BF = +2 and the left child has BF \< 0 | Left rotation on the left child, then right rotation |
| RL | BF = -2 and the right child has BF > 0 | Right rotation on the right child, then left rotation |

5. Continue up to the root. The tree is now a balanced AVL tree.