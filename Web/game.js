'use strict';
const W = 480, H = 690, LEFT = 15, RIGHT = 465, FLOOR = 677, LINE = 166, TOP = 96;
const SKIN_KEY = 'fruit-pop-game-skin';
const SWITCH_UNLOCK_KEY = 'fruit-pop-switch-unlocked';
let gameSkin = 'basic';
let switchUnlocked = false;
try {
  const savedSkin = localStorage.getItem(SKIN_KEY);
  switchUnlocked = localStorage.getItem(SWITCH_UNLOCK_KEY) === 'yes' || savedSkin === 'switch';
  if(savedSkin === 'switch'){
    gameSkin = 'switch';
    localStorage.setItem(SWITCH_UNLOCK_KEY,'yes');
  }
} catch {}
// Original Fruit Pop palette from the first build.
const CLASSIC_PALETTE = [
  ['#ff4160','#a92658'],
  ['#fb678e','#b72f69'],
  ['#b58aff','#693fbb'],
  ['#ffaf46','#d55631'],
  ['#ff784a','#b4374d'],
  ['#f04f6a','#a82d58'],
  ['#f2d585','#b1834c'],
  ['#ff9ab3','#d04e85'],
  ['#ffd65b','#c98329'],
  ['#a8dc77','#518c66'],
  ['#51c297','#226758'],
];
const fruit = FRUIT_CONFIG.map(({name, file, radius, bodyWidth, bodyCenterY, color}, level) => {
  const sprite = new Image();
  sprite.addEventListener('load', () => {
    if(gameSkin === 'switch' && fruit[next]?.sprite === sprite) updateHud();
  });
  const worriedSprite = new Image();
  const preview = document.createElement('canvas');
  preview.width = preview.height = 72;
  paintClassicFruit(preview.getContext('2d'),36,37,31,level,0);
  const basicIcon = preview.toDataURL();
  return {name, file, radius, bodyWidth, bodyCenterY, color, sprite, worriedSprite, basicIcon};
});
const game = document.querySelector('#game'), gfx = game.getContext('2d');
const cloudCanvas = document.querySelector('#drop-cloud');
const cloudContext = cloudCanvas.getContext('2d');
const CLOUD_WIDTH = 600, CLOUD_HEIGHT = 128;
const dropCloudSprite = new Image();
const startMenu = document.querySelector('#start-menu');
const gameScreen = document.querySelector('#game-screen');
const startButton = document.querySelector('#start-game');
let gameRunning = false;
const nextCanvas = document.querySelector('#next'), nx = nextCanvas.getContext('2d');
const scoreView = document.querySelector('#score'), bestView = document.querySelector('#best');
const rankScore = document.querySelector('#rank-score'), rankBest = document.querySelector('#rank-best');
const rankChain = document.querySelector('#rank-chain');
const evolution = document.querySelector('#evolution');
const switchEvolution = document.createElement('img');
switchEvolution.className = 'evolution-art';
switchEvolution.alt = '';
switchEvolution.hidden = true;
switchEvolution.addEventListener('load', updateEvolutionArt);
switchEvolution.addEventListener('error', updateEvolutionArt);
evolution.append(switchEvolution);

function updateEvolutionArt(){
  const visible = gameSkin === 'switch' && switchEvolution.complete && switchEvolution.naturalWidth > 0;
  switchEvolution.hidden = !visible;
  evolution.classList.toggle('has-evolution-art',visible);
}
let bestChain = 0;
let currentDrop = null;
const COMBO_WINDOW = .84;
const CHAIN_WINDOW = 1.6;
// Cumulative bonuses for a drop with zero through five merges.
const CHAIN_BONUS = [0, 0, 15, 30, 40, 50];
const BEST_SCORE_KEY = 'fruit-pop-best-wiki';
const overView = document.querySelector('#over'), resultView = document.querySelector('#result');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const scoreFormat = new Intl.NumberFormat('ko-KR');
const clamp = (x,a,b) => Math.max(a,Math.min(b,x));
let bodies, effects, score, best = 0, active, next, aim, clock, readyAt, overflow, overflowWarning, ended, shake, bag;
const musicButton = document.querySelector('#music');
const musicIcon = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M12 22V8l14-4v14M12 13l14-4"/><ellipse cx="8.5" cy="23" rx="3.5" ry="2.5" fill="currentColor"/><ellipse cx="22.5" cy="19" rx="3.5" ry="2.5" fill="currentColor"/></svg>';
const speakerIcon = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M5 13v6h5l7 6V7l-7 6H5Z"/><path d="M21 12c3 2.3 3 5.7 0 8"/><path d="M24 9c5 3.8 5 10.2 0 14"/></svg>';
const resetIcon = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M6.15 14.26A10 10 0 0 1 23.07 8.93L25 11m0-6v6h-6M25.85 17.74A10 10 0 0 1 8.93 23.07L7 21m0 6v-6h6"/></svg>';
const menuIcon = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M5 8h22M5 16h22M5 24h22"/></svg>';
function updateIconButton(button, icon, crossed, label){
  button.innerHTML=icon+(crossed?'<svg class="icon-slash" viewBox="0 0 32 32" aria-hidden="true"><path d="m6 6 20 20"/></svg>':'');
  button.setAttribute('aria-label',label);
  button.title=label;
}

