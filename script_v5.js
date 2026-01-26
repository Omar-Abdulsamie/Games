const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const gameContainer = document.querySelector('.game-container');

const playerScoreEl = document.getElementById('playerScore');
const aiScoreEl = document.getElementById('aiScore');
const scoreboard = document.getElementById('scoreboard');
const coinCountEl = document.getElementById('coinCount');

// Menus
const mainMenu = document.getElementById('mainMenu');
const pauseMenu = document.getElementById('pauseMenu');
const shopMenu = document.getElementById('shopMenu');
const shopContent = document.getElementById('shopContent');

// Buttons / Inputs
const startBtn = document.getElementById('startBtn');
const trainBtn = document.getElementById('trainBtn');
const resumeBtn = document.getElementById('resumeBtn');
const quitBtn = document.getElementById('quitBtn');
const pauseBtn = document.getElementById('pauseBtn');
const saveBtn = document.getElementById('saveBtn');
const shopBtn = document.getElementById('shopBtn');
const closeShopBtn = document.getElementById('closeShopBtn');
const volumeSlider = document.getElementById('volumeSlider');
const diffBtns = document.querySelectorAll('.diff-btn');
const tabBtns = document.querySelectorAll('.tab-btn');

// --- SOUND MANAGER ---
class SoundManager {
    constructor() {
        this.ctx = new (window.AudioContext || window.webkitAudioContext)();
        this.masterVolume = 0.3;
        this.isReady = false;

        // Auto-resume on interaction
        ['click', 'keydown', 'touchstart'].forEach(e => {
            window.addEventListener(e, () => {
                if (this.ctx.state === 'suspended') this.ctx.resume();
            }, { once: true });
        });
    }

    setVolume(val) {
        this.masterVolume = parseFloat(val);
        if (this.ctx.state === 'suspended') this.ctx.resume();
    }

    playTone(freq, type, duration) {
        if (this.masterVolume <= 0) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
        gain.gain.setValueAtTime(this.masterVolume, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + duration);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start();
        osc.stop(this.ctx.currentTime + duration);
    }

    playHit() { this.playTone(400, 'square', 0.1); }
    playWall() { this.playTone(200, 'sine', 0.1); }
    playScore() { this.playTone(600, 'triangle', 0.3); }
    playWin() {
        this.playTone(400, 'sine', 0.1);
        setTimeout(() => this.playTone(600, 'sine', 0.1), 150);
        setTimeout(() => this.playTone(800, 'sine', 0.4), 300);
    }
}
const audio = new SoundManager();

// --- BIG DATA: SKINS & BGS ---
const BALL_SKINS = [
    { id: 'default', name: 'Classic', color: '#fff', price: 0, glow: '#fff', bonus: 0 },
    { id: 'neon_green', name: 'Toxic', color: '#39ff14', price: 50, glow: '#39ff14', bonus: 5 },
    { id: 'fire', name: 'Inferno', color: '#ff4500', price: 100, glow: '#ff4500', bonus: 10 },
    { id: 'void', name: 'Void', color: '#9400d3', price: 150, glow: '#9400d3', bonus: 15 },
    { id: 'gold', name: 'Midas', color: '#ffd700', price: 300, glow: '#ffd700', bonus: 25 },
    { id: 'ice', name: 'Frost', color: '#0ff', price: 75, glow: '#0ff', bonus: 8 },
    { id: 'ruby', name: 'Ruby', color: '#e0115f', price: 120, glow: '#e0115f', bonus: 12 },
    { id: 'plasma', name: 'Plasma', color: '#cc00ff', price: 200, glow: '#cc00ff', bonus: 20 },
    { id: 'sun', name: 'Solar', color: '#ffcc00', price: 250, glow: '#ffcc00', bonus: 22 },
    { id: 'ghost', name: 'Ghost', color: 'rgba(255,255,255,0.5)', price: 300, glow: '#fff', bonus: 30 },
    { id: 'emerald', name: 'Emerald', color: '#50c878', price: 130, glow: '#50c878', bonus: 12 },
    { id: 'sapphire', name: 'Sapphire', color: '#0f52ba', price: 140, glow: '#0f52ba', bonus: 14 },
    { id: 'amethyst', name: 'Amethyst', color: '#9966cc', price: 160, glow: '#9966cc', bonus: 16 },
    { id: 'topaz', name: 'Topaz', color: '#ffc87c', price: 110, glow: '#ffc87c', bonus: 11 },
    { id: 'pearl', name: 'Pearl', color: '#eae0c8', price: 220, glow: '#eae0c8', bonus: 18 },
    { id: 'obsidian', name: 'Obsidian', color: '#444', price: 400, glow: '#000', bonus: 40 },
    { id: 'blood', name: 'Crimson', color: '#dc143c', price: 180, glow: '#dc143c', bonus: 15 },
    { id: 'cyan', name: 'Cyanure', color: '#00ffff', price: 90, glow: '#00ffff', bonus: 9 },
    { id: 'lime', name: 'Acid', color: '#bfff00', price: 60, glow: '#bfff00', bonus: 6 },
    { id: 'magma', name: 'Magma', color: '#ff8c00', price: 350, glow: '#ff8c00', bonus: 35 }
];

