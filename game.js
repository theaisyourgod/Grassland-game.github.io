const grid = document.querySelector(".grid");
const scoreEl = document.getElementById("score");
const movesEl = document.getElementById("moves");
const levelEl = document.getElementById("level");
const turnEl = document.getElementById("turn");

const width = 8;
const candyCount = 10;
const candies = Array.from({ length: candyCount }, (_, i) => `candy${i + 1}`);

let squares = [];
let score = 0;
let movesLeft = 20; // Default moves for single player, or set per level
let currentLevel = 0;
let canPlay = true;

let dragFrom, dragTo;

// Sounds setup
const sounds = {
  match: new Audio("sounds/match.wav"),
  bomb: new Audio("sounds/bomb.wav"),
  swap: new Audio("sounds/swap.wav"),
};

function randCandy() {
  return candies[Math.floor(Math.random() * candies.length)];
}

function createCell(i) {
  const cell = document.createElement("div");
  const candy = randCandy();
  cell.className = `cell ${candy}`;
  cell.style.backgroundImage = `url(img/${candy}.jpg)`;
  cell.id = i;
  cell.draggable = true;

  // Drag events
  cell.addEventListener("dragstart", () => (dragFrom = cell));
  cell.addEventListener("dragover", (e) => e.preventDefault());
  cell.addEventListener("drop", () => (dragTo = cell));
  cell.addEventListener("dragend", handleMove);

  return cell;
}

function createBoard() {
  for (let i = 0; i < width * width; i++) {
    const cell = createCell(i);
    grid.appendChild(cell);
    squares.push(cell);
  }
}

function handleMove() {
  if (!canPlay) {
    alert("Wait for your turn!");
    resetDrag();
    return;
  }
  if (!dragTo) {
    resetDrag();
    return;
  }

  const fromId = +dragFrom.id;
  const toId = +dragTo.id;
  const validMoves = [fromId - 1, fromId + 1, fromId - width, fromId + width];

  if (!validMoves.includes(toId)) {
    resetDrag();
    return;
  }

  swap(fromId, toId);
  sounds.swap.play();

  if (!checkMatches()) {
    swap(fromId, toId);
  } else {
    movesLeft--;
    movesEl.textContent = movesLeft;
    scoreEl.textContent = score;

    if (movesLeft <= 0) {
      endGame();
    }
  }

  resetDrag();
}

function resetDrag() {
  dragFrom = null;
  dragTo = null;
}

function swap(a, b) {
  [squares[a].className, squares[b].className] = [squares[b].className, squares[a].className];
  [squares[a].style.backgroundImage, squares[b].style.backgroundImage] = [
    squares[b].style.backgroundImage,
    squares[a].style.backgroundImage,
  ];
}

function getCandyType(i) {
  return squares[i].classList[1];
}

function checkMatches() {
  let foundMatch = false;
  let cellsToClear = new Set();

  // Check rows for matches of 3
  for (let i = 0; i < 64; i++) {
    if (i % width > width - 3) continue;
    const row = [i, i + 1, i + 2];
    const candy = getCandyType(i);
    if (candy && row.every((idx) => getCandyType(idx) === candy)) {
      row.forEach(c => cellsToClear.add(c));
      foundMatch = true;
    }
  }

  // Check columns for matches of 3
  for (let i = 0; i < 48; i++) {
    const col = [i, i + width, i + width * 2];
    const candy = getCandyType(i);
    if (candy && col.every((idx) => getCandyType(idx) === candy)) {
      col.forEach(c => cellsToClear.add(c));
      foundMatch = true;
    }
  }

  if (foundMatch) {
    clearCells([...cellsToClear]);
  }

  return foundMatch;
}

function clearCells(cells) {
  sounds.match.play();

  cells.forEach((i) => {
    squares[i].className = "cell clear";
    squares[i].style.backgroundImage = "";
  });

  score += cells.length * 10;
  scoreEl.textContent = score;

  // After a delay, drop candies and refill grid fully with random candies
  setTimeout(() => {
    dropCandies();
    refillGrid();
  }, 300);
}

function dropCandies() {
  for (let col = 0; col < width; col++) {
    let emptySlots = 0;

    // Start from bottom row upwards
    for (let row = width - 1; row >= 0; row--) {
      const idx = row * width + col;
      if (squares[idx].classList.contains("clear")) {
        emptySlots++;
        squares[idx].className = "cell clear"; // mark empty
        squares[idx].style.backgroundImage = "";
      } else if (emptySlots > 0) {
        // Move candy down by emptySlots
        const targetIdx = idx + emptySlots * width;
        squares[targetIdx].className = squares[idx].className;
        squares[targetIdx].style.backgroundImage = squares[idx].style.backgroundImage;
        squares[idx].className = "cell clear";
        squares[idx].style.backgroundImage = "";
      }
    }
  }
}

function refillGrid() {
  for (let i = 0; i < squares.length; i++) {
    if (squares[i].classList.contains("clear")) {
      const newCandy = randCandy();
      squares[i].className = `cell ${newCandy}`;
      squares[i].style.backgroundImage = `url(img/${newCandy}.jpg)`;
    }
  }
}

function startGame() {
  score = 0;
  movesLeft = 20;
  scoreEl.textContent = score;
  movesEl.textContent = movesLeft;
  levelEl.textContent = "1";
  canPlay = true;
  turnEl.textContent = "Enjoy Bro";

  squares.forEach((cell) => grid.removeChild(cell));
  squares = [];
  createBoard();
}

function endGame() {
  canPlay = false;
  alert(`Game over! Your score: ${score}`);
  startGame();
}

window.onload = () => {
  startGame();

  // Prevent sounds autoplay restrictions on mobile
  document.body.addEventListener(
    "touchstart",
    () => {
      Object.values(sounds).forEach((s) => {
        s.play().then(() => s.pause());
      });
    },
    { once: true }
  );

  // Run matching + gravity loop
  setInterval(() => {
    if (canPlay) {
      if (checkMatches()) {
        // Matches will trigger clearing and refilling
      }
    }
  }, 500);
};
