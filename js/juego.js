/* Asedio Estelar — motor del juego (diseños originales) */
(() => {
const S=3,W=224,H=256,PY=216,GROUND=236;
const cv=document.getElementById('game'),ctx=cv.getContext('2d');
cv.width=W*S;cv.height=H*S;

/* ---------- sprites (diseños originales) ---------- */
function spr(rows,color){const c=document.createElement('canvas');c.width=rows[0].length;c.height=rows.length;const x=c.getContext('2d');x.fillStyle=color;rows.forEach((r,j)=>{for(let i=0;i<r.length;i++)if(r[i]==='#')x.fillRect(i,j,1,1)});return c}
const SPR={
 medusa:[["....####....","..########..",".##.####.##.","############","..#.#..#.#..",".#..#..#..#.","#..#....#..#","............"],
         ["....####....","..########..",".##.####.##.","############","..#.#..#.#..","..#..##..#..",".#.#....#.#.","............"]],
 beetle:[["#....##....#","#..######..#","#.##.##.##.#","############",".##########.","..##....##..",".##......##.","............"],
         ["....####....","...######...","..##.##.##..","############","#.########.#","#.##....##.#","#..##..##..#","............"]],
 eye:[["...######...",".##########.","###..##..###","###.####.###","############","..##.##.##..",".##......##.","##........##"],
      ["...######...",".##########.","###.####.###","###..##..###","############","..##.##.##..","...##..##...","..##....##.."]],
 ship:["......#......",".....###.....",".....###.....","..#########..",".###########.","#############","#############","##.##...##.##"],
 ufo:[".....######.....","...##########...","..############..",".##.##.##.##.##.","################","..###..##..###..","...#........#..."],
 boom:["....#...#....",".#...#.#...#.","..#.......#..","...#.....#...","##.........##","...#.....#...","..#..#.#..#..",".#..#...#..#."],
 pdie:[["..#......#...","......#......","..#.#.##..#..",".#..####.....","...######..#.",".##########..","#############","#.###.#.###.#"],
       ["#.....#....#.","...#......#..",".....#.#.....","#.#..###..#..","...#######...","..#########.#",".###########.","#############"]],
 shield:["....##############....","...################...","..##################..",".####################.",
         "######################","######################","######################","######################",
         "######################","######################","######################","######################",
         "#######........#######","######..........######","#####............#####","#####............#####"]
};
const TYPES=[
 {f:SPR.medusa.map(r=>spr(r,'#ff4fd8')),pts:30,col:'#ff4fd8'},
 {f:SPR.beetle.map(r=>spr(r,'#3ee8ff')),pts:20,col:'#3ee8ff'},
 {f:SPR.eye.map(r=>spr(r,'#ffd23f')),pts:10,col:'#ffd23f'}
];
const ROWTYPE=[0,1,1,2,2];
const IMG={ship:spr(SPR.ship,'#7dff6a'),ufo:spr(SPR.ufo,'#ff3b3b'),boom:spr(SPR.boom,'#ffffff'),pdie:SPR.pdie.map(r=>spr(r,'#7dff6a'))};

/* ---------- sonido (sintetizado) ---------- */
let ac=null,muted=false,marchI=0,ufoSnd=null;
try{muted=localStorage.getItem('asedio-estelar-mudo')==='1'}catch(e){}
function audio(){if(!ac){try{ac=new(window.AudioContext||window.webkitAudioContext)()}catch(e){}}if(ac&&ac.state==='suspended')ac.resume().catch(()=>{})}
function tone(f1,f2,dur,type,vol){if(!ac||muted)return;const t=ac.currentTime,o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f1,t);o.frequency.exponentialRampToValueAtTime(Math.max(f2,1),t+dur);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+dur+.02)}
function noise(dur,vol,freq){if(!ac||muted)return;const n=Math.floor(ac.sampleRate*dur),b=ac.createBuffer(1,n,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n);const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=b;f.type='bandpass';f.frequency.value=freq;g.gain.value=vol;s.connect(f).connect(g).connect(ac.destination);s.start()}
const sfx={
 shoot:()=>tone(1400,200,.12,'square',.04),
 hit:()=>noise(.22,.35,1100),
 die:()=>noise(1,.45,260),
 march:()=>{const n=[98,87,78,73];tone(n[marchI],n[marchI]*.92,.08,'square',.1);marchI=(marchI+1)%4},
 ufoHit:()=>tone(260,1600,.45,'sawtooth',.05),
 extra:()=>[523,659,784,1047].forEach((f,i)=>setTimeout(()=>tone(f,f*1.01,.1,'square',.05),i*90))
};
function ufoStart(){if(!ac||muted||ufoSnd)return;const o=ac.createOscillator(),l=ac.createOscillator(),lg=ac.createGain(),g=ac.createGain();o.type='sawtooth';o.frequency.value=420;l.frequency.value=7;lg.gain.value=110;l.connect(lg).connect(o.frequency);g.gain.value=.025;o.connect(g).connect(ac.destination);o.start();l.start();ufoSnd={o,l}}
function ufoStop(){if(ufoSnd){try{ufoSnd.o.stop();ufoSnd.l.stop()}catch(e){}ufoSnd=null}}

