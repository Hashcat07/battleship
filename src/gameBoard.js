import { Ship } from "./ship";

export class GameBoard {
  constructor() {
    this.board = Array.from({ length: 10 }, () => Array(10).fill(null));
    this.ships = [];
    this.missedShots = []; // store [row, col]
    this.hitShots = [];    // store [row, col]
  }

  // Define ship lengths mapping
  getShipLength(type) {
    const types = { d: 2, s: 3, cr: 3, b: 4, ca: 5 };
    return types[type] || null;
  }

  place(type, isHorizontal, row, col) {
    const length = this.getShipLength(type);
    if (!length) return false;

    // Boundary check
    if (isHorizontal && col + length > 10) return false;
    if (!isHorizontal && row + length > 10) return false;

    // Overlap check
    for (let i = 0; i < length; i++) {
      let r = isHorizontal ? row : row + i;
      let c = isHorizontal ? col + i : col;
      if (this.board[r][c] !== null) return false;
    }

    const ship = new Ship(length);
    this.ships.push(ship);

    for (let i = 0; i < length; i++) {
      let r = isHorizontal ? row : row + i;
      let c = isHorizontal ? col + i : col;
      this.board[r][c] = ship;
    }

    return true;
  }

  receiveAttack(row, col) {
    if (row < 0 || row > 9 || col < 0 || col > 9) return "Out of Bounds";
    
    // Check if already attacked
    const alreadyMissed = this.missedShots.some(([r, c]) => r === row && c === col);
    const alreadyHit = this.hitShots.some(([r, c]) => r === row && c === col);
    
    if (alreadyMissed || alreadyHit) return "Already Attacked";

    const target = this.board[row][col];
    if (target instanceof Ship) {
      target.hit();
      this.hitShots.push([row, col]);
      return "Hit";
    } else {
      this.missedShots.push([row, col]);
      return "Miss";
    }
  }

  allSunk() {
    return this.ships.length > 0 && this.ships.every((ship) => ship.isSunk());
  }
}
