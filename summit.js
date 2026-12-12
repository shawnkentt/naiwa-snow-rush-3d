'use strict';
const villain=loadImg('dudu.jpeg');
let rival;
const rivalReady=villain.decode().then(()=>{
 rival=surface(620,758,c=>{
   c.drawImage(villain,54,398,620,758,0,0,620,758);
   let im=c.getImageData(0,0,620,758),a=im.data;
   for(let i=0;i<a.length;i+=4){
     const x=i/4%620,y=Math.floor(i/2480);
     if(y>140&&y<230&&x>206&&x<353)continue;
     a[i+3]=255*clamp((a[i]-a[i+2]-17)/31)
   }
   c.putImageData(im,0,0)
 })
}).catch(()=>{});
const chalet=surface(340,320,c=>{
 c.translate(170,312);box(-126,-190,252,190,'#793b43',12);
 for(let j=0;j<7;j++)box(-125,-174+25*j,250,20,'#ad5341',3);
 box(58,-255,40,100,'#923d34');box(53,-264,50,14,'white',7);
 path('M-154-150L0-300 154-150Z','#8a392e','#612c40',15);
 path('M-148-159L0-286 148-159',null,'#a1d4ff',42);path('M-148-172L0-299 148-172',null,'white',32);
 for(let x of [-80,0,80]){
   box(x-30,-112,60,85,'#522238',6);box(x-24,-105,48,70,grad(0,-100,0,-35,'#fffac2','#ff9325'),4);
   box(x-3,-105,6,70,'#954a33');box(x-25,-79,50,6,'#954a33');box(x-34,-36,68,12,'#ecfbff',6)
 }
 dot(0,-197,29,'#673039');dot(0,-197,22,'#ffe785');star(0,-197,22,'white')
});
const lantern=surface(140,380,c=>{
 box(64,95,12,280,'#182c57');box(54,328,32,52,'#17315e',5);
 box(41,44,58,81,'#172d52',8);box(49,49,42,65,'#fff6a4',9);
 path('M25 50L70 8 115 50Z','#16355b');dot(70,32,37,'white',9);
 let glow=c.createRadialGradient(70,80,0,70,80,70);glow.addColorStop(0,'#fffba8');glow.addColorStop(1,'#ffc84100');dot(70,80,70,glow)
});
const deerPic=surface(240,300,c=>{
 c.translate(120,293);
 for(const s of [-1,1]){
   c.save();c.scale(s,1);
   path('M32-198 Q86-223 68-276M63-228Q107-232 105-265M47-215L36-251',null,'#633127',14);
   dot(66,-188,37,'#984622',18);box(24,-84,24,84,'#592b2f',10);c.restore()
 }
 dot(0,-81,62,'#994825',66);dot(0,-64,40,'#f3b67c');box(-62,-126,124,27,'#f43534',12);dot(0,-108,12,'#ffdd26');
 dot(0,-171,77,grad(0,-220,0,-127,'#e6994d','#ad5226'),62);
 for(let x of [-31,31]){dot(x,-181,12,'#381a23',16);dot(x-3,-186,4,'white')}
 dot(0,-144,45,'#ffdaaf',28);dot(0,-153,22,'#d9002b',18);dot(-7,-160,6,'white')
});
const truck=surface(300,265,c=>{
 for(let x of [32,212])box(x,162,56,100,'#18334a',18);
 box(31,38,238,149,'#bc372e',42);box(42,48,216,115,'#ff8541',32);box(59,64,182,79,grad(0,61,0,135,'#81d6fc','#173361'),22);
 box(98,23,104,17,'#202e58',6);box(129,6,42,25,'#ff381d',12);
 box(9,139,282,83,'#ee4225',25);box(87,161,126,46,'#163658',10);
 for(let x of [49,251]){dot(x,176,24,'#ffc02e');dot(x,176,18,'#fffbd3')}
 box(4,210,292,30,'#234976',10);
 for(let j=0;j<8;j++)path('M'+(20+j*35)+' 211h16l-9 27h-16Z','#ffca34')
});
const boulder=surface(240,240,c=>{
 const f=c.createRadialGradient(78,59,6,120,120,115);f.addColorStop(0,'#ffffff');f.addColorStop(.65,'#e1faff');f.addColorStop(1,'#5084cb');
 dot(120,120,113,f);path('M50 155Q57 202 146 182M155 69Q173 65 174 100',null,'#97c6e7',14);
 dot(86,78,27,'#fff',17);dot(47,126,10,'#b7d7f5')
});
function alertMark(l,dir){
 const r=l*.112;dot(0,0,r*1.18,'white');dot(0,0,r,'#ea3146');
 if(dir){ctx.save();ctx.scale(dir,1);path('M'+(-r*.53)+' 0H'+(r*.52)+'M0 '+(-r*.48)+'L'+(r*.54)+' 0L0 '+(r*.48),null,'white',r*.27);ctx.restore()}
 else{box(-r*.13,-r*.64,r*.26,r*.87,'white',2);dot(0,r*.53,r*.14,'white')}
}
function drawHazard(o,z,t,x,y,l,visibility=1){
 const k=o.k,left=z/courseSpeed(o.z);
 if(k!=='dudu'&&z>0&&left<2.4&&(o.to===undefined||o.locked)){
   const dest=o.to??o.x;
   cStrip(z+1.35,Math.max(-.2,z-Math.min(z,5)),dest-.44,dest+.44,'rgba(255,35,67,'+(.28+.09*Math.sin(t*10))+')');
   if(o.to!==undefined&&o.x!==o.to){
     const [u,v]=project(z,dest);
     ctx.save();ctx.translate(u,v-l*.25);alertMark(l,Math.sign(o.to-o.from));ctx.restore()
   }
 }
 // Keep lane warnings above the mist.
 ctx.globalAlpha*=visibility;
 ctx.translate(x,y);ctx.scale(l/200,l/200);
 if(k==='hole'||k==='pit'){
   const a=clamp((1.65-left)*1.35,.2,1);
   ctx.scale(1,a);
   path('M-97 -26l35 4 24 -9 42 7 35 -6 57 5 5 43 -24 7 -22 -5 -59 13 -46 -10 -33 6 -17 -8Z',grad(0,-24,0,22,'#081435','#145893','#45e1ff'),'#6898c6',5);
   path('M-96 -24L-63 -19 -37 -28 5 -21 44 -27 95 -23M-93 22L-82 28 -47 20 -8 31 55 19 78 24 98 16',null,'white',7);
   for(let j=-74;j<=79;j+=46)path('M'+j+' -21l8 24 11 -24Z','#b2f6ff');
   ctx.translate(0,-51);alertMark(150);return
 }
 dot(0,-2,85,'#29579757',13);
 if(k==='dudu'){
   const jump=38*Math.sin(Math.PI*clamp((1.48-left)/1.12));
   ctx.translate(0,-jump);ctx.rotate(Math.sin(t*7)*.095);
   ctx.scale(o.to>o.from?-1:1,1);
   if(rival)ctx.drawImage(rival,-80,-193,160,196);else ctx.drawImage(man,-82,-199,164,199);
   path('M-36-152l13 5M-2-148l-11 5',null,'#842e1b',4);
   ctx.translate(0,-216);alertMark(182)
 }else if(k==='deer'){ctx.drawImage(deerPic,-81,-202-8*Math.sin(t*12),162,202)}
 else if(k==='car'){ctx.drawImage(truck,-95,-166,190,168);dot(0,-153,17+6*Math.sin(t*18),'#ffe13a99')}
 else if(k==='cable'){
   box(-3,-810,6,613,'#143257');ctx.drawImage(gondola,-92,-309,184,224);
   path('M-22-145L0-124 22-145',null,'white',10)
 }else if(k==='pine'){
   const fall=clamp((1.6-left)*1.18);
   ctx.translate(-89,-30);ctx.rotate(fall*Math.PI*.5);ctx.drawImage(tree,-51,-187,102,195);
   ctx.rotate(-fall*Math.PI*.5);ctx.translate(90,-67);alertMark(155)
 }else if(k==='ball'){
   const angle=t*4+o.z-.24*Math.min(0,z);
   ctx.translate(0,-86);ctx.rotate(angle);ctx.drawImage(boulder,-92,-92,184,184);ctx.rotate(-angle);if(z>=0)alertMark(213)
 }
}
function ice(d){
 cStrip(95,-5,-1.49,1.49,grad(0,horizon,0,H,'#51b7e550','#00c1f680','#209cdaaa'));
 for(let i=0;i<16;i++){
   let z=i*4-mod(d,4),n=Math.floor((z+d)/4),x=Math.sin(n*27)*1.24;
   let [u,v,l]=project(z,x);ctx.save();ctx.translate(u,v);ctx.scale(l/150,l/150);
   path('M-32-4L6 2 36 -12M6 2L-9 18',null,'#e3ffffa8',2);ctx.restore()
 }
}
function weather(game){
 let f=mod(game.d,500);
 for(const [s,a] of [[zoneAt(Math.max(0,game.d-65)),1-clamp(f/65)],[game.stage,clamp(f/65)]]){
 if(s===0||!a)continue;
 ctx.save();ctx.globalAlpha=a;
 if(s===2)box(0,0,W,H,grad(0,0,0,H,'#11665066','#08606031','#11447721'));
 if(s===3){ctx.save();ctx.globalAlpha=a;sunset(game.d);ctx.restore()}
 if(s===4){
   box(0,0,W,H,grad(0,0,0,H,'#081244fc','#14235dc4','#364c97a1','#1560a162'));
   for(let i=0;i<3;i++){
     ctx.beginPath();
     for(let x=0;x<=W+12;x+=12){
       const y=H*(.14+i*.048+.045*Math.sin(x/W*6+game.t*.39+i*.87)+.022*Math.sin(x/W*11));
       ctx.lineTo(x,y)
     }
     ctx.lineTo(W,0);ctx.lineTo(0,0);ctx.closePath();ctx.fillStyle=grad(0,0,0,H*(.2+i*.05),'#78ffff00',['#63ffbebd','#00ecff8f','#d899ff96'][i]);ctx.fill()
   }
   for(let [u,v,r] of flakes)dot(W*u,H*v*.28,1+r,'#fff9');
 }
 if(s===5)box(0,0,W,H,grad(0,0,0,H,'#516992d9','#b4cceec2','#becde44d'));
 ctx.restore()
 }
}
function windScreen(game,risk){
 if(game.stage===5){
   box(0,0,W,H*.60,grad(0,0,0,H*.60,'#c5dcf966','#d7e9ffa0','#e9f4ff00'));
   ctx.beginPath();
   for(const [u,v,r] of flakes){let x=W*mod(u-game.t*(.5+r),1),y=H*mod(v+game.t*.44,1);ctx.moveTo(x,y);ctx.lineTo(x+r*28,y-7)}
   ctx.strokeStyle='#fff9';ctx.lineWidth=2;ctx.stroke()
 }
 if(risk){
   const f=ctx.createRadialGradient(W*.5,H*.5,H*.16,W*.5,H*.5,Math.hypot(W,H)*.53);
   f.addColorStop(0,'#ffffff00');f.addColorStop(1,game.gap<5?'#ff5161c9':'#ffffffff');
   ctx.save();ctx.globalAlpha=.32+.5*risk;box(0,0,W,H,f);ctx.restore()
 }
}
// Reuse the original wardrobe key so existing purchases carry over.
const officerImage=loadImg('officer.webp');
let officer;
const officerReady=officerImage.decode().then(()=>{
 officer=surface(448,600,c=>{
   c.scale(.34,.34);
   for(const x of [383,920]){
     c.fillStyle='#1d2945';c.fillRect(x-153,1420,306,274);
     c.fillStyle='#10182b';c.beginPath();c.ellipse(x-24,1690,195,66,0,0,TAU);c.fill()
   }
   c.save();c.clip(new Path2D('M454 0H855Q1194 177 940 264L932 330L1017 609L1058 692Q1212 737 1217 787Q1353 900 1279 1153L1242 1275L1234 1439Q1127 1525 667 1522Q166 1526 116 1412L0 1374V982Q34 891 148 796L183 748Q181 664 272 680L322 709L353 608L394 329L346 324L389 302L384 229Q171 139 454 0Z'));
   c.drawImage(officerImage,0,0);c.restore()
 })
});
function dress(c,key,pose,x,y,w,h,low,left){
 if(!pose)return;
 const laughing=pose===laughPose;
 const leftProfile=left&&pose===frames[5];
 let old=brush;brush=c;c.save();c.translate(x,y);
 if(key==='race'&&officer&&!laughing){
   if(!left)c.scale(-1,1);
   const span=low?h*.99:h*.75;
   c.drawImage(officer,-span/2,-h,span,h);c.restore();brush=old;return
 }
 if(key==='pink'&&frames[1]){
   if(!peach.has(pose)){
     const im=surface(pose.width,pose.height,b=>{
       b.drawImage(pose,0,0);let pixels=b.getImageData(0,0,pose.width,pose.height),q=pixels.data;
       for(let i=0;i<q.length;i+=4)if(q[i]>q[i+2]+14&&q[i]>q[i+1]&&q[i]>120){
         const green=q[i+1];q[i+1]=green*.58+q[i+2]*.32;q[i+2]=green*.8+q[i+2]*.21
       }
       b.putImageData(pixels,0,0)
     });
     peach.set(pose,im);brush=c
   }
   pose=peach.get(pose)
 }
 if(key==='sigma'&&animals.sigma&&!low&&!laughing)c.drawImage(animals.sigma,-w*.57,-h,w*1.14,h);
 else c.drawImage(pose,-w/2,-h,w,h);
 c.filter='none';
 if(laughing){c.translate(-.302*w,-.845*h);c.rotate(-.21);c.scale(w/198,h/218)}
 else{
   // The left-facing sprite is a separate crop: its crown and eyes sit right of center.
   let headX=low?0:left?-.093:-.076,headY=low?.83:.89;
   if(leftProfile&&(key==='noel'||key==='space'))headX=.11;
   if(leftProfile&&(key==='cool'||key==='pink')){
     headX=.057;
     if(key==='cool')headY=.91;
   }
   c.translate(headX*w,-headY*h);c.scale(h/200,h/200)
 }
 if(key==='noel'){
   path('M-27 -17Q-5 -69 46 -12Q15 -26 26 -13Z','#e52637','#a41b2f',2);
   box(-30,-21,59,12,'white',6);dot(46,-12,9,'#fff')
 }
 if(key==='space'){dot(0,0,43,'#6ee0ff38');c.beginPath();c.arc(0,0,41,0,TAU);c.lineWidth=6;c.strokeStyle='#fbffff';c.stroke();dot(-22,-18,5,'white',10);box(-24,29,48,10,'#136eb4',5)}
 if(key==='race'&&officer&&laughing)c.drawImage(officer,88,0,286,116,-36,-47,72,29);
 if(key==='cool'){
   c.rotate(left?-.075:.075);
   box(-31,-9,65,5,'#11192c',2);
   for(let i of [-29,5]){box(i,-8,24,17,'#11192c',6);box(i+5,-5,12,2,'#66d4ff',2)}
 }
 if(key==='pink'){dot(-22,10,6,'#ff69a5',3);dot(22,10,6,'#ff69a5',3)}
 c.restore();brush=old
}

