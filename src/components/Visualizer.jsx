// Draggable floating stats box
function DraggableStats({ stats }) {
  // Now fixed at top left, not draggable
  return (
    <div
      className="draggable-stats"
      style={{
        position: 'fixed',
        right: 24,
        top: 74,
        width: 180,
        minHeight: 80,
        background: '#fff',
        border: '2px solid #2563eb',
        borderRadius: 12,
        boxShadow: '0 2px 12px 0 rgba(0,0,0,0.10)',
        zIndex: 200,
        padding: 16,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        userSelect: 'none',
      }}
    >
      <div style={{ fontWeight: 600, color: '#2563eb', marginBottom: 8 }}>Performance</div>
      <div>Minimax nodes: {stats.minimax}</div>
    </div>
  );
}
import React, { useState, useRef, useEffect } from 'react';
import './Visualizer.css';

const LEVEL_LABELS = ['MAX (X)', 'MIN (O)', 'MAX (X)', 'MIN (O)', 'MAX (X)'];

const MiniBoard = ({ board }) => (
  <div className="mini-board">
    {board && board.map((cell, i) => (
      <span key={i} className={`mini-cell${cell ? ' filled' : ''}`}>
        {cell === 'X' && <span style={{ color: '#2563eb', fontWeight: 700 }}>X</span>}
        {cell === 'O' && <span style={{ color: '#e11d48', fontWeight: 700 }}>O</span>}
        {!cell && ''}
      </span>
    ))}
  </div>
);



// assignPositions: robust, bounding-box layout to prevent overlap
function assignPositions(node, y = 0, spacingY = 120, maxLevel = 2, positions = [], parent = null) {
  if (!node || y / spacingY > maxLevel) return { x: 0, width: 0 };
  const children = node.children || [];
  let x = 0;
  let subtreeWidth = 0;
  if (children.length === 0) {
    // Leaf node: assign width for itself
    subtreeWidth = NODE_WIDTH + NODE_MARGIN;
    x = 0;
  } else {
    // Recursively layout children, sum widths
    let childX = 0;
    const childCenters = [];
    for (let i = 0; i < children.length; i++) {
      const child = children[i];
      const { x: childRelX, width: childWidth } = assignPositions(child, y + spacingY, spacingY, maxLevel, positions, null);
      // Place child at childX
      const childAbsX = childX;
      // Save center of child for parent centering
      childCenters.push(childAbsX + childWidth / 2);
      // Assign child's position
      // Find the last position for this child and update its x
      for (let j = positions.length - 1; j >= 0; j--) {
        if (positions[j].node === child) {
          positions[j].x = childAbsX + childWidth / 2;
          break;
        }
      }
      childX += childWidth;
    }
    subtreeWidth = Math.max(childX, NODE_WIDTH + NODE_MARGIN);
    // Center parent above children
    x = (childCenters[0] + childCenters[childCenters.length - 1]) / 2;
  }
  positions.push({ node, x, y, parent });
  return { x, width: subtreeWidth };
}


// Pure CSS connector: absolutely positioned, rotated div
const CSSConnectors = ({ positions }) => {
  const NODE_WIDTH = 140;
  const NODE_HEIGHT = 170;
  return (
    <>
      {positions.filter(p => p.parent).map((p, i) => {
        const parentX = p.parent.x + NODE_WIDTH / 2;
        const parentY = p.parent.y + NODE_HEIGHT;
        const childX = p.x + NODE_WIDTH / 2;
        const childY = p.y;
        // Calculate distance and angle
        const dx = childX - parentX;
        const dy = childY - parentY;
        const length = Math.sqrt(dx * dx + dy * dy);
        const angle = Math.atan2(dy, dx) * 180 / Math.PI;
        // Position at parentX, parentY, rotate toward child
        return (
          <div
            key={`css-connector-${i}`}
            className="css-connector"
            style={{
              position: 'absolute',
              left: parentX,
              top: parentY,
              width: length,
              height: 0,
              borderTop: '6px solid #2563eb',
              zIndex: 0,
              transform: `rotate(${angle}deg)`,
              transformOrigin: '0 0',
              pointerEvents: 'none',
            }}
          >
            {/* Arrowhead: triangle div at end */}
            <div
              style={{
                position: 'absolute',
                right: -12,
                top: -8,
                width: 0,
                height: 0,
                borderLeft: '14px solid #2563eb',
                borderTop: '8px solid transparent',
                borderBottom: '8px solid transparent',
                zIndex: 1,
              }}
            />
          </div>
        );
      })}
    </>
  );
};

