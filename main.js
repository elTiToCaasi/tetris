const COLS = 10;
const ROWS = 20;
const BLOCK = 30;
const canvas = document.getElementById('board');
const ctx = canvas.getContext('2d');
ctx.scale(1,1);
const nextCanvas = document.getElementById('next');
const nctx = nextCanvas.getContext('2d');
let dropCounter = 0;
let lastTime = 0;
let dropInterval = 1000;
let running = true;
let gameOver = false;
let score = 0;
let lines = 0;
let level = 1;
let topOuts = 0;
const overlay = document.getElementById('overlay');
const scoreEl = document.getElementById('score');
const linesEl = document.getElementById('lines');
const levelEl = document.getElementById('level');
const topOutsEl = document.getElementById('topouts');
document.getElementById('pauseBtn').addEventListener('click', togglePause);
document.getElementById('restartBtn').addEventListener('click', restart);
const COLORS = {
  0: '#00000000',
  1: '#3ec1d3',
  2: '#ff9a00',
  3: '#f6d55c',
  4: '#c06c84',
  5: '#2ecc71',
  6: '#9b59b6',
  7: '#e74c3c'
};
const SHAPES = {
  I: [
    [0,0,0,0],
    [1,1,1,1],
    [0,0,0,0],
    [0,0,0,0]
  ],
  J: [
    [2,0,0],
    [2,2,2],
    [0,0,0]
  ],
  L: [
    [0,0,3],
    [3,3,3],
    [0,0,0]
  ],
  O: [
    [4,4],
    [4,4]
  ],
  S: [
    [0,5,5],
    [5,5,0],
    [0,0,0]
  ],
  Z: [
    [6,6,0],
    [0,6,6],
    [0,0,0]
  ],
  T: [
    [0,7,0],
    [7,7,7],
    [0,0,0]
  ]
};
function emptyRow(){return new Array(COLS).fill(0)}
function createPlayfield(){return Array.from({length:ROWS},emptyRow)}
const playfield = createPlayfield();
function cloneMatrix(m){return m.map(r=>r.slice())}
function rotate(matrix, dir){
  const m = cloneMatrix(matrix);
  for(let y=0;y<m.length;y++){
    for(let x=0;x<y;x++){
      [m[x][y],m[y][x]]=[m[y][x],m[x][y]]
    }
  }
  if(dir>0) m.forEach(r=>r.reverse()); else m.reverse();
  return m
}
function hasCollision(pf, piece){
  const {x,y,shape}=piece;
  for(let r=0;r<shape.length;r++){
    for(let c=0;c<shape[r].length;c++){
      if(shape[r][c]){
        const px=x+c, py=y+r;
        if(px<0||px>=COLS||py>=ROWS) return true;
        if(py>=0&&pf[py][px]) return true;
      }
    }
  }
  return false
}
function merge(pf, piece){
  const {x,y,shape}=piece;
  let overflow=false;
  for(let r=0;r<shape.length;r++){
    for(let c=0;c<shape[r].length;c++){
      const v=shape[r][c];
      if(v){
        const py=y+r;
        if(py<0){ overflow=true; continue; }
        pf[py][x+c]=v;
      }
    }
  }
  return overflow;
}
function drawCell(gx, gy, color){
  const x=gx*BLOCK, y=gy*BLOCK;
  ctx.fillStyle=color; ctx.fillRect(x,y,BLOCK,BLOCK);
  ctx.strokeStyle='#101532'; ctx.lineWidth=1; ctx.strokeRect(x+0.5,y+0.5,BLOCK-1,BLOCK-1)
}
function drawBoard(){
  ctx.clearRect(0,0,canvas.width,canvas.height);
  for(let y=0;y<ROWS;y++){
    for(let x=0;x<COLS;x++){
      const v=playfield[y][x];
      if(v) drawCell(x,y,COLORS[v])
    }
  }
}
function drawPiece(piece, ghost=false){
  const {x,y,shape}=piece;
  for(let r=0;r<shape.length;r++){
    for(let c=0;c<shape[r].length;c++){
      const v=shape[r][c];
      if(v){
        const gx=x+c, gy=y+r;
        if(gy>=0){
          if(ghost){
            ctx.globalAlpha=0.25; drawCell(gx,gy,COLORS[v]); ctx.globalAlpha=1;
          } else {
            drawCell(gx,gy,COLORS[v])
          }
        }
      }
    }
  }
}
function newBag(){
  const keys=Object.keys(SHAPES);
  for(let i=keys.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [keys[i],keys[j]]=[keys[j],keys[i]]
  }
  return keys
}
let queue=[];
function refillQueue(){
  queue.push(...newBag())
}
function peekNext(){ if(queue.length<7) refillQueue(); return queue[0] }
function takeNext(){ if(queue.length<7) refillQueue(); return queue.shift() }
function drawNext(){
  nctx.clearRect(0,0,nextCanvas.width,nextCanvas.height);
  const k=peekNext();
  const shape=SHAPES[k];
  const color=COLORS[colorFromShape(shape)];
  const size=BLOCK*0.8;
  const bx = Math.floor((nextCanvas.width - shape[0].length*size)/2);
  const by = Math.floor((nextCanvas.height - shape.length*size)/2);
  for(let r=0;r<shape.length;r++){
    for(let c=0;c<shape[r].length;c++){
      if(shape[r][c]){
        nctx.fillStyle=color; nctx.fillRect(bx+c*size,by+r*size,size,size);
        nctx.strokeStyle='#101532'; nctx.strokeRect(bx+c*size+0.5,by+r*size+0.5,size-1,size-1)
      }
    }
  }
}
function colorFromShape(shape){
  for(let r=0;r<shape.length;r++){
    for(let c=0;c<shape[r].length;c++){
      if(shape[r][c]) return shape[r][c]
    }
  }
  return 1
}
function spawnPiece(){
  const k=takeNext();
  const shape=cloneMatrix(SHAPES[k]);
  const p={x:Math.floor((COLS-shape[0].length)/2),y:-2,shape};
  return p
}
let current=spawnPiece();
drawNext();
function ghostOf(piece){
  const g={x:piece.x,y:piece.y,shape:piece.shape};
  while(!hasCollision(playfield,{...g,y:g.y+1})) g.y++;
  return g
}
function clearLines(){
  let cleared=0;
  outer: for(let y=ROWS-1;y>=0;y--){
    for(let x=0;x<COLS;x++){ if(!playfield[y][x]) continue outer }
    playfield.splice(y,1);
    playfield.unshift(emptyRow());
    cleared++; y++
  }
  if(cleared){
    const scores=[0,100,300,500,800];
    score+=scores[cleared]*level;
    lines+=cleared;
    level=1+Math.floor(lines/10);
    dropInterval=Math.max(100,1000- (level-1)*80);
    updateHUD()
  }
}
function updateHUD(){
  scoreEl.textContent=score;
  linesEl.textContent=lines;
  levelEl.textContent=level;
  if(topOutsEl) topOutsEl.textContent = topOuts
}
function drop(){
  current.y++;
  if(hasCollision(playfield,current)){
    current.y--;
    const overflow = merge(playfield,current);
    clearLines();
    if(overflow){ endGame(); return; }
    current=spawnPiece();
    drawNext();
    if(hasCollision(playfield,current)) endGame()
  }
  dropCounter=0
}
function hardDrop(){
  let dist=0;
  while(!hasCollision(playfield,{...current,y:current.y+1})) {current.y++; dist++}
  score+=dist*2; updateHUD();
  const overflow = merge(playfield,current);
  clearLines();
  if(overflow){ endGame(); return; }
  current=spawnPiece(); drawNext();
  if(hasCollision(playfield,current)) endGame();
  dropCounter=0
}
function tryMove(dx){
  const p={...current,x:current.x+dx};
  if(!hasCollision(playfield,p)) current.x=p.x
}
function tryRotate(dir){
  const rotated=rotate(current.shape,dir);
  const tests=[0,-1,1,-2,2];
  for(const off of tests){
    const p={x:current.x+off,y:current.y,shape:rotated};
    if(!hasCollision(playfield,p)){current.x=p.x; current.shape=rotated; return}
  }
}
function endGame(cause){
  running=false; gameOver=true;
  overlay.textContent = cause==='overflow' ? 'Fin del juego — Desborde superior' : 'Fin del juego';
  overlay.classList.remove('hidden');
  overlay.classList.add('blink');
  if(cause==='overflow') topOuts++, updateHUD();
}
function togglePause(){
  if(gameOver) return;
  running=!running;
  overlay.textContent= running? '' : 'Pausado';
  overlay.classList.toggle('hidden',running);
  if(!running){ overlay.classList.remove('blink'); }
}
function restart(){
  for(let y=0;y<ROWS;y++) playfield[y].fill(0);
  queue=[]; refillQueue(); drawNext();
  current=spawnPiece();
  score=0; lines=0; level=1; dropInterval=1000; updateHUD();
  gameOver=false; running=true; overlay.classList.add('hidden'); overlay.classList.remove('blink')
}
document.addEventListener('keydown',e=>{
  if(e.code==='ArrowLeft'){ e.preventDefault(); if(running) tryMove(-1) }
  else if(e.code==='ArrowRight'){ e.preventDefault(); if(running) tryMove(1) }
  else if(e.code==='ArrowDown'){ e.preventDefault(); if(running){ current.y++; if(hasCollision(playfield,current)){current.y--; } else { score+=1; updateHUD() } dropCounter=0 } }
  else if(e.code==='ArrowUp'){ e.preventDefault(); if(running) tryRotate(1) }
  else if(e.code==='Space'){ e.preventDefault(); if(running) hardDrop() }
  else if(e.code==='KeyP'){ e.preventDefault(); togglePause() }
  else if(e.code==='KeyR'){ e.preventDefault(); restart() }
});
function loop(t=0){
  const dt=t-lastTime; lastTime=t; if(running){ dropCounter+=dt; if(dropCounter>dropInterval) drop() }
  drawBoard();
  const g=ghostOf(current); drawPiece(g,true); drawPiece(current,false);
  requestAnimationFrame(loop)
}
refillQueue(); drawNext(); updateHUD(); loop();