const BG_SKINS = [
    { id: 'default', name: 'Grid', cssClass: 'bg-default', price: 0 },
    { id: 'stars', name: 'Space', cssClass: 'bg-stars', price: 100 },
    { id: 'retro', name: 'Retro', cssClass: 'bg-retro', price: 200 },
    { id: 'matrix', name: 'Matrix', cssClass: 'bg-matrix', price: 500 },
    { id: 'ocean', name: 'Ocean', cssClass: 'bg-ocean', price: 150 },
    { id: 'sunset', name: 'Sunset', cssClass: 'bg-sunset', price: 150 },
    { id: 'lava', name: 'Lava', cssClass: 'bg-lava', price: 250 },
    { id: 'forest', name: 'Forest', cssClass: 'bg-forest', price: 120 },
    { id: 'hex', name: 'Hexagon', cssClass: 'bg-hex', price: 300 },
    { id: 'circuit', name: 'PCB', cssClass: 'bg-circuit', price: 350 },
    { id: 'plasma', name: 'Nebula', cssClass: 'bg-plasma', price: 400 },
    { id: 'snow', name: 'Blizzard', cssClass: 'bg-snow', price: 200 },
    { id: 'desert', name: 'Dune', cssClass: 'bg-desert', price: 180 },
    { id: 'rain', name: 'City Rain', cssClass: 'bg-rain', price: 220 },
    { id: 'carbon', name: 'Carbon', cssClass: 'bg-carbon', price: 300 }
];

const LOGIN_SKINS = [
    { id: 'classic', name: 'Classic', cssClass: 'login-classic', price: 0 },
    { id: 'gold', name: 'Luxury Gold', cssClass: 'login-gold', price: 1000 },
    { id: 'cyber', name: 'Cyberpunk', cssClass: 'login-cyber', price: 500 },
    { id: 'fire', name: 'Inferno', cssClass: 'login-fire', price: 750 },
    { id: 'ice', name: 'Frozen', cssClass: 'login-ice', price: 750 }
];

const DIFFICULTY = {
    easy: { speed: 3, reward: 15, winScore: 10 },
    medium: { speed: 5, reward: 20, winScore: 7 },
    hard: { speed: 9, reward: 30, winScore: 5 },
    training: { speed: 3, reward: 0, winScore: 999999 } // Infinite
};

let userData = {
    coins: 0,
    ownedSkins: ['default'], selectedSkin: 'default',
    ownedBgs: ['default'], selectedBg: 'default',
    ownedLogins: ['classic'], selectedLogin: 'classic'
};
let currentShopTab = 'balls';

// --- DATA LOGIC ---
function loadData() {
    try {
        const saved = localStorage.getItem('pongData_v5');
        if (saved) {
            const parsed = JSON.parse(saved);
            userData = { ...userData, ...parsed };
            // Defaults integrity
            if (!userData.ownedSkins) userData.ownedSkins = ['default'];
            if (!userData.ownedBgs) userData.ownedBgs = ['default'];
            if (!userData.ownedLogins) userData.ownedLogins = ['classic'];
        }
    } catch (e) { console.error(e); }

    updateCoinDisplay();
    applyBackground();
    applyLoginTheme();
}

function saveData() {
    try {
        localStorage.setItem('pongData_v5', JSON.stringify(userData));
        console.log("Game Saved");
        // flash save button
        saveBtn.style.color = '#0f0';
        setTimeout(() => saveBtn.style.color = '', 500);
    } catch (e) { alert("Save failed!"); }
    updateCoinDisplay();
}

