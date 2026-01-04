const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
const mCanvas = document.getElementById('minimap');
const mCtx = mCanvas.getContext('2d');
const flashImg = document.getElementById('map-flash');

let gameActive = false, level = 1, frameCount = 0;
let map = [];
let MAP_SIZE = 20;
let userLoc = "LINCOLN"; 

let screenShake = 0;
let walkBob = 0;
let activeGlitches = 0;

const player = { x: 2.5, y: 2.5, dir: 0, speed: 0.08, footstepTimer: 0 };
const monster = { x: 10, y: 10, speed: 0.04 };
const keys = {};

const locationPhrases = [
    `How is the weather in ${userLoc}?`, `Is it raining in ${userLoc} yet?`, `I can see the lights of ${userLoc}.`,
    `Do they know you're gone from ${userLoc}?`, `It’s so quiet in ${userLoc} tonight.`, `Are you lost in ${userLoc}?`,
    `I found you in ${userLoc}.`, `Why did you leave the safety of ${userLoc}?`, `${userLoc} is a long way back.`,
    `The streets of ${userLoc} are empty.`, `Are you cold, ${userLoc} resident?`, `I am watching ${userLoc} for you.`,
    `Is that your house in ${userLoc}?`, `The wind in ${userLoc} sounds like screaming.`, `Stop running through ${userLoc}.`,
    `I know every corner of ${userLoc}.`, `Do you miss the sun in ${userLoc}?`, `There is no exit to ${userLoc} here.`,
    `You smell like the air in ${userLoc}.`, `I'll follow you back to ${userLoc}.`, `Is the cellar in ${userLoc} locked?`,
    `Does anyone in ${userLoc} hear you?`, `I see your window in ${userLoc}.`, `It’s dark in ${userLoc} now.`,
    `I’m coming to ${userLoc} next.`, `Wait for me in ${userLoc}.`, `You can't hide in ${userLoc}.`,
    `Is the coffee warm in ${userLoc}?`, `The birds in ${userLoc} stopped singing.`, `I saw you walking in ${userLoc}.`,
    `Don't look behind you in ${userLoc}.`, `${userLoc} is mine now.`, `The ground in ${userLoc} is soft.`,
    `Did you lock the door in ${userLoc}?`, `I can hear your heart from ${userLoc}.`, `Are the police in ${userLoc} busy?`,
    `I like the trees in ${userLoc}.`, `Your neighbors in ${userLoc} are sleeping.`, `I am the shadow over ${userLoc}.`,
    `Is it 8:40 PM in ${userLoc}?`, `The clocks in ${userLoc} have stopped.`, `Welcome home to ${userLoc}.`,
    `I am the ghost of ${userLoc}.`, `Are you the only one left in ${userLoc}?`, `I’ll find you in the ${userLoc} fog.`,
    `The snow is falling in ${userLoc}.`, `I know your name in ${userLoc}.`, `Is the school in ${userLoc} empty?`,
    `I’m standing on your street in ${userLoc}.`, `I like the way ${userLoc} looks at night.`, `Don't go back to ${userLoc}.`,
    `I’ve been waiting in ${userLoc}.`, `The stars over ${userLoc} are gone.`, `Is the park in ${userLoc} lonely?`,
    `I can see your breath in ${userLoc}.`, `Are you scared of ${userLoc}?`, `I’ll meet you at the ${userLoc} border.`,
    `Is the bridge in ${userLoc} still there?`, `I’m under the streetlights of ${userLoc}.`, `Did you leave ${userLoc} alone?`,
    `I’m in the backseat in ${userLoc}.`, `Is the TV on in ${userLoc}?`, `I can smell the rain in ${userLoc}.`,
    `The dogs in ${userLoc} are barking at me.`, `I am the nightmare of ${userLoc}.`, `Your bed in ${userLoc} is cold.`,
    `I’m watching the horizon of ${userLoc}.`, `Is the mail here in ${userLoc}?`, `I found your keys in ${userLoc}.`,
    `Are you the king of ${userLoc}?`, `I’m hiding in the ${userLoc} woods.`, `The lights are flickering in ${userLoc}.`,
    `I’ve seen your face in ${userLoc}.`, `Is the water rising in ${userLoc}?`, `I’m the secret of ${userLoc}.`,
    `Do you feel the weight of ${userLoc}?`, `I’m the only friend you have in ${userLoc}.`, `Is it Sunday in ${userLoc}?`,
    `The church in ${userLoc} is closed.`, `I’m the whisper in ${userLoc}.`, `Did you hear that noise in ${userLoc}?`,
    `I’m the hunter of ${userLoc}.`, `Is the library in ${userLoc} quiet?`, `I’m the static in ${userLoc}.`,
    `Do you remember the summer in ${userLoc}?`, `I’m the chill in ${userLoc}.`, `Is the store in ${userLoc} open?`,
    `I’m the shadow in the ${userLoc} alley.`, `The map of ${userLoc} is bleeding.`, `I’m the end of ${userLoc}.`,
    `Is the garden in ${userLoc} dying?`, `I’m the silence of ${userLoc}.`, `Do you hear the bells of ${userLoc}?`,
    `I’m the visitor in ${userLoc}.`, `Is the moon red in ${userLoc}?`, `I’m the heartbeat of ${userLoc}.`,
    `The echoes of ${userLoc} are loud.`, `I’m the owner of ${userLoc}.`, `Is the path to ${userLoc} clear?`,
    `I’m right behind you in ${userLoc}.`
];

