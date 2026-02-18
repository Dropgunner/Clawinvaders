# Crab Chess Multiplayer - TODO

## Core Chess Engine
- [x] Full chess move validation (legal moves, check detection)
- [x] Castling (kingside and queenside)
- [x] En passant capture
- [x] Pawn promotion with piece selection
- [x] Checkmate and stalemate detection
- [x] Draw conditions (insufficient material, 50-move rule, threefold repetition)

## Database & Backend
- [x] Database schema (games, players, moves tables)
- [x] Player profile creation with persistent stats
- [x] ELO-style rating system
- [x] Game state persistence
- [x] Move history storage in algebraic notation
- [x] tRPC API procedures for all game operations

## Real-Time Multiplayer
- [x] WebSocket/polling for live game state sync
- [x] Game link generation with unique codes
- [x] QR code generation for game links
- [x] Player matching via shared links
- [x] Turn management and validation
- [x] Optimistic UI updates

## Frontend - Chess Board
- [x] Interactive chess board with crab theme
- [x] Drag-and-drop piece movement
- [x] Legal move highlighting
- [x] Animated crab-themed chess pieces (SVG)
- [x] Board orientation (flip for black)
- [x] Move history panel with algebraic notation
- [x] Captured pieces display

## Frontend - Game Experience
- [x] Sound effects (move, capture, check, game end)
- [x] Visual feedback for checks and captures
- [x] Pawn promotion dialog
- [x] Game end overlay (checkmate, stalemate, draw)
- [x] Responsive design (desktop + mobile)
- [ ] Timer/clock display

## Social & Stats
- [x] Global leaderboard with search and time filtering
- [x] Player profile page with stats (wins/losses/draws/ELO)
- [x] Game replay system (move-by-move review)
- [x] Game history list

## Polish
- [x] Crab-themed UI design throughout
- [x] Smooth animations and transitions
- [x] Loading states and error handling
- [x] Dark ocean theme aesthetic
- [x] Vitest unit tests (14 passing)
