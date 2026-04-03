import { Player } from "./player";

export class GameController {
  constructor() {
    this.reset();
  }

  reset() {
    this.realPlayer = new Player(false);
    this.botPlayer = new Player(true);
    this.currentPlayer = this.realPlayer;
    this.isGameOver = false;
    this.winner = null;
    this.botPlaceShips();
  }

  botPlaceShips() {
    const shipsToPlace = ["ca", "b", "cr", "s", "d"];
    for (const type of shipsToPlace) {
      let placed = false;
      while (!placed) {
        const isHorizontal = Math.random() < 0.5;
        const row = Math.floor(Math.random() * 10);
        const col = Math.floor(Math.random() * 10);
        placed = this.botPlayer.gameBoard.place(type, isHorizontal, row, col);
      }
    }
  }

  randomizePlayerShips() {
    // Reset player board to start fresh
    this.realPlayer = new Player(false);
    this.currentPlayer = this.realPlayer;
    const shipsToPlace = ["ca", "b", "cr", "s", "d"];
    for (const type of shipsToPlace) {
      let placed = false;
      while (!placed) {
        const isHorizontal = Math.random() < 0.5;
        const row = Math.floor(Math.random() * 10);
        const col = Math.floor(Math.random() * 10);
        placed = this.realPlayer.gameBoard.place(type, isHorizontal, row, col);
      }
    }
    return true;
  }


  placePlayerShip(type, isHorizontal, row, col) {
    return this.realPlayer.gameBoard.place(type, isHorizontal, row, col);
  }

  playTurn(row, col) {
    if (this.isGameOver || this.currentPlayer !== this.realPlayer) return null;

    // Player attacks Bot
    const result = this.botPlayer.gameBoard.receiveAttack(row, col);
    if (result === "Already Attacked" || result === "Out of Bounds") {
      return null; // Invalid move, player tries again
    }

    if (this.botPlayer.gameBoard.allSunk()) {
      this.isGameOver = true;
      this.winner = "Player";
      return { winner: this.winner };
    }

    // Switch turn
    this.currentPlayer = this.botPlayer;
    const botResult = this.botTurn();
    
    return {
      playerAttack: { row, col, result },
      botAttack: botResult,
      winner: this.winner
    };
  }

  botTurn() {
    if (this.isGameOver) return null;

    const move = this.botPlayer.makeMove();
    if (!move) return null; // No moves left

    const [row, col] = move;
    const result = this.realPlayer.gameBoard.receiveAttack(row, col);

    if (this.realPlayer.gameBoard.allSunk()) {
      this.isGameOver = true;
      this.winner = "Bot";
    }

    this.currentPlayer = this.realPlayer;

    return { row, col, result };
  }

  getBoardState(isBot) {
    const player = isBot ? this.botPlayer : this.realPlayer;
    return {
      board: player.gameBoard.board,
      missedShots: player.gameBoard.missedShots,
      hitShots: player.gameBoard.hitShots,
      shipsCount: player.gameBoard.ships.length,
    };
  }
}
