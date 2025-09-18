const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const startButton = document.getElementById('startButton');

const GRID_SIZE = 20;
const TILE_COUNT = canvas.width / GRID_SIZE;

// Colors
const SNAKE_COLOR = '#00ff00';
const FOOD_COLOR = '#00ff00';
const POISON_COLOR = '#ff0000';
const OBSTACLE_COLOR = '#808080';
const HEAD_COLOR = '#90ee90';

let snake, food, poison, obstacles, score, dx, dy, gameSpeed, changingDirection, gameInterval;

function generateRandomPosition(existingPositions = []) {
    let position;
    let onExisting = true;
    while (onExisting) {
        position = { 
            x: Math.floor(Math.random() * TILE_COUNT) * GRID_SIZE, 
            y: Math.floor(Math.random() * TILE_COUNT) * GRID_SIZE 
        };
        onExisting = existingPositions.some(p => p.x === position.x && p.y === position.y);
    }
    return position;
}

function getFullGamePositions() {
    let positions = [...snake];
    if(food.x !== -1) positions.push(food);
    if(poison.x !== -1) positions.push(poison);
    positions.push(...obstacles);
    return positions;
}

function init() {
    if (gameInterval) clearInterval(gameInterval);

    snake = [
        { x: 10 * GRID_SIZE, y: 10 * GRID_SIZE },
        { x: 9 * GRID_SIZE, y: 10 * GRID_SIZE },
        { x: 8 * GRID_SIZE, y: 10 * GRID_SIZE },
    ];
    dx = GRID_SIZE; // Start moving right
    dy = 0;
    score = 0;
    gameSpeed = 150; // Initial speed
    changingDirection = false;
    obstacles = [];
    food = {x: -1, y: -1};
    poison = {x: -1, y: -1};

    // Generate obstacles
    const allPositionsForObstacles = getFullGamePositions();
    for(let i = 0; i < 10; i++) {
        const newObstacle = generateRandomPosition(allPositionsForObstacles);
        obstacles.push(newObstacle);
        allPositionsForObstacles.push(newObstacle);
    }

    food = generateRandomPosition(getFullGamePositions());
    poison = generateRandomPosition(getFullGamePositions());

    scoreElement.textContent = score;
    gameInterval = setInterval(main, gameSpeed);
}

function drawPart(part, color) {
    ctx.fillStyle = color;
    ctx.fillRect(part.x, part.y, GRID_SIZE, GRID_SIZE);
    ctx.strokeStyle = '#000';
    ctx.strokeRect(part.x, part.y, GRID_SIZE, GRID_SIZE);
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    obstacles.forEach(ob => drawPart(ob, OBSTACLE_COLOR));
    drawPart(food, FOOD_COLOR);
    drawPart(poison, POISON_COLOR);
    snake.forEach((part, index) => {
        const color = index === 0 ? HEAD_COLOR : SNAKE_COLOR;
        drawPart(part, color);
    });
}

function moveSnake() {
    const head = { x: snake[0].x + dx, y: snake[0].y + dy };

    // Wall wrapping
    if (head.x < 0) head.x = canvas.width - GRID_SIZE;
    if (head.x >= canvas.width) head.x = 0;
    if (head.y < 0) head.y = canvas.height - GRID_SIZE;
    if (head.y >= canvas.height) head.y = 0;

    snake.unshift(head);

    const ateFood = snake[0].x === food.x && snake[0].y === food.y;
    if (ateFood) {
        score += 10;
        scoreElement.textContent = score;
        food = generateRandomPosition(getFullGamePositions());

        // Increase speed
        gameSpeed = Math.max(50, gameSpeed - 5);
        clearInterval(gameInterval);
        gameInterval = setInterval(main, gameSpeed);

    } else {
        snake.pop();
    }
}

function checkCollision() {
    // Check self collision
    for (let i = 4; i < snake.length; i++) {
        if (snake[i].x === snake[0].x && snake[i].y === snake[0].y) return true;
    }
    // Check obstacle collision
    if (obstacles.some(ob => ob.x === snake[0].x && ob.y === snake[0].y)) return true;
    // Check poison collision
    if (snake[0].x === poison.x && snake[0].y === poison.y) return true;

    return false;
}

function main() {
    changingDirection = false;
    if (checkCollision()) {
        clearInterval(gameInterval);
        alert(`遊戲結束！最終分數：${score}`);
        return;
    }
    moveSnake();
    draw();
}

function changeDirection(event) {
    if (changingDirection) return;
    changingDirection = true;

    const keyPressed = event.key;
    const goingUp = dy === -GRID_SIZE;
    const goingDown = dy === GRID_SIZE;
    const goingRight = dx === GRID_SIZE;
    const goingLeft = dx === -GRID_SIZE;

    if (keyPressed === 'ArrowLeft' && !goingRight) { dx = -GRID_SIZE; dy = 0; }
    if (keyPressed === 'ArrowUp' && !goingDown) { dx = 0; dy = -GRID_SIZE; }
    if (keyPressed === 'ArrowRight' && !goingLeft) { dx = GRID_SIZE; dy = 0; }
    if (keyPressed === 'ArrowDown' && !goingUp) { dx = 0; dy = GRID_SIZE; }
}

document.addEventListener('keydown', changeDirection);
startButton.addEventListener('click', init);

// Initial draw to show obstacles before starting
ctx.clearRect(0, 0, canvas.width, canvas.height);
