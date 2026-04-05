
export function checkWinner(board) {
  const lines = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8],
    [0, 3, 6], [1, 4, 7], [2, 5, 8],
    [0, 4, 8], [2, 4, 6]
  ];
  for (let [a, b, c] of lines) {
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return board[a];
    }
  }
  return null;
}

export function isDraw(board) {
  return board.every(cell => cell) && !checkWinner(board);
}

export function getAvailableMoves(board) {
  return board.map((cell, idx) => cell ? null : idx).filter(idx => idx !== null);
}

const PLAYER = 'X';
const AI = 'O';

export function bestMove(board, mode = 'alphabeta', maxDepth = 9) {
  let bestScore = -Infinity;
  let move = null;
  let visualizer = { rootMove: null, tree: null, bestMove: null, scores: [] };
  let explored = 0;
  let scores = [];
  let tree = { idx: null, children: [], board: [...board] };
  for (let idx of getAvailableMoves(board)) {
    let newBoard = [...board];
    newBoard[idx] = AI;
    let node = { idx, children: [], board: [...newBoard] };
    let { score, nodes, pruned } =
      mode === 'alphabeta'
        ? minimaxAlphaBeta(newBoard, 1, -Infinity, Infinity, false, maxDepth, node)
        : minimax(newBoard, 1, false, maxDepth, node);
    explored += nodes;
    scores.push({ idx, score });
    if (score > bestScore) {
      bestScore = score;
      move = idx;
      visualizer.bestMove = idx;
    }
    tree.children.push(node);
  }
  visualizer.rootMove = move;
  visualizer.tree = tree;
  visualizer.scores = scores;
  return { move, visualizer, explored };
}

function scoreBoard(board, depth) {
  const winner = checkWinner(board);
  if (winner === AI) return 10 - depth;
  if (winner === PLAYER) return depth - 10;
  if (isDraw(board)) return 0;
  return null;
}

export function minimax(board, depth, isMaximizing, maxDepth, node) {
  let nodes = 1;
  let score = scoreBoard(board, depth);
  node.board = [...board];
  if (score !== null || depth >= maxDepth) {
    node.score = score !== null ? score : 0;
    return { score: node.score, nodes };
  }
  if (isMaximizing) {
    let best = -Infinity;
    node.children = [];
    for (let idx of getAvailableMoves(board)) {
      let newBoard = [...board];
      newBoard[idx] = AI;
      let child = { idx, board: [...newBoard] };
      let result = minimax(newBoard, depth + 1, false, maxDepth, child);
      best = Math.max(best, result.score);
      node.children.push(child);
      nodes += result.nodes;
    }
    node.score = best;
    return { score: best, nodes };
  } else {
    let best = Infinity;
    node.children = [];
    for (let idx of getAvailableMoves(board)) {
      let newBoard = [...board];
      newBoard[idx] = PLAYER;
      let child = { idx, board: [...newBoard] };
      let result = minimax(newBoard, depth + 1, true, maxDepth, child);
      best = Math.min(best, result.score);
      node.children.push(child);
      nodes += result.nodes;
    }
    node.score = best;
    return { score: best, nodes };
  }
}

export function minimaxAlphaBeta(board, depth, alpha, beta, isMaximizing, maxDepth, node) {
  let nodes = 1;
  let score = scoreBoard(board, depth);
  node.board = [...board];
  if (score !== null || depth >= maxDepth) {
    node.score = score !== null ? score : 0;
    return { score: node.score, nodes, pruned: false };
  }
  if (isMaximizing) {
    let best = -Infinity;
    node.children = [];
    for (let idx of getAvailableMoves(board)) {
      let newBoard = [...board];
      newBoard[idx] = AI;
      let child = { idx, board: [...newBoard] };
      let result = minimaxAlphaBeta(newBoard, depth + 1, alpha, beta, false, maxDepth, child);
      best = Math.max(best, result.score);
      node.children.push(child);
      nodes += result.nodes;
      alpha = Math.max(alpha, best);
      if (beta <= alpha) {
        child.pruned = true;
        break;
      }
    }
    node.score = best;
    return { score: best, nodes, pruned: false };
  } else {
    let best = Infinity;
    node.children = [];
    for (let idx of getAvailableMoves(board)) {
      let newBoard = [...board];
      newBoard[idx] = PLAYER;
      let child = { idx, board: [...newBoard] };
      let result = minimaxAlphaBeta(newBoard, depth + 1, alpha, beta, true, maxDepth, child);
      best = Math.min(best, result.score);
      node.children.push(child);
      nodes += result.nodes;
      beta = Math.min(beta, best);
      if (beta <= alpha) {
        child.pruned = true;
        break;
      }
    }
    node.score = best;
    return { score: best, nodes, pruned: false };
  }
}
