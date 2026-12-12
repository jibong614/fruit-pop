'use strict';
const W = 480, H = 690, LEFT = 16.5, RIGHT = 463.5, LINE = 162, TOP = 96;
const FRAME = 13;
const BOX_FLOOR = 671;
const floorY = () => BOX_FLOOR;
const SKIN_KEY = 'fruit-pop-game-skin';
const GAME_MODE_KEY = 'fruit-pop-game-mode';
const SHAKE_MODE_KEY = 'fruit-pop-shake-mode';
const MAGNET_MODE_KEY = 'fruit-pop-magnet-mode';
const MAGNET_BOUNCE_MODE_KEY = 'fruit-pop-magnet-bounce-mode';
const SPECIAL_ITEMS_KEY = 'fruit-pop-special-items';
const PHYSICS_TUNING_KEY = 'fruit-pop-physics-tuning-v1';
const SPECIAL_ITEM_TYPES = ['bomb','quake','fusion','freeze'];
const SPECIAL_ITEM_RADIUS = 16;
const GAME_SAVE_KEY = 'fruit-pop-active-game-v1';
const PROGRESS_CONFIRM_DROP_THRESHOLD = 10;
const NICKNAME_KEY = 'fruit-pop-player-nickname';
const WEEKLY_CHAMPION_NOTICE_KEY = 'fruit-pop-weekly-champion-notices-v1';
const THEME_KEY = 'fruit-pop-basic-theme-v1';
const THEME_PRESET_KEY = 'fruit-pop-basic-theme-preset-v1';
const THEME_BACKGROUND_STYLE_KEY = 'fruit-pop-basic-theme-background-style-v1';
const THEME_PRESETS = {
  apricot:{background:'#fff0c8',box:'#f4e3b4',elements:'#f2d18d'},
  peach:{background:'#f9e4d9',box:'#f5d1bd',elements:'#e8aa86'},
  matcha:{background:'#edf0d8',box:'#dfe6c2',elements:'#b5bd83'},
  berry:{background:'#f5e4e5',box:'#efd2d4',elements:'#d99aa2'}
};
const DEFAULT_THEME = {background:'#fff0c8',box:'#f4e3b4',elements:'#f2d18d'};
const BOUNCY_MAGNET_TUNING = {attraction:1.85,range:3.4,hopStage:5,hopDistance:2.7,hopCooldown:.58};
const DEFAULT_PHYSICS_TUNING = Object.freeze({gravity:1850,weightExponent:1.5,collisionBounce:.66,magnetStrength:900,magnetPushStrength:900});
let physicsTuning = {...DEFAULT_PHYSICS_TUNING};
let gameMode = 'original';
let gameSkin = 'basic';
let preferredGameSkin = 'basic';
let shakeMode = 'normal';
let configuredShakeMode = 'normal';
let magnetMode = 'off';
let configuredMagnetMode = 'off';
let magnetBounceMode = 'off';
let configuredMagnetBounceMode = 'off';
let specialItemMode = 'none';
let configuredSpecialItemMode = 'none';
let themeColors = {...DEFAULT_THEME};
let configuredThemeColors = {...DEFAULT_THEME};
let themePreset = 'apricot';
let configuredThemePreset = 'apricot';
let themeBackgroundStyle = 'pattern';
let configuredThemeBackgroundStyle = 'pattern';
let playerNickname = '';
const activeSeason = (window.FRUIT_POP_SEASONS || [])
  .filter(season => season?.startsAt && Date.parse(season.startsAt) <= Date.now() && (!season.endsAt || Date.now() < Date.parse(season.endsAt)))
  .sort((a,b) => Date.parse(b.startsAt) - Date.parse(a.startsAt))[0] || null;