/* ---------- estado ---------- */
const st={mode:'title',prev:null,score:0,hi:0,lives:3,wave:1,extra:false,t:0,timer:0};
let aliens=[],fleet,player,pShot=null,aShots=[],shields=[],ufo=null,ufoT=20,booms=[],fireT=1,cool=0,T=0;
const keys={left:0,right:0,fire:0};
const stars=Array.from({length:70},()=>({x:Math.random()*W,y:28+Math.random()*(GROUND-40),p:Math.random()*6.28,b:Math.random()<.2}));
const rand=(a,b)=>a+Math.random()*(b-a);

function saveHi(){try{localStorage.setItem('asedio-estelar-hi',String(st.hi))}catch(e){}}
function makeShields(){shields=[0,1,2,3].map(i=>{const px=new Uint8Array(22*16);SPR.shield.forEach((r,j)=>{for(let k=0;k<22;k++)px[j*22+k]=r[k]==='#'?1:0});return{x:Math.round(32+i*53.3-11),y:188,px}})}
function newWave(){
 aliens=[];for(let r=0;r<5;r++)for(let c=0;c<11;c++)aliens.push({r,c,alive:true});
 fleet={x:22,y:40+Math.min(st.wave-1,6)*6,dir:1,t:.6,frame:0};
 pShot=null;aShots=[];ufo=null;ufoStop();ufoT=rand(16,26);fireT=1.4;booms=[];marchI=0;
 makeShields();
 player={x:W/2-6,alive:true,dead:0};
}
function newGame(){st.score=0;st.lives=3;st.wave=1;st.extra=false;newWave();st.mode='ready';st.timer=1.8}
function live(){let n=0;for(const a of aliens)if(a.alive)n++;return n}
function addScore(p){st.score+=p;if(st.score>st.hi){st.hi=st.score}if(!st.extra&&st.score>=1500){st.extra=true;st.lives++;sfx.extra()}}

/* ---------- búnkeres ---------- */
function erode(s,ci,cj,r){for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){const x=ci+i,y=cj+j;if(x<0||y<0||x>=22||y>=16)continue;if(i*i+j*j<=r*r+1&&Math.random()<.78)s.px[y*22+x]=0}}
function shieldHit(x,y,w,h,r){
 x=Math.floor(x);y=Math.floor(y);
 for(const s of shields){
  if(x+w<=s.x||x>=s.x+22||y+h<=s.y||y>=s.y+16)continue;
  for(let j=Math.max(0,y-s.y);j<Math.min(16,y+h-s.y);j++)
   for(let i=Math.max(0,x-s.x);i<Math.min(22,x+w-s.x);i++)
    if(s.px[j*22+i]){erode(s,i,j,r);return true}
 }
 return false;
}
function clearShield(x,y,w,h){for(const s of shields){if(x+w<=s.x||x>=s.x+22||y+h<=s.y||y>=s.y+16)continue;for(let j=Math.max(0,y-s.y);j<Math.min(16,y+h-s.y);j++)for(let i=Math.max(0,x-s.x);i<Math.min(22,x+w-s.x);i++)s.px[j*22+i]=0}}