const desktopMusic = window.fruitPopDesktopMusic ? window.chrome.webview : null;
const musicPlayer = desktopMusic ? null : new Audio('assets/bgm.mp3');
const AUDIO_SETTINGS_KEY = 'fruit-pop-audio-settings';
let musicEnabled = true;
let musicVolume = .35;
let musicState = 'waiting';
let desktopMusicRequested = false;
let lastMerge, combo, audio, effectsGain, sound = true, pointer = null;
try {best = Number(localStorage.getItem(BEST_SCORE_KEY)) || 0} catch {}
try {
  const savedAudio = JSON.parse(localStorage.getItem(AUDIO_SETTINGS_KEY));
  if(typeof savedAudio?.musicEnabled === 'boolean') musicEnabled = savedAudio.musicEnabled;
  if(typeof savedAudio?.sound === 'boolean') sound = savedAudio.sound;
  if(Number.isFinite(savedAudio?.musicVolume)) musicVolume = clamp(savedAudio.musicVolume,0,1);
} catch {}

function saveAudioSettings(){
  try {
    localStorage.setItem(AUDIO_SETTINGS_KEY,JSON.stringify({musicEnabled,sound,musicVolume}));
  } catch {}
}
function applyMusicVolume(){
  if(desktopMusic){
    desktopMusic.postMessage('bgm:volume:'+Math.round(musicVolume*100));
  } else {
    musicPlayer.volume = musicVolume;
  }
}
function takeFruit(){
  if (!bag.length) {
    bag = [0,0,0,1,1,1,2,2,3,4];
    for (let i=bag.length-1;i>0;i--) {
      const j=Math.floor(Math.random()*(i+1));
      [bag[i],bag[j]]=[bag[j],bag[i]];
    }
  }
  return bag.pop();
}
function updateHud(){
  scoreView.value = scoreFormat.format(score);
  bestView.textContent = scoreFormat.format(best);
  rankScore.value = scoreFormat.format(score);
  rankBest.value = scoreFormat.format(best);
  rankChain.value = scoreFormat.format(bestChain);
  nx.clearRect(0,0,nextCanvas.width,nextCanvas.height);
  paintFruit(nx,nextCanvas.width/2,nextCanvas.height/2,35,next,0,1,true);
  nextCanvas.setAttribute('aria-label',fruit[next].name);
}
function reset(){
  bodies=[]; effects=[]; bag=[]; score=clock=readyAt=overflow=shake=combo=0;
  aim=W/2; lastMerge=-10; ended=false; pointer=null;
  currentDrop=null; bestChain=0; overflowWarning=false;
  active=takeFruit(); next=takeFruit(); overView.hidden=true; updateHud();
}
function body(level,x,y,vx=0,vy=0,depth=0){
  return {level,r:fruit[level].radius,x,y,vx,vy,depth,angle:0,spin:0,born:clock,ground:false,entered:false,drop:null};
}
function drop(){
  if(ended || clock<readyAt) return;
  unlockAudio();
  const r=fruit[active].radius;
  const dropped = body(active,clamp(aim,LEFT+r,RIGHT-r),TOP,0,50);
  currentDrop = {merges:0, lastActivity:clock};
  dropped.drop = currentDrop;
  bodies.push(dropped);
  active=next; next=takeFruit(); readyAt=clock+.34; updateHud();
}
function unlockAudio(){
  if(sound){
    try {
      if(!audio){
        audio = new AudioContext();
        effectsGain = audio.createGain();
        effectsGain.connect(audio.destination);
      }
      if(audio.state==='suspended') audio.resume().catch(()=>{});
    } catch {}
  }
  startMusic();
}
function setMusicState(state){
  musicState = state;
  const labels = {
    waiting: '배경음 재생',
    playing: '배경음 켬',
    paused: '배경음 켜기',
    error: '배경음 재생 오류'
  };
  const playing=state==='playing';
  updateIconButton(musicButton,musicIcon,!playing,playing?'배경음 끄기':labels[state]);
  musicButton.setAttribute('aria-pressed', String(playing));
}
function startMusic(){
  if(!musicEnabled) return;
  if(desktopMusic){
    if(desktopMusicRequested) return;
    desktopMusicRequested = true;
    desktopMusic.postMessage('bgm:play');
    return;
  }
  if(!musicPlayer.paused) return;
  musicPlayer.play().catch(error=>{
    if(!musicEnabled || error.name === 'AbortError' || !musicPlayer.paused) return;
    setMusicState(error.name === 'NotAllowedError' ? 'waiting' : 'error');
  });
}
function popSound(chain){
  if(!sound || audio?.state!=='running') return;
  const t=audio.currentTime+Math.min(.36,(chain-1)*.12);
  const tone=audio.createOscillator(), volume=audio.createGain();
  tone.type='sine'; tone.frequency.setValueAtTime(420+Math.min(chain,7)*95,t);
  tone.frequency.exponentialRampToValueAtTime(145+chain*24,t+.12);
  volume.gain.setValueAtTime(.1,t);
  volume.gain.exponentialRampToValueAtTime(.001,t+.17);
  tone.connect(volume).connect(effectsGain); tone.start(t); tone.stop(t+.18);
}
function activeDropFor(a,b){
  if(currentDrop && clock-currentDrop.lastActivity<=CHAIN_WINDOW &&
     (a.drop===currentDrop || b.drop===currentDrop)){
    return currentDrop;
  }
  return null;
}
function scoreMerge(sourceLevel, drop){
  combo = clock-lastMerge<COMBO_WINDOW ? combo+1 : 1;
  lastMerge = clock;
  let chainBonus = 0;
  if(drop){
    const bonusIndex = Math.min(drop.merges, CHAIN_BONUS.length-1);
    drop.merges++;
    drop.lastActivity = clock;
    const nextBonusIndex = Math.min(drop.merges, CHAIN_BONUS.length-1);
    chainBonus = CHAIN_BONUS[nextBonusIndex] - CHAIN_BONUS[bonusIndex];
    if(drop.merges>1) bestChain=Math.max(bestChain,drop.merges);
  }
  const resultLevel = sourceLevel+1;
  const largeFruitBonus = resultLevel===fruit.length-1 ? 100 : resultLevel===fruit.length-2 ? 50 : 0;
  return sourceLevel+1 + Math.min(combo-1,5) + largeFruitBonus + chainBonus;
}
function merge(a,b){
  const nextLevel = a.level+1;
  const doubleWatermelon = nextLevel===fruit.length;
  const effectFruit = fruit[doubleWatermelon ? a.level : nextLevel];
  const r = effectFruit.radius;
  const x = clamp((a.x+b.x)/2,LEFT+r,RIGHT-r);
  const y = Math.min(FLOOR-r,(a.y+b.y)/2);
  const drop = activeDropFor(a,b);
  const gain = scoreMerge(a.level,drop);
  const chain = drop ? drop.merges : 1;
  const streak = Math.max(combo,chain);
  a.dead=true;
  b.dead=true;
  if(!doubleWatermelon){
    const created = body(nextLevel,x,y,(a.vx+b.vx)*.38,Math.min(0,(a.vy+b.vy)*.21)-64,chain);
    created.spin=(a.spin+b.spin)*.3;
    created.entered=a.entered || b.entered;
    created.drop=drop;
    bodies.push(created);
  }
  score+=gain;
  if(score>best){
    best=score;
    try {localStorage.setItem(BEST_SCORE_KEY,best)} catch {}
  }
  updateHud();
  shake=reduce?0:Math.min(7,2+streak);
  const particles=Array.from({length:reduce?5:Math.min(38,13+streak*5)},()=>{
    const angle=Math.random()*Math.PI*2, speed=80+Math.random()*155;
    return {vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed, size:2+Math.random()*4};
  });
  effects.push({x,y,r,streak,gain,age:-Math.min(.36,(chain-1)*.12),color:effectFruit.color,particles});
  popSound(streak);
}
function walls(p){
  if(p.x<LEFT+p.r){p.x=LEFT+p.r;if(p.vx<0)p.vx*=-.24;}
  if(p.x>RIGHT-p.r){p.x=RIGHT-p.r;if(p.vx>0)p.vx*=-.24;}
  if(p.y>FLOOR-p.r){
    p.y=FLOOR-p.r;
    if(p.vy>0)p.vy=p.vy>95?-p.vy*.24:0;
    p.ground=true;
  }
}
function contact(a,b,checkMerge){
  const dx=b.x-a.x,dy=b.y-a.y,sum=a.r+b.r,d2=dx*dx+dy*dy;
  if(d2>sum*sum) return;
  if(checkMerge && a.level===b.level){
    merge(a,b); return;
  }
  const d=Math.sqrt(d2), ux=d?dx/d:1, uy=d?dy/d:0;
  const ia=1/(a.r*a.r),ib=1/(b.r*b.r),inv=1/(ia+ib);
  const penetration=(sum-d)*.83*inv;
  a.x-=ux*penetration*ia; a.y-=uy*penetration*ia;
  b.x+=ux*penetration*ib; b.y+=uy*penetration*ib;
  const vx=b.vx-a.vx,vy=b.vy-a.vy, normal=vx*ux+vy*uy;
  if(normal>=0) return;
  if(normal < -30){
    const drop = activeDropFor(a,b);
    if(drop) a.drop=b.drop=drop;
  }
  const impulse=-(normal*(normal < -100?1.24:1))*inv;
  const slide=clamp(-(vx*-uy+vy*ux-a.spin*a.r-b.spin*b.r)*inv/3,-impulse*.3,impulse*.3);
  a.vx-=(impulse*ux-slide*uy)*ia; a.vy-=(impulse*uy+slide*ux)*ia;
  b.vx+=(impulse*ux-slide*uy)*ib; b.vy+=(impulse*uy+slide*ux)*ib;
  a.spin-=2*slide*ia/a.r; b.spin-=2*slide*ib/b.r;
}
function tick(dt){
  if(ended)return;
  clock+=dt; shake=Math.max(0,shake-23*dt);
  for(const p of bodies){
    p.ground=false; p.vy+=1080*dt; p.vx*=1-.24*dt; p.spin*=1-.55*dt;
    p.x+=p.vx*dt; p.y+=p.vy*dt; p.angle+=p.spin*dt;
    if(p.y+p.r>=LINE+8)p.entered=true;
    if(clock-p.born>.86)p.depth=0;
  }
  for(let pass=0;pass<5;pass++){
    const count=bodies.length;
    for(let i=0;i<count;i++){
      const a=bodies[i]; if(a.dead)continue;
      walls(a);
      for(let j=i+1;j<count && !a.dead;j++){
        const b=bodies[j]; if(!b.dead)contact(a,b,pass===0);
      }
    }
  }
  bodies=bodies.filter(p=>!p.dead);
  for(const p of bodies){
    walls(p);
    if(p.ground){
      const slip=p.vx-p.spin*p.r;
      p.vx-=slip*.09; p.spin+=slip*.18/p.r;
      p.vx*=1-.6*dt; p.spin*=1-.45*dt;
    }
  }
  for(const f of effects)f.age+=dt;
  effects=effects.filter(f=>f.age<.72);
  let dangerousDepth = 0;
  overflowWarning = false;
  for(const p of bodies){
    // A newly dropped fruit passes this line on its way into the box.
    if(!p.entered || clock-p.born<.32 || p.vy>80) continue;
    const depth = LINE - (p.y-p.r);
    if(depth<=0) continue;
    overflowWarning = true;
    const threshold = Math.min(14,p.r*.6);
    if(depth>=threshold) dangerousDepth=Math.max(dangerousDepth,depth/threshold);
  }
  overflow = dangerousDepth
    ? overflow + dt*Math.min(1.65,1+(dangerousDepth-1)*.25)
    : Math.max(0,overflow-2*dt);
  if(overflow>=1.15){
    ended=true; resultView.textContent=scoreFormat.format(score)+'점';
    overView.hidden=false; document.querySelector('#again').focus();
  }
}
function ellipse(c,x,y,rx,ry,color,rotation=0){
  c.beginPath();c.ellipse(x,y,rx,ry,rotation,0,Math.PI*2);c.fillStyle=color;c.fill();
}
function paintClassicFruit(c,x,y,r,level,angle,scale=1,worried=false){
  const [light,dark] = CLASSIC_PALETTE[level];
  c.save();c.translate(x,y);c.scale(r*scale,r*scale);c.rotate(angle);
  ellipse(c,0,.06,1,.97,dark);
  const g=c.createRadialGradient(-.36,-.42,.05,.12,.14,1.06);
  g.addColorStop(0,light);g.addColorStop(.67,light);g.addColorStop(1,dark);
  ellipse(c,0,-.02,.94,.92,g);
  c.save();c.beginPath();c.arc(0,0,.84,0,Math.PI*2);c.clip();
  if([1,3,6,8,9].includes(level)){
    for(let i=0;i<11;i++){
      const a=i*2.4;
      ellipse(c,Math.cos(a)*.71,Math.sin(a)*.64,.045,.024,level===1?'#ffdfaaad':'#59354365',a);
    }
  }
  if(level===10){
    for(const offset of [-.65,0,.65]){
      c.beginPath();c.moveTo(offset-.32,-.94);
      c.bezierCurveTo(offset+.4,-.44,offset-.36,.46,offset+.26,.96);
      c.strokeStyle='#247e68';c.lineWidth=.18;c.stroke();
    }
  }
  if(level===2)for(let i=0;i<5;i++){
    const a=i*1.25;ellipse(c,Math.cos(a)*.66,Math.sin(a)*.66,.22,.21,'#d2a4ff67');
  }
  c.restore();
  ellipse(c,-.4,-.46,.21,.094,'#fff5dfbb',-.6);
  ellipse(c,.19,-.92,.3,.1,level===10?'#bce880':'#87d68a',-.5);
  if(worried){
    c.beginPath();
    c.moveTo(-.38,-.01);
    c.lineTo(-.22,.07);
    c.lineTo(-.38,.15);
    c.moveTo(.38,-.01);
    c.lineTo(.22,.07);
    c.lineTo(.38,.15);
    c.moveTo(-.09,.28);
    c.quadraticCurveTo(0,.13,.09,.28);
    c.strokeStyle='#38233d';
    c.lineWidth=.055;
    c.lineCap='round';
    c.lineJoin='round';
    c.stroke();
  } else {
    ellipse(c,-.27,.08,.06,.087,'#38233d');
    ellipse(c,.27,.08,.06,.087,'#38233d');
    c.beginPath();c.arc(0,.16,.13,.11,Math.PI-.11);
    c.strokeStyle='#38233d';c.lineWidth=.046;c.lineCap='round';c.stroke();
  }
  ellipse(c,-.46,.23,.11,.055,'#fff0c875');
  ellipse(c,.46,.23,.11,.055,'#fff0c875');
  c.restore();
}
function paintFruit(c,x,y,r,level,angle,scale=1,fitPreview=false,worried=false){
  const {sprite,bodyWidth,bodyCenterY,worriedSprite}=fruit[level];
  const art = worried ? worriedSprite : sprite;
  if(gameSkin !== 'switch' || !art.complete || !art.naturalWidth){
    paintClassicFruit(c,x,y,r,level,angle,scale,worried);
    return;
  }
  c.save();
  c.translate(x,y);
  c.rotate(angle);
  const size=2*r*scale;
  const fit = fitPreview
    ? size / Math.max(art.naturalWidth,art.naturalHeight)
    : size / (art.naturalWidth * bodyWidth);
  const width = art.naturalWidth*fit;
  const height = art.naturalHeight*fit;
  c.drawImage(art,-width/2,-height*(fitPreview ? .5 : bodyCenterY),width,height);
  c.restore();
}
function paintDropCloud(ctx, x, fruitRadius) {
  if(gameSkin !== 'switch' || !dropCloudSprite.complete || !dropCloudSprite.naturalWidth) return;
  const scale = .87;
  const cloudX = x + 40 * scale;
  const cloudY = TOP - fruitRadius * .27 - 23 * scale;
  ctx.drawImage(dropCloudSprite, cloudX-80*scale, cloudY-50*scale,160*scale,90*scale);
}

