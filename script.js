// --- CONFIGURATION ---
const ROWS = 20;
const COLS = 40;
const START_POS = { row: 10, col: 5 };
const END_POS = { row: 10, col: 34 };

let grid = [];
let isMouseDown = false;
let isAnimating = false;

const gridContainer = document.getElementById('grid-container');

// --- 1. NODE CLASS ---
class Node {
    constructor(row, col) {
        this.row = row;
        this.col = col;
        this.isStart = (row === START_POS.row && col === START_POS.col);
        this.isEnd = (row === END_POS.row && col === END_POS.col);
        this.isWall = false;

        // A* scores
        this.g = Infinity; // Cost from start to this node
        this.h = 0;        // Estimated cost from this node to end
        this.f = Infinity; // Total cost (g + h)
        this.parent = null;

        this.element = document.createElement('div');
        this.element.classList.add('node');
        if (this.isStart) this.element.classList.add('start');
        if (this.isEnd) this.element.classList.add('end');

        // Mouse events for drawing walls
        this.element.addEventListener('mousedown', () => this.toggleWall(true));
        this.element.addEventListener('mouseenter', () => {
            if (isMouseDown) this.toggleWall(false);
        });
    }

    toggleWall(isClick) {
        if (isAnimating || this.isStart || this.isEnd) return;
        this.isWall = isClick ? !this.isWall : true;
        this.element.classList.toggle('wall', this.isWall);
    }

    resetScores() {
        this.g = Infinity;
        this.h = 0;
        this.f = Infinity;
        this.parent = null;
        this.element.classList.remove('visited', 'path');
    }
}

// --- 2. BINARY MIN-HEAP (PRIORITY QUEUE) ---
// Keeps the node with the lowest f-score at index 0
class MinHeap {
    constructor() {
        this.heap = [];
    }

    isEmpty() {
        return this.heap.length === 0;
    }

    insert(node) {
        this.heap.push(node);
        this.bubbleUp(this.heap.length - 1);
    }

    extractMin() {
        if (this.heap.length === 1) return this.heap.pop();
        const min = this.heap[0];
        this.heap[0] = this.heap.pop();
        this.bubbleDown(0);
        return min;
    }

    contains(node) {
        return this.heap.includes(node);
    }

    bubbleUp(index) {
        while (index > 0) {
            const parentIdx = Math.floor((index - 1) / 2);
            if (this.heap[index].f >= this.heap[parentIdx].f) break;
            [this.heap[index], this.heap[parentIdx]] = [this.heap[parentIdx], this.heap[index]];
            index = parentIdx;
        }
    }

    bubbleDown(index) {
        const length = this.heap.length;
        while (true) {
            let leftIdx = 2 * index + 1;
            let rightIdx = 2 * index + 2;
            let smallest = index;

            if (leftIdx < length && this.heap[leftIdx].f < this.heap[smallest].f) {
                smallest = leftIdx;
            }
            if (rightIdx < length && this.heap[rightIdx].f < this.heap[smallest].f) {
                smallest = rightIdx;
            }
            if (smallest === index) break;

            [this.heap[index], this.heap[smallest]] = [this.heap[smallest], this.heap[index]];
            index = smallest;
        }
    }
}

// --- 3. GRID INITIALIZATION ---
function initGrid() {
    gridContainer.innerHTML = '';
    grid = [];

    for (let r = 0; r < ROWS; r++) {
        const currentRow = [];
        for (let c = 0; c < COLS; c++) {
            const node = new Node(r, c);
            currentRow.push(node);
            gridContainer.appendChild(node.element);
        }
        grid.push(currentRow);
    }
}

// --- 4. HEURISTIC & NEIGHBORS ---
// Manhattan distance: best for 4-directional movement
function heuristic(a, b) {
    return Math.abs(a.row - b.row) + Math.abs(a.col - b.col);
}

function getNeighbors(node) {
    const neighbors = [];
    const { row, col } = node;
    if (row > 0) neighbors.push(grid[row - 1][col]);        // Up
    if (row < ROWS - 1) neighbors.push(grid[row + 1][col]); // Down
    if (col > 0) neighbors.push(grid[row][col - 1]);        // Left
    if (col < COLS - 1) neighbors.push(grid[row][col + 1]); // Right
    return neighbors;
}

// --- 5. A* ALGORITHM ---
function runAStar() {
    const startNode = grid[START_POS.row][START_POS.col];
    const endNode = grid[END_POS.row][END_POS.col];

    const openSet = new MinHeap();
    const closedSet = new Set();
    const visitedInOrder = [];

    startNode.g = 0;
    startNode.h = heuristic(startNode, endNode);
    startNode.f = startNode.g + startNode.h;
    openSet.insert(startNode);

    while (!openSet.isEmpty()) {
        const current = openSet.extractMin();

        // Skip if already processed
        if (closedSet.has(current)) continue;
        closedSet.add(current);
        visitedInOrder.push(current);

        // Goal reached!
        if (current === endNode) {
            return { visitedInOrder, path: reconstructPath(current) };
        }

        for (const neighbor of getNeighbors(current)) {
            if (closedSet.has(neighbor) || neighbor.isWall) continue;

            const tentativeG = current.g + 1;
            if (tentativeG < neighbor.g) {
                neighbor.parent = current;
                neighbor.g = tentativeG;
                neighbor.h = heuristic(neighbor, endNode);
                neighbor.f = neighbor.g + neighbor.h;
                openSet.insert(neighbor);
            }
        }
    }

    return { visitedInOrder, path: [] }; // No path found
}

function reconstructPath(endNode) {
    const path = [];
    let current = endNode;
    while (current !== null) {
        path.unshift(current);
        current = current.parent;
    }
    return path;
}

// --- 6. ANIMATION ---
function animateAlgorithm(visitedInOrder, path) {
    isAnimating = true;

    for (let i = 0; i <= visitedInOrder.length; i++) {
        if (i === visitedInOrder.length) {
            setTimeout(() => animatePath(path), 10 * i);
            return;
        }
        setTimeout(() => {
            const node = visitedInOrder[i];
            if (!node.isStart && !node.isEnd) {
                node.element.classList.add('visited');
            }
        }, 10 * i);
    }
}

function animatePath(path) {
    if (path.length === 0) {
        isAnimating = false;
        alert("No path found! The target is completely blocked.");
        return;
    }

    for (let i = 0; i < path.length; i++) {
        setTimeout(() => {
            const node = path[i];
            if (!node.isStart && !node.isEnd) {
                node.element.classList.add('path');
            }
            if (i === path.length - 1) isAnimating = false;
        }, 35 * i);
    }
}

// --- 7. EVENT LISTENERS ---
document.body.addEventListener('mousedown', () => isMouseDown = true);
document.body.addEventListener('mouseup', () => isMouseDown = false);

document.getElementById('btn-visualize').addEventListener('click', () => {
    if (isAnimating) return;
    // Clear previous path before running again
    grid.flat().forEach(node => node.resetScores());
    const { visitedInOrder, path } = runAStar();
    animateAlgorithm(visitedInOrder, path);
});

document.getElementById('btn-clear-path').addEventListener('click', () => {
    if (isAnimating) return;
    grid.flat().forEach(node => node.resetScores());
});

document.getElementById('btn-reset').addEventListener('click', () => {
    if (isAnimating) return;
    initGrid();
});

// Start the app
initGrid();