/* ---------- flota ---------- */
function stepFleet(){
 let minX=1e9,maxX=-1e9,maxY=0;
 for(const a of aliens){if(!a.alive)continue;const x=fleet.x+a.c*16;minX=Math.min(minX,x);maxX=Math.max(maxX,x+12);maxY=Math.max(maxY,fleet.y+a.r*16+8)}
 const nx=2*fleet.dir;
 if(maxX+nx>W-6||minX+nx<6){fleet.y+=8;fleet.dir*=-1;maxY+=8}else fleet.x+=nx;
 fleet.frame^=1;sfx.march();
 for(const a of aliens)if(a.alive)clearShield(fleet.x+a.c*16,fleet.y+a.r*16,12,8);
 if(maxY>=PY){killPlayer(true)}
}
function stepInterval(){const n=live();return Math.max(.018,(n*.0125+.02)*(1-Math.min(st.wave-1,6)*.05))}
function alienFire(){
 const max=Math.min(3+Math.floor(st.wave/3),5);if(aShots.length>=max)return;
 const cols={};for(const a of aliens)if(a.alive&&(!cols[a.c]||a.r>cols[a.c].r))cols[a.c]=a;
 const list=Object.values(cols);if(!list.length)return;
 let s;
 if(Math.random()<.45){const pc=player.x+6;s=list.reduce((b,a)=>Math.abs(fleet.x+a.c*16+6-pc)<Math.abs(fleet.x+b.c*16+6-pc)?a:b)}
 else s=list[Math.floor(Math.random()*list.length)];
 aShots.push({x:fleet.x+s.c*16+5,y:fleet.y+s.r*16+8,k:Math.random()<.5?0:1});
}

/* ---------- jugador ---------- */
function killPlayer(invasion){
 if(!player.alive)return;
 player.alive=false;player.dead=1.6;sfx.die();aShots=[];pShot=null;ufo=null;ufoStop();
 if(navigator.vibrate)try{navigator.vibrate(180)}catch(e){}
 if(invasion)st.lives=1;
}
function gameOver(){st.mode='over';st.timer=1;ufoStop();saveHi()}