const seasonMagnetActive = activeSeason?.effects?.magnet === true;
try {
  const savedSkin = localStorage.getItem(SKIN_KEY);
  const savedGameMode = localStorage.getItem(GAME_MODE_KEY);
  const savedShakeMode = localStorage.getItem(SHAKE_MODE_KEY);
  const savedMagnetMode = localStorage.getItem(MAGNET_MODE_KEY);
  const savedMagnetBounceMode = localStorage.getItem(MAGNET_BOUNCE_MODE_KEY);
  const savedSpecialItems = localStorage.getItem(SPECIAL_ITEMS_KEY);
  const savedThemeBackgroundStyle = localStorage.getItem(THEME_BACKGROUND_STYLE_KEY);
  gameMode = savedGameMode === 'custom' ? 'custom' : 'original';
  if(['strong','strongest'].includes(savedShakeMode)) configuredShakeMode=savedShakeMode;
  if(savedMagnetMode === 'on') configuredMagnetMode='on';
  if(savedMagnetBounceMode === 'on') configuredMagnetBounceMode='on';
  if(savedSpecialItems === 'random') configuredSpecialItemMode='random';
  if(['solid','pattern','gradient'].includes(savedThemeBackgroundStyle)) configuredThemeBackgroundStyle=savedThemeBackgroundStyle;
  if(savedSkin === 'switch'){
    preferredGameSkin = 'switch';
  }
  gameSkin = preferredGameSkin;
  shakeMode = gameMode === 'custom' ? configuredShakeMode : 'normal';
  magnetMode = gameMode === 'custom' ? configuredMagnetMode : 'off';
  magnetBounceMode = gameMode === 'custom' ? configuredMagnetBounceMode : 'off';
  specialItemMode = gameMode === 'custom' ? configuredSpecialItemMode : 'none';
} catch {}
try {
  const savedTheme = JSON.parse(localStorage.getItem(THEME_KEY));
  if(savedTheme && typeof savedTheme === 'object'){
    for(const key of Object.keys(DEFAULT_THEME)){
      if(typeof savedTheme[key] === 'string' && /^#[0-9a-f]{6}$/i.test(savedTheme[key])) configuredThemeColors[key]=savedTheme[key];
    }
    configuredThemePreset = 'custom';
  }
} catch {}
try {
  const savedPreset = localStorage.getItem(THEME_PRESET_KEY);
  if(savedPreset === 'custom') configuredThemePreset = 'custom';
  else if(Object.hasOwn(THEME_PRESETS,savedPreset)){
    configuredThemePreset = savedPreset;
    configuredThemeColors = {...THEME_PRESETS[savedPreset]};
  }
} catch {}
themeColors = {...configuredThemeColors};
themePreset = configuredThemePreset;
themeBackgroundStyle = configuredThemeBackgroundStyle;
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
const seasonNotice = document.querySelector('#season-notice');
const seasonNoticeButton = document.querySelector('#season-notice-button');
const seasonNoticeTooltip = document.querySelector('#season-notice-tooltip');
if(activeSeason && seasonNotice && seasonNoticeButton && seasonNoticeTooltip){
  const icon = seasonNotice.querySelector('.season-icon');
  if(activeSeason.icon){
    icon.src = activeSeason.icon;
    icon.hidden = false;
  }
  seasonNotice.hidden = false;
  seasonNotice.querySelector('.season-notice-heading').textContent = `시즌 ${activeSeason.seasonNumber || 1} 효과`;
  seasonNotice.querySelector('.season-notice-title').textContent = activeSeason.title;
  seasonNoticeTooltip.replaceChildren(...(activeSeason.description || []).map((line,index)=>{
    const item=document.createElement('div');item.textContent=line;return item;
  }));
  seasonNoticeButton.addEventListener('click',()=>{
    const expanded=seasonNoticeButton.getAttribute('aria-expanded')==='true';
    seasonNoticeButton.setAttribute('aria-expanded',String(!expanded));
    seasonNoticeTooltip.hidden=expanded;
  });
  document.addEventListener('pointerdown',event=>{
    if(!seasonNotice.contains(event.target)){
      seasonNoticeButton.setAttribute('aria-expanded','false');
      seasonNoticeTooltip.hidden=true;
    }
  });
  document.addEventListener('keydown',event=>{
    if(event.key==='Escape'){
      seasonNoticeButton.setAttribute('aria-expanded','false');
      seasonNoticeTooltip.hidden=true;
    }
  });
}
const appVersionLabel = document.querySelector('#app-version');
if(appVersionLabel && window.FRUIT_POP_VERSION) appVersionLabel.textContent=`V${window.FRUIT_POP_VERSION}`;
const gameScreen = document.querySelector('#game-screen');
const startButton = document.querySelector('#start-game');
const resumePrompt = document.querySelector('#resume-prompt');
const startNewGameButton = document.querySelector('#start-new-game');
const resumeButton = document.querySelector('#resume-game');
const gameMenuConfirm = document.querySelector('#game-menu-confirm');
const gameMenuConfirmTitle = document.querySelector('#game-menu-confirm-title');
const gameMenuConfirmMessage = document.querySelector('#game-menu-confirm-message');
const gameMenuConfirmAction = document.querySelector('#game-menu-confirm-action');
const gameMenuConfirmCancel = document.querySelector('#game-menu-confirm-cancel');
let pendingGameMenuAction = null;
const nicknameForm = document.querySelector('#nickname-form');
const nicknameInput = document.querySelector('#player-nickname');
const saveNicknameButton = document.querySelector('#save-nickname');
const nicknameStatus = document.querySelector('#nickname-status');
let gameRunning = false;
let dropCount = 0;
const nextCanvas = document.querySelector('#next'), nx = nextCanvas.getContext('2d');
const scoreView = document.querySelector('#score'), bestView = document.querySelector('#best');
const rankScore = document.querySelector('#rank-score'), rankBest = document.querySelector('#rank-best');
const rankChain = document.querySelector('#rank-chain');
const switchDailyList = document.querySelector('#switch-daily-list');
let switchDailyEntries=[],switchDailyEntriesMode='',switchDailyRequest=0,switchDailyWaitingForFirebase=false;
const evolution = document.querySelector('#evolution');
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
const activePhysicsTuning = () => gameMode==='custom' ? physicsTuning : DEFAULT_PHYSICS_TUNING;
try {
  const savedPhysics=JSON.parse(localStorage.getItem(PHYSICS_TUNING_KEY));
  if(savedPhysics && typeof savedPhysics==='object'){
    if(Number.isFinite(savedPhysics.gravity)) physicsTuning.gravity=Math.round(Math.max(0,Math.min(6000,savedPhysics.gravity))/50)*50;
    if(Number.isFinite(savedPhysics.weightExponent)) physicsTuning.weightExponent=Math.round(Math.max(.5,Math.min(3.5,savedPhysics.weightExponent))*10)/10;
    if(Number.isFinite(savedPhysics.collisionBounce)) physicsTuning.collisionBounce=Math.round(Math.max(0,Math.min(2,savedPhysics.collisionBounce))*50)/50;
    if(Number.isFinite(savedPhysics.magnetStrength)) physicsTuning.magnetStrength=Math.round(Math.max(0,Math.min(6000,savedPhysics.magnetStrength))/50)*50;
    if(Number.isFinite(savedPhysics.magnetPushStrength)) physicsTuning.magnetPushStrength=Math.round(Math.max(0,Math.min(6000,savedPhysics.magnetPushStrength))/50)*50;
  }
} catch {}
let bodies, effects, fallingItems=[], activeItem=null, score, best = 0, active, next, aim, clock, readyAt, overflow, overflowWarning, overflowCritical, ended, shake, bag;
const OVERFLOW_GAMEOVER_DELAY = 3;
const OVERFLOW_CRITICAL_RELEASE_DELAY = .35;
const OVERFLOW_WARNING_ENTER_DELAY = .18;
const OVERFLOW_WARNING_RELEASE_DELAY = .28;
const MAGNET_BOUNCE_DELAY = .24;
let magnetBouncePairs = new WeakMap();
let magnetHopReadyAt = new WeakMap();
let overflowCriticalRelease = 0;
let overflowWarningEnter = 0;
let overflowWarningRelease = 0;
let scoreSubmittedForRun = false;
const desktopMusic = window.fruitPopDesktopMusic ? window.chrome.webview : null;
let musicPlayer = desktopMusic ? null : new Audio('assets/bgm-basic.mp3');
const AUDIO_SETTINGS_KEY = 'fruit-pop-audio-settings';
let musicEnabled = true;
let musicVolume = .35;
let musicState = 'waiting';
let desktopMusicRequested = false;
let debugEnabled = false;
let lastMerge, combo, audio, effectsGain, sound = true, pointer = null;
const fruitLaunchPlayer = new Audio('assets/fruit-launch-04.wav');
fruitLaunchPlayer.preload = 'auto';
fruitLaunchPlayer.volume = 0.14;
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
function setBrowserMusicTrack(){
  if(desktopMusic){
    desktopMusicRequested = false;
    if(musicEnabled){
      setMusicState('waiting');
      startMusic();
    } else {
      desktopMusic.postMessage('bgm:pause');
    }
    return;
  }
  const shouldResume = musicEnabled && musicPlayer && !musicPlayer.paused;
  musicPlayer?.pause();
  musicPlayer = new Audio(gameSkin === 'switch' ? 'assets/bgm-switch.mp3' : 'assets/bgm-basic.mp3');
  musicPlayer.loop = true;
  musicPlayer.addEventListener('playing',()=>{if(musicEnabled)setMusicState('playing')});
  musicPlayer.addEventListener('error',()=>{if(musicEnabled)setMusicState('error')});
  applyMusicVolume();
  if(shouldResume || musicEnabled) startMusic();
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
function chooseSpecialItem(){
  if(gameMode!=='custom' || specialItemMode!=='random' || Math.random()>=.1) return null;
  return SPECIAL_ITEM_TYPES[Math.floor(Math.random()*SPECIAL_ITEM_TYPES.length)];
}
function updateHud(){
  scoreView.value = scoreFormat.format(score);
  bestView.textContent = scoreFormat.format(best);
  rankScore.value = scoreFormat.format(score);
  rankBest.value = scoreFormat.format(best);
  rankChain.value = scoreFormat.format(bestChain);
  renderSwitchDailyRanking();
  nx.clearRect(0,0,nextCanvas.width,nextCanvas.height);
  paintFruit(nx,nextCanvas.width/2,nextCanvas.height/2,35,next,0,1,true);
  nextCanvas.setAttribute('aria-label',fruit[next].name);
}
function reset(){
  bodies=[]; effects=[]; fallingItems=[]; activeItem=null; bag=[]; score=clock=readyAt=overflow=shake=combo=0;
  magnetBouncePairs=new WeakMap();magnetHopReadyAt=new WeakMap();
  dropCount=0;
  lastSavedClock=0;
  aim=W/2; lastMerge=-10; ended=false; pointer=null;
  currentDrop=null; bestChain=0; overflowWarning=false; overflowCritical=false; overflowCriticalRelease=0; overflowWarningEnter=0; overflowWarningRelease=0;
  scoreSubmittedForRun=false;
  clearSavedGame();
  active=takeFruit(); next=takeFruit(); activeItem=chooseSpecialItem(); overView.hidden=true; updateHud();
}
function clearSavedGame(){
  try {localStorage.removeItem(GAME_SAVE_KEY)} catch {}
  if(resumeButton) resumeButton.hidden=true;
}
function saveGameState(){
  if(!gameRunning || ended || !Array.isArray(bodies)) return;
  const snapshot={
    version:1, savedAt:Date.now(), score, best, active, next, aim, clock, readyAt, dropCount,
    overflow, combo, lastMerge, bestChain, bag, activeItem,
    fallingItems:fallingItems.map(item=>({type:item.type,x:item.x,y:item.y,vy:item.vy,age:item.age})),
    currentDrop:currentDrop?{merges:currentDrop.merges,lastActivity:currentDrop.lastActivity}:null,
    bodies:bodies.filter(p=>!p.dead).map(p=>({level:p.level,x:p.x,y:p.y,vx:p.vx,vy:p.vy,angle:p.angle,spin:p.spin,depth:p.depth,born:p.born,ground:p.ground,entered:p.entered,frozenUntil:p.frozenUntil||0,hasCurrentDrop:Boolean(currentDrop && p.drop===currentDrop)}))
  };
  try {
    localStorage.setItem(GAME_SAVE_KEY,JSON.stringify(snapshot));
    resumeButton.hidden=false;
  } catch {}
}
function readSavedGame(){
  try {
    const value=JSON.parse(localStorage.getItem(GAME_SAVE_KEY));
    if(value?.version!==1 || !Array.isArray(value.bodies) || !Number.isInteger(value.active) || !Number.isInteger(value.next) || value.active<0 || value.next<0 || value.active>=fruit.length || value.next>=fruit.length) return null;
    if(!value.bodies.every(p=>Number.isInteger(p.level) && p.level>=0 && p.level<fruit.length && [p.x,p.y,p.vx,p.vy].every(Number.isFinite))) return null;
    if(value.activeItem!=null && !SPECIAL_ITEM_TYPES.includes(value.activeItem)) return null;
    if(value.fallingItems!==undefined && (!Array.isArray(value.fallingItems) || !value.fallingItems.every(item=>SPECIAL_ITEM_TYPES.includes(item.type) && [item.x,item.y,item.vy].every(Number.isFinite)))) return null;
    return value;
  } catch { return null; }
}
function restoreGameState(value){
  if(!value) return false;
  score=Number.isFinite(value.score)?Math.max(0,value.score):0;
  best=Number.isFinite(value.best)?Math.max(best,value.best):best;
  active=value.active; next=value.next; aim=Number.isFinite(value.aim)?clamp(value.aim,LEFT,RIGHT):W/2;
  dropCount=Number.isInteger(value.dropCount)?Math.max(0,value.dropCount):0;
  clock=Number.isFinite(value.clock)?Math.max(0,value.clock):0;
  lastSavedClock=clock;
  readyAt=Number.isFinite(value.readyAt)?value.readyAt:clock;
  overflow=Number.isFinite(value.overflow)?Math.max(0,value.overflow):0;
  combo=Number.isFinite(value.combo)?value.combo:0;
  lastMerge=Number.isFinite(value.lastMerge)?value.lastMerge:-10;
  bestChain=Number.isFinite(value.bestChain)?value.bestChain:0;
  bag=Array.isArray(value.bag)?value.bag.filter(n=>Number.isInteger(n)&&n>=0&&n<fruit.length):[];
  currentDrop=value.currentDrop?{merges:Number(value.currentDrop.merges)||0,lastActivity:Number(value.currentDrop.lastActivity)||clock}:null;
  activeItem=gameMode==='custom'&&specialItemMode==='random'?value.activeItem||null:null;
  fallingItems=gameMode==='custom'&&specialItemMode==='random'&&Array.isArray(value.fallingItems)?value.fallingItems.map(item=>({type:item.type,x:item.x,y:item.y,vy:item.vy,age:Number.isFinite(item.age)?item.age:0})):[];
  bodies=value.bodies.map(saved=>{
    const p=body(saved.level,saved.x,saved.y,saved.vx,saved.vy,saved.depth||0);
    p.angle=Number.isFinite(saved.angle)?saved.angle:0;
    p.spin=Number.isFinite(saved.spin)?saved.spin:0;
    p.born=Number.isFinite(saved.born)?saved.born:clock;
    p.frozenUntil=Number.isFinite(saved.frozenUntil)?saved.frozenUntil:0;
    p.ground=Boolean(saved.ground);p.entered=Boolean(saved.entered);
    p.drop=saved.hasCurrentDrop?currentDrop:null;
    return p;
  });
  effects=[];shake=0;pointer=null;ended=false;scoreSubmittedForRun=false;overflowWarning=false;overflowCritical=false;overflowCriticalRelease=0;overflowWarningEnter=0;overflowWarningRelease=0;
  overView.hidden=true;updateHud();
  return true;
}
function body(level,x,y,vx=0,vy=0,depth=0){
  return {level,r:fruit[level].radius,x,y,vx,vy,depth,angle:0,spin:0,born:clock,ground:false,entered:false,frozenUntil:0,drop:null};
}
function drop(){
  if(ended || clock<readyAt) return;
  unlockAudio();
  if(!activeItem) playFruitLaunchSound();
  if(activeItem){
    const itemX=clamp(aim,LEFT+SPECIAL_ITEM_RADIUS,RIGHT-SPECIAL_ITEM_RADIUS);
    fallingItems.push({type:activeItem,x:itemX,y:TOP,vy:50,age:0});
    currentDrop=null;
  } else {
  const r=fruit[active].radius;
  const dropped = body(active,clamp(aim,LEFT+r,RIGHT-r),TOP,0,50);
  dropCount++;
  currentDrop = {merges:0, lastActivity:clock};
  dropped.drop = currentDrop;
  bodies.push(dropped);
  }
  active=next; next=takeFruit(); readyAt=clock+.34; updateHud();
  activeItem=chooseSpecialItem();
  saveGameState();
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
function playFruitLaunchSound(){
  if(!sound) return;
  fruitLaunchPlayer.currentTime = 0;
  fruitLaunchPlayer.play().catch(()=>{});
}
function setMusicState(state){
  musicState = state;
}
function startMusic(){
  if(!musicEnabled) return;
  if(desktopMusic){
    if(desktopMusicRequested) return;
    desktopMusicRequested = true;
    desktopMusic.postMessage('bgm:play:'+gameSkin);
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
function applyFruitMagnets(dt){
  const bouncingMagnet=gameMode==='custom' && magnetBounceMode==='on';
  if(!seasonMagnetActive && !(gameMode==='custom' && magnetMode==='on') && !bouncingMagnet) return;
  const tuning=bouncingMagnet?BOUNCY_MAGNET_TUNING:null;
  const attraction=activePhysicsTuning().magnetStrength*(tuning?.attraction||1);
  const pushStrength=gameMode==='custom' && attraction>0 ? physicsTuning.magnetPushStrength : 0;
  const rangeScale=tuning?.range||2.8;
  for(let i=0;i<bodies.length;i++){
    const a=bodies[i];
    if(a.dead || a.frozenUntil>clock) continue;
    for(let j=i+1;j<bodies.length;j++){
      const b=bodies[j];
      if(b.dead || b.level!==a.level || b.frozenUntil>clock) continue;
      const dx=b.x-a.x,dy=b.y-a.y,distance=Math.hypot(dx,dy);
      const range=(a.r+b.r)*rangeScale;
      if(distance<1 || distance>=range) continue;
      const falloff=1-distance/range;
      const acceleration=attraction*falloff*falloff/Math.sqrt(Math.max(.55,a.r/30));
      const impulse=acceleration*dt/distance;
      if(pushStrength>0 && distance<(a.r+b.r)*2.35){
        let blocker=null,blockerDistance=Infinity,blockerSide=1;
        const axisX=dx/distance,axisY=dy/distance;
        for(const candidate of bodies){
          if(candidate.level===a.level || candidate.dead || candidate.frozenUntil>clock) continue;
          const offsetX=candidate.x-a.x,offsetY=candidate.y-a.y;
          const along=offsetX*axisX+offsetY*axisY;
          if(along<=a.r*.35 || along>=distance-b.r*.35) continue;
          const sideOffset=offsetX*axisY-offsetY*axisX;
          const clearance=candidate.r+Math.min(a.r,b.r)*.28;
          const sideDistance=Math.abs(sideOffset);
          if(sideDistance>=clearance || sideDistance>=blockerDistance) continue;
          blocker=candidate;
          blockerDistance=sideDistance;
          blockerSide=sideOffset<0?1:-1;
        }
        if(blocker){
          const sideX=-axisY*blockerSide,sideY=axisX*blockerSide;
          const clearance=blocker.r+Math.min(a.r,b.r)*.28;
          const pressure=pushStrength*(1-blockerDistance/clearance)/Math.sqrt(Math.max(.55,blocker.r/30));
          blocker.vx+=sideX*pressure*dt;
          blocker.vy+=sideY*pressure*dt;
          blocker.ground=false;
        }
      }
      const settledA=a.ground||Math.abs(a.vy)<30;
      const settledB=b.ground||Math.abs(b.vy)<30;
      a.vx+=dx*impulse;a.vy+=dy*impulse;
      b.vx-=dx*impulse;b.vy-=dy*impulse;
      if(tuning && distance<(a.r+b.r)*tuning.hopDistance && !activeDropFor(a,b)){
        const hopStage=clamp(tuning.hopStage||1,1,5);
        const hopVelocity=250+(hopStage-1)*40;
        const hopCooldown=tuning.hopCooldown;
        const readyA=(magnetHopReadyAt.get(a)||0)<=clock;
        const readyB=(magnetHopReadyAt.get(b)||0)<=clock;
        if(readyA&&settledA){a.vy=-hopVelocity;a.ground=false;magnetHopReadyAt.set(a,clock+hopCooldown);}
        if(readyB&&settledB){b.vy=-hopVelocity;b.ground=false;magnetHopReadyAt.set(b,clock+hopCooldown);}
      }
    }
  }
}
function magnetBounceUntil(a,b){
  return magnetBouncePairs.get(a)?.get(b)||0;
}
function startMagnetBounce(a,b){
  const until=clock+MAGNET_BOUNCE_DELAY;
  let aPairs=magnetBouncePairs.get(a);
  if(!aPairs){aPairs=new WeakMap();magnetBouncePairs.set(a,aPairs);}
  let bPairs=magnetBouncePairs.get(b);
  if(!bPairs){bPairs=new WeakMap();magnetBouncePairs.set(b,bPairs);}
  aPairs.set(b,until);bPairs.set(a,until);
}
function clearMagnetBounce(a,b){
  magnetBouncePairs.get(a)?.delete(b);
  magnetBouncePairs.get(b)?.delete(a);
}
function applyMergeShake(x,y,r,streak){
  if(reduce || gameMode!=='custom' || shakeMode==='normal') return;
  const stronger=shakeMode==='strongest';
  const radius=r*(stronger?7.4:5.8);
  const force=(stronger?500:330)+Math.min(streak,5)*22;
  for(const p of bodies){
    if(p.dead) continue;
    const dx=p.x-x,dy=p.y-y,distance=Math.hypot(dx,dy);
    if(distance>=radius) continue;
    const falloff=1-distance/radius;
    const scale=force*falloff/Math.max(1,p.r*.065);
    const inverse=distance?1/distance:0;
    p.vx+=dx*inverse*scale;
    p.vy+=dy*inverse*scale-force*falloff*.18;
    p.ground=false;
  }
}
function merge(a,b){
  const nextLevel = a.level+1;
  const doubleWatermelon = nextLevel===fruit.length;
  const effectFruit = fruit[doubleWatermelon ? a.level : nextLevel];
  const r = effectFruit.radius;
  const x = clamp((a.x+b.x)/2,LEFT+r,RIGHT-r);
  const y = Math.min(floorY()-r,(a.y+b.y)/2);
  const drop = activeDropFor(a,b);
  const gain = scoreMerge(a.level,drop);
  const chain = drop ? drop.merges : 1;
  const streak = Math.max(combo,chain);
  const createsWatermelon = !doubleWatermelon && nextLevel===fruit.length-1;
  a.dead=true;
  b.dead=true;
  if(!doubleWatermelon){
    const created = body(nextLevel,x,y,(a.vx+b.vx)*.38,Math.min(0,(a.vy+b.vy)*.21)-64,chain);
    created.spin=(a.spin+b.spin)*.3;
    created.entered=a.entered || b.entered;
    created.drop=drop;
    bodies.push(created);
    if(createsWatermelon){
      const count=reduce?12:32;
      const puffs=Array.from({length:count},(_,i)=>{
        const angle=Math.PI*2*i/count+Math.random()*.18;
        const speed=45+Math.random()*145;
        return {vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed*.72-28-Math.random()*55,delay:Math.random()*.045,size:.75+Math.random()*1.15};
      });
      effects.push({type:'watermelon-smoke',x,y,r,age:0,puffs});
    }
  }
  score+=gain;
  if(score>best){
    best=score;
    try {localStorage.setItem(BEST_SCORE_KEY,best)} catch {}
  }
  updateHud();
  shake=reduce?0:Math.min(7,2+streak);
  applyMergeShake(x,y,r,streak);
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
  if(p.y>floorY()-p.r){
    p.y=floorY()-p.r;
    if(p.vy>0)p.vy=p.vy>95?-p.vy*.04:0;
    p.ground=true;
  }
}
function contact(a,b,checkMerge){
  const dx=b.x-a.x,dy=b.y-a.y,sum=a.r+b.r,d2=dx*dx+dy*dy;
  const frozenA=a.frozenUntil>clock,frozenB=b.frozenUntil>clock;
  const sameFruit=a.level===b.level;
  // Merge as soon as matching fruit sprites touch, including in magnet modes.
  if(sameFruit && !frozenA && !frozenB && d2<=(sum+1.5)*(sum+1.5)){
    merge(a,b);return;
  }
  if(d2>sum*sum) return;
  if(frozenA && frozenB) return;
  const d=Math.sqrt(d2), ux=d?dx/d:1, uy=d?dy/d:0;
  // Smaller fruit transfer more impact to larger fruit while size still adds inertia.
  const physics=activePhysicsTuning();
  const ia=frozenA?0:1/Math.pow(a.r,physics.weightExponent),ib=frozenB?0:1/Math.pow(b.r,physics.weightExponent),inv=1/(ia+ib);
  if(!inv) return;
  const penetration=(sum-d)*.83*inv;
  a.x-=ux*penetration*ia; a.y-=uy*penetration*ia;
  b.x+=ux*penetration*ib; b.y+=uy*penetration*ib;
  const vx=b.vx-a.vx,vy=b.vy-a.vy, normal=vx*ux+vy*uy;
  if(normal>=0) return;
  if(normal < -30){
    const drop = activeDropFor(a,b);
    if(drop) a.drop=b.drop=drop;
  }
  const restitution=physics.collisionBounce+(normal < -100?.1:0);
  const impulse=-(normal*restitution)*inv;
  const slide=clamp(-(vx*-uy+vy*ux-a.spin*a.r-b.spin*b.r)*inv/3,-impulse*.3,impulse*.3);
  a.vx-=(impulse*ux-slide*uy)*ia; a.vy-=(impulse*uy+slide*ux)*ia;
  b.vx+=(impulse*ux-slide*uy)*ib; b.vy+=(impulse*uy+slide*ux)*ib;
  a.spin-=2*slide*ia/a.r; b.spin-=2*slide*ib/b.r;
}
function pulseNearbyFruits(x,y,radius,horizontalForce,upwardForce){
  for(const p of bodies){
    if(p.dead) continue;
    const dx=p.x-x,dy=p.y-y,distance=Math.hypot(dx,dy);
    if(distance>=radius) continue;
    const falloff=1-distance/radius;
    const inverse=distance?1/distance:0;
    const direction=distance?dx*inverse:(p.x<LEFT+(RIGHT-LEFT)/2?-1:1);
    p.vx+=direction*horizontalForce*falloff;
    p.vy-=upwardForce*falloff;
    p.spin+=direction*falloff*2.8;
    p.ground=false;
  }
}
function showSpecialBurst(x,y,color,message,radius=34){
  const particles=Array.from({length:24},()=>{
    const angle=Math.random()*Math.PI*2,speed=70+Math.random()*230;
    return {vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,size:2+Math.random()*5};
  });
  effects.push({x,y,r:radius,streak:1,gain:0,age:0,color,particles,message});
}
function paintSpecialItemHint(c,x,y,type){
  const descriptions={
    bomb:['폭탄','주변 과일을 없애요'],
    quake:['충격파','과일에 맞으면 튕겨요'],
    fusion:['합체 구슬','성장시키거나 합쳐요'],
    freeze:['얼음','주변 과일을 3초 얼려요']
  }[type];
  if(!descriptions) return;
  const width=160,height=46,radius=10;
  const onRight=x<(LEFT+RIGHT)/2;
  const left=clamp(onRight?x+24:x-width-24,LEFT+3,RIGHT-width-3);
  const top=clamp(y-height/2,6,TOP+16);
  const attachX=onRight?left:left+width;
  c.save();c.lineWidth=1.5;c.strokeStyle='#c99d61';c.fillStyle='#fff8e8';
  c.beginPath();
  if(typeof c.roundRect==='function') c.roundRect(left,top,width,height,radius);
  else {c.moveTo(left+radius,top);c.lineTo(left+width-radius,top);c.quadraticCurveTo(left+width,top,left+width,top+radius);c.lineTo(left+width,top+height-radius);c.quadraticCurveTo(left+width,top+height,left+width-radius,top+height);c.lineTo(left+radius,top+height);c.quadraticCurveTo(left,top+height,left,top+height-radius);c.lineTo(left,top+radius);c.quadraticCurveTo(left,top,left+radius,top);}
  c.fill();c.stroke();
  c.beginPath();c.moveTo(attachX,top+height*.52-5);c.lineTo(onRight?x+18:x-18,y);c.lineTo(attachX,top+height*.52+5);c.closePath();c.fillStyle='#fff8e8';c.fill();c.stroke();
  c.fillStyle='#68482e';c.textAlign='center';c.textBaseline='middle';
  c.font='14px DNFBitBitv2, sans-serif';c.fillText(descriptions[0],left+width/2,top+15);
  c.font='12px DNFBitBitv2, sans-serif';c.fillText(descriptions[1],left+width/2,top+33);
  c.restore();
}
function detonateSpecialItem(item,target=null){
  const {x,y,type}=item;
  if(type==='bomb'){
    let cleared=0;
    for(const p of bodies) if(!p.dead && Math.hypot(p.x-x,p.y-y)<126){p.dead=true;cleared++;}
    showSpecialBurst(x,y,'#f08a43',cleared?`폭탄 · ${cleared}개 제거`:'폭탄!',42);
  } else if(type==='quake'){
    pulseNearbyFruits(x,y,205,340,820);
    shake=reduce?0:15;
    showSpecialBurst(x,y,'#e7b84b','충격파 · 튕김!',68);
  } else if(type==='fusion'){
    const candidates=bodies.filter(p=>!p.dead && p.level<fruit.length-1 && Math.hypot(p.x-x,p.y-y)<195)
      .sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y));
    const a=target && !target.dead && target.level<fruit.length-1?target:candidates[0];
    const b=candidates.find(p=>p!==a);
    if(a && b){
      const level=Math.min(fruit.length-1,Math.max(a.level,b.level)+1);
      const px=(a.x+b.x)/2,py=(a.y+b.y)/2;
      a.dead=b.dead=true;
      const created=body(level,clamp(px,LEFT+fruit[level].radius,RIGHT-fruit[level].radius),Math.min(floorY()-fruit[level].radius,py),0,-75);
      created.entered=true;bodies.push(created);
      const gain=scoreMerge(Math.max(a.level,b.level),null);
      score+=gain;
      if(score>best){best=score;try{localStorage.setItem(BEST_SCORE_KEY,best)}catch{}}
      updateHud();popSound(1);shake=reduce?0:Math.max(shake,4);
      showSpecialBurst(px,py,'#d28be7',`합체! +${scoreFormat.format(gain)}`,fruit[level].radius);
    } else if(a){
      const level=a.level+1,px=a.x,py=a.y;
      a.dead=true;
      const created=body(level,clamp(px,LEFT+fruit[level].radius,RIGHT-fruit[level].radius),Math.min(floorY()-fruit[level].radius,py),a.vx*.25,-95);
      created.entered=true;bodies.push(created);
      const gain=scoreMerge(a.level,null);
      score+=gain;
      if(score>best){best=score;try{localStorage.setItem(BEST_SCORE_KEY,best)}catch{}}
      updateHud();popSound(1);shake=reduce?0:Math.max(shake,4);
      showSpecialBurst(px,py,'#d28be7',`한 단계 성장! +${scoreFormat.format(gain)}`,fruit[level].radius);
    } else showSpecialBurst(x,y,'#d28be7','합칠 과일이 없어요',34);
  } else if(type==='freeze'){
    let frozen=0;
    for(const p of bodies){
      if(p.dead || Math.hypot(p.x-x,p.y-y)>150) continue;
      p.frozenUntil=Math.max(p.frozenUntil,clock+3);p.vx=0;p.vy=0;p.spin=0;p.ground=false;frozen++;
    }
    showSpecialBurst(x,y,'#7dcfe3',frozen?`얼음 · ${frozen}개 3초 정지`:'얼음!',42);
  }
}
function itemImpactTarget(item,fromY,toY){
  const low=Math.min(fromY,toY),high=Math.max(fromY,toY);
  let hit=null,bestDistance=Infinity;
  for(const p of bodies){
    if(p.dead) continue;
    const nearestY=clamp(p.y,low,high);
    const distance=Math.hypot(p.x-item.x,p.y-nearestY);
    if(distance<=p.r+SPECIAL_ITEM_RADIUS && distance<bestDistance){hit=p;bestDistance=distance;}
  }
  return hit;
}
function tickSpecialItems(dt){
  for(const item of fallingItems){
    const previousY=item.y;
    item.age+=dt;item.vy+=1080*dt;item.y+=item.vy*dt;
    const target=itemImpactTarget(item,previousY,item.y);
    if(target){
      item.dead=true;
      detonateSpecialItem({...item,x:target.x,y:target.y},target);
      continue;
    }
    if(item.y+SPECIAL_ITEM_RADIUS>=floorY()){
      item.y=floorY()-SPECIAL_ITEM_RADIUS;
      item.dead=true;
      detonateSpecialItem(item);
    }
  }
  fallingItems=fallingItems.filter(item=>!item.dead);
}
function tick(dt){
  if(ended)return;
  clock+=dt; shake=Math.max(0,shake-23*dt);
  const physics=activePhysicsTuning();
  applyFruitMagnets(dt);
  for(const p of bodies){
    if(p.frozenUntil>clock){p.ground=false;continue;}
    p.ground=false; p.vy+=physics.gravity*dt; p.vx*=1-.24*dt; p.spin*=1-.55*dt;
    p.x+=p.vx*dt; p.y+=p.vy*dt; p.angle+=p.spin*dt;
    if(p.y+p.r>=LINE+8)p.entered=true;
    if(clock-p.born>.86)p.depth=0;
  }
  for(let pass=0;pass<7;pass++){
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
      p.vx*=1-.42*dt; p.spin*=1-.45*dt;
    }
  }
  tickSpecialItems(dt);
  bodies=bodies.filter(p=>!p.dead);
  for(const f of effects)f.age+=dt;
  effects=effects.filter(f=>f.age<.72);
  let criticalOverflowFruitCount = 0;
  let releaseOverflowFruitCount = 0;
  let overflowWarningContact = false;
  for(const p of bodies){
    // The physical entry flag is set only after the fruit crosses well inside
    // the rim. Fruits resting on the upper lip must still count as overflow.
    if(clock-p.born<.32) continue;
    const depth = LINE - (p.y-p.r);
    if(depth<=0) continue;
    overflowWarningContact = true;
    // Enter red at 70% outside; use a lower release threshold to prevent flicker near the boundary.
    const criticalThreshold = p.r*1.4;
    if(depth>=criticalThreshold){
      criticalOverflowFruitCount++;
    }
    if(depth>=p.r*1.2){
      releaseOverflowFruitCount++;
    }
  }
  if(overflowWarningContact){
    overflowWarningRelease=0;
    if(!overflowWarning){
      overflowWarningEnter+=dt;
      if(overflowWarningEnter>=OVERFLOW_WARNING_ENTER_DELAY){
        overflowWarning=true;
        overflowWarningEnter=0;
      }
    }
  }else{
    overflowWarningEnter=0;
    if(overflowWarning){
      overflowWarningRelease+=dt;
      if(overflowWarningRelease>=OVERFLOW_WARNING_RELEASE_DELAY){
        overflowWarning=false;
        overflowWarningRelease=0;
      }
    }
  }
  if(criticalOverflowFruitCount>=2){
    overflowCritical=true;
    overflowCriticalRelease=0;
  }else if(overflowCritical){
    if(releaseOverflowFruitCount>=2){
      overflowCriticalRelease=0;
    }else{
      overflowCriticalRelease+=dt;
      if(overflowCriticalRelease>=OVERFLOW_CRITICAL_RELEASE_DELAY){
        overflowCritical=false;
        overflowCriticalRelease=0;
      }
    }
  }
  overflow = overflowCritical
    ? Math.min(OVERFLOW_GAMEOVER_DELAY,overflow+dt)
    : 0;
  if(overflow>=OVERFLOW_GAMEOVER_DELAY){
    ended=true; resultView.textContent=scoreFormat.format(score)+'점';
    overView.hidden=false; document.querySelector('#again').focus();
    clearSavedGame();
    if(!scoreSubmittedForRun){scoreSubmittedForRun=true;submitScoreRecord(score,playerNickname);}
  }
}
function ellipse(c,x,y,rx,ry,color,rotation=0){
  c.beginPath();c.ellipse(x,y,rx,ry,rotation,0,Math.PI*2);c.fillStyle=color;c.fill();
}
function paintSpecialItem(c,x,y,r,type){
  c.save();c.translate(x,y);c.lineWidth=Math.max(1.5,r*.1);c.lineCap='round';c.lineJoin='round';
  const colors={bomb:['#ed824d','#863f38'],quake:['#f0bd4c','#916021'],fusion:['#cf87dc','#744085'],freeze:['#89d4e2','#3e8297']}[type]||['#ed824d','#863f38'];
  ellipse(c,0,0,r,r,colors[0]);
  c.beginPath();c.arc(0,0,r*.78,0,Math.PI*2);c.strokeStyle=colors[1];c.lineWidth=Math.max(1.4,r*.1);c.stroke();
  if(type==='bomb'){
    c.beginPath();c.moveTo(r*.25,-r*.7);c.quadraticCurveTo(r*.42,-r*1.08,r*.72,-r*.92);c.strokeStyle='#65402c';c.stroke();
    ellipse(c,r*.78,-r*.91,r*.13,r*.13,'#ffe58a');
    ellipse(c,-r*.25,-r*.24,r*.1,r*.1,'#fff4cf');
  } else if(type==='quake'){
    c.beginPath();c.moveTo(-r*.35,-r*.22);c.lineTo(-r*.08,r*.03);c.lineTo(-r*.27,r*.03);c.lineTo(r*.28,r*.42);c.strokeStyle='#fff4cf';c.lineWidth=Math.max(2,r*.16);c.stroke();
  } else if(type==='fusion'){
    c.beginPath();c.moveTo(0,-r*.48);c.lineTo(0,r*.48);c.moveTo(-r*.48,0);c.lineTo(r*.48,0);c.moveTo(-r*.32,-r*.32);c.lineTo(r*.32,r*.32);c.moveTo(r*.32,-r*.32);c.lineTo(-r*.32,r*.32);c.strokeStyle='#fff4ef';c.lineWidth=Math.max(1.5,r*.11);c.stroke();
  } else if(type==='freeze'){
    c.beginPath();c.moveTo(0,-r*.53);c.lineTo(0,r*.53);c.moveTo(-r*.46,-r*.27);c.lineTo(r*.46,r*.27);c.moveTo(r*.46,-r*.27);c.lineTo(-r*.46,r*.27);c.strokeStyle='#f3fcff';c.lineWidth=Math.max(1.5,r*.1);c.stroke();
  }
  c.restore();
}
function paintFrozenOverlay(c,p){
  const r=p.r;
  c.save();c.translate(p.x,p.y);c.rotate(p.angle);c.globalAlpha=.58+.08*Math.sin(clock*8);
  c.beginPath();c.arc(0,0,r*.96,0,Math.PI*2);
  c.fillStyle='rgba(108,220,246,.18)';c.fill();
  c.strokeStyle='#d9fbff';c.lineWidth=Math.max(2,r*.07);c.stroke();
  const sx=r*.53,sy=-r*.53,size=r*.19;
  c.beginPath();
  for(let i=0;i<6;i++){
    const a=i*Math.PI/3;
    const dx=Math.cos(a)*size,dy=Math.sin(a)*size;
    c.moveTo(sx-dx,sy-dy);c.lineTo(sx+dx,sy+dy);
    for(const side of [-1,1]){
      const ex=sx+dx*side,ey=sy+dy*side;
      c.moveTo(ex,ey);c.lineTo(ex-dx*.38+dy*.32,ey-dy*.38-dx*.32);
    }
  }
  c.strokeStyle='#f3ffff';c.lineWidth=Math.max(1.5,r*.055);c.lineCap='round';c.stroke();
  c.restore();
}
function paintWatermelonSmoke(c,fx){
  const lifetime=.48;
  // A quick impact ring makes the burst read clearly before the smoke spreads.
  if(fx.age<.16){
    const ringProgress=fx.age/.16;
    c.save();
    c.globalAlpha=(1-ringProgress)*.85;
    c.beginPath();
    c.arc(fx.x,fx.y,fx.r*(.48+ringProgress*.82),0,Math.PI*2);
    c.strokeStyle='#fff4c6';
    c.lineWidth=Math.max(2,fx.r*(.12*(1-ringProgress)+.025));
    c.stroke();
    c.restore();
  }
  for(const puff of fx.puffs){
    const t=clamp((fx.age-puff.delay)/lifetime,0,1);
    if(t<=0) continue;
    const alpha=Math.pow(1-t,1.05)*.78;
    const px=fx.x+puff.vx*t;
    const py=fx.y+puff.vy*t-fx.r*.12*t;
    const size=fx.r*(.12+puff.size*.34*t);
    ellipse(c,px,py,size*1.22,size*.9,`rgba(226,218,197,${alpha})`);
    ellipse(c,px-size*.18,py-size*.17,size*.62,size*.5,`rgba(255,248,225,${alpha*.82})`);
  }
}
function paintClassicFruit(c,x,y,r,level,angle,scale=1,worried=false){
  const [light,dark] = CLASSIC_PALETTE[level];
  c.save();c.translate(x,y);c.scale(r*scale,r*scale);c.rotate(angle);
  ellipse(c,0,0,1,1,dark);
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
  const scale = .82;
  const verticalScale = scale * 116 / 90;
  const cloudX = x + 55 * scale;
  const cloudY = TOP - fruitRadius * .27 - 27 * scale;
  ctx.drawImage(dropCloudSprite, cloudX-80*scale, cloudY-50*verticalScale,160*scale,90*verticalScale);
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

  const rimTop = LINE - 47;
  const boxColor=gameSkin==='switch'?'#ead8ad':themeColors.box;
  const frameColor=gameSkin==='switch'?'#f2d779':themeColors.elements;
  const floor = floorY();
  const glass = gfx.createLinearGradient(0,LINE,0,floor);
  glass.addColorStop(0,hexRgba(blendHex(boxColor,'#fff7df',.45),.82));
  glass.addColorStop(1,hexRgba(blendHex(boxColor,'#fffdf0',.25),.9));
  gfx.beginPath();
  const wallLeft = LEFT - FRAME / 2;
  const wallRight = RIGHT + FRAME / 2;
  gfx.roundRect(wallLeft,LINE,wallRight-wallLeft,floor+FRAME/2-LINE,12);
  gfx.fillStyle=glass;
  gfx.fill();
  gfx.lineWidth=FRAME;
  gfx.strokeStyle=frameColor;
  gfx.stroke();

  gfx.beginPath();
  gfx.moveTo(wallLeft, LINE);
  gfx.lineTo(LEFT+35, rimTop);
  gfx.lineTo(RIGHT-35, rimTop);
  gfx.lineTo(wallRight, LINE);
  gfx.closePath();
  const lid = gfx.createLinearGradient(0,rimTop,0,LINE+5);
  lid.addColorStop(0,hexRgba(blendHex(boxColor,'#fff3c7',.58),.86));
  lid.addColorStop(1,hexRgba(blendHex(boxColor,'#d9b968',.28),.88));
  gfx.fillStyle=lid;
  gfx.fill();
  gfx.lineJoin='round';
  gfx.strokeStyle=overflowCritical?'#cc4f4e':overflowWarning?'#e8874f':frameColor;
  gfx.stroke();

  if(!ended){
    const r = activeItem ? SPECIAL_ITEM_RADIUS : fruit[active].radius;
    const x = clamp(aim, LEFT+r, RIGHT-r);
    gfx.beginPath();
    gfx.moveTo(x, TOP-4);
    gfx.lineTo(x, floor-3);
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
    if(clock>=readyAt){
      if(activeItem){paintSpecialItem(gfx,x,TOP,r,activeItem);paintSpecialItemHint(gfx,x,TOP,activeItem);}
      else paintFruit(gfx, x, TOP, r, active, 0);
    }
  }
  for(const p of bodies){
    const age=clock-p.born;
    const scale=p.level>0 && p.depth && !reduce?1+.19*Math.sin(age*25)*Math.max(0,1-age*3):1;
    if(p.y+p.r>=floor-9)ellipse(gfx,p.x,floor-2,p.r*.84,4,'#71542d38');
    const trembling = overflowWarning && !reduce && !ended;
    const amplitude = 1.2 + Math.min(2,overflow*2/OVERFLOW_GAMEOVER_DELAY);
    const phase = clock*77 + p.x*.12 + p.y*.08;
    const trembleX = trembling ? Math.sin(phase)*amplitude : 0;
    const trembleY = trembling ? Math.cos(phase*1.13)*amplitude*.55 : 0;
    const tilt = trembling ? Math.sin(phase*.91)*.035 : 0;
    paintFruit(gfx,p.x+trembleX,p.y+trembleY,p.r,p.level,p.angle+tilt,scale,false,overflowWarning);
    if(p.frozenUntil>clock) paintFrozenOverlay(gfx,p);
  }
  for(const item of fallingItems) paintSpecialItem(gfx,item.x,item.y,SPECIAL_ITEM_RADIUS,item.type);
  for(const f of effects){
    if(f.type==='watermelon-smoke'){
      paintWatermelonSmoke(gfx,f);
      continue;
    }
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
    gfx.textAlign='center';gfx.font=f.streak>1?'24px DNFBitBitv2':'17px DNFBitBitv2';
    gfx.lineWidth=5;gfx.strokeStyle='#302040';gfx.fillStyle='#ffe394';
    const message=f.message||(f.streak>1?f.streak+'연쇄!  +'+scoreFormat.format(f.gain):'+'+scoreFormat.format(f.gain));
    const tx=clamp(f.x,72,W-72),ty=Math.max(28,f.y-f.r-9-v*40);
    if(message){gfx.strokeText(message,tx,ty);gfx.fillText(message,tx,ty);}gfx.restore();
  }
  gfx.restore();
}
function aimAt(e){const box=game.getBoundingClientRect();aim=clamp((e.clientX-box.left)*W/box.width,LEFT,RIGHT);}
game.addEventListener('pointerdown',e=>{
  if(e.button!==0 || pointer!==null || ended)return;
  pointer=e.pointerId;game.focus({preventScroll:true});game.setPointerCapture(pointer);aimAt(e);unlockAudio();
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
  if(!gameRunning || ended || e.altKey || e.ctrlKey || e.metaKey || e.target?.closest?.('button,input,textarea,select,[contenteditable="true"],[role="menu"]'))return;
  if(debugEnabled && /^[1-9]$/.test(e.key)){
    const debugLevels=[null,0,1,2,3,4,5,6,7,9];
    active=debugLevels[Number(e.key)];
    readyAt=clock;
    updateHud();
    e.preventDefault();
    return;
  }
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
} else setBrowserMusicTrack();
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
document.querySelector('#again').addEventListener('click',()=>{
  reset();
  unlockAudio();
  game.focus();
});
// Radial midpoints of the PNG's band, measured from its center at (600, 630).
const switchRingRadii = [368.5, 364.5, 363.5, 357.5, 354.5, 361, 360, 359.5, 360.5, 357.5, 386.5];
function addEvolutionFruits(ring){
  fruit.forEach((item,index)=>{
    const icon=document.createElement('img');
    // The basic SVG places its chevrons halfway between 30-degree steps.
    const basicAngle = (-60 + index * 30) * Math.PI / 180;
    icon.dataset.fruitLevel = index;
    icon.addEventListener('error',()=>useBasicFruitIcon(icon));
    setFruitIcon(icon);
    icon.alt=item.name;
    icon.style.left = 'var(--ring-x, ' + (50 + 36 * Math.cos(basicAngle)) + '%)';
    icon.style.top = 'var(--ring-y, ' + (50 + 36 * Math.sin(basicAngle)) + '%)';
    if(ring === evolution){
      const angle = (-58 + index * 295 / (fruit.length - 1)) * Math.PI / 180;
      const radius = switchRingRadii[index] * 135 / 1254;
      icon.style.setProperty('--switch-ring-x', (50 + radius * Math.cos(angle)) + '%');
      icon.style.setProperty('--switch-ring-y', (50 + radius * Math.sin(angle)) + '%');
    }
    ring.append(icon);
  });
}
addEvolutionFruits(evolution);
function startFreshGame({closeResumePrompt=false}={}){
  reset();
  gameRunning = true;
  startMenu.hidden = true;
  gameScreen.hidden = false;
  if(closeResumePrompt && resumePrompt.open) resumePrompt.close();
  refreshSwitchDailyRanking();
  render();
  unlockAudio();
  saveGameState();
  requestAnimationFrame(()=>{
    if(gameRunning && !ended && !gameScreen.hidden) game.focus({preventScroll:true});
  });
}
startButton.addEventListener('click', ()=>{
  if(!saveNickname()) return;
  const saved=readSavedGame();
  if(saved && Number.isInteger(saved.dropCount) && saved.dropCount>PROGRESS_CONFIRM_DROP_THRESHOLD){
    resumeButton.hidden=false;
    resumePrompt.showModal();
    return;
  }
  if(saved) clearSavedGame();
  startFreshGame();
});
startNewGameButton.addEventListener('click',()=>{
  startFreshGame({closeResumePrompt:true});
});
resumeButton.addEventListener('click',()=>{
  const saved=readSavedGame();
  if(!restoreGameState(saved)){
    clearSavedGame();
    resumePrompt.close();
    return;
  }
  resumePrompt.close();
  gameRunning=true;
  startMenu.hidden=true;
  gameScreen.hidden=false;
  refreshSwitchDailyRanking();
  game.focus();
  unlockAudio();
  saveGameState();
});
resumePrompt.addEventListener('close',()=>{if(!gameRunning) startButton.focus();});
if(readSavedGame()) resumeButton.hidden=false;
else clearSavedGame();
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')saveGameState();});
window.addEventListener('pagehide',saveGameState);
window.addEventListener('beforeunload',saveGameState);
const settingsDialog = document.querySelector('#settings-dialog');
const settingsMusic = document.querySelector('#settings-music');
const settingsSound = document.querySelector('#settings-sound');
const volumeSlider = document.querySelector('#music-volume');
const volumeValue = document.querySelector('#music-volume-value');
const physicsControls = {
  gravity:{input:document.querySelector('#physics-gravity'),output:document.querySelector('#physics-gravity-value'),format:value=>scoreFormat.format(value)},
  weightExponent:{input:document.querySelector('#physics-weight'),output:document.querySelector('#physics-weight-value'),format:value=>Number(value).toFixed(1)},
  collisionBounce:{input:document.querySelector('#physics-bounce'),output:document.querySelector('#physics-bounce-value'),format:value=>Number(value).toFixed(2)},
  magnetStrength:{input:document.querySelector('#physics-magnet'),output:document.querySelector('#physics-magnet-value'),format:value=>scoreFormat.format(value)},
  magnetPushStrength:{input:document.querySelector('#physics-magnet-push'),output:document.querySelector('#physics-magnet-push-value'),format:value=>scoreFormat.format(value)}
};
for(const control of Object.values(physicsControls)){
  control.range=control.input.parentElement;
  control.marker=control.range.querySelector('.physics-default-marker');
}
const physicsDefaultsButton = document.querySelector('#physics-defaults');
function syncPhysicsMarkers(){
  for(const [key,control] of Object.entries(physicsControls)){
    const min=Number(control.input.min),max=Number(control.input.max);
    const ratio=(DEFAULT_PHYSICS_TUNING[key]-min)/(max-min);
    const width=control.range.clientWidth;
    control.marker.style.left=width>=18?`${9+ratio*(width-18)}px`:`${ratio*100}%`;
  }
}
function syncPhysicsControls(){
  for(const [key,control] of Object.entries(physicsControls)){
    control.input.value=String(physicsTuning[key]);
    control.output.value=control.format(physicsTuning[key]);
    control.output.textContent=control.format(physicsTuning[key]);
  }
  syncPhysicsMarkers();
}
function savePhysicsTuning(){
  try {localStorage.setItem(PHYSICS_TUNING_KEY,JSON.stringify(physicsTuning))} catch {}
}
syncPhysicsControls();
for(const [key,control] of Object.entries(physicsControls)){
  control.input.addEventListener('input',()=>{
    physicsTuning[key]=Number(control.input.value);
    syncPhysicsControls();
    savePhysicsTuning();
  });
}
physicsDefaultsButton.addEventListener('click',()=>{
  physicsTuning={...DEFAULT_PHYSICS_TUNING};
  syncPhysicsControls();
  savePhysicsTuning();
});
for(const button of document.querySelectorAll('[data-physics-reset]')){
  button.addEventListener('click',()=>{
    const key=button.dataset.physicsReset;
    if(!Object.hasOwn(DEFAULT_PHYSICS_TUNING,key)) return;
    physicsTuning[key]=DEFAULT_PHYSICS_TUNING[key];
    syncPhysicsControls();
    savePhysicsTuning();
  });
}
const physicsHelpButtons=document.querySelectorAll('[data-physics-help]');
for(const button of physicsHelpButtons){
  button.addEventListener('click',()=>{
    const help=document.getElementById(button.dataset.physicsHelp);
    const open=help.hidden;
    for(const other of physicsHelpButtons){
      other.setAttribute('aria-expanded','false');
      document.getElementById(other.dataset.physicsHelp).hidden=true;
    }
    help.hidden=!open;
    button.setAttribute('aria-expanded',String(open));
  });
}
window.addEventListener('resize',syncPhysicsMarkers);
if(typeof ResizeObserver==='function'){
  const physicsMarkerObserver=new ResizeObserver(syncPhysicsMarkers);
  for(const control of Object.values(physicsControls)) physicsMarkerObserver.observe(control.range);
}

const skinChoices = document.querySelectorAll('input[name="game-skin"]');
const gameModeChoices = document.querySelectorAll('input[name="game-mode"]');
const customGameOptions = document.querySelector('#custom-game-options');
const shakeModeChoices = document.querySelectorAll('input[name="shake-mode"]');
const magnetModeChoices = document.querySelectorAll('input[name="magnet-mode"]');
const seasonMagnetLock = document.querySelector('#season-magnet-lock');
const magnetBounceModeChoices = document.querySelectorAll('input[name="magnet-bounce-mode"]');
const specialItemChoices = document.querySelectorAll('input[name="special-items"]');
const basicThemeOptions = document.querySelector('#basic-theme-options');
const customThemeControls = document.querySelector('#custom-theme-controls');
const themePresetChoices = document.querySelectorAll('input[name="theme-preset"]');
const themeBackgroundStyleChoices = document.querySelectorAll('input[name="theme-background-style"]');
const themeInputs = {
  background:document.querySelector('#theme-background'),
  box:document.querySelector('#theme-box'),
  elements:document.querySelector('#theme-elements')
};
function blendHex(first,second,amount){
  const a=first.match(/[0-9a-f]{2}/gi).map(n=>parseInt(n,16));
  const b=second.match(/[0-9a-f]{2}/gi).map(n=>parseInt(n,16));
  return '#'+a.map((n,i)=>Math.round(n+(b[i]-n)*amount).toString(16).padStart(2,'0')).join('');
}
function hexRgba(hex,alpha){
  const [r,g,b]=hex.match(/[0-9a-f]{2}/gi).map(n=>parseInt(n,16));
  return `rgba(${r},${g},${b},${alpha})`;
}
function applyThemeColors(save=false){
  const backgroundTile=blendHex(themeColors.background,'#9c713d',.2);
  document.body.style.setProperty('--fruitpop-theme-bg',themeColors.background);
  document.body.style.setProperty('--fruitpop-theme-tile',backgroundTile);
  document.body.style.setProperty('--fruitpop-theme-box',themeColors.box);
  document.body.style.setProperty('--fruitpop-theme-elements',themeColors.elements);
  document.body.style.setProperty('--fruitpop-theme-elements-light',blendHex(themeColors.elements,'#fff8e4',.6));
  document.body.style.setProperty('--fruitpop-theme-elements-dark',blendHex(themeColors.elements,'#bb8c48',.32));
  document.body.dataset.themeBackgroundStyle=themeBackgroundStyle;
  for(const [key,input] of Object.entries(themeInputs)) input.value=themeColors[key];
  for(const choice of themePresetChoices) choice.checked=choice.value===themePreset;
  basicThemeOptions.hidden=gameSkin==='switch';
  customThemeControls.hidden=themePreset!=='custom';
  document.body.dataset.themePreset=themePreset;
  if(save){
    configuredThemeColors={...themeColors};configuredThemePreset=themePreset;
    try {localStorage.setItem(THEME_KEY,JSON.stringify(themeColors));localStorage.setItem(THEME_PRESET_KEY,themePreset)} catch {}
  }
  if(gameRunning) render();
}
for(const choice of themePresetChoices){
  choice.addEventListener('change',()=>{
    if(!choice.checked) return;
    themePreset=choice.value;
    if(themePreset!=='custom') themeColors={...THEME_PRESETS[themePreset]};
    applyThemeColors(true);
  });
}
for(const choice of themeBackgroundStyleChoices){
  choice.addEventListener('change',()=>{
    if(!choice.checked) return;
    configuredThemeBackgroundStyle=choice.value;
    themeBackgroundStyle=configuredThemeBackgroundStyle;
    document.body.dataset.themeBackgroundStyle=themeBackgroundStyle;
    try {localStorage.setItem(THEME_BACKGROUND_STYLE_KEY,configuredThemeBackgroundStyle)} catch {}
  });
}
for(const [key,input] of Object.entries(themeInputs)){
  input.addEventListener('input',()=>{
    themePreset='custom';
    themeColors[key]=input.value;
    applyThemeColors(true);
  });
}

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
  basicThemeOptions.hidden=gameSkin==='switch';
  if(gameSkin === 'switch' && !dropCloudSprite.hasAttribute('src')){
    for(const item of fruit){
      const filename = encodeURIComponent(item.file);
      item.sprite.src = 'assets/fruits/' + filename;
      item.worriedSprite.src = 'assets/fruits/worried/' + filename;
    }
    dropCloudSprite.src = 'assets/drop-cloud.svg';
  }
  document.querySelectorAll('[data-fruit-level]').forEach(setFruitIcon);
  if(gameRunning) updateHud();
}
function chooseGameSkin(skin){
  if(gameSkin === skin) return;
  preferredGameSkin=skin;
  gameSkin = skin;
  try {localStorage.setItem(SKIN_KEY,skin)} catch {}
  applyGameSkin();
  refreshSwitchDailyRanking();
  setBrowserMusicTrack();
}
function syncGameModeSettings(){
  const custom=gameMode==='custom';
  customGameOptions.disabled=!custom;
  document.body.dataset.gameMode=gameMode;
  for(const choice of gameModeChoices) choice.checked=choice.value===gameMode;
  shakeMode=custom?configuredShakeMode:'normal';
  magnetMode=custom?configuredMagnetMode:'off';
  magnetBounceMode=custom?configuredMagnetBounceMode:'off';
  specialItemMode=custom?configuredSpecialItemMode:'none';
  for(const choice of shakeModeChoices) choice.checked=choice.value===(custom?configuredShakeMode:'normal');
  for(const choice of magnetModeChoices) choice.checked=choice.value===(custom?configuredMagnetMode:'off');
  for(const choice of magnetModeChoices) choice.disabled=seasonMagnetActive;
  if(seasonMagnetLock) seasonMagnetLock.hidden=!seasonMagnetActive;
  for(const choice of magnetBounceModeChoices) choice.checked=choice.value===(custom?configuredMagnetBounceMode:'off');
  for(const choice of specialItemChoices) choice.checked=choice.value===(custom?specialItemMode:'none');
  for(const choice of skinChoices) choice.checked=choice.value===preferredGameSkin;
  themeColors={...configuredThemeColors};
  themePreset=configuredThemePreset;
  themeBackgroundStyle=configuredThemeBackgroundStyle;
  for(const choice of themeBackgroundStyleChoices) choice.checked=choice.value===themeBackgroundStyle;
  gameSkin=preferredGameSkin;
}
function changeGameMode(mode){
  gameMode=mode==='custom'?'custom':'original';
  try {localStorage.setItem(GAME_MODE_KEY,gameMode)} catch {}
  syncGameModeSettings();
  if(gameMode==='original'){
    activeItem=null;fallingItems=[];
  }
  applyGameSkin();
  applyThemeColors();
  refreshSwitchDailyRanking();
  if(gameRunning){setBrowserMusicTrack();saveGameState();}
}
for(const choice of skinChoices){
  choice.addEventListener('change',()=>{if(choice.checked) chooseGameSkin(choice.value);});
}
applyThemeColors();
applyGameSkin();
syncGameModeSettings();

const nicknameMoods=['기쁜','행복한','화난','졸린','신나는','차분한','용감한','상큼한','배고픈','반짝이는','수줍은','씩씩한'];
const nicknameFruits=['사과','수박','복숭아','포도','딸기','오렌지','배','멜론','파인애플','체리','오이'];
function randomNickname(){
  return nicknameMoods[Math.floor(Math.random()*nicknameMoods.length)]+' '+nicknameFruits[Math.floor(Math.random()*nicknameFruits.length)];
}
function saveNickname(){
  const value=nicknameInput.value.trim().replace(/\s+/g,' ').slice(0,14);
  if(!value){nicknameStatus.textContent='닉네임을 입력해 주세요.';return false;}
  playerNickname=value;
  nicknameInput.value=value;
  try {
    localStorage.setItem(NICKNAME_KEY,value);
    nicknameStatus.textContent='닉네임을 저장했어요.';
  } catch {
    nicknameStatus.textContent='닉네임은 이번 실행에 적용됐지만 기기에 저장하지 못했어요.';
  }
  return true;
}
try {playerNickname=localStorage.getItem(NICKNAME_KEY)||''} catch {}
if(!playerNickname){
  playerNickname=randomNickname();
  try {localStorage.setItem(NICKNAME_KEY,playerNickname)} catch {}
}
nicknameInput.value=playerNickname;
nicknameForm.addEventListener('submit',event=>{event.preventDefault();saveNickname();});
saveNicknameButton.addEventListener('click',saveNickname);
nicknameInput.addEventListener('input',()=>{
  const value=nicknameInput.value.trim().replace(/\s+/g,' ').slice(0,14);
  nicknameStatus.textContent=!value?'닉네임을 입력해 주세요.':value===playerNickname?'현재 저장된 닉네임이에요.':'바꾼 닉네임을 적용하려면 저장을 눌러주세요.';
});

for(const choice of gameModeChoices) choice.addEventListener('change',()=>{if(choice.checked)changeGameMode(choice.value)});
for(const choice of shakeModeChoices){
  choice.checked=choice.value===(gameMode==='custom'?configuredShakeMode:'normal');
  choice.addEventListener('change',()=>{
    if(!choice.checked) return;
    configuredShakeMode=choice.value;
    shakeMode=gameMode==='custom'?configuredShakeMode:'normal';
    try {localStorage.setItem(SHAKE_MODE_KEY,configuredShakeMode)} catch {}
  });
}
for(const choice of magnetModeChoices){
  choice.checked=choice.value===(gameMode==='custom'?configuredMagnetMode:'off');
  choice.addEventListener('change',()=>{
    if(!choice.checked) return;
    configuredMagnetMode=choice.value==='on'?'on':'off';
    magnetMode=gameMode==='custom'?configuredMagnetMode:'off';
    try {localStorage.setItem(MAGNET_MODE_KEY,configuredMagnetMode)} catch {}
  });
}
for(const choice of magnetBounceModeChoices){
  choice.checked=choice.value===(gameMode==='custom'?configuredMagnetBounceMode:'off');
  choice.addEventListener('change',()=>{
    if(!choice.checked) return;
    configuredMagnetBounceMode=choice.value==='on'?'on':'off';
    magnetBounceMode=gameMode==='custom'?configuredMagnetBounceMode:'off';
    try {localStorage.setItem(MAGNET_BOUNCE_MODE_KEY,configuredMagnetBounceMode)} catch {}
  });
}
for(const choice of specialItemChoices){
  choice.checked=choice.value===(gameMode==='custom'?configuredSpecialItemMode:'none');
  choice.addEventListener('change',()=>{
    if(!choice.checked) return;
    configuredSpecialItemMode=choice.value==='random'?'random':'none';
    specialItemMode=gameMode==='custom'?configuredSpecialItemMode:'none';
    if(specialItemMode==='none') activeItem=null;
    try {localStorage.setItem(SPECIAL_ITEMS_KEY,configuredSpecialItemMode)} catch {}
  });
}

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
settingsSound.addEventListener('click',()=>{
  sound=!sound;
  saveAudioSettings();
  syncSettings();
  if(effectsGain) effectsGain.gain.value = sound ? 1 : 0;
  if(sound) unlockAudio();
  else {
    fruitLaunchPlayer.pause();
    fruitLaunchPlayer.currentTime = 0;
  }
});
volumeSlider.addEventListener('input',()=>{
  musicVolume=Number(volumeSlider.value)/100;
  applyMusicVolume();
  saveAudioSettings();
  syncSettings();
});
settingsDialog.addEventListener('close',()=>{
  syncSettings();
  if(gameRunning && !ended) game.focus({preventScroll:true});
});
syncSettings();
setMusicState(musicEnabled ? 'waiting' : 'paused');

const debugToggle = document.querySelector('#debug-toggle');
const debugStatus = document.querySelector('#debug-status');
const debugHelp = document.querySelector('#debug-help');
const debugPasswordForm = document.querySelector('#debug-password-form');
const debugPassword = document.querySelector('#debug-password');
const debugPasswordError = document.querySelector('#debug-password-error');
function syncDebugMode(){
  debugStatus.textContent=debugEnabled?'켜짐 · 숫자 1–8로 크기 선택, 9로 멜론 선택':'꺼짐';
  debugHelp.hidden=!debugEnabled;
  debugToggle.textContent=debugEnabled?'디버그 모드 끄기':'디버그 모드 켜기';
  debugToggle.setAttribute('aria-pressed',String(debugEnabled));
  document.body.toggleAttribute('data-debug-mode',debugEnabled);
}
debugToggle.addEventListener('click',()=>{
  if(debugEnabled){
    debugEnabled=false;
    debugPasswordForm.hidden=true;
    syncDebugMode();
  } else {
    debugPasswordError.hidden=true;
    debugPasswordForm.hidden=false;
    debugPassword.focus();
  }
});
debugPasswordForm.addEventListener('submit',event=>{
  event.preventDefault();
  if(debugPassword.value!=='gwpass'){
    debugPasswordError.hidden=false;
    debugPassword.setAttribute('aria-invalid','true');
    debugPassword.select();
    return;
  }
  debugEnabled=true;
  debugPasswordForm.reset();
  debugPasswordError.hidden=true;
  debugPassword.removeAttribute('aria-invalid');
  debugPasswordForm.hidden=true;
  syncDebugMode();
});
document.querySelector('#debug-cancel').addEventListener('click',()=>{
  debugPasswordForm.reset();
  debugPasswordError.hidden=true;
  debugPassword.removeAttribute('aria-invalid');
  debugPasswordForm.hidden=true;
});
syncDebugMode();

const gameMenuToggle = document.querySelector('#game-menu-toggle');
const gameMenu = document.querySelector('#game-menu');
function closeGameMenu(){
  gameMenu.hidden = true;
  gameMenuToggle.setAttribute('aria-expanded','false');
}
function placeGameMenu(){
  if(gameMenu.hidden) return;
  const anchor=gameMenuToggle.getBoundingClientRect();
  const menuWidth=Math.min(164,window.innerWidth-16);
  const left=clamp(anchor.right-menuWidth,8,window.innerWidth-menuWidth-8);
  gameMenu.style.left=left+'px';
  gameMenu.style.top=(anchor.bottom+6)+'px';
}
gameMenuToggle.addEventListener('click',event=>{
  event.stopPropagation();
  gameMenu.hidden = !gameMenu.hidden;
  gameMenuToggle.setAttribute('aria-expanded',String(!gameMenu.hidden));
  if(!gameMenu.hidden) placeGameMenu();
});
window.addEventListener('resize',placeGameMenu);
document.addEventListener('click',event=>{
  if(!gameMenu.hidden && !gameMenu.contains(event.target) && !gameMenuToggle.contains(event.target)) closeGameMenu();
});
document.addEventListener('keydown',event=>{
  if(event.key === 'Escape' && !gameMenu.hidden){closeGameMenu();gameMenuToggle.focus();}
});
function performGameMenuAction(action){
  if(action === 'new'){
    reset();
    unlockAudio();
    game.focus();
  } else if(action === 'home'){
    clearSavedGame();
    gameRunning=false;
    pointer=null;
    gameScreen.hidden=true;
    startMenu.hidden=false;
    resumeButton.hidden=!readSavedGame();
    checkWeeklyChampionNotice();
    startButton.focus();
  } else if(action === 'ranking'){
    openRankings();
  } else if(action === 'settings'){
    settingsDialog.showModal();
  }
}
gameMenu.addEventListener('click',event=>{
  const action=event.target.closest('[data-game-action]')?.dataset.gameAction;
  if(!action) return;
  closeGameMenu();
  if((action==='new' || action==='home') && !ended && dropCount>PROGRESS_CONFIRM_DROP_THRESHOLD){
    pendingGameMenuAction=action;
    const goingHome=action==='home';
    gameMenuConfirmTitle.textContent=goingHome?'메인 화면으로 이동할까요?':'새 게임을 시작할까요?';
    gameMenuConfirmMessage.textContent=goingHome
      ?'현재 게임을 종료하고 메인 화면으로 이동합니다.'
      :'현재 게임 진행을 끝내고 새 게임을 시작합니다.';
    gameMenuConfirmAction.textContent=goingHome?'메인 화면 이동':'새 게임';
    gameMenuConfirm.showModal();
    return;
  }
  performGameMenuAction(action);
});
gameMenuConfirmAction.addEventListener('click',()=>{
  const action=pendingGameMenuAction;
  pendingGameMenuAction=null;
  gameMenuConfirm.close();
  if(action) performGameMenuAction(action);
});
gameMenuConfirmCancel.addEventListener('click',()=>gameMenuConfirm.close());
gameMenuConfirm.addEventListener('close',()=>{
  pendingGameMenuAction=null;
  if(gameRunning && !ended) game.focus({preventScroll:true});
});

const menuInfo = document.querySelector('#menu-info');
const menuInfoTitle = document.querySelector('#menu-info-title');
const menuInfoText = document.querySelector('#menu-info-text');
const rankingDialog = document.querySelector('#ranking-dialog');
const weeklyWinnerDialog = document.querySelector('#weekly-winner-dialog');
const weeklyWinnerCard = weeklyWinnerDialog.querySelector('.weekly-winner-card');
const weeklyWinnerMode = document.querySelector('#weekly-winner-mode');
const weeklyWinnerName = document.querySelector('#weekly-winner-name');
const weeklyWinnerPoints = document.querySelector('#weekly-winner-points');
let pendingWeeklyChampionNotice = null;
let weeklyChampionCheckPromise = null;
let weeklyChampionCheckAgain = false;
let waitingForWeeklyLeaderboard = false;
const rankingMessage = document.querySelector('#ranking-message');
const rankingList = document.querySelector('#ranking-list');
const rankingDetail = document.querySelector('#ranking-detail');
const rankingDetailTitle = document.querySelector('#ranking-detail-title');
const rankingDetailSettings = document.querySelector('#ranking-detail-settings');
let selectedRankingPeriod='day';
let selectedRankingMode='original';
let rankingRequestId=0;
function loadLocalScores(){
  try {
    const records=JSON.parse(localStorage.getItem('fruit-pop-score-history-v1'));
    return Array.isArray(records)?records.filter(r=>Number.isFinite(r.score)&&Number.isFinite(r.createdAt)&&typeof r.nickname==='string'):[];
  } catch { return []; }
}
function periodStart(period,now=new Date()){
  const seoul=new Date(now.getTime()+9*60*60*1000);
  let year=seoul.getUTCFullYear(),month=seoul.getUTCMonth(),day=seoul.getUTCDate();
  if(period==='week') day-=((seoul.getUTCDay()+6)%7);
  else if(period==='month') day=1;
  return Date.UTC(year,month,day)-9*60*60*1000;
}
function checkWeeklyChampionNotice(){
  if(startMenu.hidden || gameRunning || weeklyWinnerDialog.open) return;
  const service=window.fruitPopLeaderboard;
  if(!service?.getScores){
    if(!waitingForWeeklyLeaderboard){
      waitingForWeeklyLeaderboard=true;
      window.addEventListener('fruit-pop-leaderboard-ready',()=>{
        waitingForWeeklyLeaderboard=false;
        checkWeeklyChampionNotice();
      },{once:true});
    }
    return;
  }
  if(weeklyChampionCheckPromise){
    weeklyChampionCheckAgain=true;
    return;
  }
  weeklyChampionCheckPromise=(async()=>{
    try {
      const mode=gameMode==='custom'?'custom':'original';
      const records=await service.getScores('week',mode);
      if(startMenu.hidden || gameRunning || weeklyWinnerDialog.open) return;
      if(Array.from(document.querySelectorAll('dialog')).some(dialog=>dialog!==weeklyWinnerDialog && dialog.open)) return;
      const winner=(Array.isArray(records)?records:[])
        .filter(record=>Number.isFinite(record.score) && typeof record.nickname==='string')
        .sort((a,b)=>b.score-a.score || (Number(a.createdAt)||0)-(Number(b.createdAt)||0) || String(a.uid||a.id).localeCompare(String(b.uid||b.id)))[0];
      if(!winner) return;
      const championId=String(winner.uid||winner.id||'');
      if(!championId) return;
      const weekKey=typeof service.getCurrentWeekKey==='function'?service.getCurrentWeekKey():new Date(periodStart('week')+9*60*60*1000).toISOString().slice(0,10);
      const periodModeKey=`${weekKey}:${mode}`;
      let shown={};
      try { shown=JSON.parse(localStorage.getItem(WEEKLY_CHAMPION_NOTICE_KEY))||{}; } catch {}
      if(shown[periodModeKey]===championId) return;
      weeklyWinnerMode.textContent=`이번 주 ${mode==='custom'?'커스텀':'기본'} 모드 1위`;
      weeklyWinnerName.textContent=winner.nickname.endsWith('님')?winner.nickname:`${winner.nickname}님!`;
      weeklyWinnerPoints.textContent=`${scoreFormat.format(winner.score)}점`;
      pendingWeeklyChampionNotice={periodModeKey,championId};
      weeklyWinnerDialog.showModal();
    } catch(error){
      console.warn('주간 1위 안내를 불러오지 못했습니다.',error);
    }
  })().finally(()=>{
    weeklyChampionCheckPromise=null;
    if(weeklyChampionCheckAgain){
      weeklyChampionCheckAgain=false;
      Promise.resolve().then(checkWeeklyChampionNotice);
    }
  });
}
weeklyWinnerDialog.addEventListener('click',event=>{
  if(!weeklyWinnerCard.contains(event.target)) weeklyWinnerDialog.close();
});
weeklyWinnerDialog.addEventListener('close',()=>{
  if(pendingWeeklyChampionNotice){
    try {
      let shown=JSON.parse(localStorage.getItem(WEEKLY_CHAMPION_NOTICE_KEY))||{};
      shown[pendingWeeklyChampionNotice.periodModeKey]=pendingWeeklyChampionNotice.championId;
      const keys=Object.keys(shown).sort();
      if(keys.length>16) for(const key of keys.slice(0,keys.length-16)) delete shown[key];
      localStorage.setItem(WEEKLY_CHAMPION_NOTICE_KEY,JSON.stringify(shown));
    } catch {}
    pendingWeeklyChampionNotice=null;
  }
  if(!gameRunning && !startMenu.hidden) startButton.focus({preventScroll:true});
});
for(const dialog of document.querySelectorAll('dialog:not(#weekly-winner-dialog)')){
  dialog.addEventListener('close',()=>{
    if(!gameRunning && !startMenu.hidden) checkWeeklyChampionNotice();
  });
}
function renderSwitchDailyRanking(){
  if(!switchDailyList) return;
  switchDailyList.replaceChildren();
  const currentScore=Number.isFinite(score)?score:0;
  const mode=gameMode==='custom'?'custom':'original';
  const localRows=loadLocalScores()
    .filter(item=>item.createdAt>=periodStart('day') && (mode==='custom'?item.gameMode==='custom':item.gameMode!=='custom'))
    .sort((a,b)=>b.score-a.score||a.createdAt-b.createdAt);
  const available=switchDailyEntriesMode===mode && switchDailyEntries.length ? switchDailyEntries : localRows;
  const topRows=available.slice(0,3);
  const appendRow=(rank,points,label,current=false,missing=false)=>{
    const row=document.createElement('li');
    const badge=document.createElement('span');badge.textContent=String(rank);
    const name=document.createElement('strong');name.textContent=label;
    const value=document.createElement('output');value.textContent=scoreFormat.format(points);
    row.append(badge,name,value);
    row.setAttribute('aria-label',current?`현재 점수 ${scoreFormat.format(points)}점`:missing?`${rank}위 기록 없음 0점`:`${rank}위 ${label} ${scoreFormat.format(points)}점`);
    if(current) row.className='is-current';
    else name.className='visually-hidden';
    switchDailyList.append(row);
  };
  for(let index=0;index<3;index++){
    const record=topRows[index];
    if(record) appendRow(index+1,record.score,record.nickname||'플레이어');
    else appendRow(index+1,0,'기록 없음',false,true);
  }
  const currentRank=available.filter(record=>record.score>currentScore).length+1;
  appendRow(currentRank,currentScore,'NOW',true);
}
function refreshSwitchDailyRanking(){
  const mode=gameMode==='custom'?'custom':'original';
  const requestId=++switchDailyRequest;
  switchDailyEntries=[];
  switchDailyEntriesMode=mode;
  renderSwitchDailyRanking();
  if(gameSkin!=='switch') return;
  const service=window.fruitPopLeaderboard;
  if(service?.getScores){
    Promise.resolve(service.getScores('day',mode)).then(records=>{
      if(requestId!==switchDailyRequest || mode!==(gameMode==='custom'?'custom':'original')) return;
      switchDailyEntries=Array.isArray(records)?records.filter(record=>Number.isFinite(record.score)):[];
      switchDailyEntriesMode=mode;
      renderSwitchDailyRanking();
    }).catch(error=>console.warn('스위치 화면 오늘 순위를 불러오지 못했습니다.',error));
    return;
  }
  if(!switchDailyWaitingForFirebase){
    switchDailyWaitingForFirebase=true;
    window.addEventListener('fruit-pop-leaderboard-ready',()=>{
      switchDailyWaitingForFirebase=false;
      if(gameSkin==='switch') refreshSwitchDailyRanking();
    },{once:true});
  }
}
function renderRankingRows(records,period,mode,source){
  rankingList.replaceChildren();
  const rows=records.filter(item=>item.createdAt>=periodStart(period) && (mode==='custom'?item.gameMode==='custom':item.gameMode!=='custom')).sort((a,b)=>b.score-a.score||a.createdAt-b.createdAt).slice(0,50);
  const labels={day:'오늘',week:'이번 주',month:'이번 달'};
  const modeLabel=mode==='custom'?'커스텀':'기본';
  if(!rows.length){rankingMessage.textContent=source==='firebase'?`${labels[period]} ${modeLabel} 모드 기록이 아직 없어요.`:`${labels[period]} ${modeLabel} 모드 기기 기록이 없어요.`;return;}
  rankingMessage.textContent=source==='firebase'?`${labels[period]} ${modeLabel} 모드 전체 랭킹`:`Firebase 연결 전 · ${labels[period]} ${modeLabel} 모드 기기 기록`;
  rows.forEach((record,index)=>{
    const row=document.createElement('li');
    const rank=document.createElement('span');rank.textContent=String(index+1);
    let nickname;
    if(mode==='custom'){
      nickname=document.createElement('button');nickname.type='button';nickname.className='ranking-name-button';nickname.textContent=record.nickname;
      nickname.addEventListener('click',()=>showRankingSettings(record));
    } else {nickname=document.createElement('strong');nickname.textContent=record.nickname;}
    const scoreText=document.createElement('output');scoreText.textContent=scoreFormat.format(record.score)+'점';
    row.append(rank,nickname,scoreText);rankingList.append(row);
  });
}
function showRankingSettings(record){
  const settings=record.settings;
  rankingDetailTitle.textContent=`${record.nickname} · 커스텀 설정`;
  const skin={basic:'기본 스킨',switch:'스위치 스킨'}[settings?.skin]||'정보 없음';
  const shake={normal:'기본 파장',strong:'큰 파장',strongest:'더 큰 파장'}[settings?.shakeMode]||'기본 파장';
  const magnet=settings?.magnetMode==='on'?'기본 자석 켬':'기본 자석 끔';
  const bounce=settings?.magnetBounceMode==='on'?'통통 튀는 자석 켬':'통통 튀는 자석 끔';
  const items={none:'아이템 없음',random:'랜덤 아이템'}[settings?.specialItems]||'아이템 정보 없음';
  rankingDetailSettings.textContent=`${skin} · ${shake} · ${magnet} · ${bounce} · ${items}`;
  rankingDetail.hidden=false;
  rankingDetail.scrollIntoView({block:'nearest',behavior:reduce?'auto':'smooth'});
}
async function refreshRankings(period=selectedRankingPeriod,mode=selectedRankingMode){
  selectedRankingPeriod=period;
  selectedRankingMode=mode;
  const requestId=++rankingRequestId;
  rankingDetail.hidden=true;
  for(const button of document.querySelectorAll('[data-ranking-period]')) button.setAttribute('aria-selected',String(button.dataset.rankingPeriod===period));
  for(const button of document.querySelectorAll('[data-ranking-mode]')) button.setAttribute('aria-selected',String(button.dataset.rankingMode===mode));
  rankingMessage.textContent='랭킹을 불러오는 중이에요.';
  try {
    if(window.fruitPopLeaderboard?.getScores){
      const records=await window.fruitPopLeaderboard.getScores(period,mode);
      if(requestId!==rankingRequestId) return;
      renderRankingRows(records,period,mode,'firebase');
      return;
    }
  } catch(error) { console.warn('공용 랭킹을 불러오지 못했습니다.',error); }
  if(requestId===rankingRequestId) renderRankingRows(loadLocalScores(),period,mode,'local');
}
function openRankings(){
  if(!rankingDialog.open) rankingDialog.showModal();
  refreshRankings(selectedRankingPeriod,gameMode);
  retryPendingScores();
}
function submitScoreRecord(finalScore,nickname){
  const record={
    id:globalThis.crypto?.randomUUID?.()||`${Date.now()}-${Math.random().toString(36).slice(2)}`,
    nickname,score:finalScore,createdAt:Date.now(),gameMode,pending:true,
    settings:gameMode==='custom'?{skin:gameSkin,scoringMode:'unlimited',shakeMode,magnetMode,magnetBounceMode,magnetPushStrength:physicsTuning.magnetPushStrength,specialItems:specialItemMode}:null
  };
  const records=loadLocalScores();
  records.push(record);
  try {localStorage.setItem('fruit-pop-score-history-v1',JSON.stringify(records.slice(-500)))} catch {}
  uploadScore(record);
}
const uploadingScores=new Set();
async function uploadScore(record){
  const service=window.fruitPopLeaderboard;
  if(!service?.submitScore || uploadingScores.has(record.id)) return;
  uploadingScores.add(record.id);
  try {
    await service.submitScore(record);
    const records=loadLocalScores();
    const saved=records.find(item=>item.id===record.id);
    if(saved){
      delete saved.pending;
      localStorage.setItem('fruit-pop-score-history-v1',JSON.stringify(records));
    }
    if(rankingDialog.open && selectedRankingMode===record.gameMode) refreshRankings();
    if(gameSkin==='switch' && gameMode===record.gameMode) refreshSwitchDailyRanking();
  } catch(error){
    console.warn('점수 전송 대기 중',error);
  } finally {
    uploadingScores.delete(record.id);
  }
}
function retryPendingScores(){
  for(const record of loadLocalScores()){
    if(record.pending===true && record.id) uploadScore(record);
  }
}
window.addEventListener('online',retryPendingScores);
window.addEventListener('fruit-pop-leaderboard-ready',retryPendingScores);
if(window.fruitPopLeaderboard) retryPendingScores();
for(const button of document.querySelectorAll('[data-ranking-period]')) button.addEventListener('click',()=>refreshRankings(button.dataset.rankingPeriod));
for(const button of document.querySelectorAll('[data-ranking-mode]')) button.addEventListener('click',()=>refreshRankings(selectedRankingPeriod,button.dataset.rankingMode));
document.querySelector('#ranking-detail-close').addEventListener('click',()=>{rankingDetail.hidden=true;});
rankingDialog.addEventListener('close',()=>{if(gameRunning&&!ended)game.focus({preventScroll:true});});
function showMenuInfo(title, message){
  menuInfoTitle.textContent = title;
  menuInfoText.textContent = message;
  menuInfo.showModal();
}
document.querySelector('#show-rankings').addEventListener('click',openRankings);
document.querySelector('#show-help').addEventListener('click', ()=>{
  menuInfoTitle.textContent='게임 방법';
  menuInfoText.innerHTML='<p class="help-intro">떨어뜨린 과일이 같은 종류끼리 닿으면 한 단계 큰 과일로 합쳐져요. 같은 과일을 모아 수박을 만들어 보세요.</p><div class="help-fruits" aria-label="작은 과일부터 큰 과일까지 성장 순서"></div><p class="help-rule">과일을 놓을 위치를 정해 클릭하거나 터치하세요. 박스 위로 과일이 넘치면 게임이 끝나요.</p><details class="help-scoring"><summary>점수 계산</summary><ul><li>합체하는 과일의 단계가 기본 점수예요. 체리 2개는 1점, 사과 2개는 6점이에요.</li><li>빠르게 연속 합체하면 1점부터 최대 5점까지 추가돼요.</li><li>한 번의 낙하로 합체가 이어지면 2단에서 15점, 4단에서 40점의 연쇄 보너스를 받아요.</li><li>멜론을 만들면 50점, 수박을 만들면 100점이 추가돼요. 수박 두 개가 만나면 둘 다 사라지고 점수를 얻어요.</li></ul></details>';
  const fruitRow=menuInfoText.querySelector('.help-fruits');
  if(gameSkin==='basic'){
    const figure=document.createElement('figure');
    figure.className='help-evolution';
    const ring=document.createElement('div');
    ring.className='evolution-ring';
    ring.setAttribute('role','group');
    ring.setAttribute('aria-label','시계 방향으로 보는 과일 성장 순서');
    addEvolutionFruits(ring);
    const caption=document.createElement('figcaption');
    caption.textContent='체리부터 시계 방향으로, 수박까지 자라요.';
    figure.append(ring,caption);
    fruitRow.replaceWith(figure);
    menuInfo.showModal();
    return;
  }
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
checkWeeklyChampionNotice();
let previous=performance.now(),remaining=0,lastSavedClock=0;
function frame(now){
  if(!gameRunning){
    previous = now;
    remaining = 0;
    requestAnimationFrame(frame);
    return;
  }
  remaining+=Math.min(.05,Math.max(0,(now-previous)/1000));previous=now;
  while(remaining>=1/120){tick(1/120);remaining-=1/120;}
  render();
  if(gameRunning && !ended && clock-lastSavedClock>=2){saveGameState();lastSavedClock=clock;}
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
