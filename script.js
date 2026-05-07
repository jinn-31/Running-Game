const game = document.querySelector(".game");
const obstacleContainer = document.getElementById("obstacleContainer");
const player = document.getElementById("player");
const obstacle = document.getElementById("obstacle");
const scoreDisplay = document.getElementById("score");
const gameOverText = document.getElementById("gameOver");

let obstacles = [];

//CHANGE 
let spawnTimer = 0;
let spawnInterval = 1200;
//

let highScore = localStorage.getItem("highScore") || 0;
const highScoreDisplay = document.getElementById("highScore");

highScoreDisplay.textContent = "High Score: " + highScore;


let isJumping = false;
let velocity = 0;
let gravity = 0.8;
let playerBottom = 50;

let obstacleSpeed = 7;

let score = 0;
let gameOver = false;


function jump() {
    if (isJumping || gameOver) return;

    isJumping = true;
    velocity = 15;
}

function updatePlayer() {
    velocity -= gravity;
    playerBottom += velocity;

    if (playerBottom <= 50) {
        playerBottom = 50;
        isJumping = false;
    }

    player.style.bottom = playerBottom + "px";
}

function spawnObstacle() {
    const obs = document.createElement("div");
    obs.classList.add("obstacle");

    obs.style.position = "absolute";
    obs.style.left = game.clientWidth + "px";
    obs.style.bottom = "50px";

    obs.style.width = "30px";
    obs.style.height = "60px";
    obs.style.background = "#ff0055";
    obs.style.zIndex = "9999";

    obstacleContainer.appendChild(obs);

    obstacles.push({
        el: obs,
        x: game.clientWidth
    });

    console.log("spawned at:", game.clientWidth);
} 

function updateObstacles() {
    for (let i = 0; i < obstacles.length; i++) {
        let o = obstacles[i];

        o.x -= obstacleSpeed;
        o.el.style.left = o.x + "px";

        if (o.x < -50) {
            o.el.remove();
            obstacles.splice(i, 1);
            i--;

            // ✅ SCORE UPDATE GOES HERE
            score++;
            scoreDisplay.textContent = "Score: " + score;

            // optional difficulty scaling
            if (score % 5 === 0) {
                obstacleSpeed += 0.3;
            }
        }
    }
}

function checkCollision() {
    const playerLeft = 80;
    const playerWidth = 50;

    for (let o of obstacles) {
        if (
            o.x < playerLeft + playerWidth &&
            o.x + 30 > playerLeft &&
            playerBottom < 110
        ) {
            console.log("COLLISION DETECTED");
            endGame();
        }
    }
}

function endGame() {
    gameOver = true;
    gameOverText.style.display = "block";

    if (score > highScore) {
        highScore = score;
        localStorage.setItem("highScore", highScore);
        highScoreDisplay.textContent = "High Score: " + highScore;
    }
}

//UPDATED
function gameLoop() {
    if (!gameOver) {
        updatePlayer();
        updateObstacles();
        checkCollision();

        // spawn logic
        spawnTimer += 16;

        if (spawnTimer > spawnInterval) {
            spawnObstacle();
            spawnTimer = 0;

            // randomize next spawn time
            spawnInterval = Math.random() * 1000 + 800;
        }
    }

    requestAnimationFrame(gameLoop);
}
//

function restartGame() {
    score = 0;
    obstacleSpeed = 7;
    playerBottom = 50;
    velocity = 0;
    gameOver = false;

    scoreDisplay.textContent = "Score: 0";
    gameOverText.style.display = "none";

    // 🧹 IMPORTANT: clear all obstacles
    for (let o of obstacles) {
        o.el.remove();
    }
    obstacles = [];
}

document.addEventListener("keydown", (e) => {
    if (e.code === "Space") {
        if (gameOver) {
            restartGame();
        } else {
            jump();
        }
    }
});

document.addEventListener("click", () => {
    if (gameOver) {
        restartGame();
    } else {
        jump();
    }
});

gameLoop();