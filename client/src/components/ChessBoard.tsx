import React, { useState, useCallback, useMemo, useRef } from "react";
import { ChessPiece } from "./CrabPieces";
import { motion, AnimatePresence } from "framer-motion";

interface Square {
  square: string;
  piece: { type: string; color: "w" | "b" } | null;
}

interface ChessBoardProps {
  fen: string;
  orientation: "w" | "b";
  turn: "w" | "b";
  myColor: "w" | "b";
  legalMoves: Array<{ from: string; to: string; san: string; flags: string }>;
  isCheck: boolean;
  lastMove?: { from: string; to: string } | null;
  onMove: (from: string, to: string, promotion?: string) => void;
  disabled?: boolean;
}

function parseFen(fen: string): Map<string, { type: string; color: "w" | "b" }> {
  const pieces = new Map<string, { type: string; color: "w" | "b" }>();
  const rows = fen.split(" ")[0].split("/");
  const files = "abcdefgh";
  
  rows.forEach((row, rankIdx) => {
    let fileIdx = 0;
    for (const char of row) {
      if (/\d/.test(char)) {
        fileIdx += parseInt(char);
      } else {
        const square = files[fileIdx] + (8 - rankIdx);
        pieces.set(square, {
          type: char.toLowerCase(),
          color: char === char.toUpperCase() ? "w" : "b",
        });
        fileIdx++;
      }
    }
  });
  return pieces;
}

function findKingSquare(pieces: Map<string, { type: string; color: "w" | "b" }>, color: "w" | "b"): string | null {
  for (const [sq, piece] of Array.from(pieces.entries())) {
    if (piece.type === "k" && piece.color === color) return sq;
  }
  return null;
}