/* ---------- actualización ---------- */
function update(dt){
 T+=dt;
 for(const b of booms)b.t-=dt;booms=booms.filter(b=>b.t>0);
 if(st.mode==='ready'){st.timer-=dt;if(st.timer<=0)st.mode='play';return}
 if(st.mode==='clear'){st.timer-=dt;if(st.timer<=0){st.wave++;newWave();st.mode='ready';st.timer=1.6}return}
 if(st.mode==='over'){st.timer-=dt;return}
 if(st.mode!=='play')return;

 if(!player.alive){
  player.dead-=dt;
  if(player.dead<=0){st.lives--;if(st.lives<=0){gameOver();return}player.alive=true;player.x=W/2-6;fireT=1.2}
  return;
 }
 // nave
 player.x=Math.max(6,Math.min(W-19,player.x+(keys.right-keys.left)*74*dt));
 cool-=dt;
 if(keys.fire&&!pShot&&cool<=0){pShot={x:player.x+6,y:PY-4};cool=.15;sfx.shoot()}
 // flota
 fleet.t-=dt;if(fleet.t<=0){stepFleet();fleet.t+=stepInterval();if(!player.alive)return}
 // nave misteriosa
 if(ufo){ufo.x+=ufo.dir*42*dt;if(ufo.x<-20||ufo.x>W+4){ufo=null;ufoStop();ufoT=rand(18,28)}}
 else if((ufoT-=dt)<=0&&live()>=8){const d=Math.random()<.5?1:-1;ufo={x:d>0?-16:W,dir:d,y:30};ufoStart()}
 // disparo enemigo
 fireT-=dt;if(fireT<=0){alienFire();const n=live();fireT=Math.max(.3,1.25-st.wave*.07-(55-n)/90)*rand(.6,1.3)}
 // disparo del jugador
 if(pShot){
  pShot.y-=230*dt;let gone=false;
  if(pShot.y<22){booms.push({x:pShot.x-6,y:22,t:.25,k:'small'});gone=true}
  if(!gone&&shieldHit(pShot.x,pShot.y,1,4,2))gone=true;
  if(!gone)for(const a of aliens){if(!a.alive)continue;const ax=fleet.x+a.c*16,ay=fleet.y+a.r*16;
   if(pShot.x+1>ax&&pShot.x<ax+12&&pShot.y<ay+8&&pShot.y+4>ay){a.alive=false;addScore(TYPES[ROWTYPE[a.r]].pts);booms.push({x:ax,y:ay,t:.28,k:'alien'});sfx.hit();gone=true;break}}
  if(!gone&&ufo&&pShot.x+1>ufo.x&&pShot.x<ufo.x+16&&pShot.y<ufo.y+7&&pShot.y+4>ufo.y){
   const p=[50,100,150,300][Math.floor(Math.random()*4)];addScore(p);booms.push({x:ufo.x,y:ufo.y,t:1.1,k:'txt',txt:String(p)});ufo=null;ufoStop();sfx.ufoHit();ufoT=rand(18,28);gone=true}
  if(!gone)for(let i=0;i<aShots.length;i++){const s=aShots[i];if(Math.abs(s.x-pShot.x)<=2&&pShot.y<s.y+7&&pShot.y+4>s.y){aShots.splice(i,1);booms.push({x:pShot.x-6,y:pShot.y-2,t:.2,k:'small'});gone=true;break}}
  if(gone)pShot=null;
 }
 // disparos enemigos
 const sp=78+Math.min(st.wave,8)*7;
 aShots=aShots.filter(s=>{
  s.y+=sp*dt;
  if(s.y+7>=GROUND){booms.push({x:s.x-6,y:GROUND-8,t:.2,k:'small'});return false}
  if(shieldHit(s.x-1,s.y,3,7,3))return false;
  if(s.x+2>player.x+1&&s.x-1<player.x+12&&s.y+7>PY+1&&s.y<PY+8){killPlayer(false);return false}
  return true;
 });
 if(live()===0){st.mode='clear';st.timer=1.4;pShot=null;aShots=[];ufo=null;ufoStop()}
}

