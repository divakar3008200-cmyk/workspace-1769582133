/* Snake Game - Vanilla JS
Features:
- Grid-based snake on canvas
- Arrow keys / WASD controls
- Space to start/restart
- Speed increase with score
- Pause with P
- Simple mobile touch controls (swipe)
*/

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const speedEl = document.getElementById('speed');
const overlay = document.getElementById('overlay');
const overlayTitle = document.getElementById('overlay-title');
const overlayScore = document.getElementById('overlay-score');
const restartBtn = document.getElementById('restartBtn');

const COLS = 20;
const ROWS = 20;
const CELL = canvas.width / COLS; // size in px

let snake;
let dir;
let nextDir;
let food;
let score;
let speed; // frames per second-ish
let running = false;
let paused = false;
let tickTimer = 0;
let lastTime = 0;

function resetGame(){
  snake = [ {x: Math.floor(COLS/2), y: Math.floor(ROWS/2)}, {x: Math.floor(COLS/2)-1, y: Math.floor(ROWS/2)}, {x: Math.floor(COLS/2)-2, y: Math.floor(ROWS/2)} ];
  dir = {x:1,y:0};
  nextDir = {x:1,y:0};
  placeFood();
  score = 0;
  speed = 6; // base speed
  running = true;
  paused = false;
  overlay.classList.add('hidden');
  updateInfo();
}

function updateInfo(){
  scoreEl.textContent = score;
  speedEl.textContent = (speed/6).toFixed(1);
}

function placeFood(){
  let valid = false;
  while(!valid){
    const x = Math.floor(Math.random()*COLS);
    const y = Math.floor(Math.random()*ROWS);
    if(!snake.some(s=>s.x===x && s.y===y)){
      food = {x,y};
      valid = true;
    }
  }
}

function gameOver(){
  running = false;
  overlay.classList.remove('hidden');
  overlayTitle.textContent = 'Game Over';
  overlayScore.textContent = `Score: ${score}`;
}

function drawCell(x,y,color){
  ctx.fillStyle = color;
  ctx.fillRect(x*CELL+1, y*CELL+1, CELL-2, CELL-2);
}

function draw(){
  // clear
  ctx.fillStyle = '#041020';
  ctx.fillRect(0,0,canvas.width,canvas.height);

  // grid subtle
  ctx.strokeStyle = 'rgba(255,255,255,0.02)';
  ctx.lineWidth = 1;
  for(let i=1;i<COLS;i++){
    ctx.beginPath();ctx.moveTo(i*CELL,0);ctx.lineTo(i*CELL,canvas.height);ctx.stroke();
  }
  for(let j=1;j<ROWS;j++){
    ctx.beginPath();ctx.moveTo(0,j*CELL);ctx.lineTo(canvas.width,j*CELL);ctx.stroke();
  }

  // food
  drawCell(food.x, food.y, '#ef4444');

  // snake
  for(let i=0;i<snake.length;i++){
    const s = snake[i];
    const color = i===0 ? '#10b981' : '#065f46';
    drawCell(s.x,s.y,color);
  }
}

function step(){
  // apply buffered direction change
  if((nextDir.x !== -dir.x || nextDir.y !== -dir.y)){
    dir = nextDir;
  }

  const head = {x: snake[0].x + dir.x, y: snake[0].y + dir.y};

  // wrap-around behavior
  if(head.x < 0) head.x = COLS-1;
  if(head.x >= COLS) head.x = 0;
  if(head.y < 0) head.y = ROWS-1;
  if(head.y >= ROWS) head.y = 0;

  // collision with self
  if(snake.some((s, idx)=> idx>0 && s.x===head.x && s.y===head.y)){
    gameOver();
    return;
  }

  snake.unshift(head);

  // eat
  if(head.x === food.x && head.y === food.y){
    score += 1;
    // increase speed slightly every 3 points
    if(score % 3 === 0) speed = Math.min(18, speed + 1);
    placeFood();
    updateInfo();
  } else {
    snake.pop();
  }
}

function loop(timestamp){
  if(!running){
    return;
  }

  if(!lastTime) lastTime = timestamp;
  const delta = (timestamp - lastTime) / 1000;
  lastTime = timestamp;

  if(paused){
    requestAnimationFrame(loop);
    return;
  }

  tickTimer += delta;
  const interval = 1 / speed; // seconds per move
  if(tickTimer >= interval){
    tickTimer -= interval;
    step();
  }

  draw();
  requestAnimationFrame(loop);
}

// input
window.addEventListener('keydown', (e)=>{
  const key = e.key;
  if(key === 'ArrowUp' || key === 'w' || key === 'W') nextDir = {x:0,y:-1};
  if(key === 'ArrowDown' || key === 's' || key === 'S') nextDir = {x:0,y:1};
  if(key === 'ArrowLeft' || key === 'a' || key === 'A') nextDir = {x:-1,y:0};
  if(key === 'ArrowRight' || key === 'd' || key === 'D') nextDir = {x:1,y:0};
  if(key === ' '){ // space - start/restart
    if(!running) resetGame(), requestAnimationFrame(loop);
    else { resetGame(); }
  }
  if(key === 'p' || key === 'P'){
    paused = !paused;
  }
});

// touch controls - simple swipe detection
let touchStart = null;
canvas.addEventListener('touchstart', (e)=>{
  const t = e.touches[0];
  touchStart = {x:t.clientX, y:t.clientY};
});
canvas.addEventListener('touchend', (e)=>{
  if(!touchStart) return;
  const t = e.changedTouches[0];
  const dx = t.clientX - touchStart.x;
  const dy = t.clientY - touchStart.y;
  if(Math.abs(dx) > Math.abs(dy)){
    if(dx > 10) nextDir = {x:1,y:0};
    else if(dx < -10) nextDir = {x:-1,y:0};
  } else {
    if(dy > 10) nextDir = {x:0,y:1};
    else if(dy < -10) nextDir = {x:0,y:-1};
  }
  touchStart = null;
});

restartBtn.addEventListener('click', ()=>{
  resetGame();
  requestAnimationFrame(loop);
});

// Start initially
resetGame();
requestAnimationFrame(loop);
