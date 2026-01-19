// Элементы DOM
        const gameMenu = document.getElementById('gameMenu');
        const gameCanvas = document.getElementById('gameCanvas');
        const canvas = gameCanvas;
        const ctx = canvas.getContext('2d');
        const playBtn = document.getElementById('playBtn');
        const exitBtn = document.getElementById('exitBtn');
        const restartBtn = document.getElementById('restartBtn');
        const scoreDisplay = document.getElementById('scoreDisplay');
        const gameOverScreen = document.getElementById('gameOverScreen');
        const finalScore = document.getElementById('finalScore');
        const inGameInstructions = document.getElementById('inGameInstructions');

        // Настройки игры
        const GRAVITY = 0.5;
        const FLAP_FORCE = -10;
        const PIPE_SPEED = 3;
        const PIPE_GAP = 150;
        const PIPE_FREQUENCY = 1500; // мс
        const BIRD_SIZE = 30;
        const GROUND_HEIGHT = 80;

        // Переменные игры
        let bird = {
            x: 100,
            y: canvas.height / 2,
            velocity: 0,
            color: '#FFCC00'
        };

        let pipes = [];
        let score = 0;
        let gameActive = false;
        let gameLoopId = null;
        let pipeInterval = null;
        let lastPipeTime = 0;

        // Установка размеров canvas
        function resizeCanvas() {
            canvas.width = canvas.clientWidth;
            canvas.height = canvas.clientHeight;
            
            // Если игра активна, сбросим позицию птицы
            if (gameActive) {
                bird.y = canvas.height / 2;
            }
        }

        // Инициализация игры
        function initGame() {
            // Скрыть меню, показать canvas
            gameMenu.style.display = 'none';
            gameCanvas.style.display = 'block';
            inGameInstructions.style.display = 'block';
            
            // Сбросить состояние игры
            bird = {
                x: 100,
                y: canvas.height / 2,
                velocity: 0,
                color: '#FFCC00'
            };
            
            pipes = [];
            score = 0;
            scoreDisplay.textContent = '0';
            gameOverScreen.style.display = 'none';
            
            // Установить размеры canvas
            resizeCanvas();
            
            // Запустить игровой цикл
            gameActive = true;
            lastPipeTime = Date.now();
            
            if (gameLoopId) {
                cancelAnimationFrame(gameLoopId);
            }
            
            if (pipeInterval) {
                clearInterval(pipeInterval);
            }
            
            // Генерация труб каждые 1.5 секунды
            pipeInterval = setInterval(addPipe, PIPE_FREQUENCY);
            
            // Запуск игрового цикла
            gameLoop();
        }

        // Добавление новой трубы
        function addPipe() {
            if (!gameActive) return;
            
            const pipeGapPosition = Math.random() * (canvas.height - GROUND_HEIGHT - PIPE_GAP - 100) + 50;
            
            pipes.push({
                x: canvas.width,
                topHeight: pipeGapPosition,
                bottomY: pipeGapPosition + PIPE_GAP,
                width: 70,
                passed: false,
                color: '#2ECC71'
            });
        }

        // Прыжок птицы
        function flap() {
            if (!gameActive) return;
            
            bird.velocity = FLAP_FORCE;
            
            // Анимация прыжка
            bird.color = '#FFDD33';
            setTimeout(() => {
                bird.color = '#FFCC00';
            }, 100);
        }

        // Обновление состояния игры
        function update() {
            if (!gameActive) return;
            
            // Применение гравитации
            bird.velocity += GRAVITY;
            bird.y += bird.velocity;
            
            // Проверка столкновения с землей и потолком
            if (bird.y + BIRD_SIZE / 2 >= canvas.height - GROUND_HEIGHT || bird.y - BIRD_SIZE / 2 <= 0) {
                endGame();
                return;
            }
            
            // Обновление положения труб
            for (let i = pipes.length - 1; i >= 0; i--) {
                pipes[i].x -= PIPE_SPEED;
                
                // Проверка столкновения с трубой
                if (
                    bird.x + BIRD_SIZE / 2 > pipes[i].x &&
                    bird.x - BIRD_SIZE / 2 < pipes[i].x + pipes[i].width &&
                    (bird.y - BIRD_SIZE / 2 < pipes[i].topHeight || bird.y + BIRD_SIZE / 2 > pipes[i].bottomY)
                ) {
                    endGame();
                    return;
                }
                
                // Увеличение счета при прохождении трубы
                if (!pipes[i].passed && bird.x > pipes[i].x + pipes[i].width) {
                    pipes[i].passed = true;
                    score++;
                    scoreDisplay.textContent = score;
                    
                    // Анимация счета
                    scoreDisplay.style.transform = 'scale(1.2)';
                    setTimeout(() => {
                        scoreDisplay.style.transform = 'scale(1)';
                    }, 200);
                }
                
                // Удаление труб, которые ушли за экран
                if (pipes[i].x + pipes[i].width < 0) {
                    pipes.splice(i, 1);
                }
            }
        }

        // Отрисовка игры
        function draw() {
            // Очистка canvas
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            
            // Отрисовка неба
            const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
            gradient.addColorStop(0, '#70c5ce');
            gradient.addColorStop(1, '#8be2eb');
            ctx.fillStyle = gradient;
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            
            // Отрисовка облаков (фон)
            ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
            for (let i = 0; i < 3; i++) {
                const cloudX = (canvas.width * 0.2 * i + Date.now() * 0.01) % (canvas.width + 200) - 100;
                const cloudY = 50 + i * 40;
                drawCloud(cloudX, cloudY, 40 + i * 10);
            }
            
            // Отрисовка труб
            pipes.forEach(pipe => {
                // Верхняя труба
                ctx.fillStyle = pipe.color;
                ctx.fillRect(pipe.x, 0, pipe.width, pipe.topHeight);
                
                // Нижняя труба
                ctx.fillRect(pipe.x, pipe.bottomY, pipe.width, canvas.height - pipe.bottomY);
                
                // Добавление деталей к трубам
                ctx.fillStyle = '#27AE60';
                ctx.fillRect(pipe.x - 5, pipe.topHeight - 20, pipe.width + 10, 20);
                ctx.fillRect(pipe.x - 5, pipe.bottomY, pipe.width + 10, 20);
            });
            
            // Отрисовка птицы
            ctx.save();
            ctx.translate(bird.x, bird.y);
            
            // Наклон птицы в зависимости от скорости
            const rotation = Math.max(-0.5, Math.min(0.5, bird.velocity * 0.05));
            ctx.rotate(rotation);
            
            // Тело птицы
            ctx.fillStyle = bird.color;
            ctx.beginPath();
            ctx.ellipse(0, 0, BIRD_SIZE / 2, BIRD_SIZE / 1.8, 0, 0, Math.PI * 2);
            ctx.fill();
            
            // Глаз птицы
            ctx.fillStyle = 'white';
            ctx.beginPath();
            ctx.arc(BIRD_SIZE / 4, -BIRD_SIZE / 6, BIRD_SIZE / 6, 0, Math.PI * 2);
            ctx.fill();
            
            ctx.fillStyle = 'black';
            ctx.beginPath();
            ctx.arc(BIRD_SIZE / 4 + 2, -BIRD_SIZE / 6, BIRD_SIZE / 10, 0, Math.PI * 2);
            ctx.fill();
            
            // Клюв птицы
            ctx.fillStyle = '#FF6600';
            ctx.beginPath();
            ctx.moveTo(BIRD_SIZE / 2, 0);
            ctx.lineTo(BIRD_SIZE / 1.2, 0);
            ctx.lineTo(BIRD_SIZE / 2, BIRD_SIZE / 6);
            ctx.closePath();
            ctx.fill();
            
            ctx.restore();
            
            // Отрисовка земли
            ctx.fillStyle = '#D35400';
            ctx.fillRect(0, canvas.height - GROUND_HEIGHT, canvas.width, GROUND_HEIGHT);
            
            // Трава на земле
            ctx.fillStyle = '#27AE60';
            ctx.fillRect(0, canvas.height - GROUND_HEIGHT, canvas.width, 15);
            
            // Детали на земле
            ctx.fillStyle = '#BA4A00';
            for (let i = 0; i < canvas.width; i += 40) {
                ctx.fillRect(i, canvas.height - GROUND_HEIGHT, 20, 10);
            }
        }

        // Отрисовка облака
        function drawCloud(x, y, size) {
            ctx.beginPath();
            ctx.arc(x, y, size * 0.5, 0, Math.PI * 2);
            ctx.arc(x + size * 0.4, y - size * 0.2, size * 0.4, 0, Math.PI * 2);
            ctx.arc(x + size * 0.4, y + size * 0.2, size * 0.4, 0, Math.PI * 2);
            ctx.arc(x + size * 0.8, y, size * 0.5, 0, Math.PI * 2);
            ctx.fill();
        }

        // Игровой цикл
        function gameLoop() {
            if (!gameActive) return;
            
            update();
            draw();
            
            gameLoopId = requestAnimationFrame(gameLoop);
        }

        // Конец игры
        function endGame() {
            gameActive = false;
            
            // Остановка генерации труб
            if (pipeInterval) {
                clearInterval(pipeInterval);
            }
            
            // Показать экран окончания игры
            finalScore.textContent = score;
            gameOverScreen.style.display = 'flex';
            
            // Анимация окончания игры
            gameOverScreen.classList.add('fade-in');
        }

        // Перезапуск игры
        function restartGame() {
            gameOverScreen.style.display = 'none';
            initGame();
        }

        // Выход из игры (возврат в меню)
        function exitGame() {
            gameActive = false;
            
            // Остановка игрового цикла
            if (gameLoopId) {
                cancelAnimationFrame(gameLoopId);
            }
            
            // Остановка генерации труб
            if (pipeInterval) {
                clearInterval(pipeInterval);
            }
            
            // Скрыть canvas, показать меню
            gameCanvas.style.display = 'none';
            gameMenu.style.display = 'block';
            gameOverScreen.style.display = 'none';
            inGameInstructions.style.display = 'none';
            
            // Анимация появления меню
            gameMenu.classList.add('fade-in');
        }

        // Обработчики событий
        playBtn.addEventListener('click', initGame);
        restartBtn.addEventListener('click', restartGame);
        exitBtn.addEventListener('click', exitGame);

        // Управление игрой
        document.addEventListener('keydown', (e) => {
            if (e.code === 'Space' && gameActive) {
                e.preventDefault();
                flap();
            }
            
            // Пауза при нажатии Escape
            if (e.code === 'Escape' && gameActive) {
                gameActive = false;
                setTimeout(() => {
                    if (confirm('Игра на паузе. Продолжить?')) {
                        gameActive = true;
                        gameLoop();
                    }
                }, 100);
            }
        });

        canvas.addEventListener('click', () => {
            if (gameActive) {
                flap();
            }
        });

        canvas.addEventListener('touchstart', (e) => {
            if (gameActive) {
                e.preventDefault();
                flap();
            }
        });

        // Обработка изменения размера окна
        window.addEventListener('resize', resizeCanvas);

        // Инициализация при загрузке
        window.addEventListener('load', () => {
            resizeCanvas();
            
            // Анимация появления меню
            setTimeout(() => {
                gameMenu.classList.add('fade-in');
            }, 100);
        });

        // Демонстрация игры в меню
        function demoAnimation() {
            const demoBird = document.querySelector('.bird-icon i');
            let angle = 0;
            
            setInterval(() => {
                angle += 5;
                demoBird.style.transform = `rotate(${Math.sin(angle * 0.01) * 20}deg) translateY(${Math.sin(angle * 0.05) * 10}px)`;
            }, 50);
        }

        // Запуск демо-анимации
        demoAnimation();