function render(){
  const res=Math.min(devicePixelRatio||1,2);
  if(game.width!==Math.round(W*res) || game.height!==Math.round(H*res)){
    game.width=Math.round(W*res);game.height=Math.round(H*res);
  }
  const cloudWidth = Math.round(CLOUD_WIDTH * game.width / W);
  const cloudHeight = Math.round(CLOUD_HEIGHT * game.height / H);
  if(cloudCanvas.width !== cloudWidth || cloudCanvas.height !== cloudHeight){
    cloudCanvas.width = cloudWidth;
    cloudCanvas.height = cloudHeight;
  }
  cloudContext.setTransform(cloudWidth/CLOUD_WIDTH,0,0,cloudHeight/CLOUD_HEIGHT,0,0);
  cloudContext.clearRect(0,0,CLOUD_WIDTH,CLOUD_HEIGHT);
  gfx.setTransform(game.width/W,0,0,game.height/H,0,0);
  gfx.clearRect(0,0,W,H);
  gfx.save();
  const shakeX = Math.sin(clock*105)*shake;
  const shakeY = Math.cos(clock*88)*shake*.55;
  if(shake)gfx.translate(shakeX,shakeY);

  const rimTop = LINE - 60;
  const glass = gfx.createLinearGradient(0,LINE,0,FLOOR);
  glass.addColorStop(0,'rgba(255,242,205,.79)');
  glass.addColorStop(1,'rgba(255,250,219,.88)');
  gfx.beginPath();
  gfx.roundRect(LEFT,LINE,RIGHT-LEFT,FLOOR-LINE,12);
  gfx.fillStyle=glass;
  gfx.fill();
  gfx.lineWidth=7;
  gfx.strokeStyle='#ddbe72';
  gfx.stroke();

  gfx.beginPath();
  gfx.moveTo(LEFT, LINE+5);
  gfx.lineTo(LEFT+35, rimTop);
  gfx.lineTo(RIGHT-35, rimTop);
  gfx.lineTo(RIGHT, LINE+5);
  gfx.closePath();
  gfx.fillStyle='rgba(239,224,171,.76)';
  gfx.fill();
  gfx.lineJoin='round';
  gfx.strokeStyle=overflowWarning ? (overflow>.55?'#cc4f4e':'#e8874f') : '#ead18f';
  gfx.stroke();

  if(!ended){
    const r = fruit[active].radius;
    const x = clamp(aim, LEFT+r, RIGHT-r);
    gfx.beginPath();
    gfx.moveTo(x, TOP-4);
    gfx.lineTo(x, FLOOR-3);
    gfx.strokeStyle = 'rgba(102,75,39,.24)';
    gfx.lineWidth = 6;
    gfx.stroke();
    gfx.strokeStyle = '#fff';
    gfx.lineWidth = 3.5;
    gfx.stroke();

    cloudContext.save();
    cloudContext.translate(shakeX, shakeY);
    paintDropCloud(cloudContext, x, r);
    cloudContext.restore();
    if(clock>=readyAt) paintFruit(gfx, x, TOP, r, active, 0);
  }
  for(const p of bodies){
    const age=clock-p.born;
    const scale=p.level>0 && p.depth && !reduce?1+.19*Math.sin(age*25)*Math.max(0,1-age*3):1;
    if(p.y+p.r>=FLOOR-9)ellipse(gfx,p.x,FLOOR-2,p.r*.84,4,'#71542d38');
    const trembling = overflowWarning && !reduce && !ended;
    const amplitude = 1.2 + Math.min(2,overflow*2);
    const phase = clock*77 + p.x*.12 + p.y*.08;
    const trembleX = trembling ? Math.sin(phase)*amplitude : 0;
    const trembleY = trembling ? Math.cos(phase*1.13)*amplitude*.55 : 0;
    const tilt = trembling ? Math.sin(phase*.91)*.035 : 0;
    paintFruit(gfx,p.x+trembleX,p.y+trembleY,p.r,p.level,p.angle+tilt,scale,false,overflowWarning);
  }
  for(const f of effects){
    const v=f.age; if(v<0)continue;
    gfx.save();
    gfx.globalAlpha=Math.max(0,1-v/.42);
    for(let i=0;i<(f.streak>1?2:1);i++){
      gfx.beginPath();gfx.arc(f.x,f.y,f.r*(.59+i*.39)+v*(105-i*28),0,Math.PI*2);
      gfx.lineWidth=i?2:4;gfx.strokeStyle=i?'#fff4c4':f.color;gfx.stroke();
    }
    f.particles.forEach((p,i)=>{
      const px=f.x+p.vx*v,py=f.y+p.vy*v+235*v*v;
      if(i%3===0)ellipse(gfx,px,py,p.size*1.6,p.size*.5,'#fff3bb',Math.atan2(p.vy,p.vx));
      else ellipse(gfx,px,py,p.size,p.size*.7,f.color);
    });
    gfx.globalAlpha=Math.min(1,(.72-v)*4);
    gfx.textAlign='center';gfx.font=f.streak>1?'900 24px system-ui':'800 17px system-ui';
    gfx.lineWidth=5;gfx.strokeStyle='#302040';gfx.fillStyle='#ffe394';
    const message=f.streak>1?f.streak+'연쇄!  +'+scoreFormat.format(f.gain):'+'+scoreFormat.format(f.gain);
    const tx=clamp(f.x,72,W-72),ty=Math.max(28,f.y-f.r-9-v*40);
    gfx.strokeText(message,tx,ty);gfx.fillText(message,tx,ty);gfx.restore();
  }
  gfx.restore();
}
function aimAt(e){const box=game.getBoundingClientRect();aim=clamp((e.clientX-box.left)*W/box.width,LEFT,RIGHT);}
game.addEventListener('pointerdown',e=>{
  if(e.button!==0 || pointer!==null || ended)return;
  pointer=e.pointerId;game.setPointerCapture(pointer);aimAt(e);unlockAudio();
});
game.addEventListener('pointermove',e=>{
  if(e.pointerId===pointer || (pointer===null && e.pointerType==='mouse'))aimAt(e);
});
game.addEventListener('pointerup',e=>{
  if(e.pointerId!==pointer)return;
  aimAt(e);pointer=null;drop();
});
game.addEventListener('pointercancel',e=>{if(e.pointerId===pointer)pointer=null;});
window.addEventListener('keydown',e=>{
  if(!gameRunning || ended || e.altKey || e.ctrlKey || e.metaKey || e.target?.closest?.('button'))return;
  if(e.key==='ArrowLeft' || e.key==='ArrowRight'){
    e.preventDefault();aim=clamp(aim+(e.key==='ArrowLeft'?-12:12),LEFT,RIGHT);
    unlockAudio();
  }
  if(e.code==='Space'||e.key==='Enter'){e.preventDefault();if(!e.repeat)drop();}
});
if(desktopMusic){
  desktopMusic.addEventListener('message', event=>{
    if(!musicEnabled) return;
    if(event.data === 'bgm:playing') setMusicState('playing');
    if(event.data === 'bgm:error'){
      desktopMusicRequested = false;
      setMusicState('error');
    }
  });
} else {
  musicPlayer.loop = true;
  musicPlayer.addEventListener('playing', ()=>{
    if(musicEnabled) setMusicState('playing');
  });
  musicPlayer.addEventListener('error', ()=>{
    if(musicEnabled) setMusicState('error');
  });
}
function setMusicEnabled(enabled){
  musicEnabled = enabled;
  saveAudioSettings();
  syncSettings();
  if(musicEnabled){
    setMusicState('waiting');
    startMusic();
    return;
  }
  if(desktopMusic){
    desktopMusicRequested = false;
    desktopMusic.postMessage('bgm:pause');
  } else {
    musicPlayer.pause();
  }
  setMusicState('paused');
}
musicButton.addEventListener('click', ()=>{
  setMusicEnabled(!musicEnabled || musicState==='waiting' || musicState==='error');
});
const soundButton = document.querySelector('#sound');
function syncSoundButton(){
  updateIconButton(soundButton,speakerIcon,!sound,sound?'효과음 끄기':'효과음 켜기');
  soundButton.setAttribute('aria-pressed',String(sound));
}
soundButton.addEventListener('click',()=>{
  sound=!sound;
  saveAudioSettings();
  syncSettings();
  syncSoundButton();
  if(effectsGain) effectsGain.gain.value = sound ? 1 : 0;
  if(sound) unlockAudio();
});
for(const id of ['#reset','#again'])document.querySelector(id).addEventListener('click',()=>{
  reset();
  unlockAudio();
  game.focus();
});
fruit.forEach((item,index)=>{
  const icon=document.createElement('img');
  const angle = (-58 + index * 295 / (fruit.length - 1)) * Math.PI / 180;
  icon.dataset.fruitLevel = index;
  icon.addEventListener('error',()=>useBasicFruitIcon(icon));
  setFruitIcon(icon);
  icon.alt=item.name;
  icon.style.left=(50+36.5*Math.cos(angle))+'%';
  icon.style.top=(50+36.5*Math.sin(angle))+'%';
  evolution.append(icon);
});
startButton.addEventListener('click', ()=>{
  reset();
  gameRunning = true;
  startMenu.hidden = true;
  gameScreen.hidden = false;
  game.focus();
  unlockAudio();
});
document.querySelector('#back-menu').addEventListener('click', ()=>{
  gameRunning = false;
  pointer = null;
  gameScreen.hidden = true;
  startMenu.hidden = false;
  startButton.focus();
});

