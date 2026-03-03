// Assignment 03 — Ada Tingaz — Rabbit Run Game
// I used ai to make the time, lives, and studs sections dynamic.And some parts of game scene.

// Assets & Global Variables

let introImg, gameImg, startImg, winImg;
let rabbitImg, bugImg, studImg;

let state = "INTRO"; // INTRO, PLAY, WIN, FAIL

// Game Rules (Score / Lives / Time)

let score = 0;
let target = 10;

let lives = 3;
let maxLives = 3;

let timeLeft = 30;
let lastSecond = 0;

// Game Objects (Items)

let studs = [];
let bugs = [];

// Button (Start)

let bx, by, bw = 500, bh = 120;

// Rabbit

let px = 150;
let py = 600;
let pw = 180;
let ph = 320;
let speed = 6;

// Load Images

function preload() {
  introImg  = loadImage("intro.jpg");
  gameImg   = loadImage("gamescreen.jpg");
  startImg  = loadImage("start.png");
  winImg    = loadImage("win.jpg");

  rabbitImg = loadImage("rabbit.png");
  bugImg    = loadImage("blockbug.png");
  studImg   = loadImage("studs.png");
}

// setup

function setup() {
  createCanvas(800, 800);

  bx = width / 2 - bw / 2;
  by = height * 0.90 - bh / 2;

  resetGame();
}

// Reset Game Variables

function resetGame() {
  score = 0;
  lives = maxLives;

  timeLeft = 30;
  lastSecond = millis();

  studs = [];
  bugs = [];

  px = 150;
  py = 600;
}

function draw() {

  // INTRO SCREEN
  
  if (state === "INTRO") {
    background(0);
    imageMode(CORNER);
    image(introImg, 0, 0, width, height);
    image(startImg, bx, by, bw, bh);
    return;
  }

  // GAME SCREEN
  
  if (state === "PLAY") {
    background(0);
    imageMode(CORNER);
    image(gameImg, 0, 0, width, height);

    updateTimer();
    movePlayer();

    spawnItems();
    updateItems();
    checkCollisions();

    drawPlayer();
    drawHUD();

    if (score >= target) state = "WIN";
    if (lives <= 0 || timeLeft <= 0) state = "FAIL";
    return;
  }

  // WIN SCREEN
  
  if (state === "WIN") {
    background(0);
    imageMode(CORNER);
    image(winImg, 0, 0, width, height);
    image(startImg, bx, by, bw, bh);
    return;
  }

  // FAIL SCREEN

  if (state === "FAIL") {
    background(0);

    push();
    tint(255, 80);
    imageMode(CORNER);
    image(gameImg, 0, 0, width, height);
    pop();

    // glitch bars
    noStroke();
    for (let i = 0; i < 18; i++) {
      fill(180, 0, 255, random(20, 55));
      rect(0, random(height), width, random(6, 22));
    }

    fill(200, 80, 255);
    textAlign(CENTER, CENTER);
    textSize(60);
    text("BUGGED.", width / 2, height * 0.40);

    imageMode(CORNER);
    image(startImg, bx, by, bw, bh);
    return;
  }
}

// Button Interaction

function mousePressed() {
  if (mouseX > bx && mouseX < bx + bw &&
      mouseY > by && mouseY < by + bh) {

    if (state === "INTRO") {
      resetGame();
      state = "PLAY";
    } else if (state === "WIN") {
      resetGame();
      state = "PLAY";
    } else if (state === "FAIL") {
      resetGame();
      state = "PLAY";
    }
  }
}


// Timer

function updateTimer() {
  if (millis() - lastSecond >= 1000) {
    timeLeft--;
    lastSecond = millis();
  }
}

// Player Movement

function movePlayer() {
  if (keyIsDown(LEFT_ARROW))  px -= speed;
  if (keyIsDown(RIGHT_ARROW)) px += speed;
  if (keyIsDown(UP_ARROW))    py -= speed;
  if (keyIsDown(DOWN_ARROW))  py += speed;

  px = constrain(px, pw / 2 + 10, width - pw / 2 - 10);
  py = constrain(py, 170 + ph / 2, height - ph / 2 - 20);
}

function drawPlayer() {
  push();
  imageMode(CENTER);
  image(rabbitImg, px, py, pw, ph);
  pop();
}

// Studs & Bugs

function spawnItems() {
  if (frameCount % 30 === 0) studs.push(createItem("STUD"));
  if (frameCount % 45 === 0) bugs.push(createItem("BUG"));
}

function createItem(type) {
  return {
    type,
    x: random(40, width - 40),
    y: random(-200, -30),
    size: 60,
    speed: type === "STUD" ? random(3, 5) : random(4, 6)
  };
}

function updateItems() {
  push();
  imageMode(CENTER);

  for (let s of studs) {
    s.y += s.speed;
    image(studImg, s.x, s.y, s.size, s.size);
  }

  for (let b of bugs) {
    b.y += b.speed;
    image(bugImg, b.x, b.y, b.size, b.size);
  }

  pop();

  studs = studs.filter(s => s.y < height + 80);
  bugs  = bugs.filter(b => b.y < height + 80);
}

function checkCollisions() {

  // STUDS: score increases
  for (let i = studs.length - 1; i >= 0; i--) {
    if (dist(px, py, studs[i].x, studs[i].y) < 70) {
      score++;
      studs.splice(i, 1);
    }
  }

  // BUGS: lives decreases
  for (let i = bugs.length - 1; i >= 0; i--) {
    if (dist(px, py, bugs[i].x, bugs[i].y) < 70) {
      lives--;
      bugs.splice(i, 1);
    }
  }
}


// Score / Time / Lives

function drawHUD() {
  fill(255);
  textSize(28);

  textAlign(LEFT, CENTER);
  text("Studs: " + score + "/" + target, 80, 75);

  textAlign(CENTER, CENTER);
  text("Time: " + timeLeft + "s", width / 2, 75);

  textAlign(RIGHT, CENTER);
  text("Lives:", width - 200, 75);

  // Lives
  for (let i = 0; i < maxLives; i++) {
    if (i < lives) fill(220, 40, 40);
    else fill(70);
    rect(width - 170 + i * 35, 60, 22, 22, 4);
  }
}