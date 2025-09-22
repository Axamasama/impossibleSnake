document.getElementById('start-screen').addEventListener('click', function() {
    document.getElementById('start-screen').style.display = 'none';
    // Здесь вызовите функцию запуска игры, например:
    startGame(); // Если функция называется иначе, укажите ваше название
});
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

canvas.width = 400;
canvas.height = 400;

let grid = 20;
let snake;
let apple;
let traps = [];
let door = null;
let running = false;
let dx = 1, dy = 0;
let speed = 200;
let gameLoop;

function initSnake() {
  snake = [];
  for (let i = 0; i < 8; i++) {
    snake.push({x: 10 - i, y: 10});
  }
}

function randomPos() {
  return {
    x: Math.floor(Math.random() * (canvas.width / grid)),
    y: Math.floor(Math.random() * (canvas.height / grid))
  };
}

function placeApple() {
  apple = randomPos();
}

function draw() {
  ctx.fillStyle = "#111";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Draw traps
  ctx.fillStyle = "brown";
  traps.forEach(t => ctx.fillRect(t.x * grid, t.y * grid, grid, grid));

  // Draw snake
  ctx.fillStyle = "lime";
  snake.forEach((s, i) => ctx.fillRect(s.x * grid, s.y * grid, grid - 2, grid - 2));

  // Draw apple
  if (apple) {
    ctx.fillStyle = "red";
    ctx.fillRect(apple.x * grid, apple.y * grid, grid - 2, grid - 2);
  }

  // Draw door
  if (door) {
    ctx.fillStyle = "blue";
    ctx.fillRect(door.x * grid, door.y * grid, grid - 2, grid - 2);
  }
}

function update() {
  const head = {x: snake[0].x + dx, y: snake[0].y + dy};

  // wall collision
  if (head.x < 0 || head.y < 0 || head.x >= canvas.width / grid || head.y >= canvas.height / grid) {
    gameOver();
    return;
  }

  // trap collision
  for (let t of traps) {
    if (head.x === t.x && head.y === t.y) {
      gameOver();
      return;
    }
  }

  // self collision
  for (let s of snake) {
    if (head.x === s.x && head.y === s.y) {
      gameOver();
      return;
    }
  }

  snake.unshift(head);

  // apple eat
  if (apple && head.x === apple.x && head.y === apple.y) {
    traps.push(snake[snake.length - 1]); // оставляем хвост как ловушку
    snake.pop(); // уменьшаем длину
    placeApple();

    speed = Math.max(50, speed / 2); // ускорение
    restartLoop();

    if (snake.length === 2) {
      // появляется дверь и много яблок
      door = randomPos();
      for (let i = 0; i < 5; i++) placeApple();
    }
    if (snake.length === 1) {
      gameOver();
      return;
    }
  } else {
    snake.pop();
  }

  // door win
  if (door && head.x === door.x && head.y === door.y) {
    win();
    return;
  }

  draw();
}

function gameOver() {
  clearInterval(gameLoop);
  alert("Игра окончена!");
  location.reload();
}

function win() {
  clearInterval(gameLoop);
  alert("Вы победили!");
  location.reload();
}

function restartLoop() {
  clearInterval(gameLoop);
  gameLoop = setInterval(update, speed);
}

function startGame() {
  document.getElementById("start-screen").style.display = "none";
  canvas.style.display = "block";

  initSnake();
  placeApple();
  draw();
  running = true;
  restartLoop();
}

document.addEventListener("keydown", e => {
  if (e.key === "ArrowUp" && dy === 0) { dx = 0; dy = -1; }
  if (e.key === "ArrowDown" && dy === 0) { dx = 0; dy = 1; }
  if (e.key === "ArrowLeft" && dx === 0) { dx = -1; dy = 0; }
  if (e.key === "ArrowRight" && dx === 0) { dx = 1; dy = 0; }
});

// touch control
let startX, startY;
canvas.addEventListener("touchstart", e => {
  if (!running) startGame();
  startX = e.touches[0].clientX;
  startY = e.touches[0].clientY;
});
canvas.addEventListener("touchmove", e => {
  let dxTouch = e.touches[0].clientX - startX;
  let dyTouch = e.touches[0].clientY - startY;
  if (Math.abs(dxTouch) > Math.abs(dyTouch)) {
    if (dxTouch > 0 && dx !== -1) { dx = 1; dy = 0; }
    else if (dxTouch < 0 && dx !== 1) { dx = -1; dy = 0; }
  } else {
    if (dyTouch > 0 && dy !== -1) { dx = 0; dy = 1; }
    else if (dyTouch < 0 && dy !== 1) { dx = 0; dy = -1; }
  }
  startX = e.touches[0].clientX;
  startY = e.touches[0].clientY;
});

