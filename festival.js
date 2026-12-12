'use strict';
// Course randomness stays independent of particle counts, frame rate and player input.
function randomTrack(){
 g.rng=(Math.imul(g.rng,1664525)+1013904223)>>>0;
 return g.rng/4294967296
}
function beginTrack(){
 g.revived=false;g.finalized=false;
 g.day=courseId();g.stage=zoneAt(0);
 g.rng=Math.floor(Math.random()*4294967296);
 g.seed=Math.floor(randomTrack()*100000);
 g.rolling=[];g.shots=[];g.wave=-10;g.recorded=false;g.route='';g.volley=-1;g.ballLane=null;
 g.raceKey=[g.day,difficulty,g.chasing?'snow':'classic'].join('.');
 g.bestAtStart=best
}
function blast(){
 if(mode!=='play'||g.joy<g.charge)return;
 g.joy=0;g.wave=g.t;g.shots=[];
 for(const o of g.items){
   if(!OBSTACLES.has(o.k)||o.k==='rear'||o.done||o.gone||o.z<g.d||o.z>g.d+WAVE_RANGE)continue;
   o.gone=o.done=true;g.shots.push({...o,z:o.z-g.d})
 }
 stopVoice();g.laughUntil=g.t+2.4;
 if(!muted&&ac)say('air');
 tone(130,38,.54,.23,'triangle');tone(290,1230,.33,.12);
 burst(24,'gold',.5);announce('笑声冲击波 · 清除 '+g.shots.length+' 个',1);
 hud()
}
$('blast').onclick=blast;
$('meter').onclick=$('power').onclick=blast;
// Use a separate layout hash so choosing a fork never changes later rows.
function layout(base){
 return (Math.imul(g.seed+Math.floor(base/3000),2654435761)>>>16)
}
function eventRow(z){
 const n=Math.floor(z/3000),base=n*3000,r=z-base;
 if(r>=445&&r<830){
   // Build the shared approach and exit before the player reaches the fork.
   const sign=layout(base)%2?1:-1;
   for(const [i,at] of [462,505,551,594].entries()){
     if(base+at<z&&at<551)continue;
     const low=i%2?'pine':'jump',high=i%2?'duck':'cable';
     add(low,base+at,sign);add(high,base+at,-sign);
     add(i%2?'jump':'duck',base+at,0);
     trail(base+at-15,i%2?-sign:0,4,4)
   }
   g.pendingSection=[base+594,base+830];g.next=base+830;return true
 }
 if(r>=1170&&r<1540){
   pursuitRows(base,z);
   g.next=base+1540;return true
 }
 if(r>=2900||n&&r<386){
   const gate=(n+(r>=2900?1:0))*3000;
   for(const offset of [-76,-33,13])if(offset===13||gate+offset>=z){
     add('jump',gate+offset,-1);add('duck',gate+offset,0);add('ball',gate+offset,1)
   }
   g.pendingSection=[gate+13,gate+386];g.next=gate+386;return true
 }
 return false
}
function chaseSide(base,i){return (layout(base)%2?1:-1)*(i%2?1:-1)}
function pursuitRows(base,earliest){
 const seed=layout(base),mirror=seed%2?1:-1;
 if(earliest<=base+1210){
   add('duck',base+1210,0);add('pine',base+1210,mirror);
   trail(base+1198,-mirror,5)
 }
 for(let i=0;i<4;i++){
   const start=base+1260+i*60,side=chaseSide(base,i);
   // Centre stays clear for lane changes. If the ball targets it, the
   // opposite edge is either open or traversable with a single jump/duck.
   const edge=['man','ball','pine','hole'][(i+seed)%4];
   const gate=['jump','duck','pine','cable'][(i+(seed>>2))%4];
   if(start+16>=earliest)add(i%2?'jump':'duck',start+16,side);
   add(edge,start+49,side);
   if(g.tuning.slalom||difficulty==='normal'&&i%2)add(gate,start+49,-side);
 }
}
function pursuitGuide(base,i){
 const z=base+1260+i*60+49,side=chaseSide(base,i);
 const lane=g.ballLane===0?-side:0;
 const obstacle=g.items.find(o=>o.z===z&&o.x===lane&&!o.gone&&OBSTACLES.has(o.k));
 for(let j=-3;j<=1;j++){
   const height=obstacle&&vault.has(obstacle.k)?.29+Math.max(0,1-(j*.4)**2):.29;
   add('coin',z+j*4,lane,height)
 }
 g.items.sort((a,b)=>a.z-b.z)
}
function forkRows(base,risk){
 const seed=layout(base),mirror=seed%2?-1:1;
 const types=['jump','duck','pine','hole','cable'];
 const count=risk?6:5;
 for(let i=0;i<count;i++){
   const z=base+93+i*(risk?32:40);
   const lane=mirror*[0,-1,0,1,0,-1][i];
   const others=[-1,0,1].filter(x=>x!==lane);
   const action=i%2?'duck':'jump';
   add(action,z,lane);
   add(['ball','man'][(i+seed)%2],z+(i%2?7:0),others[(i+seed)%2]);
   if(risk||i%2===0)add(risk?(i%2?'ball':'man'):types[(i+seed)%types.length],z+(i%3===0?6:0),others[1-(i+seed)%2]);
   for(let j=-3;j<=1;j++)add('coin',z+4*j,lane,.29+(action==='jump'?Math.max(0,1-j*j*.14):0))
 }
 g.items.sort((a,b)=>a.z-b.z)
}
function bossRows(base){
 for(let i=0;i<7;i++){
   const z=base+60+47*i,lane=(i+Math.floor(base/3000))%3-1;
   for(let x=-1;x<=1;x++)if(x!==lane)add('mini',z,x);
   add(i%2?'duck':'jump',z,lane);
   trail(z-15,lane,3,5)
 }
 g.items.sort((a,b)=>a.z-b.z)
}
function bossLeft(run){
 return Math.max(0,(clips.theme?.duration||18.82)-(run.t-run.themeStart))
}
function bossFraction(run){
 return clamp(bossLeft(run)/(bossLeft(run)+run.t-run.bossStart))
}
// Reuse existing blockers after the opening volleys, preserving the fork and its escape lanes.
function extendVolley(){
 if(g.d+60<g.nextShot||bossLeft(g)*g.speed<60)return;
 const target=g.items.find(o=>{
   if(o.z<g.nextShot||o.z-g.d>60||o.z-g.d<30||o.gone||o.done||o.to!==undefined)return false;
   if(['man','ball'].includes(o.k))return true;
   if(!['jump','duck','pine','cable'].includes(o.k))return false;
   return !g.items.some(b=>b!==o&&Math.abs(b.z-o.z)<10&&OBSTACLES.has(b.k)&&!['jump','duck','pine','cable'].includes(b.k))
 });
 if(!target)return;
 target.k='mini';g.nextShot=target.z+34;
 tone(690,105,.32,.13,'triangle');tone(970,360,.21,.07,'sine',.06)
}
function events(prev){
 const n=Math.floor(g.d/3000),r=g.d%3000,base=n*3000;
 const cross=m=>prev.d<base+m&&g.d>=base+m;
 if(cross(2900)){stopVoice();g.themeDone=false;g.themeStart=g.t;syncTheme()}
 if(cross(0)&&n){
   g.bossActive=true;g.bossStart=g.t;g.nextShot=base+380;
   bossRows(base);g.pendingSection=null;g.lastGate=base+342;announce('超人强 · 坚持到音乐结束！',1.15)
 }
 if(n)for(let i=0;i<7;i++)if(cross(47*i)){
   tone(690,105,.32,.13,'triangle');tone(970,360,.21,.07,'sine',.06)
 }
 if(g.bossActive&&(g.themeDone||(!themeSource&&bossLeft(g)<=0))){
   g.bossActive=false;score(1500);chime();announce('击退超人强 +1500 分',1.45)}
 if(cross(540)){
   const risk=g.pos>.5;
   g.route=risk?'险峰':'缓坡';forkRows(base+540,risk);g.pendingSection=null;g.lastGate=base+793;
   announce(risk?'险峰 · 连续换道':'缓坡 · 跳蹲交替',1)
 }
 if(g.bossActive)extendVolley();
 if(cross(799)&&g.route==='险峰'){credit(12);announce('险峰通关 +12 奶币',1);chime()}
 if(cross(810))g.route='';
 if(r>=1260&&r<1500){
   const i=Math.floor((r-1260)/60);
   if(i!==g.volley){
     g.volley=i;g.ballLane=g.dir;pursuitGuide(base,i);
     tone(100,44,.52,.22,'triangle');tone(320,180,.23,.1)
   }
   if(g.ballLane!==null&&(r-1260)%60>=50){
     const x=g.ballLane;g.ballLane=null;
     // Keep the outgoing balls independent of the next lock and replay frames.
     g.rolling=[...g.rolling.filter(b=>g.d-b.at<110),{lane:x,at:base+1310+i*60}];
     if(Math.abs(g.pos-x)<.67){
       hit('giant');
       if(mode!=='play')return
     }
     else{score(120);addJoy(5);tone(510,980,.18)}
   }
 }else{g.volley=-1;g.ballLane=null}
 if(!g.recorded&&g.bestAtStart>0&&Math.floor(g.d)>g.bestAtStart){
   g.recorded=true;g.recordUntil=g.t+2.4;announce('打破纪录！',1.25);
   if(ac&&!muted&&ac.currentTime>=reservedUntil)laugh('air',true)
 }
 if(cross(2000)&&n===1){g.party=g.t+5;announce('奶家全员到齐！',2);chime()}
 if(g.t-g.wave>.62)g.shots=[]
}
function climate(run){
 const d=run.d,r=d%3000;
 const cave=clamp(Math.min(r-1770,2050-r)/38);
 const sector=Math.floor(d/600),u=d%600;
 const type=((Math.imul(run.seed+Math.floor((sector-1)/4),1103515245)>>>16)+sector)%4;
 const gain=d<600?0:clamp(Math.min(u-60,435-u)/65)*(1-cave);
 return {type,gain,cave}
}
function statusText(){
 const r=g.d%3000;
 if(g.d>=2900&&r>=2900)return '前方 · 超人强';
 if(g.bossActive&&r<450)return '超人强 · 躲开红色落点';
 if(r>=450&&r<540)return '左 / 中  缓坡     右  险峰 +12';
 if(r>=540&&r<777)return g.route;
 if(r>=1200&&r<1500)return '雪球追击 · 看前方，避红道';
 const {type,gain,cave}=climate(g);
 if(cave)return '山洞 · 注意近处';
 return gain>.15?['暴风雪','雷暴','极夜',g.seed%2?'横风 →':'← 横风'][type]:''
}
function alpineSky(run,sky){
 const {gain:a,type,cave}=sky,t=run.t;
 ctx.save();ctx.globalAlpha=a;
 if(a&&type===2){
   box(0,0,W,H,grad(0,0,0,H,'#050535','#101861ce','#15275846'));
   for(const [u,v,s] of flakes)dot(u*W,v*horizon,s+1,'white');
   dot(.78*W,.18*H,P*.24,'#fffad3');dot(.78*W+.07*P,.18*H-.05*P,P*.21,'#0c1047')
 }
 if(a&&type===1){
   box(0,0,W,H,grad(0,0,0,H,'#13183beb','#4b609d80','#46667c18'));
   const p=t%3.1;
   if(p<.52){
     ctx.globalAlpha=a*(1-p/.52);
     ctx.save();ctx.translate(W*(.26+.48*(Math.floor(t/3.1)%2)),0);ctx.scale(P/100,horizon/100);
     path('M0 0L-26 53 -4 49 -30 98 19 39 -3 42 20 0','#ecfbff');ctx.restore()
   }
 }
 if(a&&type===0)box(0,0,W,H,'#e7f7ff78');
 if(a&&type!==2){
   const horizontal=type===3,dir=run.seed%2?1:-1;
   ctx.globalAlpha=a*.73;ctx.strokeStyle='white';ctx.lineWidth=type===0?2.8:1.4;ctx.beginPath();
   for(const [u,v,s] of flakes){
     const x=mod(u+dir*t*(horizontal?1.15:.23)*(s+.5),1)*W,y=mod(v+t*(horizontal?.05:.8)*(s+.6),1)*H;
     ctx.moveTo(x,y);ctx.lineTo(x+(horizontal?P*.52:6)*dir,y+(type===1?29:5))
   }ctx.stroke()
 }
 if(cave){
   ctx.globalAlpha=cave;
   box(0,0,W,H,grad(0,horizon,0,feet,'#04071a','#0b1830ed','#08163188'));
   for(let i=8;i>=0;i--){
     let z=i*9-mod(run.d,9),[x,y,l]=project(z);
     ctx.beginPath();ctx.ellipse(x,y,l*1.68,l*1.97,0,Math.PI,TAU);
     ctx.lineWidth=l*.18;ctx.strokeStyle='#30415c';ctx.stroke();
     for(const sign of [-1,1]){
       dot(x+sign*l*1.52,y-l*.85,l*.15,'#ffaf415a');dot(x+sign*l*1.52,y-l*.85,l*.066,'#fff3a7')
     }
   }
   const beam=ctx.createRadialGradient(W/2+run.pos*L*.55,feet,0,W/2+run.pos*L*.55,feet,H*.42);
   beam.addColorStop(0,'#bdeaffad');beam.addColorStop(1,'#c9faff00');box(0,0,W,H,beam)
 }
 ctx.restore()
}
function arena(run){
 const d=run.d,t=run.t,r=d%3000;
 if(r>=450&&r<540){
   const z=540-r;
   for(const lane of [-1,0,1]){
     const danger=lane===1;
     cStrip(z,Math.max(-3,z-45),lane-.47,lane+.47,danger?'#ff7825a8':'#00bead96');
     const [x,y,l]=project(z,lane);
     if(lane===0)continue;
     const s=Math.max(12,Math.min(23,l*.38));
     ctx.save();ctx.translate(x+lane*Math.max(0,s*1.75-l),y);ctx.fillStyle='white';ctx.textAlign='center';ctx.font='900 '+s+'px sans-serif';
     box(-s*1.5,-s*1.65,s*3,s*1.5,danger?'#bd3d16':'#046467',s*.33);ctx.fillStyle='white';
     ctx.fillText(danger?'+12':english?'Easy':'缓坡',0,-s*.55);ctx.restore()
   }
 }
 if(run.bossActive){
   const [x,y,h]=bossOrigin(t,r);
   ctx.save();ctx.translate(x,y);ctx.rotate(.09*Math.sin(t*5));
   drawTex(strongSprite,0,0,h*.70,h);
   ctx.restore();
   box(W*.5-h*.54,horizon-H*.158,h*1.08,h*.04,'#58263f',3);
   const width=h*1.08*bossFraction(run);
   if(width>1)box(W*.5-h*.54,horizon-H*.158,width,h*.04,'#ff3754',3)
 }
 if(run.ballLane!==null)cStrip(7,-4,run.ballLane-.46,run.ballLane+.46,'rgba(247,30,57,'+(.4+.16*Math.sin(t*16))+')')
}
function rollingBall(run,lane,distance){
 const p=clamp(1+distance/50);
 const [x,y,l]=distance<0?
   [W/2+lane*L*(1.18-.18*p),H+L*1.24-(H+L*1.24-feet)*p,L*(1.34-.22*p)]:
   project(distance*(.39+.014*distance),lane);
 const size=distance<0?l:l*1.12;
 ctx.save();
 ctx.globalAlpha=clamp((110-distance)/22);
 dot(x,y,size*.44,'#24457e55',size*.10);
 ctx.translate(x,y-size*.45);ctx.rotate(-distance*.21);
 ctx.drawImage(boulder,-size/2,-size/2,size,size);ctx.restore()
}
function outgoingBalls(run){
 for(const ball of run.rolling){
   const d=run.d-ball.at;
   if(d>=0&&d<110)rollingBall(run,ball.lane,d)
 }
}
function extras(run,solid=false){
 const t=run.t,r=run.d%3000;
 if(!solid&&run.ballLane!==null)rollingBall(run,run.ballLane,((r-1260)%60)-50);
 const u=(t-run.wave)/.62;
 if(u>=0&&u<1){
   ctx.save();ctx.globalAlpha=1-u;
   for(const k of [0,.12,.24]){
     const [x,y,l]=project(WAVE_RANGE*Math.pow(Math.max(0,u-k),1.6));
     ctx.beginPath();ctx.ellipse(x,y,l*1.62,l*.37,0,0,TAU);ctx.lineWidth=3+6*(1-u);ctx.strokeStyle=k?'#ffae1c':'#fff981';ctx.stroke()
   }
   for(const o of run.shots){
     const [x,y,l]=project(o.z,o.x);
     ctx.save();ctx.translate(x+(o.x<0?-1:1)*W*u*.38,y-H*.51*Math.sin(2.4*u));ctx.rotate(u*8);
     ctx.scale(1-u*.6,1-u*.6);ctx.translate(-x,-y);
     obstacle(o,o.z,t);ctx.restore()
   }ctx.restore()
 }
 if(run.party>t){
   const h=Math.min(W/8.6,L*.46,H*.095),k=clamp(Math.min(run.party-t,t-run.party+5)*2);
   ctx.save();ctx.globalAlpha=k;
   Object.keys(pets).forEach((id,i)=>{
     const x=W/2+(i-4)*h*.87,y=H*.37+Math.sin(7*t+i)*h*.14;
     drawTex(animals[id],x,y,h*.85,h)
   });ctx.restore()
 }
}
function emotion(run){
 const shocked=run.t-run.lastHitT<.65&&run.lastHit;
 const scared=run.chasing?run.gap<10:run.lives===1;
 if(!shocked&&(!scared||run.recordUntil>run.t||run.laughUntil>run.t))return;
 const x=clamp(W*.5+run.pos*L+P*.45,P*.26,W-P*.26),y=feet-P*(run.alt+(run.duck?.86:1.23));
 ctx.save();ctx.translate(x,y);ctx.scale(P/145,P/145);ctx.rotate(Math.sin(run.t*24)*.11);
 dot(0,0,33,'#12336a');dot(0,0,30,shocked?'#ffcf39':'#ffe67f');
 for(let sign of [-1,1]){dot(sign*13,-7,10,'white');dot(sign*13,-7,shocked?3:6,'#152d53')}
 if(shocked){dot(0,14,7,'#472138',10);path('M-29-24l-8-10M-20-32l-1-10',null,'white',4)}
 else{path('M-12 16l6-6 6 5 6-5 6 6',null,'#472138',4);path('M26-14q17 20 4 21Q18 7 26-14','#39caff','white',2)}
 ctx.restore()
}
function recordScore(){
 if(mode!=='end'||g.revived||g.finalized)return;
 g.finalized=true;
 best=Math.max(best,Number(get(recordKey(),0)),Math.floor(g.d));save(recordKey(),best);
 label('best',best);label('top',best);
 $('revive').disabled=true;
 if(wallet>=REVIVE_COST)show('secondLife',false);
 const distance=Math.floor(g.d),key='scores.'+g.raceKey;
 const [m,p]=get(key,'0,0').split(',').map(Number);
 save(key,[Math.max(m,distance),Math.max(p,g.points)].join(','));
 }
