document.addEventListener('DOMContentLoaded', () => {
    const canvas = document.getElementById('gameCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const bgBlack = '#000000';
    const apexOrange = '#FF6600';
    const electricRed = '#FF0033';

    let score = 0;
    let frames = 0;
    let gameOver = false;
    let gameOverReason = '';
    let startScreen = true;
    let whiteFlashFrame = -1;
    
    let items = [];


    let baseFallSpeed = 2; 
    const maxSpeed = 8; 
    let spawnRate = 80;


    const healthIcons = ['🥩', '🥦', '🥑'];
    const junkIcons = ['🍩', '🍕', '🥤'];

    const player = {
        x: canvas.width / 2,
        y: canvas.height - 50,
        width: 50,
        height: 60
    };

    function updateMousePos(e) {
        const rect = canvas.getBoundingClientRect();
        player.x = (e.clientX || e.touches[0].clientX) - rect.left;
        
        if (player.x < 35) player.x = 35;
        if (player.x > canvas.width - 35) player.x = canvas.width - 35;
    }
    
    canvas.addEventListener('mousemove', updateMousePos);
    canvas.addEventListener('touchmove', (e) => { e.preventDefault(); updateMousePos(e); }, {passive: false});

    canvas.addEventListener('click', () => {
        if (startScreen || gameOver) initGame();
    });

    class Item {
        constructor(type) {
            this.type = type; 
            this.icon = type === 'health' 
                ? healthIcons[Math.floor(Math.random() * healthIcons.length)] 
                : junkIcons[Math.floor(Math.random() * junkIcons.length)];
            this.size = 20; 
            this.x = Math.random() * (canvas.width - 80) + 40; 
            this.y = -50;
            this.speed = baseFallSpeed;
        }

        draw() {
            ctx.save();
            ctx.font = '30px sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';

            if (this.type === 'health') {
                ctx.shadowBlur = 10;
                ctx.shadowColor = '#FFFFFF';
                ctx.fillStyle = 'rgba(255, 102, 0, 0.5)';
                ctx.beginPath();
                ctx.arc(this.x, this.y, 20, 0, Math.PI*2);
                ctx.fill();
                
                ctx.fillText(this.icon, this.x, this.y);
            } else {
                ctx.shadowBlur = 10;
                ctx.shadowColor = electricRed;
                
                let gx = (Math.random() > 0.6) ? (Math.random() * 6 - 3) : 0;
                let gy = (Math.random() > 0.6) ? (Math.random() * 6 - 3) : 0;
                
                ctx.fillStyle = 'rgba(255, 0, 51, 0.3)';
                ctx.beginPath();
                ctx.arc(this.x + gx, this.y + gy, 20, 0, Math.PI*2);
                ctx.fill();
                
                ctx.fillText(this.icon, this.x + gx, this.y + gy);
            }
            ctx.restore();
        }

        update() {
            this.speed = baseFallSpeed + (Math.random() * 0.4); 
            this.y += this.speed;
        }
    }

    function drawPlayer() {
        ctx.fillStyle = '#FFFFFF'; 
        
        ctx.beginPath();
        ctx.arc(player.x, player.y - 35, 15, 0, Math.PI*2);
        ctx.fill();
        
        ctx.beginPath();
        ctx.moveTo(player.x - 30, player.y - 10); 
        ctx.lineTo(player.x + 30, player.y - 10); 
        ctx.lineTo(player.x + 15, player.y + 20); 
        ctx.lineTo(player.x - 15, player.y + 20); 
        ctx.fill();

        ctx.lineWidth = 10;
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        
        ctx.beginPath();
        ctx.moveTo(player.x - 25, player.y - 5);
        ctx.lineTo(player.x - 40, player.y + 5);
        ctx.lineTo(player.x - 35, player.y - 15);
        
        ctx.moveTo(player.x + 25, player.y - 5);
        ctx.lineTo(player.x + 40, player.y + 5);
        ctx.lineTo(player.x + 35, player.y - 15);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(player.x - 10, player.y + 15);
        ctx.lineTo(player.x - 18, player.y + 40);
        ctx.moveTo(player.x + 10, player.y + 15);
        ctx.lineTo(player.x + 18, player.y + 40);
        ctx.stroke();
    }

    function initGame() {
        score = 0;
        frames = 0;
        baseFallSpeed = 2.0;
        spawnRate = 80;
        items = [];
        gameOver = false;
        gameOverReason = '';
        startScreen = false;
        whiteFlashFrame = -1;
        loop();
    }

    function drawUI() {
        if (startScreen) {
            ctx.fillStyle = 'rgba(0,0,0,0.85)';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.fillStyle = apexOrange;
            ctx.font = 'bold 45px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('APEX FUEL', canvas.width / 2, canvas.height / 2 - 20);
            ctx.fillStyle = '#FFFFFF';
            ctx.font = '20px sans-serif';
            ctx.fillText('CLICK TO START', canvas.width / 2, canvas.height / 2 + 30);
            ctx.textAlign = 'left';
        } else {
            ctx.fillStyle = '#E0E0E0';
            ctx.font = '24px Orbitron, sans-serif';
            ctx.fillText(`SCORE: ${score}`, 20, 40);
        }

        if (gameOver) {
            ctx.fillStyle = 'rgba(0,0,0,0.85)';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            
            ctx.fillStyle = electricRed;
            ctx.textAlign = 'center';
            
            ctx.font = 'bold 32px sans-serif';
            ctx.fillText(gameOverReason.toUpperCase(), canvas.width / 2 + (Math.random()*4-2), canvas.height / 2 - 20 + (Math.random()*4-2));
            ctx.fillStyle = '#FFFFFF';
            ctx.fillText(gameOverReason.toUpperCase(), canvas.width / 2, canvas.height / 2 - 20);
            
            ctx.fillStyle = '#E0E0E0';
            ctx.font = '24px sans-serif';
            ctx.fillText(`FINAL SCORE: ${score}`, canvas.width / 2, canvas.height / 2 + 30);
            ctx.font = '20px sans-serif';
            ctx.fillText('Click to Restart', canvas.width / 2, canvas.height / 2 + 70);
            ctx.textAlign = 'left';
        }
    }

    function checkCollisions(item, i) {
        let dx = player.x - item.x;
        let dy = (player.y - 15) - item.y; 
        let distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < 35 + 20) { 
            if (item.type === 'health') {
                score += 10;
                whiteFlashFrame = frames; 
                
                baseFallSpeed += (10 * 0.005); 
                if (baseFallSpeed > maxSpeed) {
                    baseFallSpeed = maxSpeed;
                }
                
                if (spawnRate > 15) {
                    spawnRate -= 0.5; 
                }
                
                items.splice(i, 1);
                return true;
            } else {
                gameOver = true;
                gameOverReason = 'Stop eating junk foods!';
                ctx.translate((Math.random() - 0.5) * 30, (Math.random() - 0.5) * 30);
                return true;
            }
        }
        return false;
    }

    function loop() {
        if (gameOver) {
            drawUI();
            return; 
        }

        ctx.save();
        
        if (frames === whiteFlashFrame) {
            ctx.fillStyle = '#FFFFFF';
        } else {
            ctx.fillStyle = bgBlack;
        }
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        if (frames % Math.max(15, Math.floor(spawnRate)) === 0) {
            let isHealth = Math.random() < 0.70;
            items.push(new Item(isHealth ? 'health' : 'junk'));
        }

        for (let i = 0; i < items.length; i++) {
            let item = items[i];
            item.update();
            item.draw();

            if (checkCollisions(item, i)) {
                i--;
                continue;
            }


            if (item.y > canvas.height + 50) {
                if (item.type === 'health') {
                    gameOver = true;
                    gameOverReason = 'Do not waste healthy food!';
                    ctx.translate((Math.random() - 0.5) * 30, (Math.random() - 0.5) * 30);
                } else {
                    items.splice(i, 1);
                    i--;
                }
            }
        }

        drawPlayer();
        ctx.restore();
        drawUI();

        frames++;
        requestAnimationFrame(loop);
    }

    ctx.fillStyle = bgBlack;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    drawPlayer();
    drawUI();
});
