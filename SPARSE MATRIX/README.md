# Sparse Matrix Visualizer

An interactive tool to convert a 2D matrix into **Triplet (Row, Column, Value)** representation and compute its compressed **Transpose**.

## Features

- **Editable Matrix Grid**: Configure rows and columns (`1×1` up to `8×8`) or load preset Sparse, Diagonal, and Dense matrices
- **Step-by-Step Triplet Scan**: Highlights each non-zero element while populating the `(Row, Column, Value)` table
- **Storage & Sparsity Verdict**: Compares normal `m × n` storage against `3 × (t + 1)` triplet storage and evaluates whether `t < (m × n) / 2`
- **Triplet Transpose**: One-click conversion to the sorted transpose triplet table

## Screenshot

![Sparse Matrix Visualizer](../screenshots/sparse-matrix.png)

## Open Locally

Open [`index.html`](./index.html) directly in your browser or launch from the [central portal](../index.html).