const settingsDialog = document.querySelector('#settings-dialog');
const settingsMusic = document.querySelector('#settings-music');
const settingsSound = document.querySelector('#settings-sound');
const volumeSlider = document.querySelector('#music-volume');
const volumeValue = document.querySelector('#music-volume-value');

const skinChoices = document.querySelectorAll('input[name="game-skin"]');
const skinPasswordForm = document.querySelector('#skin-password-form');
const skinPassword = document.querySelector('#skin-password');
const skinPasswordError = document.querySelector('#skin-password-error');

function useBasicFruitIcon(icon){
  icon.src = fruit[Number(icon.dataset.fruitLevel)].basicIcon;
}
function setFruitIcon(icon){
  const item = fruit[Number(icon.dataset.fruitLevel)];
  if(gameSkin === 'switch') icon.src = 'assets/fruits/' + encodeURIComponent(item.file);
  else useBasicFruitIcon(icon);
}
function applyGameSkin(){
  document.body.dataset.gameSkin = gameSkin;
  for(const choice of skinChoices) choice.checked = choice.value === gameSkin;
  if(gameSkin === 'switch' && !dropCloudSprite.hasAttribute('src')){
    for(const item of fruit){
      const filename = encodeURIComponent(item.file);
      item.sprite.src = 'assets/fruits/' + filename;
      item.worriedSprite.src = 'assets/fruits/worried/' + filename;
    }
    dropCloudSprite.src = 'assets/drop-cloud.svg';
    switchEvolution.src = 'assets/skins/switch/evolution.png';
  }
  updateEvolutionArt();
  document.querySelectorAll('[data-fruit-level]').forEach(setFruitIcon);
  if(gameRunning) updateHud();
}
function chooseGameSkin(skin){
  gameSkin = skin;
  try {localStorage.setItem(SKIN_KEY,skin)} catch {}
  applyGameSkin();
}
function closeSkinPassword(){
  skinPasswordForm.reset();
  skinPasswordForm.hidden = true;
  skinPasswordError.hidden = true;
  skinPassword.removeAttribute('aria-invalid');
}
for(const choice of skinChoices){
  choice.addEventListener('change',()=>{
    if(choice.value === 'basic' || switchUnlocked){
      closeSkinPassword();
      chooseGameSkin(choice.value);
      return;
    }
    for(const radio of skinChoices) radio.checked = radio.value === gameSkin;
    skinPasswordForm.hidden = false;
    skinPassword.focus();
  });
}
skinPasswordForm.addEventListener('submit',event=>{
  event.preventDefault();
  if(skinPassword.value !== 'jihyun'){
    skinPasswordError.hidden = false;
    skinPassword.setAttribute('aria-invalid','true');
    skinPassword.select();
    return;
  }
  switchUnlocked = true;
  try {localStorage.setItem(SWITCH_UNLOCK_KEY,'yes')} catch {}
  chooseGameSkin('switch');
  closeSkinPassword();
  skinChoices[1].focus();
});
document.querySelector('#skin-cancel').addEventListener('click',()=>{
  closeSkinPassword();
  skinChoices[0].focus();
});
settingsDialog.addEventListener('close',closeSkinPassword);
applyGameSkin();