let audioCtx;
function initAudio() {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
}

function playTone(freq, type, dur, vol = 0.1) {
    if (!audioCtx) return;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    gain.gain.setValueAtTime(vol, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + dur);
}

function playBoom(dist) {
    if (!audioCtx || !gameActive) return;
    const volume = Math.min(0.8, 0.2 + (2 / dist)); 
    screenShake = Math.min(30, 40 / dist); 
    playTone(55, 'sine', 0.5, volume); // Proximity Boom
}

function flashGhostText() {
    if (!gameActive) return;
    activeGlitches++;
    const phrase = locationPhrases[Math.floor(Math.random() * locationPhrases.length)];
    const flashEl = document.createElement('div');
    flashEl.style.position = 'absolute';
    flashEl.style.color = '#f00';
    flashEl.style.fontWeight = 'bold';
    flashEl.style.fontSize = '1.6rem';
    flashEl.style.left = (Math.random() * 60 + 10) + "%";
    flashEl.style.top = (Math.random() * 60 + 10) + "%";
    flashEl.style.zIndex = "150";
    flashEl.style.textShadow = "0 0 10px #f00";
    flashEl.innerText = phrase;
    document.getElementById('game-wrap').appendChild(flashEl);
    
    playTone(1200, 'square', 0.04, 0.01);
    
    // Stays for 2 seconds
    setTimeout(() => {
        flashEl.remove();
        activeGlitches--;
    }, 2000); 
}

