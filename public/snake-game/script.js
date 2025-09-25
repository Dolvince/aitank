// 获取DOM元素
const canvas = document.getElementById('game-board');
const ctx = canvas.getContext('2d');
const scoreDisplay = document.getElementById('score');
const highScoreDisplay = document.getElementById('high-score');
const finalScoreDisplay = document.getElementById('final-score');
const gameOverScreen = document.getElementById('game-over');
const startBtn = document.getElementById('start-btn');
const pauseBtn = document.getElementById('pause-btn');
const resetBtn = document.getElementById('reset-btn');
const restartBtn = document.getElementById('restart-btn');

// 游戏设置
const gridSize = 20;
const tileCount = canvas.width / gridSize;

// 游戏变量
let snake = [];
let food = {};
let dx = 0; // 水平移动速度
let dy = 0; // 垂直移动速度
let score = 0;
let highScore = localStorage.getItem('snakeHighScore') || 0;
let gameRunning = false;
let gameLoopId;

// 初始化游戏
function initGame() {
    // 初始化蛇
    snake = [
        {x: 10, y: 10}, // 蛇头
        {x: 9, y: 10},
        {x: 8, y: 10}  // 蛇尾
    ];
    
    // 生成第一个食物
    generateFood();
    
    // 重置移动方向
    dx = 1;
    dy = 0;
    
    // 重置分数
    score = 0;
    scoreDisplay.textContent = score;
    highScoreDisplay.textContent = highScore;
    
    // 隐藏游戏结束界面
    gameOverScreen.style.display = 'none';
}

// 生成食物
function generateFood() {
    // 生成随机位置
    food = {
        x: Math.floor(Math.random() * tileCount),
        y: Math.floor(Math.random() * tileCount)
    };
    
    // 确保食物不会出现在蛇身上
    for (let i = 0; i < snake.length; i++) {
        if (snake[i].x === food.x && snake[i].y === food.y) {
            generateFood(); // 递归调用，直到找到合适位置
            break;
        }
    }
}

// 绘制游戏对象
function drawObject(x, y, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x * gridSize, y * gridSize, gridSize, gridSize);
    
    // 添加边框使方块更清晰
    ctx.strokeStyle = '#333';
    ctx.strokeRect(x * gridSize, y * gridSize, gridSize, gridSize);
}

// 绘制蛇
function drawSnake() {
    for (let i = 0; i < snake.length; i++) {
        // 蛇头用不同颜色
        const color = i === 0 ? '#2E8B57' : '#3CB371'; // 蛇头深绿色，身体浅绿色
        drawObject(snake[i].x, snake[i].y, color);
    }
}

// 绘制食物
function drawFood() {
    drawObject(food.x, food.y, '#FF6347'); // 红色
}

// 移动蛇
function moveSnake() {
    // 计算新蛇头位置
    const head = {x: snake[0].x + dx, y: snake[0].y + dy};
    
    // 检查是否撞墙
    if (head.x < 0 || head.x >= tileCount || head.y < 0 || head.y >= tileCount) {
        gameOver();
        return;
    }
    
    // 检查是否撞到自己
    for (let i = 0; i < snake.length; i++) {
        if (snake[i].x === head.x && snake[i].y === head.y) {
            gameOver();
            return;
        }
    }
    
    // 将新蛇头添加到数组开头
    snake.unshift(head);
    
    // 检查是否吃到食物
    if (head.x === food.x && head.y === food.y) {
        // 增加分数
        score += 10;
        scoreDisplay.textContent = score;
        
        // 生成新食物
        generateFood();
    } else {
        // 没吃到食物，移除蛇尾
        snake.pop();
    }
}

// 游戏循环
function gameLoop() {
    if (!gameRunning) return;
    
    // 清空画布
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // 移动蛇
    moveSnake();
    
    // 绘制游戏对象
    drawSnake();
    drawFood();
    
    // 继续游戏循环
    gameLoopId = setTimeout(gameLoop, 100); // 控制游戏速度
}

// 游戏结束
function gameOver() {
    gameRunning = false;
    clearTimeout(gameLoopId);
    
    // 更新最高分
    if (score > highScore) {
        highScore = score;
        localStorage.setItem('snakeHighScore', highScore);
        highScoreDisplay.textContent = highScore;
    }
    
    // 显示最终得分
    finalScoreDisplay.textContent = score;
    
    // 显示游戏结束界面
    gameOverScreen.style.display = 'block';
}

// 开始游戏
function startGame() {
    if (!gameRunning) {
        gameRunning = true;
        gameLoop();
    }
}

// 暂停游戏
function pauseGame() {
    gameRunning = false;
    clearTimeout(gameLoopId);
}

// 重置游戏
function resetGame() {
    pauseGame();
    initGame();
    
    // 重新绘制游戏对象
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawSnake();
    drawFood();
}

// 键盘控制
document.addEventListener('keydown', (e) => {
    // 防止方向键滚动页面
    if ([37, 38, 39, 40].includes(e.keyCode)) {
        e.preventDefault();
    }
    
    // 根据按键设置移动方向
    switch(e.keyCode) {
        case 37: // 左箭头
            if (dx === 0) { // 防止反向移动
                dx = -1;
                dy = 0;
            }
            break;
        case 38: // 上箭头
            if (dy === 0) { // 防止反向移动
                dx = 0;
                dy = -1;
            }
            break;
        case 39: // 右箭头
            if (dx === 0) { // 防止反向移动
                dx = 1;
                dy = 0;
            }
            break;
        case 40: // 下箭头
            if (dy === 0) { // 防止反向移动
                dx = 0;
                dy = 1;
            }
            break;
    }
});

// 按钮事件监听
startBtn.addEventListener('click', () => {
    if (!gameRunning) {
        if (snake.length === 0) {
            initGame();
        }
        startGame();
    }
});

pauseBtn.addEventListener('click', pauseGame);

resetBtn.addEventListener('click', () => {
    pauseGame();
    initGame();
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawSnake();
    drawFood();
});

restartBtn.addEventListener('click', () => {
    initGame();
    startGame();
});

// 初始化游戏状态
initGame();
drawSnake();
drawFood();

// 显示最高分
highScoreDisplay.textContent = highScore;