const peach=new WeakMap();
function formation(x,y,t){
 ctx.save();ctx.translate(x,y);ctx.scale(P/200,P/200);
 if(g.fusion==='奶家战机'){
   for(let j of [-1,1]){
     ctx.save();ctx.scale(j,1);
     path('M40 -54L162 4 175 35 28 4Z',grad(0,-44,0,26,'#ffffff','#5ecaff','#2863cb'),'#134685',4);
     box(92,-25,35,56,'#19477b',14);box(98,-22,24,49,'#83dcff',10);
     dot(110,40,10,'#ffc433',17+6*Math.sin(t*29));star(148,12,13,'#fff');ctx.restore()
   }
 }else if(g.fusion==='洲际弹道奶蛙'){
   for(let j of [-1,1]){
     ctx.save();ctx.scale(j,1);box(74,-93,43,104,'#e93739',20);
     box(78,-65,35,55,'white',4);star(95,-37,15,'#ffae1f');
     path('M78 9L95 90 111 9Z',grad(0,9,0,90,'#fff67b','#ff4a09'));ctx.restore()
   }
 }else{
   for(let j=0;j<10;j++){
     const a=j*TAU/10+t*4;
     star(141*Math.cos(a),-110+124*Math.sin(a),11+4*Math.sin(t*9+j),'#ffdb32')
   }
 }
 ctx.restore()
}