function updateCoinDisplay() { coinCountEl.textContent = userData.coins; }
function applyBackground() {
    const bg = BG_SKINS.find(b => b.id === userData.selectedBg) || BG_SKINS[0];
    gameContainer.className = `game-container ${bg.cssClass}`;
}
function applyLoginTheme() {
    const theme = LOGIN_SKINS.find(l => l.id === userData.selectedLogin) || LOGIN_SKINS[0];
    document.body.className = theme.cssClass;
}
function getSelectedBall() { return BALL_SKINS.find(s => s.id === userData.selectedSkin) || BALL_SKINS[0]; }
function addCoins(amount) { userData.coins = (userData.coins || 0) + amount; saveData(); }

// --- GAME STATE ---
const STATE = { MENU: 'MENU', PLAYING: 'PLAYING', PAUSED: 'PAUSED' };
let currentState = STATE.MENU;
let currentDifficulty = 'medium';
let animationId;
let gameMode = 'normal'; // 'normal' or 'training'

function resize() { canvas.width = 800; canvas.height = 500; }
resize();

const PADDLE_WIDTH = 10, PADDLE_HEIGHT = 100, BALL_RADIUS = 8;
const player = { x: 0, y: 0, width: PADDLE_WIDTH, height: PADDLE_HEIGHT, color: '#0ff', score: 0 };
const ai = { x: 0, y: 0, width: PADDLE_WIDTH, height: PADDLE_HEIGHT, color: '#f0f', score: 0, speed: 5 };
const ball = { x: 0, y: 0, radius: BALL_RADIUS, speed: 7, dx: 5, dy: 5, color: '#fff' };

function initGame() {
    player.score = 0; ai.score = 0;
    playerScoreEl.textContent = 0; aiScoreEl.textContent = 0;
    player.x = 20; player.y = canvas.height / 2 - PADDLE_HEIGHT / 2;
    ai.x = canvas.width - 20 - PADDLE_WIDTH; ai.y = canvas.height / 2 - PADDLE_HEIGHT / 2;

    // Logic for mode
    if (gameMode === 'training') {
        currentDifficulty = 'training';
        scoreboard.classList.add('hidden'); // Hide score in training? Or just show rally?
        // Let's Keep score visible as counter but no win
        aiScoreEl.style.display = 'none'; // Hide AI score in training to focus on rally
    } else {
        scoreboard.classList.remove('hidden');
        aiScoreEl.style.display = 'block';
    }

    ai.speed = DIFFICULTY[currentDifficulty].speed;
    const skin = getSelectedBall();
    ball.color = skin ? skin.color : '#fff'; // Safety fallback
    resetBall();
}

function resetBall(direction) {
    ball.x = canvas.width / 2; ball.y = canvas.height / 2;
    const dirX = direction ? direction : (Math.random() > 0.5 ? 1 : -1);
    ball.speed = 7;
    ball.dx = dirX * ball.speed;
    ball.dy = (Math.random() > 0.5 ? 1 : -1) * ball.speed;
}

// Loop
let lastTime = 0;
function loop(timestamp) {
    if (currentState === STATE.PLAYING) {
        if (!lastTime) lastTime = timestamp;
        let dt = (timestamp - lastTime) / 1000;
        lastTime = timestamp;
        update(dt);
        draw();
        animationId = requestAnimationFrame(loop);
    } else if (currentState === STATE.PAUSED) {
        lastTime = 0;
        draw();
        animationId = requestAnimationFrame(loop);
    } else {
        lastTime = 0;
        cancelAnimationFrame(animationId);
    }
}

