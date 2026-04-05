# Tic-Tac-Toe AI with Minimax and Alpha-Beta Pruning Visualizer

A production-quality React app that demonstrates adversarial search concepts in AI using Tic-Tac-Toe. Visualizes the Minimax algorithm and Alpha-Beta pruning, showing the AI's decision-making process.

## Features
- Interactive Tic-Tac-Toe game (Player vs AI)
- Minimax and Alpha-Beta Pruning algorithms
- Visualizer panel: shows AI thinking, move scores, and decision tree
- Performance stats: nodes explored for each algorithm
- Difficulty levels (depth limit)
- Toggle between Minimax and Alpha-Beta
- Highlighted AI moves and explored nodes
- Clean, responsive UI

## Folder Structure
```
/src
	/components
		Board.jsx, Cell.jsx, Game.jsx, Visualizer.jsx
		Board.css, Cell.css, Game.css, Visualizer.css
	/utils
		gameUtils.js
	App.jsx
	App.css
	main.jsx
	index.js
```

## Getting Started

1. **Install dependencies:**
	 ```bash
	 npm install
	 ```
2. **Start the development server:**
	 ```bash
	 npm start
	 ```
	 or
	 ```bash
	 npm run dev
	 ```
3. **Open in browser:**
	 Visit [http://localhost:5173](http://localhost:5173)

## Usage
- Click a cell to make your move (you are X)
- Watch the AI (O) think and visualize its reasoning
- Change algorithm or difficulty using controls
- Restart anytime

## License
MIT
# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