/* ---------- dibujo ---------- */
function txt(s,x,y,col,align,size){ctx.fillStyle=col||'#fff';ctx.font=(size||8)+'px "Press Start 2P",monospace';ctx.textAlign=align||'left';ctx.textBaseline='top';ctx.fillText(s,x,y)}
const pad=n=>String(n).padStart(5,'0');
function draw(){
 ctx.setTransform(S,0,0,S,0,0);ctx.imageSmoothingEnabled=false;
 ctx.fillStyle='#05030d';ctx.fillRect(0,0,W,H);
 for(const s of stars){const a=.35+.35*Math.sin(T*2+s.p);ctx.fillStyle=s.b?`rgba(62,232,255,${a})`:`rgba(239,233,255,${a*.8})`;ctx.fillRect(s.x|0,s.y|0,1,1)}
 // HUD
 txt('PUNTOS',8,6,'#a99cc9');txt(pad(st.score),8,16,'#fff');
 txt('RÉCORD',W-8,6,'#a99cc9','right');txt(pad(st.hi),W-8,16,'#ffd23f','right');
 if(st.mode==='title'){drawTitle();return}
 // búnkeres
 ctx.fillStyle='#ff8a3d';
 for(const s of shields)for(let j=0;j<16;j++)for(let i=0;i<22;i++)if(s.px[j*22+i])ctx.fillRect(s.x+i,s.y+j,1,1);
 // flota
 for(const a of aliens)if(a.alive)ctx.drawImage(TYPES[ROWTYPE[a.r]].f[fleet.frame],fleet.x+a.c*16,fleet.y+a.r*16);
 if(ufo)ctx.drawImage(IMG.ufo,ufo.x|0,ufo.y);
 // jugador
 if(player.alive){if(!(st.mode==='ready'&&Math.floor(T*6)%2))ctx.drawImage(IMG.ship,player.x|0,PY)}
 else ctx.drawImage(IMG.pdie[Math.floor(T*10)%2],player.x|0,PY);
 // disparos
 if(pShot){ctx.fillStyle='#fff';ctx.fillRect(pShot.x|0,pShot.y|0,1,4)}
 const f=Math.floor(T*14)%2;
 for(const s of aShots){const x=s.x|0,y=s.y|0;
  if(s.k===0){ctx.fillStyle='#ff4fd8';for(let k=0;k<7;k++)ctx.fillRect(x+((k+f)%2?1:-1)*.5+.5|0,y+k,1,1)}
  else{ctx.fillStyle='#3ee8ff';ctx.fillRect(x,y,1,7);ctx.fillRect(x-1,y+(f?1:4),3,1)}}
 // explosiones
 for(const b of booms){
  if(b.k==='alien')ctx.drawImage(IMG.boom,b.x,b.y);
  else if(b.k==='small'){ctx.fillStyle='#ff8a3d';for(let k=0;k<6;k++)ctx.fillRect(b.x+4+((k*7)%5),b.y+((k*3)%6),1,1)}
  else if(b.k==='txt')txt(b.txt,b.x+8,b.y,'#ff3b3b','center')}
 // suelo y vidas
 ctx.fillStyle='#7dff6a';ctx.fillRect(0,GROUND,W,1);
 txt(String(Math.max(st.lives,0)),8,242,'#fff');
 for(let i=0;i<Math.min(st.lives-1,4);i++)ctx.drawImage(IMG.ship,22+i*16,242);
 txt('OLEADA '+String(st.wave).padStart(2,'0'),W-8,242,'#a99cc9','right');
 // capas
 if(st.mode==='ready'){panel(96,34);txt('OLEADA '+String(st.wave).padStart(2,'0'),W/2,104,'#3ee8ff','center');txt('PREPÁRATE',W/2,118,'#fff','center')}
 if(st.mode==='clear'){panel(100,22);txt('¡FLOTA ABATIDA!',W/2,107,'#7dff6a','center')}
 if(st.mode==='pause'){panel(96,38);txt('PAUSA',W/2,104,'#ffd23f','center');txt('P PARA SEGUIR',W/2,120,'#a99cc9','center')}
 if(st.mode==='over'){panel(84,64);txt('FIN DEL JUEGO',W/2,92,'#ff4fd8','center');txt('PUNTOS '+pad(st.score),W/2,110,'#fff','center');
  if(st.timer<=0&&Math.floor(T*2)%2===0){txt('ESPACIO O FUEGO',W/2,126,'#a99cc9','center');txt('PARA REINTENTAR',W/2,136,'#a99cc9','center')}}
}
function panel(y,h){ctx.fillStyle='rgba(5,3,13,.82)';ctx.fillRect(24,y,W-48,h);ctx.fillStyle='#3a1f6b';ctx.fillRect(24,y,W-48,1);ctx.fillRect(24,y+h-1,W-48,1)}
function drawTitle(){
 txt('ASEDIO',W/2,44,'#ff4fd8','center',16);txt('ESTELAR',W/2,64,'#3ee8ff','center',16);
 txt('TABLA DE PUNTOS',W/2,100,'#fff','center');
 const rows=[[IMG.ufo,'= ? MISTERIO','#ff3b3b',16],[TYPES[0].f[Math.floor(T*2)%2],'= 30 PUNTOS','#ff4fd8',12],[TYPES[1].f[Math.floor(T*2)%2],'= 20 PUNTOS','#3ee8ff',12],[TYPES[2].f[Math.floor(T*2)%2],'= 10 PUNTOS','#ffd23f',12]];
 rows.forEach(([im,t,c,w],i)=>{const y=120+i*16;ctx.drawImage(im,64-w/2,y);txt(t,80,y,c)});
 if(Math.floor(T*2)%2===0){txt('ESPACIO O FUEGO',W/2,200,'#fff','center');txt('PARA JUGAR',W/2,212,'#fff','center')}
 ctx.fillStyle='#7dff6a';ctx.fillRect(0,GROUND,W,1);
}