function update(dt) {
    if (dt > 0.1) dt = 0.1;

    ball.x += ball.dx * dt * 60;
    ball.y += ball.dy * dt * 60;

    // Safety
    if (isNaN(ball.x) || ball.y < -500 || ball.y > canvas.height + 500) { resetBall(); return; }

    // Walls
    if (ball.y < ball.radius) { ball.y = ball.radius; ball.dy *= -1; audio.playWall(); }
    if (ball.y > canvas.height - ball.radius) { ball.y = canvas.height - ball.radius; ball.dy *= -1; audio.playWall(); }

    // AI
    const aiCenter = ai.y + ai.height / 2;
    const step = ai.speed * dt * 60;
    if (aiCenter < ball.y - 35) ai.y += step; else if (aiCenter > ball.y + 35) ai.y -= step;
    if (ai.y < 0) ai.y = 0; if (ai.y + ai.height > canvas.height) ai.y = canvas.height - ai.height;

    // Collision
    let pad = (ball.x < canvas.width / 2) ? player : ai;
    if (collision(ball, pad)) {
        const movingIn = (ball.x < canvas.width / 2 && ball.dx < 0) || (ball.x > canvas.width / 2 && ball.dx > 0);
        if (movingIn) {
            ball.dx *= -1; audio.playHit();
            if (Math.abs(ball.dx) < 22) { ball.dx *= 1.05; ball.dy *= 1.05; }
            let hit = (ball.y - (pad.y + pad.height / 2)) / (pad.height / 2);
            let angle = (Math.PI / 4) * Math.max(Math.min(hit, 1), -1);
            let speed = Math.sqrt(ball.dx * ball.dx + ball.dy * ball.dy);
            let dir = (ball.x < canvas.width / 2) ? 1 : -1;
            ball.dx = dir * speed * Math.cos(angle);
            ball.dy = speed * Math.sin(angle);
        }
    }

    // Score
    if (ball.x < -ball.radius) {
        if (gameMode === 'training') {
            // In training, just reset, no consequences
            player.score = 0; // Reset rally
            playerScoreEl.textContent = player.score;
            resetBall(1);
        } else {
            ai.score++; aiScoreEl.textContent = ai.score;
            audio.playScore();
            if (!checkWin()) resetBall(-1);
        }
    } else if (ball.x > canvas.width + ball.radius) {
        player.score++; playerScoreEl.textContent = player.score;
        audio.playScore();
        if (!checkWin()) resetBall(1);
    }
}

function checkWin() {
    if (gameMode === 'training') return false; // Never win in training

    const winScore = DIFFICULTY[currentDifficulty].winScore;

    if (player.score >= winScore) {
        audio.playWin();
        const diffReward = DIFFICULTY[currentDifficulty].reward;
        const skinBonus = getSelectedBall().bonus;
        const totalReward = diffReward + skinBonus;
        addCoins(totalReward);
        requestAnimationFrame(() => {
            alert(`YOU WIN!\n\nDifficulty Reward: ${diffReward}\nSkin Bonus: ${skinBonus}\nTOTAL: ${totalReward} Coins`);
            quitToMenu();
        });
        return true;
    } else if (ai.score >= winScore) {
        audio.playScore();
        requestAnimationFrame(() => { alert("GAME OVER"); quitToMenu(); });
        return true;
    }
    return false;
}

function collision(b, p) {
    return b.x + b.radius > p.x && b.x - b.radius < p.x + p.width && b.y + b.radius > p.y && b.y - b.radius < p.y + p.height;
}

// --- SHOP UI ---
function renderShopTiers() {
    shopContent.innerHTML = '';
    if (currentShopTab === 'balls') renderBallShop();
    else if (currentShopTab === 'backgrounds') renderBgShop();
    else if (currentShopTab === 'screens') renderLoginShop();
}

function renderBallShop() {
    BALL_SKINS.forEach(skin => {
        const owned = userData.ownedSkins.includes(skin.id);
        const selected = userData.selectedSkin === skin.id;
        const card = document.createElement('div');
        card.className = `shop-card ${selected ? 'selected' : ''}`;
        card.innerHTML = `
            <div class="item-preview" style="background:${skin.color}; box-shadow:0 0 15px ${skin.glow}"></div>
            <div class="item-name">${skin.name}</div>
            <div class="item-bonus">+${skin.bonus} Coins</div>
            <div class="item-price">${owned ? (selected ? 'EQUIPPED' : 'OWNED') : skin.price + ' 🪙'}</div>
            ${!owned ? `<button class="btn-buy" onclick="buyItem('ball', '${skin.id}')">BUY</button>` : ''}
        `;
        if (owned && !selected) card.onclick = () => { userData.selectedSkin = skin.id; saveData(); renderShopTiers(); };
        shopContent.appendChild(card);
    });
}
function renderBgShop() {
    BG_SKINS.forEach(bg => {
        const owned = userData.ownedBgs.includes(bg.id);
        const selected = userData.selectedBg === bg.id;
        const card = document.createElement('div');
        card.className = `shop-card ${selected ? 'selected' : ''}`;
        card.innerHTML = `
            <div class="bg-preview ${bg.cssClass}"></div>
            <div class="item-name">${bg.name}</div>
            <div class="item-price">${owned ? (selected ? 'ACTIVE' : 'OWNED') : bg.price + ' 🪙'}</div>
            ${!owned ? `<button class="btn-buy" onclick="buyItem('bg', '${bg.id}')">BUY</button>` : ''}
        `;
        if (owned && !selected) card.onclick = () => { userData.selectedBg = bg.id; applyBackground(); saveData(); renderShopTiers(); };
        shopContent.appendChild(card);
    });
}
function renderLoginShop() {
    LOGIN_SKINS.forEach(item => {
        const owned = userData.ownedLogins.includes(item.id);
        const selected = userData.selectedLogin === item.id;
        const card = document.createElement('div');
        card.className = `shop-card ${selected ? 'selected' : ''}`;
        card.innerHTML = `
           <div class="item-name" style="margin-bottom:1rem">${item.name}</div>
           <div class="item-price">${owned ? (selected ? 'ACTIVE' : 'OWNED') : item.price + ' 🪙'}</div>
           ${!owned ? `<button class="btn-buy" onclick="buyItem('login', '${item.id}')">BUY</button>` : ''}
       `;
        if (owned && !selected) card.onclick = () => { userData.selectedLogin = item.id; applyLoginTheme(); saveData(); renderShopTiers(); };
        shopContent.appendChild(card);
    });
}

