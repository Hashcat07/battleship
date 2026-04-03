import { GameController } from "./gameController";
import { Ship } from "./ship";

export class Ui {
  constructor() {
    this.controller = new GameController();
    this.shipsToPlace = ["ca", "b", "cr", "s", "d"];
    this.cacheDom();
    this.bindEvents();
    this.showMessage("Deploy your fleet to begin.");
    this.render();
  }

  cacheDom() {
    this.playerBoard = document.querySelector(".playerBoard");
    this.botBoard = document.querySelector(".botBoard");
    this.playBtn = document.querySelector(".play");
    this.resetBtn = document.querySelector(".reset");
    this.placeShipBtn = document.querySelector(".placeShip");
    this.randomPlaceBtn = document.querySelector(".randomPlace");
    
    this.dialog = document.querySelector("dialog");
    this.closeDialogBtn = document.querySelector(".closeDialog");
    this.submitDialogBtn = document.querySelector(".submit");
    this.shipTypeSelect = document.querySelector("#typeSelect");
    this.axisRadios = document.querySelectorAll('input[name="axis"]');
    this.rowInput = document.querySelector("#xcoords"); 
    this.colInput = document.querySelector("#ycoords"); 
    this.messageDisplay = document.querySelector(".messageDisplay");
  }

  bindEvents() {
    this.placeShipBtn.addEventListener("click", () => {
      this.dialog.showModal();
      this.updateShipSelect();
    });

    this.randomPlaceBtn.addEventListener("click", () => {
      this.controller.randomizePlayerShips();
      this.shipsToPlace = []; // All randomly placed
      this.updateShipSelect();
      this.showMessage("Fleet randomized! Ready to engage.");
      this.playBtn.disabled = false;
      this.render();
    });

    this.closeDialogBtn.addEventListener("click", () => {
      this.dialog.close();
    });

    this.submitDialogBtn.addEventListener("click", (e) => {
      e.preventDefault();
      this.handleShipPlacement();
    });

    this.playBtn.addEventListener("click", () => {
      if (this.shipsToPlace.length === 0) {
        this.playBtn.style.display = "none";
        this.placeShipBtn.style.display = "none";
        this.randomPlaceBtn.style.display = "none";
        this.showMessage("Combat initiated. Select hostile coordinates.");
        this.render();
      }
    });

    this.resetBtn.addEventListener("click", () => {
      this.controller.reset();
      this.shipsToPlace = ["ca", "b", "cr", "s", "d"];
      this.playBtn.style.display = "inline-block";
      this.placeShipBtn.style.display = "inline-block";
      this.randomPlaceBtn.style.display = "inline-block";
      this.playBtn.disabled = true;
      this.placeShipBtn.disabled = false;
      this.randomPlaceBtn.disabled = false;
      this.showMessage("Deploy your fleet to begin.");
      this.updateShipSelect();
      this.render();
    });
  }

  updateShipSelect() {
    this.shipTypeSelect.innerHTML = '<option value="" disabled selected hidden>Select Ship Type</option>';
    const labels = {
      ca: "Carrier (5)",
      b: "Battleship (4)",
      cr: "Cruiser (3)",
      s: "Submarine (3)",
      d: "Destroyer (2)"
    };
    this.shipsToPlace.forEach(type => {
      const option = document.createElement("option");
      option.value = type;
      option.textContent = labels[type];
      this.shipTypeSelect.appendChild(option);
    });
    
    if (this.shipsToPlace.length === 0) {
      this.placeShipBtn.disabled = true;
      this.randomPlaceBtn.disabled = true;
    } else {
      this.placeShipBtn.disabled = false;
      this.randomPlaceBtn.disabled = false;
    }
  }

  showMessage(msg) {
    if (this.messageDisplay) {
      this.messageDisplay.textContent = msg;
    }
  }

  handleShipPlacement() {
    const type = this.shipTypeSelect.value;
    const axis = document.querySelector('input[name="axis"]:checked')?.value;
    const row = parseInt(this.rowInput.value);
    const col = parseInt(this.colInput.value);

    if (!type || !axis || isNaN(row) || isNaN(col)) {
      alert("Please fill out all fields.");
      return;
    }

    const isHorizontal = axis === "x";
    const success = this.controller.placePlayerShip(type, isHorizontal, row, col);

    if (success) {
      this.shipsToPlace = this.shipsToPlace.filter(s => s !== type);
      this.dialog.close();
      this.render();
      
      this.rowInput.value = "";
      this.colInput.value = "";
      
      if (this.shipsToPlace.length === 0) {
        this.showMessage("All ships placed! Press Engage.");
        this.playBtn.disabled = false;
      } else {
        this.showMessage(`Ship placed. ${this.shipsToPlace.length} ships remaining.`);
      }
    } else {
      alert("Invalid placement. Check boundaries and overlaps.");
    }
  }

  render() {
    this.renderBoard(this.playerBoard, this.controller.getBoardState(false), false);
    this.renderBoard(this.botBoard, this.controller.getBoardState(true), true);
  }

  renderBoard(container, state, isBot) {
    container.innerHTML = "";
    
    const corner = document.createElement("div");
    corner.classList.add("legend", "keyLegend");
    corner.textContent = "Y|X";
    container.appendChild(corner);

    for (let c = 0; c < 10; c++) {
      const topLegend = document.createElement("div");
      topLegend.classList.add("legend");
      topLegend.textContent = c;
      container.appendChild(topLegend);
    }

    for (let r = 0; r < 10; r++) {
      const leftLegend = document.createElement("div");
      leftLegend.classList.add("legend", "leftLegend");
      leftLegend.textContent = r;
      container.appendChild(leftLegend);

      for (let c = 0; c < 10; c++) {
        const cell = document.createElement("div");
        cell.classList.add("cell");
        cell.dataset.row = r;
        cell.dataset.col = c;

        if (state.board[r][c] instanceof Ship && !isBot) {
          cell.classList.add("ship");
        }

        const isHit = state.hitShots.some(([hr, hc]) => hr === r && hc === c);
        const isMiss = state.missedShots.some(([mr, mc]) => mr === r && mc === c);

        if (isHit) {
          cell.classList.add("hit");
        } else if (isMiss) {
          cell.classList.add("miss");
        } else if (isBot && this.shipsToPlace.length === 0 && !this.controller.isGameOver) {
          cell.addEventListener("click", () => this.handleAttack(r, c));
        }

        container.appendChild(cell);
      }
    }
  }

  handleAttack(row, col) {
    if (this.controller.isGameOver || this.shipsToPlace.length > 0) return;

    const result = this.controller.playTurn(row, col);
    if (!result) return; // Invalid move

    this.render();

    if (result.winner) {
      if (result.winner === "Player") {
        this.showMessage(`VICTORY! All hostile units destroyed.`);
      } else {
        this.showMessage(`DEFEAT. Your fleet was sunk.`);
      }
    } else {
      this.showMessage(`Target [${row},${col}]... ${result.playerAttack.result.toUpperCase()}`);
      setTimeout(() => {
        if (!this.controller.isGameOver && result.botAttack) {
          this.showMessage(`Enemy targeted [${result.botAttack.row},${result.botAttack.col}]... ${result.botAttack.result.toUpperCase()}`);
        }
      }, 700);
    }
  }
}