// The row stores the overtaking point. Negative depth starts below the board.
const paintRunaway=()=>surface(300,240,c=>{
 for(const x of [19,217])box(x,148,64,90,'#122343',16);
 box(20,5,260,201,'#862138',40);
 box(25,3,250,188,grad(0,0,0,192,'#ffcc4c','#ff4621','#c11f28'),36);
 box(42,27,216,90,'#182544',20);
 box(50,34,200,73,grad(0,30,0,110,'#77e0ff','#173b66'),15);
 path('M74 39H119L77 100H56Z M135 39H153L111 100H93Z','#fff4');
 box(8,135,284,71,'#be2325',16);
 for(const x of [17,204]){
   box(x,145,79,37,'#691633',9);box(x+5,149,69,26,'#ff3042',6);
   box(x+9,153,61,9,'#ffecae',4)
 }
 box(100,146,100,43,'#ffda55',6);c.fillStyle='#402241';c.font='900 29px sans-serif';c.textAlign='center';c.fillText(english?'SOS':'失控',150,178);
 box(6,195,288,22,'#233957',10);
 for(let i=0;i<9;i++)path('M'+(23+i*31)+' 197h13l-10 17h-13Z','#ffcb3c')
});
let runaway=paintRunaway();
function rearProjection(delta,eta,lane){
 const depth=delta<0?-Math.min(6,eta*8):delta*.83;
 const [x,y,l]=project(depth,lane);
 return [x,y+(eta>0?H*.02*depth*depth:0),l]
}
function rearCar(o,warningOnly=false){
 const delta=g.d-o.z,eta=-delta/courseSpeed(o.z);
 ctx.save();
 if(delta<0){
   const X=W/2+L*o.x,Y=feet+H*.07;
   cStrip(7,-4,o.x-.43,o.x+.43,'rgba(253,44,25,'+(.27+.11*Math.cos(g.t*18))+')');
   const size=Math.min(L*.85,130);
   const y=feet-P*1.24;
   box(X-size*.5,y-size*.2,size,size*.36,'#af1727',10);
   ctx.fillStyle='white';ctx.textAlign='center';ctx.font='900 '+size*.158+'px sans-serif';ctx.fillText(english?'CAR BEHIND':'后车来袭',X,y+size*.035,size*1.13);
   for(let j=0;j<3;j++){
     let b=Y-(j+mod(g.t*4,1))*L*.135;
     path('M'+(X-L*.16)+' '+b+'l'+L*.16+' '+(-L*.09)+' '+L*.16+' '+L*.09,null,'#fff',L*.042)
   }
 }
 if(!warningOnly&&eta<.62){
   const [x,base,l]=rearProjection(delta,eta,o.x);
   ctx.globalAlpha=clamp((70-delta)/34);
   dot(x,base,l*.45,'#102c5360',l*.086);
   drawTex(runaway,x,base,l*.86);
   for(const side of [-1,1]){
     dot(x+side*l*.27,base-l*.226,l*.113,'rgba(255,33,12,'+(.4+.32*Math.sin(g.t*23))+')',l*.065);
     if(delta>0)dot(x+side*l*.27,base+l*.04,l*.12,'#fff9',l*.063)
   }
 }
 ctx.restore()
}

