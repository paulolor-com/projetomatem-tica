/* =========================================
   DINO RUN
   Jogo desenvolvido com HTML, CSS e JS
========================================= */


/* =========================================
   ELEMENTOS DA PÁGINA
========================================= */

const startScreen = document.getElementById("startScreen");
const gameScreen = document.getElementById("gameScreen");
const gameOverScreen = document.getElementById("gameOverScreen");

const startButton = document.getElementById("startButton");
const restartButton = document.getElementById("restartButton");
const menuButton = document.getElementById("menuButton");

const dino = document.getElementById("dino");
const gameArea = document.getElementById("gameArea");

const scoreElement = document.getElementById("score");
const bestScoreElement = document.getElementById("bestScore");
const finalScoreElement = document.getElementById("finalScore");

const newRecordElement = document.getElementById("newRecord");

const jumpButton = document.getElementById("jumpButton");

const pauseButton = document.getElementById("pauseButton");
const resumeButton = document.getElementById("resumeButton");
const pauseMenuButton = document.getElementById("pauseMenuButton");

const pauseOverlay = document.getElementById("pauseOverlay");


/* =========================================
   VARIÁVEIS DO JOGO
========================================= */

let gameRunning = false;
let gamePaused = false;

let score = 0;

let bestScore =
    Number(localStorage.getItem("dinoBestScore")) || 0;

let gameSpeed = 7;

let obstacleTimer = null;
let scoreTimer = null;
let gameLoop = null;

let dinoY = 0;
let velocityY = 0;

let gravity = 0.8;

let isJumping = false;


/* =========================================
   CONFIGURAÇÃO INICIAL
========================================= */

bestScoreElement.textContent =
    formatScore(bestScore);


/* =========================================
   FORMATAR PONTUAÇÃO
========================================= */

function formatScore(number) {

    return String(Math.floor(number))
        .padStart(5, "0");
}


/* =========================================
   INICIAR JOGO
========================================= */

function startGame() {

    startScreen.classList.add("hidden");

    gameOverScreen.classList.add("hidden");

    gameScreen.classList.remove("hidden");

    pauseOverlay.classList.add("hidden");

    gameRunning = true;

    gamePaused = false;

    score = 0;

    gameSpeed = 7;

    dinoY = 0;

    velocityY = 0;

    isJumping = false;

    scoreElement.textContent =
        formatScore(score);

    clearObstacles();

    dino.style.bottom = "55px";

    startScoreCounter();

    startObstacleGenerator();

    startPhysics();

}


/* =========================================
   CONTADOR DE PONTOS
========================================= */

function startScoreCounter() {

    clearInterval(scoreTimer);

    scoreTimer = setInterval(() => {

        if (!gameRunning || gamePaused) {
            return;
        }

        score++;

        scoreElement.textContent =
            formatScore(score);

        /*
         * A cada 500 pontos o jogo fica
         * um pouco mais rápido.
         */

        if (score % 500 === 0) {

            gameSpeed += 0.5;
        }

    }, 100);
}


/* =========================================
   GERAR OBSTÁCULOS
========================================= */

function startObstacleGenerator() {

    clearInterval(obstacleTimer);

    function createNextObstacle() {

        if (!gameRunning) {
            return;
        }

        if (!gamePaused) {
            createObstacle();
        }

        /*
         * Quanto maior a pontuação,
         * mais rápido os obstáculos aparecem.
         */

        const minimumDelay = 1000;

        const maximumDelay =
            Math.max(
                2200 - score * 1.2,
                minimumDelay
            );

        const delay =
            Math.random() *
                (maximumDelay - minimumDelay)
            + minimumDelay;

        obstacleTimer =
            setTimeout(createNextObstacle, delay);
    }

    createNextObstacle();
}


/* =========================================
   CRIAR OBSTÁCULO
========================================= */

function createObstacle() {

    const obstacle =
        document.createElement("div");

    obstacle.classList.add("obstacle");

    /*
     * Usamos emojis para evitar depender
     * de imagens externas.
     */

    const obstacleTypes = [
        "🌵",
        "🌵",
        "🌵",
        "🪨"
    ];

    const randomType =
        obstacleTypes[
            Math.floor(
                Math.random() *
                obstacleTypes.length
            )
        ];

    obstacle.textContent = randomType;

    obstacle.style.right = "-80px";

    gameArea.appendChild(obstacle);

    moveObstacle(obstacle);
}


/* =========================================
   MOVIMENTAR OBSTÁCULO
========================================= */

function moveObstacle(obstacle) {

    let position =
        -80;

    function animate() {

        if (!gameRunning) {
            obstacle.remove();
            return;
        }

        if (gamePaused) {

            requestAnimationFrame(animate);

            return;
        }

        position += gameSpeed;

        obstacle.style.right =
            position + "px";

        /*
         * Quando o obstáculo sai da tela,
         * ele é removido.
         */

        if (position > gameArea.offsetWidth + 100) {

            obstacle.remove();

            return;
        }


        /*
         * Verificar colisão
         */

        if (checkCollision(dino, obstacle)) {

            endGame();

            return;
        }

        requestAnimationFrame(animate);
    }

    requestAnimationFrame(animate);
}


/* =========================================
   FÍSICA DO DINOSSAURO
========================================= */