window.buyItem = (type, id) => {
    let price = 0;
    if (type === 'ball') price = BALL_SKINS.find(s => s.id === id).price;
    else if (type === 'bg') price = BG_SKINS.find(s => s.id === id).price;
    else price = LOGIN_SKINS.find(s => s.id === id).price;

    if (userData.coins >= price) {
        addCoins(-price);
        audio.playScore();
        if (type === 'ball') { userData.ownedSkins.push(id); userData.selectedSkin = id; }
        else if (type === 'bg') { userData.ownedBgs.push(id); userData.selectedBg = id; applyBackground(); }
        else { userData.ownedLogins.push(id); userData.selectedLogin = id; applyLoginTheme(); }
        saveData();
        renderShopTiers();
    } else {
        alert("Not enough coins!");
    }
};

// --- EVENTS ---
volumeSlider.oninput = (e) => audio.setVolume(e.target.value);
tabBtns.forEach(btn => {
    btn.onclick = () => {
        tabBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentShopTab = btn.dataset.tab;
        renderShopTiers();
    }
});
shopBtn.onclick = () => { mainMenu.classList.add('hidden'); shopMenu.classList.remove('hidden'); renderShopTiers(); };
closeShopBtn.onclick = () => { shopMenu.classList.add('hidden'); mainMenu.classList.remove('hidden'); };
saveBtn.onclick = () => saveData();

diffBtns.forEach(btn => {
    btn.onclick = () => {
        diffBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentDifficulty = btn.dataset.diff;
    };
});

window.onkeydown = e => {
    if (e.key === 'Escape') {
        if (currentState == STATE.PLAYING) { currentState = STATE.PAUSED; pauseMenu.classList.remove('hidden'); }
        else if (currentState == STATE.PAUSED) { currentState = STATE.PLAYING; pauseMenu.classList.add('hidden'); }
    }
};

startBtn.onclick = () => {
    gameMode = 'normal';
    currentState = STATE.PLAYING;
    mainMenu.classList.add('hidden');
    scoreboard.classList.remove('hidden');
    pauseBtn.classList.remove('hidden');
    audio.setVolume(volumeSlider.value);
    initGame();
    loop();
};

trainBtn.onclick = () => {
    gameMode = 'training';
    currentState = STATE.PLAYING;
    mainMenu.classList.add('hidden');
    scoreboard.classList.remove('hidden');
    pauseBtn.classList.remove('hidden');
    audio.setVolume(volumeSlider.value);
    initGame();
    loop();
};

pauseBtn.onclick = () => { currentState = STATE.PAUSED; pauseMenu.classList.remove('hidden'); };
resumeBtn.onclick = () => { currentState = STATE.PLAYING; pauseMenu.classList.add('hidden'); };
quitBtn.onclick = () => {
    currentState = STATE.MENU;
    pauseMenu.classList.add('hidden');
    scoreboard.classList.add('hidden');
    pauseBtn.classList.add('hidden');
    mainMenu.classList.remove('hidden');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
};

// Init
loadData();
alert("Update V5.0 Loaded Successfully!\n- 20 New Skins\n- Training Mode\n- Save Button");
