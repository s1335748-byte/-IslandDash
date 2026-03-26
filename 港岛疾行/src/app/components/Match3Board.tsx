import { useState, useEffect } from 'react';
import { CellType, FoodType, FOOD_ITEMS } from '../types/game';
import { motion, AnimatePresence } from 'motion/react';
import { soundManager } from '../utils/soundManager';

type Match3BoardProps = {
  onMatch: (foods: FoodType[]) => void;
  onMoveUsed: () => void;
  onFoodClick: (food: FoodType) => void;
  disabled?: boolean;
  difficulty: number;
  hintAvailable: boolean;
  shuffleAvailable: boolean;
  onUseHint: () => void;
  onUseShuffle: () => void;
};

const BOARD_SIZE = 8;

export function Match3Board({ 
  onMatch, 
  onMoveUsed, 
  onFoodClick,
  disabled, 
  difficulty,
  hintAvailable,
  shuffleAvailable,
  onUseHint,
  onUseShuffle,
}: Match3BoardProps) {
  const [board, setBoard] = useState<CellType[][]>([]);
  const [selectedCell, setSelectedCell] = useState<{ row: number; col: number } | null>(null);
  const [hintCells, setHintCells] = useState<{ row: number; col: number }[]>([]);
  const [showingHint, setShowingHint] = useState(false);

  useEffect(() => {
    initializeBoard();
  }, [difficulty]);

  const generateCell = (row: number, col: number): CellType => {
    // 难度 1（旺角）：只有普通食物
    if (difficulty === 1) {
      const foodIndex = Math.floor(Math.random() * FOOD_ITEMS.length);
      return { type: FOOD_ITEMS[foodIndex], id: `${row}-${col}-${Date.now()}` };
    }
    
    // 难度 2（尖沙咀）：5% 叮叮车
    if (difficulty === 2) {
      const random = Math.random();
      if (random < 0.05) return { type: '🚋', id: `${row}-${col}-${Date.now()}`, isSpecial: true };
      const foodIndex = Math.floor(Math.random() * FOOD_ITEMS.length);
      return { type: FOOD_ITEMS[foodIndex], id: `${row}-${col}-${Date.now()}` };
    }
    
    // 难度 3（中环）：路障 + 叮叮车
    if (difficulty === 3) {
      const random = Math.random();
      if (random < 0.05) return { type: '🚧', id: `${row}-${col}-${Date.now()}`, obstacleHealth: 2 };
      if (random < 0.08) return { type: '🚋', id: `${row}-${col}-${Date.now()}`, isSpecial: true };
      const foodIndex = Math.floor(Math.random() * FOOD_ITEMS.length);
      return { type: FOOD_ITEMS[foodIndex], id: `${row}-${col}-${Date.now()}` };
    }
    
    // 难度 4（铜锣湾）：更多路障
    if (difficulty === 4) {
      const random = Math.random();
      if (random < 0.12) return { type: '🚧', id: `${row}-${col}-${Date.now()}`, obstacleHealth: 3 };
      if (random < 0.15) return { type: '🚋', id: `${row}-${col}-${Date.now()}`, isSpecial: true };
      const foodIndex = Math.floor(Math.random() * FOOD_ITEMS.length);
      return { type: FOOD_ITEMS[foodIndex], id: `${row}-${col}-${Date.now()}` };
    }
    
    const foodIndex = Math.floor(Math.random() * FOOD_ITEMS.length);
    return { type: FOOD_ITEMS[foodIndex], id: `${row}-${col}-${Date.now()}` };
  };

  const getMatchValue = (cell: CellType): string | null => {
    if (!cell.type) return null;
    if (cell.type === '🚧') return null;
    if (cell.type === '🚋') return 'FOOD';
    return cell.type;
  };

  const checkMatchAt = (board: CellType[][], row: number, col: number): boolean => {
    const matchValue = getMatchValue(board[row][col]);
    if (!matchValue) return false;

    let horizontal = 1;
    for (let c = col - 1; c >= 0; c--) {
      if (getMatchValue(board[row][c]) === matchValue) horizontal++;
      else break;
    }
    for (let c = col + 1; c < BOARD_SIZE; c++) {
      if (getMatchValue(board[row][c]) === matchValue) horizontal++;
      else break;
    }
    if (horizontal >= 3) return true;

    let vertical = 1;
    for (let r = row - 1; r >= 0; r--) {
      if (getMatchValue(board[r][col]) === matchValue) vertical++;
      else break;
    }
    for (let r = row + 1; r < BOARD_SIZE; r++) {
      if (getMatchValue(board[r][col]) === matchValue) vertical++;
      else break;
    }
    if (vertical >= 3) return true;

    return false;
  };

  const willMatchAfterSwap = (
    board: CellType[][],
    row1: number, col1: number,
    row2: number, col2: number
  ): boolean => {
    const tempBoard = board.map(row => row.map(cell => ({ ...cell })));
    const temp = tempBoard[row1][col1];
    tempBoard[row1][col1] = tempBoard[row2][col2];
    tempBoard[row2][col2] = temp;
    return checkMatchAt(tempBoard, row1, col1) || checkMatchAt(tempBoard, row2, col2);
  };

  const hasValidMoves = (board: CellType[][]): boolean => {
    for (let row = 0; row < BOARD_SIZE; row++) {
      for (let col = 0; col < BOARD_SIZE; col++) {
        const cell = board[row][col];
        if (!cell.type || cell.type === '🚧') continue;
        
        if (col < BOARD_SIZE - 1) {
          const rightCell = board[row][col + 1];
          if (rightCell.type !== '🚧') {
            if (willMatchAfterSwap(board, row, col, row, col + 1)) return true;
          }
        }
        if (row < BOARD_SIZE - 1) {
          const downCell = board[row + 1][col];
          if (downCell.type !== '🚧') {
            if (willMatchAfterSwap(board, row, col, row + 1, col)) return true;
          }
        }
      }
    }
    return false;
  };

  const countValidMoves = (board: CellType[][]): number => {
    let count = 0;
    for (let row = 0; row < BOARD_SIZE; row++) {
      for (let col = 0; col < BOARD_SIZE; col++) {
        const cell = board[row][col];
        if (!cell.type || cell.type === '🚧') continue;
        
        if (col < BOARD_SIZE - 1) {
          const rightCell = board[row][col + 1];
          if (rightCell.type !== '🚧') {
            if (willMatchAfterSwap(board, row, col, row, col + 1)) count++;
          }
        }
        if (row < BOARD_SIZE - 1) {
          const downCell = board[row + 1][col];
          if (downCell.type !== '🚧') {
            if (willMatchAfterSwap(board, row, col, row + 1, col)) count++;
          }
        }
      }
    }
    return count;
  };

  const findFirstValidSwap = (board: CellType[][]): { row1: number, col1: number, row2: number, col2: number } | null => {
    for (let row = 0; row < BOARD_SIZE; row++) {
      for (let col = 0; col < BOARD_SIZE; col++) {
        const cell = board[row][col];
        if (!cell.type || cell.type === '🚧') continue;
        
        if (col < BOARD_SIZE - 1) {
          const rightCell = board[row][col + 1];
          if (rightCell.type !== '🚧') {
            if (willMatchAfterSwap(board, row, col, row, col + 1)) {
              return { row1: row, col1: col, row2: row, col2: col + 1 };
            }
          }
        }
        if (row < BOARD_SIZE - 1) {
          const downCell = board[row + 1][col];
          if (downCell.type !== '🚧') {
            if (willMatchAfterSwap(board, row, col, row + 1, col)) {
              return { row1: row, col1: col, row2: row + 1, col2: col };
            }
          }
        }
      }
    }
    return null;
  };

  // 难度递进的初始化参数
  const getInitParams = () => {
    switch (difficulty) {
      case 1: // 旺角 - 简单
        return { maxAttempts: 15, minValidMoves: 2 };
      case 2: // 尖沙咀 - 中等
        return { maxAttempts: 20, minValidMoves: 3 };
      case 3: // 中环 - 困难
        return { maxAttempts: 25, minValidMoves: 4 };
      case 4: // 铜锣湾 - 地狱
        return { maxAttempts: 30, minValidMoves: 5 };
      default:
        return { maxAttempts: 20, minValidMoves: 3 };
    }
  };

  const initializeBoard = () => {
    const { maxAttempts, minValidMoves } = getInitParams();
    let newBoard: CellType[][] = [];
    let attempts = 0;

    do {
      newBoard = [];
      for (let row = 0; row < BOARD_SIZE; row++) {
        const newRow: CellType[] = [];
        for (let col = 0; col < BOARD_SIZE; col++) {
          newRow.push(generateCell(row, col));
        }
        newBoard.push(newRow);
      }
      attempts++;
    } while ((!hasValidMoves(newBoard) || countValidMoves(newBoard) < minValidMoves) && attempts < maxAttempts);
    
    setBoard(newBoard);
    setTimeout(() => checkAndRemoveMatches(newBoard), 300);
  };

  const checkAndRemoveMatches = (currentBoard: CellType[][]) => {
    const newBoard = currentBoard.map(row => [...row]);
    const matchedCells: { row: number; col: number }[] = [];
    const matchedFoods: FoodType[] = [];

    for (let row = 0; row < BOARD_SIZE; row++) {
      for (let col = 0; col < BOARD_SIZE - 2; col++) {
        const cell1 = newBoard[row][col];
        const cell2 = newBoard[row][col + 1];
        const cell3 = newBoard[row][col + 2];
        if (cell1.type && cell1.type === cell2.type && cell2.type === cell3.type && cell1.type !== '🚧') {
          let matchLength = 3;
          while (col + matchLength < BOARD_SIZE && newBoard[row][col + matchLength].type === cell1.type) matchLength++;
          for (let i = 0; i < matchLength; i++) {
            matchedCells.push({ row, col: col + i });
            if (cell1.type !== '🚋') matchedFoods.push(cell1.type as FoodType);
          }
        }
      }
    }
    for (let col = 0; col < BOARD_SIZE; col++) {
      for (let row = 0; row < BOARD_SIZE - 2; row++) {
        const cell1 = newBoard[row][col];
        const cell2 = newBoard[row + 1][col];
        const cell3 = newBoard[row + 2][col];
        if (cell1.type && cell1.type === cell2.type && cell2.type === cell3.type && cell1.type !== '🚧') {
          let matchLength = 3;
          while (row + matchLength < BOARD_SIZE && newBoard[row + matchLength][col].type === cell1.type) matchLength++;
          for (let i = 0; i < matchLength; i++) {
            const exists = matchedCells.find(cell => cell.row === row + i && cell.col === col);
            if (!exists) {
              matchedCells.push({ row: row + i, col });
              if (cell1.type !== '🚋') matchedFoods.push(cell1.type as FoodType);
            }
          }
        }
      }
    }
    if (matchedCells.length > 0) {
      soundManager.pop();
      matchedCells.forEach(({ row, col }) => { newBoard[row][col].isMatched = true; });
      setBoard(newBoard);
      if (matchedFoods.length > 0) onMatch(matchedFoods);
      setTimeout(() => removeMatchedCells(newBoard, matchedCells), 300);
    }
  };

  const removeMatchedCells = (currentBoard: CellType[][], matchedCells: { row: number; col: number }[]) => {
    const newBoard = currentBoard.map(row => [...row]);
    matchedCells.forEach(({ row, col }) => {
      const neighbors = [[-1,0],[1,0],[0,-1],[0,1]];
      neighbors.forEach(([dr, dc]) => {
        const r = row + dr, c = col + dc;
        if (r >= 0 && r < BOARD_SIZE && c >= 0 && c < BOARD_SIZE) {
          const neighbor = newBoard[r][c];
          if (neighbor.type === '🚧' && neighbor.obstacleHealth) {
            neighbor.obstacleHealth--;
            if (neighbor.obstacleHealth <= 0) {
              soundManager.breakthrough();
              newBoard[r][c] = generateCell(r, c);
            }
          }
          if (neighbor.type === '🚋') soundManager.doubleScore();
        }
      });
      newBoard[row][col] = { type: null, id: `empty-${row}-${col}` };
    });
    setBoard(newBoard);
    setTimeout(() => dropAndFill(newBoard), 200);
  };

  const dropAndFill = (currentBoard: CellType[][]) => {
    const newBoard = currentBoard.map(row => [...row]);
    for (let col = 0; col < BOARD_SIZE; col++) {
      let emptyRow = BOARD_SIZE - 1;
      for (let row = BOARD_SIZE - 1; row >= 0; row--) {
        if (newBoard[row][col].type !== null) {
          if (row !== emptyRow) {
            newBoard[emptyRow][col] = newBoard[row][col];
            newBoard[row][col] = { type: null, id: `empty-${row}-${col}` };
          }
          emptyRow--;
        }
      }
      for (let row = emptyRow; row >= 0; row--) {
        newBoard[row][col] = generateCell(row, col);
      }
    }
    setBoard(newBoard);
    setTimeout(() => checkAndRemoveMatches(newBoard), 300);
  };

  const handleCellClick = (row: number, col: number) => {
    if (disabled) return;
    const cell = board[row][col];
    if (cell.type === '🚧') return;
    if (cell.type && !['🚧', '🚋'].includes(cell.type)) onFoodClick(cell.type as FoodType);
    soundManager.click();
    if (!selectedCell) {
      setSelectedCell({ row, col });
      const newBoard = [...board];
      newBoard[row][col] = { ...newBoard[row][col], isSelected: true };
      setBoard(newBoard);
    } else {
      const isAdjacent = (Math.abs(selectedCell.row - row) === 1 && selectedCell.col === col) ||
                         (Math.abs(selectedCell.col - col) === 1 && selectedCell.row === row);
      if (isAdjacent) {
        swapCells(selectedCell.row, selectedCell.col, row, col);
        onMoveUsed();
      }
      const newBoard = [...board];
      newBoard[selectedCell.row][selectedCell.col] = { ...newBoard[selectedCell.row][selectedCell.col], isSelected: false };
      setBoard(newBoard);
      setSelectedCell(null);
    }
  };

  const swapCells = (row1: number, col1: number, row2: number, col2: number) => {
    const newBoard = board.map(row => [...row]);
    const temp = newBoard[row1][col1];
    newBoard[row1][col1] = newBoard[row2][col2];
    newBoard[row2][col2] = temp;
    setBoard(newBoard);
    setTimeout(() => checkAndRemoveMatches(newBoard), 200);
  };

  const handleHint = () => {
    if (!hintAvailable || showingHint) return;
    const swap = findFirstValidSwap(board);
    if (swap) {
      setHintCells([{ row: swap.row1, col: swap.col1 }, { row: swap.row2, col: swap.col2 }]);
      setShowingHint(true);
      soundManager.click();
      onUseHint();
      setTimeout(() => {
        setHintCells([]);
        setShowingHint(false);
      }, 3000);
    }
  };

  const shuffleBoard = (auto = false) => {
    if (!auto && !shuffleAvailable) return;
    const newBoard: CellType[][] = [];
    const allCells: CellType[] = [];
    board.forEach(row => {
      row.forEach(cell => {
        if (cell.type && cell.type !== '🚧') allCells.push({ ...cell });
      });
    });
    for (let i = allCells.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [allCells[i], allCells[j]] = [allCells[j], allCells[i]];
    }
    let cellIndex = 0;
    for (let row = 0; row < BOARD_SIZE; row++) {
      const newRow: CellType[] = [];
      for (let col = 0; col < BOARD_SIZE; col++) {
        const oldCell = board[row][col];
        if (oldCell.type === '🚧') {
          newRow.push({ ...oldCell });
        } else if (cellIndex < allCells.length) {
          newRow.push({ ...allCells[cellIndex], id: `${row}-${col}-${Date.now()}` });
          cellIndex++;
        } else {
          newRow.push(generateCell(row, col));
        }
      }
      newBoard.push(newRow);
    }
    setBoard(newBoard);
    if (!auto) { soundManager.click(); onUseShuffle(); }
    setTimeout(() => checkAndRemoveMatches(newBoard), 300);
  };

  const isCellHinted = (row: number, col: number) => hintCells.some(cell => cell.row === row && cell.col === col);

  return (
    <div className="inline-block bg-gradient-to-br from-amber-100 to-orange-100 p-4 rounded-xl shadow-2xl border-4 border-orange-300">
      <div className="grid gap-1" style={{ gridTemplateColumns: `repeat(${BOARD_SIZE}, 1fr)` }}>
        {board.map((row, rowIndex) =>
          row.map((cell, colIndex) => {
            const isHinted = isCellHinted(rowIndex, colIndex);
            return (
              <motion.button
                key={cell.id}
                onClick={() => handleCellClick(rowIndex, colIndex)}
                disabled={disabled}
                className={`
                  w-12 h-12 md:w-14 md:h-14 rounded-lg text-3xl md:text-4xl
                  flex items-center justify-center transition-all duration-200
                  ${cell.isSelected ? 'ring-4 ring-blue-500 scale-110' : ''}
                  ${isHinted ? 'ring-4 ring-yellow-400 animate-pulse' : ''}
                  ${cell.isMatched ? 'opacity-50 scale-75' : ''}
                  ${cell.type === '🚧' ? 'bg-gray-400' : 'bg-white hover:bg-orange-50'}
                  ${cell.type === '🚋' ? 'bg-yellow-200' : ''}
                  ${disabled ? 'cursor-not-allowed' : 'cursor-pointer hover:scale-105'}
                  shadow-md
                `}
                whileHover={{ scale: disabled ? 1 : 1.1 }}
                whileTap={{ scale: disabled ? 1 : 0.95 }}
                animate={{ scale: cell.isMatched ? 0.5 : isHinted ? 1.1 : 1, opacity: cell.isMatched ? 0 : 1 }}
              >
                <div className="relative">
                  {cell.type}
                  {cell.type === '🚧' && cell.obstacleHealth && (
                    <div className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center">
                      {cell.obstacleHealth}
                    </div>
                  )}
                </div>
              </motion.button>
            );
          })
        )}
      </div>
      <div className="mt-4 flex gap-2">
        <button onClick={handleHint} disabled={!hintAvailable || showingHint}
          className={`flex-1 py-2 rounded-lg font-bold transition-all ${hintAvailable && !showingHint ? 'bg-gradient-to-r from-yellow-400 to-orange-500 text-white hover:scale-105' : 'bg-gray-300 text-gray-500 cursor-not-allowed'}`}>
          💡 提示
        </button>
        <button onClick={() => shuffleBoard(false)} disabled={!shuffleAvailable}
          className={`flex-1 py-2 rounded-lg font-bold transition-all ${shuffleAvailable ? 'bg-gradient-to-r from-blue-400 to-purple-500 text-white hover:scale-105' : 'bg-gray-300 text-gray-500 cursor-not-allowed'}`}>
          🔄 洗牌
        </button>
      </div>
    </div>
  );
}