function startPhysics() {

    cancelAnimationFrame(gameLoop);

    function physics() {

        if (!gameRunning) {
            return;
        }

        if (!gamePaused) {

            /*
             * Aplicar gravidade
             */

            if (isJumping) {

                velocityY -= gravity;

                dinoY += velocityY;

                /*
                 * Chegou novamente ao chão
                 */

                if (dinoY <= 0) {

                    dinoY = 0;

                    velocityY = 0;

                    isJumping = false;

                    dino.classList.remove(
                        "jumping"
                    );
                }

            }

            dino.style.bottom =
                (55 + dinoY) + "px";
        }

        gameLoop =
            requestAnimationFrame(physics);
    }

    physics();
}


/* =========================================
   PULO
========================================= */

function jump() {

    if (!gameRunning) {
        return;
    }

    if (gamePaused) {
        return;
    }

    /*
     * Não permite pular novamente
     * enquanto ainda estiver no ar.
     */

    if (isJumping) {
        return;
    }

    isJumping = true;

    velocityY = 16;

    dino.classList.add("jumping");
}


/* =========================================
   DETECÇÃO DE COLISÃO
========================================= */

function checkCollision(
    firstObject,
    secondObject
) {

    const first =
        firstObject.getBoundingClientRect();

    const second =
        secondObject.getBoundingClientRect();


    /*
     * Margem de tolerância.
     *
     * Isso deixa a colisão mais justa,
     * evitando que o jogador perca apenas
     * por encostar levemente no obstáculo.
     */

    const padding = 10;

    return !(
        first.right - padding <
        second.left + padding ||

        first.left + padding >
        second.right - padding ||

        first.bottom - padding <
        second.top + padding ||

        first.top + padding >
        second.bottom - padding
    );
}


/* =========================================
   FINALIZAR JOGO
========================================= */

function endGame() {

    if (!gameRunning) {
        return;
    }

    gameRunning = false;

    clearInterval(scoreTimer);

    clearTimeout(obstacleTimer);

    cancelAnimationFrame(gameLoop);

    /*
     * Verificar recorde
     */

    let isNewRecord = false;

    if (score > bestScore) {

        bestScore = score;

        isNewRecord = true;

        localStorage.setItem(
            "dinoBestScore",
            bestScore
        );
    }


    /*
     * Atualizar interface
     */

    finalScoreElement.textContent =
        formatScore(score);

    bestScoreElement.textContent =
        formatScore(bestScore);


    if (isNewRecord) {

        newRecordElement.classList.remove(
            "hidden"
        );

    } else {

        newRecordElement.classList.add(
            "hidden"
        );
    }


    /*
     * Mostrar tela de Game Over
     */

    gameScreen.classList.add("hidden");

    gameOverScreen.classList.remove(
        "hidden"
    );
}


/* =========================================
   LIMPAR OBSTÁCULOS
========================================= */

function clearObstacles() {

    const obstacles =
        document.querySelectorAll(
            ".obstacle"
        );

    obstacles.forEach(
        obstacle => obstacle.remove()
    );
}


/* =========================================
   PAUSAR JOGO
========================================= */

function pauseGame() {

    if (!gameRunning) {
        return;
    }

    gamePaused = true;

    pauseOverlay.classList.remove(
        "hidden"
    );
}


/* =========================================
   CONTINUAR JOGO
========================================= */

function resumeGame() {

    if (!gameRunning) {
        return;
    }

    gamePaused = false;

    pauseOverlay.classList.add(
        "hidden"
    );
}


/* =========================================
   VOLTAR AO MENU
========================================= */

function goToMenu() {

    gameRunning = false;

    gamePaused = false;

    clearInterval(scoreTimer);

    clearTimeout(obstacleTimer);

    cancelAnimationFrame(gameLoop);

    clearObstacles();

    pauseOverlay.classList.add(
        "hidden"
    );

    gameScreen.classList.add(
        "hidden"
    );

    gameOverScreen.classList.add(
        "hidden"
    );

    startScreen.classList.remove(
        "hidden"
    );
}


/* =========================================
   EVENTOS DOS BOTÕES
========================================= */

startButton.addEventListener(
    "click",
    startGame
);

restartButton.addEventListener(
    "click",
    startGame
);

menuButton.addEventListener(
    "click",
    goToMenu
);

jumpButton.addEventListener(
    "click",
    jump
);

pauseButton.addEventListener(
    "click",
    pauseGame
);

resumeButton.addEventListener(
    "click",
    resumeGame
);

pauseMenuButton.addEventListener(
    "click",
    goToMenu
);


/* =========================================
   CONTROLES DO TECLADO
========================================= */

document.addEventListener(
    "keydown",
    function(event) {

        /*
         * Espaço ou seta para cima = pular
         */

        if (
            event.code === "Space" ||
            event.code === "ArrowUp"
        ) {

            event.preventDefault();

            /*
             * Se estiver no menu,
             * espaço também pode iniciar.
             */

            if (!gameRunning) {

                if (
                    !gameOverScreen.classList
                        .contains("hidden")
                ) {

                    startGame();

                } else {

                    startGame();
                }

                return;
            }

            jump();
        }


        /*
         * P = pausar
         */

        if (
            event.key.toLowerCase() === "p"
        ) {

            if (gamePaused) {

                resumeGame();

            } else {

                pauseGame();
            }
        }


        /*
         * ESC = pausar
         */

        if (event.code === "Escape") {

            if (gamePaused) {

                resumeGame();

            } else {

                pauseGame();
            }
        }
    }
);


/* =========================================
   CONTROLE POR TOQUE
========================================= */

gameArea.addEventListener(
    "touchstart",
    function(event) {

        event.preventDefault();

        jump();
    },
    { passive: false }
);


/* =========================================
   EVITAR MENU DE CONTEXTO
   NO JOGO
========================================= */

gameArea.addEventListener(
    "contextmenu",
    function(event) {

        event.preventDefault();
    }
);