// Draw after snow and rider so the one-line caption stays legible during a pass.
const carLines=[
 ['你有这么好的车为什么不早点告诉我','Why didn’t you tell me you had a car this nice?'],
 ['啊啊啊这个这个','Ahhh… this, this…'],
 ['1000万以内最好的车！','The best car under 10 million yuan!']
];
function rearBubble(o){
 const delta=g.d-o.z,eta=-delta/courseSpeed(o.z);
 if(eta>.57||delta>=64)return;
 const [x,y,l]=rearProjection(delta,eta,o.x);
 const line=carLines[o.quote??0][english?1:0];
 ctx.save();
 ctx.globalAlpha=clamp((.57-eta)/.12)*clamp((64-delta)/18);
 const font=clamp(Math.min(W*.042,H*.039),12,21);
 ctx.font='900 '+font+'px "PingFang SC","Microsoft YaHei",sans-serif';
 const w=Math.min(W-28,ctx.measureText(line).width+font*1.65),h=font*1.95;
 const space=l*.45+w/2+14;
 const side=x+space+w/2<W-14?1:x-space-w/2>14?-1:0;
 const X=clamp(x+side*space,w/2+14,W-w/2-14);
 const Y=clamp(y-(side?l*.43:l*.71+h*.5+12),H*.29,feet-P*(side?.52:1.49)-h/2);
 const navy='#122d52',cream='#fff7d1';
 box(X-w/2-2,Y-h/2-2,w+4,h+7,navy,h*.43);
 box(X-w/2,Y-h/2,w,h,cream,h*.4);
 const tx=side?X-side*w/2:clamp(x,X-w/2+h*.55,X+w/2-h*.55);
 ctx.save();ctx.translate(tx,side?Y:Y+h/2);ctx.rotate(side*Math.PI/2);
 path('M-10 -1L0 14 10 -1',navy);
 path('M-9 -3L0 9 9 -3',cream);ctx.restore();
 ctx.fillStyle=navy;ctx.textAlign='center';ctx.textBaseline='middle';
 ctx.fillText(line,X,Y+1,w-font*1.15);
 ctx.restore()
}