for(const button of document.querySelectorAll('[data-open-settings]')){
  button.addEventListener('click',()=>settingsDialog.showModal());
}
function syncSettings(){
  settingsMusic.textContent=musicEnabled?'켜짐':'꺼짐';
  settingsMusic.setAttribute('aria-pressed',String(musicEnabled));
  settingsSound.textContent=sound?'켜짐':'꺼짐';
  settingsSound.setAttribute('aria-pressed',String(sound));
  volumeSlider.value=String(Math.round(musicVolume*100));
  volumeValue.value=volumeSlider.value+'%';
  volumeValue.textContent=volumeSlider.value+'%';
}
settingsMusic.addEventListener('click',()=>setMusicEnabled(!musicEnabled));
settingsSound.addEventListener('click',()=>soundButton.click());
volumeSlider.addEventListener('input',()=>{
  musicVolume=Number(volumeSlider.value)/100;
  applyMusicVolume();
  saveAudioSettings();
  syncSettings();
});
settingsDialog.addEventListener('close',()=>syncSettings());
syncSettings();
updateIconButton(document.querySelector('#reset'),resetIcon,false,'새 게임');
updateIconButton(document.querySelector('#back-menu'),menuIcon,false,'메뉴');
setMusicState(musicEnabled ? 'waiting' : 'paused');
syncSoundButton();

