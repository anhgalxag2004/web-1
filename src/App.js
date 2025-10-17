import { useState } from "react";

function Square({ value, onSquareClick, isWinning }) {
  return (
    <button
      className={"square" + (isWinning ? " winning" : "")}
      onClick={onSquareClick}
    >
      {value}
    </button>
  );
}

function Board({ xIsNext, squares, onPlay }) {
  function handleClick(i) {
    if (calculateWinner(squares) || squares[i]) {
      return;
    }
    const nextSquares = squares.slice();
    if (xIsNext) {
      nextSquares[i] = "X";
    } else {
      nextSquares[i] = "O";
    }
    onPlay(nextSquares, i);
  }

  // calculateWinner now returns { winner, line } or null
  const result = calculateWinner(squares);
  const winner = result ? result.winner : null;
  const winningLine = result ? result.line : null;

  // Check for draw: no winner and no null squares
  const isDraw = !winner && squares.every((sq) => sq !== null);

  let status;
  let statusClass = "";
  if (winner) {
    status = "Winner: " + winner;
    statusClass = "winner";
  } else if (isDraw) {
    status = "Draw: no winner";
    statusClass = "draw";
  } else {
    status = "Next player: " + (xIsNext ? "X" : "O");
  }

  // Generate a 3x3 board using nested loops
  const rows = [];
  for (let row = 0; row < 3; row++) {
    const squaresInRow = [];
    for (let col = 0; col < 3; col++) {
      const idx = row * 3 + col;
      const isWinning = winningLine ? winningLine.includes(idx) : false;
      squaresInRow.push(
        <Square
          key={idx}
          value={squares[idx]}
          onSquareClick={() => handleClick(idx)}
          isWinning={isWinning}
        />
      );
    }
    rows.push(
      <div className="board-row" key={row}>
        {squaresInRow}
      </div>
    );
  }

  return (
    <>
      <div className={`status ${statusClass}`}>{status}</div>
      {rows}
    </>
  );
}

export default function Game() {
  // history entries are objects: { squares: Array(9), location: indexOfMove|null }
  const [history, setHistory] = useState([
    { squares: Array(9).fill(null), location: null },
  ]);
  const [currentMove, setCurrentMove] = useState(0);
  const [isAscending, setIsAscending] = useState(true);
  const xIsNext = currentMove % 2 === 0;
  const currentSquares = history[currentMove].squares;

  function handlePlay(nextSquares, locationIndex) {
    const nextHistory = [
      ...history.slice(0, currentMove + 1),
      { squares: nextSquares, location: locationIndex },
    ];
    setHistory(nextHistory);
    setCurrentMove(nextHistory.length - 1);
  }

  function jumpTo(nextMove) {
    setCurrentMove(nextMove);
  }

  const moves = history.map((entry, move) => {
    // Compute coordinate text once (null-safe). entry.location is an index 0-8
    let coordText = "";
    if (move > 0 && entry.location != null) {
      const loc = entry.location;
      const row = Math.floor(loc / 3) + 1;
      const col = (loc % 3) + 1;
      coordText = ` (${row}, ${col})`;
    }

    const description =
      move > 0 ? `Go to move #${move}${coordText}` : "Go to game start";

    return (
      <li key={move}>
        {move === currentMove ? (
          <span>{`You are at move #${move}${coordText}`}</span>
        ) : (
          <button onClick={() => jumpTo(move)}>{description}</button>
        )}
      </li>
    );
  });

  // Determine ordering of moves based on toggle
  const orderedMoves = isAscending ? moves : [...moves].reverse();

  return (
    <div className="game">
      <div className="game-board">
        <Board xIsNext={xIsNext} squares={currentSquares} onPlay={handlePlay} />
      </div>
      <div className="game-info">
        <button onClick={() => setIsAscending((v) => !v)}>
          {isAscending ? "Sort: Asc" : "Sort: Desc"}
        </button>
        <ol>{orderedMoves}</ol>
      </div>
    </div>
  );
}

function calculateWinner(squares) {
  const lines = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6],
  ];
  for (let i = 0; i < lines.length; i++) {
    const [a, b, c] = lines[i];
    if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
      return { winner: squares[a], line: lines[i] };
    }
  }
  return null;
}
