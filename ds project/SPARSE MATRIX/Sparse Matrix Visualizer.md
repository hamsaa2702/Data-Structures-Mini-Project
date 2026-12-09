# SPARSE MATRIX VISUALIZER

Convert a matrix into triplet (row, column, value) form

## 🧮 Enter Matrix

Rows Columns

Examples:

Type integers in the grid (empty means 0). Row and column numbers start from 0.

## 📋 Step-by-Step Triplet Table

| Row | Column | Value |
| --- | --- | --- |

## ✅ Result

## 🔄 Transpose in Triplet Form

| Row | Column | Value |
| --- | --- | --- |

## 📚 Algorithm

1. Read the matrix with `m` rows and `n` columns.
2. Count the non-zero elements. Call this `t`.
3. Write the first row of the table as `m, n, t`.
4. Scan the matrix row by row. For every non-zero element, write its row number, column number and value as a new row of the table.
5. Skip every zero element. Stop after the last element is scanned.
6. If `t` is less than half of `m × n`, the matrix is sparse.