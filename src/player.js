import { GameBoard } from "./gameBoard";

export class Player {
  constructor(isBot = false) {
    this.isBot = isBot;
    this.gameBoard = new GameBoard();
    this.availableMoves = [];
    if (this.isBot) {
      for (let r = 0; r < 10; r++) {
        for (let c = 0; c < 10; c++) {
          this.availableMoves.push([r, c]);
        }
      }
    }
  }

  makeMove() {
    if (!this.isBot) return null;
    if (this.availableMoves.length === 0) return null;

    const randomIndex = Math.floor(Math.random() * this.availableMoves.length);
    const move = this.availableMoves[randomIndex];
    this.availableMoves.splice(randomIndex, 1);
    
    return move; // [row, col]
  }
}