/* ---------- bucle ---------- */
let last=performance.now();
function loop(now){let dt=Math.min((now-last)/1000,.1);last=now;while(dt>0){const s=Math.min(dt,1/120);update(s);dt-=s}draw();requestAnimationFrame(loop)}

/* ---------- controles ---------- */
function startOrFire(){audio();if(st.mode==='title'||(st.mode==='over'&&st.timer<=0)){newGame();return true}return false}
function togglePause(){if(st.mode==='play'||st.mode==='ready'){st.prev=st.mode;st.mode='pause';ufoStop()}else if(st.mode==='pause'){st.mode=st.prev||'play';if(ufo)ufoStart()}}
function syncMute(){document.getElementById('bm').textContent=muted?'MUDO':'SONIDO'}
function toggleMute(){muted=!muted;syncMute();try{localStorage.setItem('asedio-estelar-mudo',muted?'1':'0')}catch(e){}if(muted)ufoStop();else if(ufo&&st.mode==='play')ufoStart()}
const KL=['ArrowLeft','KeyA'],KR=['ArrowRight','KeyD'],KF=['Space','ArrowUp','KeyW'];
addEventListener('keydown',e=>{
 if(KL.includes(e.code)){keys.left=1;e.preventDefault()}
 else if(KR.includes(e.code)){keys.right=1;e.preventDefault()}
 else if(KF.includes(e.code)||e.code==='Enter'){e.preventDefault();if(!e.repeat&&startOrFire())return;keys.fire=1}
 else if(e.code==='KeyP'||e.code==='Escape')togglePause();
 else if(e.code==='KeyM')toggleMute();
});
addEventListener('keyup',e=>{if(KL.includes(e.code))keys.left=0;else if(KR.includes(e.code))keys.right=0;else if(KF.includes(e.code)||e.code==='Enter')keys.fire=0});
function hold(id,k,onDown){const b=document.getElementById(id);
 const dn=e=>{e.preventDefault();b.classList.add('on');try{b.setPointerCapture(e.pointerId)}catch(_){}if(onDown&&onDown())return;keys[k]=1};
 const up=()=>{b.classList.remove('on');keys[k]=0};
 b.addEventListener('pointerdown',dn);['pointerup','pointercancel','lostpointercapture'].forEach(t=>b.addEventListener(t,up));b.addEventListener('contextmenu',e=>e.preventDefault())}
hold('bl','left');hold('br','right');hold('bf','fire',startOrFire);
document.getElementById('bp').addEventListener('click',togglePause);
document.getElementById('bm').addEventListener('click',toggleMute);
cv.addEventListener('pointerdown',()=>{cv.focus();startOrFire()});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&(st.mode==='play'||st.mode==='ready'))togglePause()});
addEventListener('blur',()=>{keys.left=keys.right=keys.fire=0});

/* ---------- arranque ---------- */
function start(){
 let h=0;try{h=+localStorage.getItem('asedio-estelar-hi')||0}catch(e){}
 st.hi=h;syncMute();
 newWave();
 requestAnimationFrame(loop);
}
// Exponer estado mínimo para pruebas automáticas
window.__asedio={get mode(){return st.mode},get score(){return st.score},get wave(){return st.wave}};
(document.fonts&&document.fonts.load?document.fonts.load('8px "Press Start 2P"').catch(()=>{}):Promise.resolve()).then(start,start);
})();