function triggerMacPopup() {
    navigator.geolocation.getCurrentPosition(async (pos) => {
        const lat = pos.coords.latitude;
        const lon = pos.coords.longitude;
        flashImg.src = `https://static-maps.yandex.ru/1.x/?ll=${lon},${lat}&z=17&l=sat&size=600,450`;
        try {
            const res = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json`);
            const data = await res.json();
            userLoc = (data.address.city || data.address.town || "LINCOLN").toUpperCase();
        } catch(e) { userLoc = "LINCOLN"; }
        document.getElementById('perm-btn').style.display = 'none';
        document.getElementById('start-btn').style.display = 'block';
    }, () => {
        userLoc = "LINCOLN";
        document.getElementById('perm-btn').style.display = 'none';
        document.getElementById('start-btn').style.display = 'block';
    });
}

function initGameSession() {
    initAudio();
    startGame(1);
}

function generateMap() {
    MAP_SIZE = 12 + (level * 2);
    map = Array(MAP_SIZE).fill().map(() => Array(MAP_SIZE).fill(1));
    for(let i=1; i<4; i++) for(let j=1; j<4; j++) map[i][j] = 0;
    let x = 2, y = 2, moves = 0;
    while(moves < MAP_SIZE * MAP_SIZE * 2) {
        let d = Math.floor(Math.random() * 4);
        if(d === 0 && x < MAP_SIZE - 2) x++;
        else if(d === 1 && x > 1) x--;
        else if(d === 2 && y < MAP_SIZE - 2) y++;
        else if(d === 3 && y > 1) y--;
        map[y][x] = 0; moves++;
    }
    map[y][x] = 2;
}

function startGame(l) {
    level = l;
    generateMap();
    player.x = 2.5; player.y = 2.5; player.dir = 0;
    monster.x = MAP_SIZE - 2.5; monster.y = MAP_SIZE - 2.5;
    
    // Level 5 Speed Constraint
    monster.speed = (level === 5) ? 0.055 : 0.04 + (level * 0.007);
    
    document.querySelectorAll('.overlay').forEach(el => el.style.display = 'none');
    document.getElementById('lvl').innerText = level;
    flashImg.style.display = 'none'; 
    gameActive = true;
    if (frameCount === 0) loop();
}

function loop() {
    if(!gameActive) { requestAnimationFrame(loop); return; }
    frameCount++;

    const dx = player.x - monster.x, dy = player.y - monster.y;
    const dist = Math.sqrt(dx*dx + dy*dy);
    let relA = Math.atan2(dy, dx) - player.dir;
    while(relA < -Math.PI) relA += Math.PI*2; while(relA > Math.PI) relA -= Math.PI*2;
    const isVisible = Math.abs(relA) < 0.7;

    // MONSTER AI
    if (level === 5) {
        if (!isVisible) { // Only moves when looking away
            monster.x += (dx / dist) * monster.speed;
            monster.y += (dy / dist) * monster.speed;
        }
    } else {
        monster.x += (dx / dist) * (level >= 6 ? monster.speed * 1.5 : monster.speed);
        monster.y += (dy / dist) * (level >= 6 ? monster.speed * 1.5 : monster.speed);
    }

    // BOOMS & SHAKE
    let boomTempo = Math.max(10, Math.floor(dist * 6));
    if (frameCount % boomTempo === 0) playBoom(dist);

    // WALKING SYSTEM
    const isMoving = (keys['w'] || keys['s'] || keys['a'] || keys['d']);
    if (isMoving) {
        player.footstepTimer++;
        walkBob = Math.sin(frameCount * 0.15) * 6; 
        if (player.footstepTimer % 18 === 0) playTone(60, 'sine', 0.2, 0.4); 
    } else { walkBob *= 0.85; }

    // GHOST FLICKER (LEVEL 6+)
    if (level >= 6 && activeGlitches < 1 && frameCount % 180 === 0 && dist < 12) {
        flashGhostText();
    }

    // GAME ENDS
    if(dist < 0.45) { 
        gameActive = false; 
        if (level >= 6) { // Satellite death reveal only after level 6
            flashImg.style.display = 'block';
            playTone(30, 'sawtooth', 1.0, 0.6);
            setTimeout(() => {
                flashImg.style.display = 'none';
                document.getElementById('death-screen').style.display = 'flex';
            }, 1000);
        } else {
            for(let i=0; i<20; i++) playTone(30 + Math.random()*100, 'sawtooth', 2.0, 0.5);
            document.getElementById('death-screen').style.display = 'flex';
        }
    }
    if(map[Math.floor(player.y)][Math.floor(player.x)] === 2) {
        gameActive = false;
        playTone(1000, 'sine', 0.2, 0.3);
        setTimeout(() => {
            playTone(1400, 'sine', 0.2, 0.3);
            document.getElementById('win-screen').style.display = 'flex';
        }, 120);
    }

    // MOVEMENT INPUT
    let nx = player.x, ny = player.y;
    if(keys['w']) { nx += Math.cos(player.dir) * player.speed; ny += Math.sin(player.dir) * player.speed; }
    if(keys['s']) { nx -= Math.cos(player.dir) * player.speed; ny -= Math.sin(player.dir) * player.speed; }
    if(map[Math.floor(ny)] && map[Math.floor(ny)][Math.floor(nx)] !== 1) { player.x = nx; player.y = ny; }
    if(keys['a']) player.dir -= 0.07;
    if(keys['d']) player.dir += 0.07;

    document.getElementById('m-dist').innerText = Math.max(0, Math.floor(100 - (dist * 10)));
    render();
    screenShake *= 0.9;
    requestAnimationFrame(loop);
}

function render() {
    const sX = (Math.random() - 0.5) * screenShake;
    const sY = (Math.random() - 0.5) * screenShake + walkBob;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#050000'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.translate(sX, sY);

    const rays = 120, fov = 1.0;
    for(let i=0; i<rays; i++) {
        let rAngle = (player.dir - fov/2) + (i/rays) * fov;
        let d = 0;
        while(d < 14) {
            d += 0.1;
            let tx = Math.floor(player.x + Math.cos(rAngle)*d);
            let ty = Math.floor(player.y + Math.sin(rAngle)*d);
            if(map[ty] && map[ty][tx] > 0) {
                let h = canvas.height / (d * Math.cos(rAngle - player.dir));
                let b = Math.max(0, 220 - d*18); 
                ctx.fillStyle = map[ty][tx] === 1 ? `rgb(${b}, 0, 0)` : '#0f0';
                ctx.fillRect(i*(canvas.width/rays), (canvas.height-h)/2, (canvas.width/rays)+1, h);
                break;
            }
        }
    }

    // Monster Sprite
    let dx = monster.x - player.x, dy = monster.y - player.y;
    let relA = Math.atan2(dy, dx) - player.dir;
    while(relA < -Math.PI) relA += Math.PI*2; while(relA > Math.PI) relA -= Math.PI*2;
    const dist = Math.sqrt(dx*dx + dy*dy);
    if(Math.abs(relA) < fov/1.2) {
        const sx = (0.5 * (1 + relA / (fov/2))) * canvas.width;
        const sh = (canvas.height / dist) * 1.5;
        ctx.fillStyle = "black";
        ctx.fillRect(sx - sh/4, (canvas.height/2) - sh/2, sh/2, sh);
        ctx.fillStyle = "#f00";
        ctx.fillRect(sx - sh/10, (canvas.height/2) - sh/4, 4, 4);
        ctx.fillRect(sx + sh/10, (canvas.height/2) - sh/4, 4, 4);
    }

    // Mini-map logic
    mCtx.fillStyle = '#000'; mCtx.fillRect(0,0,180,180);
    const s = 180/MAP_SIZE;
    for(let y=0; y<MAP_SIZE; y++) for(let x=0; x<MAP_SIZE; x++) {
        if(map[y][x]===1) { mCtx.fillStyle='#600'; mCtx.fillRect(x*s, y*s, s-1, s-1); }
        if(map[y][x]===2) { mCtx.fillStyle='#0f0'; mCtx.fillRect(x*s, y*s, s, s); }
    }
    mCtx.fillStyle='#fff'; mCtx.fillRect(player.x*s-2, player.y*s-2, 4,4);
}

function nextLevel() { level++; startGame(level); }
window.onkeydown = e => keys[e.key.toLowerCase()] = true;
window.onkeyup = e => keys[e.key.toLowerCase()] = false;
function resize() { canvas.width = window.innerWidth; canvas.height = window.innerHeight; }
window.onresize = resize; resize();