export default function ChessBoard({
  fen,
  orientation,
  turn,
  myColor,
  legalMoves,
  isCheck,
  lastMove,
  onMove,
  disabled = false,
}: ChessBoardProps) {
  const [selectedSquare, setSelectedSquare] = useState<string | null>(null);
  const [draggedPiece, setDraggedPiece] = useState<string | null>(null);
  const [dragPos, setDragPos] = useState<{ x: number; y: number } | null>(null);
  const [showPromotion, setShowPromotion] = useState<{ from: string; to: string } | null>(null);
  const boardRef = useRef<HTMLDivElement>(null);

  const pieces = useMemo(() => parseFen(fen), [fen]);
  const isMyTurn = turn === myColor;
  const kingInCheck = isCheck ? findKingSquare(pieces, turn) : null;

  const selectedMoves = useMemo(() => {
    if (!selectedSquare) return [];
    return legalMoves.filter(m => m.from === selectedSquare);
  }, [selectedSquare, legalMoves]);

  const handleSquareClick = useCallback((square: string) => {
    if (disabled || !isMyTurn) return;

    const piece = pieces.get(square);

    if (selectedSquare) {
      // Check if this is a valid move
      const move = selectedMoves.find(m => m.to === square);
      if (move) {
        // Check for promotion
        const movingPiece = pieces.get(selectedSquare);
        if (movingPiece?.type === "p" && (square[1] === "8" || square[1] === "1")) {
          setShowPromotion({ from: selectedSquare, to: square });
        } else {
          onMove(selectedSquare, square);
        }
        setSelectedSquare(null);
        return;
      }
      // Select a different piece
      if (piece && piece.color === myColor) {
        setSelectedSquare(square);
        return;
      }
      setSelectedSquare(null);
      return;
    }

    // Select a piece
    if (piece && piece.color === myColor) {
      setSelectedSquare(square);
    }
  }, [disabled, isMyTurn, selectedSquare, selectedMoves, pieces, myColor, onMove]);

  const handleDragStart = useCallback((e: React.MouseEvent | React.TouchEvent, square: string) => {
    if (disabled || !isMyTurn) return;
    const piece = pieces.get(square);
    if (!piece || piece.color !== myColor) return;

    e.preventDefault();
    setDraggedPiece(square);
    setSelectedSquare(square);

    const clientX = "touches" in e ? e.touches[0].clientX : e.clientX;
    const clientY = "touches" in e ? e.touches[0].clientY : e.clientY;
    setDragPos({ x: clientX, y: clientY });
  }, [disabled, isMyTurn, pieces, myColor]);

  const handleDragMove = useCallback((e: React.MouseEvent | React.TouchEvent) => {
    if (!draggedPiece) return;
    e.preventDefault();
    const clientX = "touches" in e ? e.touches[0].clientX : e.clientX;
    const clientY = "touches" in e ? e.touches[0].clientY : e.clientY;
    setDragPos({ x: clientX, y: clientY });
  }, [draggedPiece]);

  const handleDragEnd = useCallback((e: React.MouseEvent | React.TouchEvent) => {
    if (!draggedPiece || !boardRef.current) {
      setDraggedPiece(null);
      setDragPos(null);
      return;
    }

    const clientX = "changedTouches" in e ? e.changedTouches[0].clientX : e.clientX;
    const clientY = "changedTouches" in e ? e.changedTouches[0].clientY : e.clientY;

    const rect = boardRef.current.getBoundingClientRect();
    const squareSize = rect.width / 8;
    let col = Math.floor((clientX - rect.left) / squareSize);
    let row = Math.floor((clientY - rect.top) / squareSize);

    if (orientation === "b") {
      col = 7 - col;
      row = 7 - row;
    }

    if (col >= 0 && col < 8 && row >= 0 && row < 8) {
      const files = "abcdefgh";
      const targetSquare = files[col] + (8 - row);
      const move = legalMoves.find(m => m.from === draggedPiece && m.to === targetSquare);
      if (move) {
        const movingPiece = pieces.get(draggedPiece);
        if (movingPiece?.type === "p" && (targetSquare[1] === "8" || targetSquare[1] === "1")) {
          setShowPromotion({ from: draggedPiece, to: targetSquare });
        } else {
          onMove(draggedPiece, targetSquare);
        }
      }
    }

    setDraggedPiece(null);
    setDragPos(null);
    setSelectedSquare(null);
  }, [draggedPiece, orientation, legalMoves, pieces, onMove]);

  const handlePromotion = useCallback((piece: string) => {
    if (showPromotion) {
      onMove(showPromotion.from, showPromotion.to, piece);
      setShowPromotion(null);
    }
  }, [showPromotion, onMove]);

  const renderBoard = () => {
    const squares: React.ReactNode[] = [];
    const files = "abcdefgh";

    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        const displayRow = orientation === "w" ? row : 7 - row;
        const displayCol = orientation === "w" ? col : 7 - col;
        const square = files[displayCol] + (8 - displayRow);
        const piece = pieces.get(square);
        const isLight = (displayRow + displayCol) % 2 === 0;
        const isSelected = selectedSquare === square;
        const isLegalTarget = selectedMoves.some(m => m.to === square);
        const isLastMoveSquare = lastMove && (lastMove.from === square || lastMove.to === square);
        const isKingCheck = kingInCheck === square;
        const isDragged = draggedPiece === square;

        let bgClass = isLight
          ? "bg-[#e8d5b0]"
          : "bg-[#b58863]";

        if (isSelected) {
          bgClass = isLight ? "bg-[#f6f668]" : "bg-[#baca2b]";
        } else if (isLastMoveSquare) {
          bgClass = isLight ? "bg-[#cdd26a]/60" : "bg-[#aaa23a]/60";
        }

        squares.push(
          <div
            key={square}
            className={`relative ${bgClass} transition-colors duration-150`}
            style={{ aspectRatio: "1" }}
            onClick={() => handleSquareClick(square)}
            onMouseDown={(e) => handleDragStart(e, square)}
          >
            {/* Rank/file labels */}
            {col === 0 && (
              <span className="absolute top-0.5 left-0.5 text-[10px] font-bold opacity-50 select-none pointer-events-none">
                {8 - displayRow}
              </span>
            )}
            {row === 7 && (
              <span className="absolute bottom-0.5 right-0.5 text-[10px] font-bold opacity-50 select-none pointer-events-none">
                {files[displayCol]}
              </span>
            )}

            {/* King in check indicator */}
            {isKingCheck && (
              <div className="absolute inset-0 bg-red-500/40 rounded-full m-1 animate-pulse" />
            )}

            {/* Legal move indicator */}
            {isLegalTarget && !piece && (
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="w-[30%] h-[30%] rounded-full bg-black/20" />
              </div>
            )}
            {isLegalTarget && piece && (
              <div className="absolute inset-0 border-[3px] border-black/30 rounded-full m-0.5 pointer-events-none" />
            )}

            {/* Piece */}
            {piece && !isDragged && (
              <div className="absolute inset-[8%] pointer-events-none [&>svg]:w-full [&>svg]:h-full">
                <ChessPiece type={piece.type} color={piece.color} />
              </div>
            )}
          </div>
        );
      }
    }
    return squares;
  };

  return (
    <div className="relative select-none">
      <div
        ref={boardRef}
        className="grid grid-cols-8 border-2 border-[#6b4226] rounded-lg overflow-hidden shadow-2xl"
        style={{ touchAction: "none" }}
        onMouseMove={handleDragMove}
        onMouseUp={handleDragEnd}
        onMouseLeave={handleDragEnd}
        onTouchMove={handleDragMove}
        onTouchEnd={handleDragEnd}
      >
        {renderBoard()}
      </div>

      {/* Dragged piece follows cursor */}
      {draggedPiece && dragPos && pieces.get(draggedPiece) && (
        <div
          className="fixed pointer-events-none z-50"
          style={{
            left: dragPos.x - 32,
            top: dragPos.y - 32,
            width: 64,
            height: 64,
          }}
        >
          <ChessPiece
            type={pieces.get(draggedPiece)!.type}
            color={pieces.get(draggedPiece)!.color}
            size={64}
          />
        </div>
      )}

      {/* Promotion dialog */}
      <AnimatePresence>
        {showPromotion && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            className="absolute inset-0 flex items-center justify-center bg-black/60 z-40 rounded-lg"
          >
            <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-2xl">
              <p className="text-center font-bold mb-3 text-sm">Promote to:</p>
              <div className="flex gap-2">
                {["q", "r", "b", "n"].map((piece) => (
                  <button
                    key={piece}
                    onClick={() => handlePromotion(piece)}
                    className="w-16 h-16 bg-amber-100 hover:bg-amber-200 rounded-lg transition-colors flex items-center justify-center"
                  >
                    <ChessPiece type={piece} color={myColor} size={48} />
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