$('course').value=courseId();
$('course').onchange=()=>{
 courseIndex=tracks.indexOf($('course').value)-1;
 save('course',courseId());selectMode(chaseMode);$('course').blur()
};

// Clip the two supplied screenshots in source coordinates. Rebuild the crest
// above the mask where the screenshot caption covers the hair.
let strongSprite,miniSprite;
const strongImage=loadImg('strong.webp'),miniImage=loadImg('mini.webp');
const strongReady=strongImage.decode().then(()=>{
 strongSprite=surface(480,690,c=>{
   c.scale(.5,.5);c.translate(-216,-144);c.save();
   c.clip(new Path2D('M443 245L410 207L470 211L438 173H781L755 256Q839 260 825 346L841 366Q951 324 1001 532C1021 564 1080 563 1084 603Q1182 690 1138 758Q1040 897 897 832Q805 918 690 962L683 1013Q752 1051 786 1141Q847 1149 845 1254Q861 1303 864 1321L852 1467Q830 1540 762 1520Q716 1504 793 1315Q797 1285 752 1246L575 1182L528 1115L508 1124Q503 1148 469 1174L406 1267Q342 1318 332 1249Q329 1218 362 1193L417 1133Q372 1089 377 1023L355 980L370 897L339 852Q215 767 246 724L288 631Q313 594 384 560Q317 505 362 416L362 365L341 370L362 290Q393 240 443 245Z M730 599L782 630L894 608L774 566Z'));
   c.drawImage(strongImage,0,0);c.restore();
   const crest=c.createLinearGradient(550,150,580,277);
   crest.addColorStop(0,'#eb7741');crest.addColorStop(1,'#a9361f');
   c.fillStyle=crest;c.fill(new Path2D('M495 234L371 150L555 207L596 145L639 214L757 151L733 237Q604 255 495 234Z'))
 })
});
const miniReady=miniImage.decode().then(()=>{
 miniSprite=surface(455,494,c=>{
   c.scale(.33,.33);c.translate(-145,-40);
   c.clip(new Path2D('M293 334Q347 204 421 178Q539 36 740 68Q844 47 940 66Q1134 32 1242 175Q1357 244 1375 346Q1483 450 1422 534L1440 644Q1527 783 1484 916Q1440 1047 1236 1186L1246 1249Q1321 1350 1196 1369L1156 1330Q1110 1459 888 1462L590 1448L506 1330Q416 1409 381 1309L428 1183Q161 1048 159 850Q151 742 215 648L234 526Q158 457 293 334Z'));
   c.drawImage(miniImage,0,0)
 })
});
function bossOrigin(t,r){
 const h=Math.min(H*.216,L*1.6);
 return [W*.5+Math.sin(r/47*Math.PI)*L*.66,horizon+H*.084+Math.sin(t*6)*7,h]
}
function missile(o,z,t){
 if(z>60)return;
 const f=clamp(1-z/60),p=f*f*(2-f);
 const [sx,sy,h]=bossOrigin(t,g.d%3000);
 const [tx,ty]=project(0,o.x);
 const x=sx+(tx-sx)*p,y=sy-h*.49+(ty-L*.42-sy+h*.49)*p-H*.063*Math.sin(f*Math.PI);
 const size=L*(.19+.64*p);
 ctx.save();
 if(z>0&&z<=47&&!o.gone){
   cStrip(Math.max(.5,z*.65),-1,o.x-.4,o.x+.4,'#fa224740');
   ctx.strokeStyle='#ff552f';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(tx,ty,L*.37,L*.095,0,0,TAU);ctx.stroke();
   ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-size*.26,y-size*1.27);ctx.lineTo(x+size*.24,y-size*.32);ctx.fillStyle='#ff9829a8';ctx.fill()
 }
 ctx.translate(x,y);ctx.rotate(.3*Math.sin(t*12+o.x));
 dot(0,0,size*.55,'#ff962399');dot(0,0,size*.49,'#fff6df');
 if(miniSprite)ctx.drawImage(miniSprite,-size*.46,-size*.49,size*.92,size);
 ctx.restore()
}
if(typeof familyReady!=='undefined'){
 $('start').disabled=true;
 Promise.allSettled([familyReady,ready,rivalReady,niuReady,laughReady,strongReady,miniReady,officerReady]).then(()=>{$('start').disabled=false})
}
// Fill transitions once, during generation. Cleared obstacles must never respawn.
function coverCourse(first){
 const groups=new Map();
 for(const o of g.items.slice(first)){
   if((!OBSTACLES.has(o.k)||o.k==='rear')&&o.k!=='ramp')continue;
   if(!groups.has(o.z))groups.set(o.z,[]);
   groups.get(o.z).push(o)
 }
 for(const z of [...groups.keys()].sort((a,b)=>a-b)){
   const row=groups.get(z),prev=g.lastGate||0;
   const pending=g.pendingSection;
   if(pending&&z>pending[0]&&z<pending[1])continue;
   const gap=z-prev;
   const steps=Math.ceil(gap/48);
   for(let i=1;i<steps;i++){
     const at=prev+i*gap/steps;
     if(pending&&at>pending[0]&&at<pending[1])continue;
     const side=randomTrack()<.5?-1:1;
     add(i%2?'pine':'duck',at,side);
     if(randomTrack()<.74)add('jump',at+7,-side)
   }
   if(z>prev)g.lastGate=z;
   // Preserve the lane chosen by the coin trail and moving opponents' timing.
   if(row.length<2||row.some(o=>o.to!==undefined||o.k==='ramp'||o.k==='pit'))continue;
   const style=randomTrack();
   if(style<.18&&row.length===2)continue;
   const guided=g.items.find(o=>o.k==='coin'&&Math.abs(o.z-z)<2)?.x;
   const sides=row.filter(o=>o.x!==guided);
   if(!sides.length)continue;
   const edge=sides[Math.floor(randomTrack()*sides.length)];
   if(row.length===3&&style<.22){
     for(const o of sides.slice(0,2))o.skip=true
   }else{
     edge.z+=10+randomTrack()*4;
     if(row.length===3&&style<.74)sides.find(o=>o!==edge).skip=true
   }

 }
}
let themeSource;
function stopTheme(){
 if(themeSource){themeSource.stop();themeSource=null}
}
function syncTheme(){
 stopTheme();
 if(!ac||mode!=='play'||g.themeStart===undefined||muted)return;
 const offset=g.t-g.themeStart;
 if(!clips.theme){
   const run=g;
   decoded.theme?.then(()=>{if(g===run&&clips.theme)syncTheme()});
   return
 }
 if(offset>=clips.theme.duration)return;
 const src=themeSource=ac.createBufferSource(),amp=ac.createGain();
 src.buffer=clips.theme;amp.gain.value=.78;src.connect(amp).connect(output);
 const owner=g;
 src.onended=()=>{if(themeSource===src){themeSource=null;owner.themeDone=true}};src.start(0,offset)
}

indexLanguage();
applyLanguage();
$('language').onclick=()=>{
 english=!english;
 runaway=paintRunaway();
 save('language',english?'en':'zh');
 applyLanguage()
};

requestAnimationFrame(loop);