const menuInfo = document.querySelector('#menu-info');
const menuInfoTitle = document.querySelector('#menu-info-title');
const menuInfoText = document.querySelector('#menu-info-text');
function showMenuInfo(title, message){
  menuInfoTitle.textContent = title;
  menuInfoText.textContent = message;
  menuInfo.showModal();
}
document.querySelector('#show-best').addEventListener('click', ()=>{
  showMenuInfo('내 최고 점수', scoreFormat.format(best) + '점');
});
document.querySelector('#show-help').addEventListener('click', ()=>{
  menuInfoTitle.textContent='게임 방법';
  menuInfoText.innerHTML='<p class="help-intro">떨어뜨린 과일이 같은 종류끼리 닿으면 한 단계 큰 과일로 합쳐져요. 같은 과일을 모아 수박을 만들어 보세요.</p><div class="help-fruits" aria-label="작은 과일부터 큰 과일까지 성장 순서"></div><p class="help-rule">과일을 놓을 위치를 정해 클릭하거나 터치하세요. 박스 위로 과일이 넘치면 게임이 끝나요.</p><details class="help-scoring"><summary>점수 계산</summary><ul><li>합체하는 과일의 단계가 기본 점수예요. 체리 2개는 1점, 사과 2개는 6점이에요.</li><li>빠르게 연속 합체하면 1점부터 최대 5점까지 추가돼요.</li><li>한 번의 낙하로 합체가 이어지면 2단에서 15점, 4단에서 40점의 연쇄 보너스를 받아요.</li><li>멜론을 만들면 50점, 수박을 만들면 100점이 추가돼요. 수박 두 개가 만나면 기본 11점을 얻고 둘 다 사라져요.</li></ul></details>';
  const fruitRow=menuInfoText.querySelector('.help-fruits');
  fruit.forEach(({name},index)=>{
    const item=document.createElement('span');
    const icon=document.createElement('img');
    icon.dataset.fruitLevel = index;
    icon.addEventListener('error',()=>useBasicFruitIcon(icon));
    setFruitIcon(icon);
    icon.alt=name;
    item.style.setProperty('--fruit-size', (28+index*3.6)+'px');
    item.append(icon);
    const label=document.createElement('span');
    label.className='fruit-label';
    label.textContent=name;
    item.append(label);
    fruitRow.append(item);
  });
  menuInfo.showModal();
});

applyMusicVolume();
startMusic();
let previous=performance.now(),remaining=0;
function frame(now){
  if(!gameRunning){
    previous = now;
    remaining = 0;
    requestAnimationFrame(frame);
    return;
  }
  remaining+=Math.min(.05,Math.max(0,(now-previous)/1000));previous=now;
  while(remaining>=1/120){tick(1/120);remaining-=1/120;}
  render();requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