const TreeNode = ({ node, x, y, highlight }) => (
  <div
    className={`tree-node${highlight === node.idx ? ' best' : ''}${node.pruned ? ' pruned-node' : ''}`}
    style={{ position: 'absolute', left: x - 32, top: y - 24, zIndex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', width: '110px', height: '170px' }}
  >
    <MiniBoard board={node.board} />
    <div className="tree-node-info">
      <span>Move: {node.idx !== undefined ? node.idx : '-'}</span>
      <span>Score: {node.score}</span>
      {node.pruned && <span className="pruned">(pruned)</span>}
    </div>
  </div>
);


const getLeafCount = node => {
  if (!node.children || node.children.length === 0) return 1;
  return node.children.reduce((sum, child) => sum + getLeafCount(child), 0);
};



const NODE_WIDTH = 140; // px, must match .tree-node min-width + margin
const NODE_MARGIN = 36; // px, matches .tree-node margin

const TreeDiagram = ({ root, highlight, maxLevel = 2 }) => {
  // Assign positions to all nodes
  let positions = [];
    const spacingY = 280;
  const leafX = { value: 0 };
  positions = [];
  const { width: diagramWidthRaw } = assignPositions(root, 60, spacingY, maxLevel, positions);
  // Normalize and scale x positions to fill diagram width
  let minX = Math.min(...positions.map(p => p.x));
  let maxX = Math.max(...positions.map(p => p.x));
  // Avoid division by zero
  if (maxX === minX) maxX = minX + 1;
  // Target width: at least window width, or diagramWidthRaw, or maxX+NODE_WIDTH+40, minus 70px for padding
  const targetWidth = Math.max(window.innerWidth, diagramWidthRaw, maxX + NODE_WIDTH + 40) - 70;
  // Scale all x positions
  // Find unique y levels (rows)
  const uniqueYs = Array.from(new Set(positions.map(p => p.y))).sort((a, b) => a - b);
  // Move the first two rows (max and min) 10px further down (total 60px)
  positions = positions.map(p => {
    const scaledX = ((p.x - minX) / (maxX - minX)) * (targetWidth - NODE_WIDTH);
    let parentX = undefined, parentY = undefined;
    if (p.parent && typeof p.parent.x === 'number' && typeof p.parent.y === 'number') {
      parentX = ((p.parent.x - minX) / (maxX - minX)) * (targetWidth - NODE_WIDTH);
      parentY = p.parent.y;
    }
    // Move both the first row (max) and second row (min child) 50px further down
    let extraY = 0;
    if (uniqueYs.indexOf(p.y) === 0 || uniqueYs.indexOf(p.y) === 1) {
      extraY = 50;
    }
    return {
      ...p,
      x: scaledX,
      y: p.y + extraY,
      parent: p.parent && typeof p.parent.x === 'number' && typeof p.parent.y === 'number'
        ? { x: parentX, y: parentY }
        : undefined
    };
  });
  const diagramWidth = targetWidth;
  // Find max Y for SVG height
  const maxY = positions.reduce((max, p) => Math.max(max, p.y), 0) + 60;
  // Ref for the scrollable container
  const scrollRef = useRef(null);
  // Center the root node on mount/update
  useEffect(() => {
    const rootPos = positions[positions.length - 1]; // root is last pushed
    if (scrollRef.current && rootPos) {
      const rootX = rootPos.x + NODE_WIDTH / 2;
      const scrollTo = Math.max(0, rootX - window.innerWidth / 2);
      scrollRef.current.scrollLeft = scrollTo;
    }
  }, [positions]);

  // Compute unique levels and their vertical positions
  const levels = Array.from(new Set(positions.map(p => p.y))).sort((a, b) => a - b);
  // Find the root node's y position
  const rootPos = positions.find(p => p.node === root);
  const rootY = rootPos ? rootPos.y : (levels.length > 0 ? levels[0] : 0);
  // Map LEVEL_LABELS so that the root's y always gets the first label (MAX)
  const rootLevelIndex = levels.indexOf(rootY);
  let labelOrder = [];
  if (rootLevelIndex !== -1) {
    // Shift LEVEL_LABELS so that index 0 aligns with rootLevelIndex
    for (let i = 0; i < levels.length; i++) {
      labelOrder[i] = LEVEL_LABELS[(i - rootLevelIndex + LEVEL_LABELS.length) % LEVEL_LABELS.length];
    }
  } else {
    labelOrder = LEVEL_LABELS;
  }
  // For each level, find the leftmost node (min x) and its y
  const levelLabelPositions = levels.map((y, i) => {
    const nodesAtLevel = positions.filter(p => p.y === y);
    if (nodesAtLevel.length === 0) return { x: 0, y, label: labelOrder[i] };
    // Find leftmost node
    const leftmost = nodesAtLevel.reduce((min, p) => (p.x < min.x ? p : min), nodesAtLevel[0]);
    // Place label 30px above the top of the node (node top is y - 24)
    return { x: leftmost.x + NODE_WIDTH / 2 - 55, y: leftmost.y - 24 - 30, label: labelOrder[i] };
  });

  return (
    <div
      ref={scrollRef}
      style={{
        width: '100vw',
        height: '100vh',
        minHeight: '100vh',
        overflowX: 'auto',
        overflowY: 'visible',
        display: 'flex',
        alignItems: 'stretch',
      }}
    >
      <div style={{ width: '100vw', height: '100%', minHeight: maxY, position: 'relative', display: 'flex', alignItems: 'stretch', justifyContent: 'center' }}>
        <div
          className="tree-diagram"
          style={{
            position: 'relative',
            width: Math.max(diagramWidth - 20, window.innerWidth),
            height: '100%',
            minHeight: maxY,
            marginLeft: 'auto',
            marginRight: 'auto',
            transition: 'margin-left 0.2s, margin-right 0.2s',
            display: 'block',
          }}
        >
          {/* Level labels: above the leftmost node of each level */}
          {levelLabelPositions.map((pos, i) => (
            <div
              key={i}
              className="tree-level-label"
              style={{
                position: 'absolute',
                left: pos.x,
                top: pos.y,
                color: '#2563eb',
                fontWeight: 600,
                fontSize: '1.05rem',
                whiteSpace: 'nowrap',
                pointerEvents: 'none',
                zIndex: 10,
                background: '#fff',
                padding: '0 6px',
                borderRadius: '6px',
              }}
            >
              {pos.label}
            </div>
          ))}
          <CSSConnectors positions={positions} />
          {positions.map((pos, i) => (
            <TreeNode key={i} node={pos.node} x={pos.x + NODE_WIDTH / 2} y={pos.y} highlight={highlight} />
          ))}
        </div>
      </div>
    </div>
  );
};




// Helper to find the node with a given idx in the tree
function findNodeByIdx(node, idx) {
  if (!node) return null;
  if (node.idx === idx) return node;
  if (node.children) {
    for (let child of node.children) {
      const found = findNodeByIdx(child, idx);
      if (found) return found;
    }
  }
  return null;
}

const Visualizer = ({ data, mode, stats }) => {
  // Always render the full tree, highlight the current node if possible
  let highlightIdx = data && data.bestMove;
  let highlightNode = null;
  if (data && data.tree && highlightIdx !== undefined) {
    highlightNode = findNodeByIdx(data.tree, highlightIdx);
  }
  return (
    <div className="visualizer">
      <h3 className="visualizer-heading">Tic-Tac-Toe AI Visualizer <span className="minimax-label">(Minimax)</span></h3>
      {data ? (
        <>
          {/* <div className="ai-thinking">Evaluating move at index: <b>{data.rootMove}</b></div> */}
          <div className="tree-visualization">
            {/* Always pass the full tree as root, highlight the current node if found */}
            <TreeDiagram root={data.fullTree || data.tree} highlight={highlightNode ? highlightNode.idx : undefined} maxLevel={2} />
          </div>
        </>
      ) : (
        <div className="ai-thinking">AI will visualize here...</div>
      )}
      {/* Draggable floating performance stats */}
      <DraggableStats stats={stats} />
      {/* Floating mini-board for current root state */}
      {data && data.tree && (
        <div className="visualizer-floating-board">
          <div className="visualizer-floating-board-label">Current Board</div>
          <MiniBoard board={data.tree.board} />
        </div>
      )}
    </div>
  );
};

export default Visualizer;
