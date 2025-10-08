const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
const status = document.getElementById('game-status');
const chestContainer = document.getElementById('chest-container');
const chest = document.getElementById('chest');
const letter = document.getElementById('letter');

let gameRunning = false;
let gameOver = false;
let player = { x: 100, y: 320, width: 30, height: 30, vy: 0, jumping: false }; // Player fixo na tela
let obstacles = [];
let score = 0;
let animationId;
let worldSpeed = 3; // Velocidade do mundo (obstáculos movem left)

// Configurações
const gravity = 0.8;
const jumpPower = -15;
const groundY = 350;

// Inicializa jogo curto: 3 obstáculos
function initGame() {
    obstacles = [
        { x: 400, y: groundY, width: 50, height: 50 }, // Obstáculo 1 (chão)
        { x: 600, y: groundY - 100, width: 50, height: 50 }, // Obstáculo 2 (alto, pule sobre)
        { x: 850, y: groundY, width: 50, height: 50 } // Obstáculo 3 (chão)
    ];
    player.y = groundY - player.height;
    player.vy = 0;
    player.jumping = false;
    score = 0;
    gameOver = false;
    gameRunning = true;
    status.textContent = 'Jogando... Clique para pular!';
    chestContainer.classList.add('hidden');
    gameLoop();
}

// Loop principal do jogo
function gameLoop() {
    if (!gameRunning || gameOver) return;

    updatePlayer();
    draw();

    // Remove obstáculos off-screen
    obstacles = obstacles.filter(obs => obs.x > -obs.width);

    // Avança score e move mundo
    score += worldSpeed;
    obstacles.forEach(obs => obs.x -= worldSpeed);

    // Fim do jogo (chegou ao baú)
    if (score >= 800) {
        endGame(true);
        return;
    }

    animationId = requestAnimationFrame(gameLoop);
}

// Atualiza física do player
function updatePlayer() {
    if (player.jumping) {
        player.vy += gravity;
        player.y += player.vy;
        if (player.y >= groundY - player.height) {
            player.y = groundY - player.height;
            player.vy = 0;
            player.jumping = false;
        }
    }

    // Colisões
    obstacles.forEach(obs => {
        if (player.x < obs.x + obs.width &&
            player.x + player.width > obs.x &&
            player.y < obs.y + obs.height &&
            player.y + player.height > obs.y) {
            endGame(false);
        }
    });
}

// Desenha tudo
function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Chão (move com o mundo, mas desenha fixo para simplicidade)
    ctx.fillStyle = '#228B22';
    ctx.fillRect(0, groundY, canvas.width, canvas.height - groundY);

    // Player (azul, como Mario)
    ctx.fillStyle = '#0000FF';
    ctx.fillRect(player.x, player.y, player.width, player.height);

    // Obstáculos (vermelhos)
    ctx.fillStyle = '#FF0000';
    obstacles.forEach(obs => {
        ctx.fillRect(obs.x, obs.y, obs.width, obs.height);
    });

    // Score
    ctx.fillStyle = '#000';
    ctx.font = '20px Arial';
    ctx.fillText(`Distância: ${Math.floor(score / 10)}m`, 10, 30); // Score em metros para tema
}

// Controles por clique na tela (canvas)
canvas.addEventListener('click', (e) => {
    e.preventDefault(); // Evita comportamentos indesejados
    if (!gameRunning) {
        // Inicia ou reinicia o jogo
        initGame();
    } else if (!player.jumping && !gameOver) {
        // Pula durante o jogo
        player.vy = jumpPower;
        player.jumping = true;
    }
});

// Fim do jogo
function endGame(win) {
    gameRunning = false;
    gameOver = true;
    cancelAnimationFrame(animationId);
    if (win) {
        status.textContent = 'Parabéns! Você chegou ao baú!';
        setTimeout(() => {
            chestContainer.classList.remove('hidden');
        }, 1000);
    } else {
        status.textContent = 'Ops! Você bateu em um obstáculo. Clique na tela para tentar de novo.';
    }
}

// Baú
chest.addEventListener('click', () => {
    chest.classList.add('chest-open');
    chest.innerHTML = 'Baú Aberto! 💖';
    setTimeout(() => {
        letter.classList.remove('hidden');
    }, 500);
});

// Início
window.addEventListener('load', () => {
    status.textContent = 'Clique na tela para começar o parkour!';
});