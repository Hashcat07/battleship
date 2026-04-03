import { Ship } from "./ship";
import { GameBoard } from "./gameBoard";
import { Player } from "./player";

describe("ship test", () => {
  let ship;
  beforeEach(() => {
    ship = new Ship(3);
  });
  test("ship hit test", () => {
    ship.hit();
    expect(ship.damage).toBe(1);
  });
  test("ship sunk test", () => {
    ship.hit();
    ship.hit();
    ship.hit();
    expect(ship.isSunk()).toBe(true);
  });
});

describe("Gameboard Place test", () => {
  let gameBoard;
  beforeEach(() => {
    gameBoard = new GameBoard();
  });
  test("place ships", () => {
    expect(gameBoard.place("ca", true, 0, 0)).toBeTruthy();
  });
  test("place ships(false - out of bounds)", () => {
    expect(gameBoard.place("ca", false, 8, 0)).toBeFalsy(); // length 5 + row 8 = 13 > 10
  });
  test("place ships(false - overlap)", () => {
    gameBoard.place("ca", true, 0, 0); // 0,0 to 0,4
    expect(gameBoard.place("s", false, 0, 2)).toBeFalsy(); // intersects at 0,2
  });
});

describe("Gameboard Receive Hit test", () => {
  let gameBoard;
  beforeEach(() => {
    gameBoard = new GameBoard();
    gameBoard.place("ca", true, 2, 0); // uses row 2, cols 0..4
  });
  test("Attack ships", () => {
    expect(gameBoard.receiveAttack(2, 0)).toBe("Hit");
  });
  test("Attack ships (miss)", () => {
    expect(gameBoard.receiveAttack(3, 0)).toBe("Miss");
  });
  test("Attack Ships (outOfBound)", () => {
    expect(gameBoard.receiveAttack(11, 0)).toBe("Out of Bounds");
    expect(gameBoard.receiveAttack(0, 11)).toBe("Out of Bounds");
  });
  test("Attack already attacked target", () => {
    gameBoard.receiveAttack(2, 0);
    expect(gameBoard.receiveAttack(2, 0)).toBe("Already Attacked");
  });
});

describe("All ships sunk", () => {
  let gameBoard;
  beforeAll(() => {
    gameBoard = new GameBoard();
    gameBoard.place("d", true, 2, 0); // length 2
  });
  test("Ships sunk test", () => {
    gameBoard.receiveAttack(2, 0);
    expect(gameBoard.allSunk()).toBe(false);
    gameBoard.receiveAttack(2, 1);
    expect(gameBoard.allSunk()).toBe(true);
  });
});

describe("Player test", () => {
  let botPlayer;
  let realPlayer;
  beforeAll(() => {
    botPlayer = new Player(true);
    realPlayer = new Player(false);
  });
  test("Bot player has available moves", () => {
    expect(botPlayer.availableMoves.length).toBe(100);
  });
  test("makeMove removes a move", () => {
    botPlayer.makeMove();
    expect(botPlayer.availableMoves.length).toBe(99);
  });
});
