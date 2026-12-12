'use strict';
const $=s=>document.getElementById(s),view=$('world'),ctx=view.getContext('2d'),TAU=2*Math.PI;
let W,H,L,horizon,feet,D,P,brush=ctx;
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),mod=(a,b)=>((a%b)+b)%b;
function resize(){
 W=innerWidth;H=innerHeight;D=Math.min(devicePixelRatio||1,2,2300/Math.max(W,H));view.width=W*D;view.height=H*D;ctx.setTransform(D,0,0,D,0,0);
 L=Math.min(W*.292,H*.342);P=Math.min(H*.224,L*.79);feet=.807*H;horizon=H*(W<H?.327:.288);
}
resize();addEventListener('resize',resize);
function loadImg(src){let im=new Image;im.src=src;return im}
const bullImage=loadImg('niulai.jpeg');
let bull;
const niuReady=bullImage.decode().then(()=>{
 bull=surface(464,754,c=>{
   c.drawImage(bullImage,94,401,464,754,0,0,464,754);
   const im=c.getImageData(0,0,464,754),a=im.data;
   for(let i=0;i<a.length;i+=4){
     const x=i/4%464,y=Math.floor(i/1856);
     const color=Math.max(a[i],a[i+1],a[i+2])-Math.min(a[i],a[i+1],a[i+2]);
     if((x-233)**2/7000+(y-229)**2/3500<1)continue;
     a[i+3]=255*clamp(Math.max((color-13)/18,(205-a[i])/38))
   }
   c.putImageData(im,0,0)
 })
});
// Trace the supplied laughing pose in screenshot coordinates, omitting gallery controls.
// The screenshot ends above the feet, so draw the boots behind the torso.
const laughSource=loadImg('laugh.webp');
let laughPose;
const laughReady=laughSource.decode().then(()=>{
 laughPose=surface(510,620,c=>{
   c.scale(.37,.37);c.translate(-80,30);
   for(const x of [550,1110]){
     const foot=c.createLinearGradient(0,1320,0,1610);
     foot.addColorStop(0,'#e8ad55');foot.addColorStop(.72,'#bb813c');foot.addColorStop(1,'#554123');
     c.fillStyle=foot;c.beginPath();c.ellipse(x,1450,168,165,0,0,TAU);c.fill();
     const boot=c.createRadialGradient(x-85,1548,8,x-60,1610,126);boot.addColorStop(0,'#98774c');boot.addColorStop(1,'#513821');c.fillStyle=boot;c.beginPath();c.ellipse(x-52,1580,176,55,-.07,0,TAU);c.fill()
   }
   c.save();
   const outline=new Path2D('M387 7 Q558 -12 735 130 C934 194 1020 241 1101 354 C1188 476 1262 600 1325 727 C1414 897 1465 1068 1391 1221 C1310 1392 1103 1463 868 1435 Q561 1439 422 1315 L308 1161 C150 1046 85 921 148 697 Q201 505 293 424 Q151 306 195 167 Q225 62 387 7 Z');
   c.clip(outline);c.drawImage(laughSource,0,0);c.restore()
 });
 $('art').style.setProperty('--laugh-pose','url('+laughPose.toDataURL()+')')
});
const alps=loadImg('alps.webp'),frames=[];
function surface(w,h,draw){let a=document.createElement('canvas');a.width=w;a.height=h;brush=a.getContext('2d');draw(brush);brush=ctx;return a}
// Select the pose inside each supplied screenshot and key out the neutral backdrop when loading.
const crops=[[133,380,421,830],[110,493,534,599],[10,815,1229,1147],[184,767,1076,1230],[18,491,689,619],[0,395,680,791]];
const animals={},family=loadImg('family.png');
const familyReady=family.decode().then(()=>{
 const rects={dog:[787,1231,120,133],egg:[233,1066,107,121],cat:[745,1388,131,144],bunny:[704,1544,91,162],hen:[477,1383,133,149],mouse:[234,1216,123,143],bean:[498,1233,118,121],fish:[943,1534,112,145],puff:[232,1547,121,137],sigma:[919,1724,112,110]};
 for(const [key,[x,y,w,h]] of Object.entries(rects)){
   animals[key]=surface(w,h,c=>{
     c.drawImage(family,x,y,w,h,0,0,w,h);
     let image=c.getImageData(0,0,w,h),pixels=image.data;
     for(let i=0;i<pixels.length;i+=4){
       let r=pixels[i],g=pixels[i+1],b=pixels[i+2];
       pixels[i+3]=255*clamp(Math.max((Math.max(r,g)-b-6)/23,(185-Math.max(r,g,b))/45));
     }
     c.putImageData(image,0,0)
   })
 }
});
const ready=Promise.all(crops.map(async([x,y,w,h],i)=>{
 const img=loadImg('IMG_067'+i+([2,3].includes(i)?'.png':'.webp'));await img.decode();
 let ht=Math.min(620,h),wd=Math.round(ht*w/h);
 frames[i]=surface(wd,ht,c=>{
 c.drawImage(img,x,y,w,h,0,0,wd,ht);
 let data=c.getImageData(0,0,wd,ht),a=data.data;
 for(let j=0;j<a.length;j+=4){
 let r=a[j],g=a[j+1],b=a[j+2],chroma=Math.max(r,g)-b,brightness=Math.max(r,g,b);
 let fg=clamp((chroma-12)/26),dark=clamp((143-brightness)/37);
 a[j+3]=255*Math.max(fg,dark);
 }c.putImageData(data,0,0);
 });
}));
function path(d,col,stroke,width=1){let c=brush,p=new Path2D(d);if(col){c.fillStyle=col;c.fill(p)}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.lineJoin='round';c.lineCap='round';c.stroke(p)}}
function box(x,y,w,h,col,r=0){let c=brush;c.fillStyle=col;if(!r)c.fillRect(x,y,w,h);else{c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}}
function dot(x,y,r,col,ry=r){let c=brush;c.fillStyle=col;c.beginPath();c.ellipse(x,y,r,ry,0,0,TAU);c.fill()}
function grad(x,y,X,Y,...colors){let g=brush.createLinearGradient(x,y,X,Y);colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));return g}
function star(x,y,r,col){let points=[];for(let i=0;i<10;i++){let a=i*Math.PI/5,rad=i%2?r*.5:r;points.push((x+Math.sin(a)*rad)+','+(y-Math.cos(a)*rad))}path('M'+points.join('L')+'Z',col)}
const tree=surface(280,465,c=>{
 c.translate(140,455);box(-15,-116,30,116,'#884841',7);
 for(let i=0;i<4;i++){
 c.save();c.translate(0,-36-i*83);c.scale(1-i*.145,1-i*.093);
 path('M0-222 Q-35-113-124-35 Q-148 2-70-14 Q-40 20-4 0 Q35 32 72-6 Q154 6 120-46 Q44-139 0-222',grad(-100,-120,120,-30,'#17938e','#0d727b','#143b68'));
 path('M0-223 Q-41-135-117-65 Q-143-29-100-26 Q-79-23-54-41 Q-32-4 2-25 Q31 8 58-37 Q130-13 123-51 Q120-65 85-99 Q32-161 0-223',grad(-10,-160,25,-11,'white','#eafaff','#9ecbff','#5389d0'));
 path('M-2-224Q-42-125-118-65Q-125-55-120-51Q-108-49-65-80Q-63-58-44-70Q-8-95 4-153Z','#fff');
 c.restore();
 }
});
const coin=surface(140,140,c=>{
 dot(70,74,63,'#e17905');dot(70,67,62,grad(26,9,96,129,'#fffacc','#ffe466','#ffa900'));dot(70,67,49,'#d98103');dot(71,70,47,grad(63,18,68,115,'#ffb100','#ffdc33'));star(70,72,41,'#e68c08');star(70,67,41,'#fffaa0');dot(29,31,6,'white',5)
});
const man=surface(270,355,c=>{
 c.translate(135,348);
 const ball=(y,r)=>{let g=c.createRadialGradient(-32,y-34,4,0,y,r);g.addColorStop(0,'white');g.addColorStop(.62,'#e5f6ff');g.addColorStop(1,'#86afeb');dot(0,y,r,g)};
 path('M-60-115L-116-173M-96-152L-122-149M58-114L117-179M95-151L98-180',null,'#733728',12);
 ball(-84,90);ball(-198,69);dot(-24,-211,8,'#132948');dot(22,-211,8,'#132948');
 path('M6-196L-57-179L3-176Q21-182 6-196','#ff7317');
 box(-72,-153,144,28,'#bd2335',14);box(-72,-158,144,26,'#ff4243',13);box(23,-140,26,69,'#e52a36',6);box(23,-94,26,10,'#fff6cf');
 for(let y of [-102,-64])dot(-4,y,8,'#26416b');
 c.translate(0,-244);c.rotate(.1);box(-59,-66,118,70,'#114068',10);box(-59,-32,118,18,'#ec403b');box(-82,-13,164,21,'#0f2e58',9);
});
const barrier=surface(340,154,c=>{
 for(let x of [36,273]){box(x,38,29,115,'#762f26',6);box(x,38,21,115,'#bd5931',6)}
 box(7,33,326,76,'#762f26',9);box(7,22,326,73,'#eb3938',8);
 for(let x=55;x<320;x+=77)path('M'+x+' 23 l32 0 -38 70 -32 0Z','#fff6df');
 box(3,13,334,20,'#b3ddff',10);box(3,8,334,19,'white',10);
 for(let x of [47,287])dot(x,61,6,'#5f3f3d');
 dot(170,54,51,'#bf2c2c');dot(170,49,49,'#ff7830');dot(170,49,43,'#fff');dot(170,49,38,'#ff7421');path('M150 52L170 30 190 52M170 34V70',null,'white',11)
});
const gate=surface(380,315,c=>{
 for(let x of [10,346]){box(x,15,24,300,'#134889',10);box(x,15,14,300,'#36aff8',8);box(x-8,274,39,41,'#133a75',8);box(x,150,24,32,'#fff');box(x,218,24,32,'#fff')}
 box(0,27,380,115,'#163274',15);box(0,18,380,111,grad(0,20,0,130,'#1bbffe','#1758cc'),14);
 box(1,11,378,21,'#bfe8ff',11);box(0,6,377,18,'white',12);
 for(let x of [85,190,295])path('M'+(x-30)+' 62l30 31 30-31',null,'white',16)
});
const flag=surface(126,230,c=>{
 box(8,8,8,221,'#345878');box(7,5,10,100,'#ff3932');dot(12,9,8,'#ffb114');path('M14 13Q60 2 121 41L14 81Z','#ff3b38');star(48,40,20,'#fff8d9')
});
const gondola=surface(156,188,c=>{
 path('M78 3V48M60 5H95',null,'#173f67',8);
 box(6,47,144,128,'#a12930',40);box(5,41,144,123,'#ff3d35',39);box(0,117,154,10,'#ffdfbe',5);box(11,57,132,54,'#192e54',19);
 for(let i=0;i<3;i++)box(16+42*i,61,38,44,grad(12,62,17,108,'#85e4ff','#236ab1'),9)
 box(22,36,112,12,'white',8);star(78,145,14,'#fff')
});
const flakes=Array.from({length:94},()=>[Math.random(),Math.random(),Math.random()]);
function snow(t,fast=false){
 for(let [a,b,r] of flakes){let x=mod(a+.017*Math.sin(b*35+t)+t*.007,1)*W,y=mod(b+t*(.02+.075*r)*(fast?2:1),1)*H;dot(x,y,.75+2*r*r,'rgba(255,255,255,'+(.28+r*.6)+')')}
}
function drawTex(img,x,y,w,h=w*img.height/img.width){if(img&&x+w*.5>0&&x-w*.5<W)ctx.drawImage(img,x-w*.5,y-h,w,h)}
function sky(t,d){
 let h=horizon+H*.145,w=Math.max(W*1.12,h*2.6);
 box(0,0,W,H,'#aae6ff');
 if(alps.naturalWidth)ctx.drawImage(alps,(W-w)/2+Math.sin(d*.009)*W*.05,0,w,h);
 let k=Math.min(W,H);
 path('M0 '+(.09*H)+' Q'+W*.45+' '+H*.28+' '+W+' '+H*.122,null,'#1c5276',1.7);
 for(let j=0;j<4;j++){
 let u=mod(t*.026+j/4,1),y=(.09*(1-u)**2+.56*(1-u)*u+.122*u*u)*H;
 ctx.save();ctx.translate(W*(.9*u+.1*u*u),y);ctx.rotate(.055*Math.sin(t*2+j));drawTex(gondola,0,k*.087,k*.072);ctx.restore()
 }
}
function project(z,x=0){
 let q=14/(14+z),a=(1-q);
 return [W*.5+L*(q*x+bend*a*a),horizon+(feet-horizon)*q+H*.036*Math.sin(z*.085+phase)*q*a*3,q*L]
}
let bend=0,phase=0;
function road(d){
 phase=d*.061;bend=Math.sin(d*.016)*.58;
 let start=project(98)[1];
 box(0,start-7,W,H,grad(0,start,0,H,'#bedffe','#fff','#dbefff'));
 for(let j=0;j<3;j++){
 let a=j-1.5,b=a+1;cStrip(98,-5,a,b,grad(0,start,0,H,j===1?'#a9d6fc':'#a3d2fa',j===1?'#f3fcff':'#e5f5ff',j===1?'#d4edff':'#c9e5ff'))
 }
 for(let x of [-1.5,-.5,.5,1.5]){
 let edge=Math.abs(x)>1;
 cStrip(98,-5,x-.016,x+.016,edge?'#62abed':'#acd7f5');
 cStrip(98,-5,x+.013,x+.031,'#fff');
 }
 for(let i=0;i<20;i++){
 let z=94-i*5-mod(d,5);
 if(z< -5)continue;
 for(let x of [-1.5,-.5,.5,1.5]){
 let edge=Math.abs(x)>1;
 cStrip(z+2.45,z,x-.022,x+.022,edge?'#348de0':'#fff')
 }
 let idx=Math.floor((z+d+.01)/5),x=Math.sin(idx*614.3)*1.43;
 cStrip(z+3,z,x,x+.017,'#ffffffbf');
 }
 box(0,start-9,W,H*.089,grad(0,start-10,0,start+H*.085,'#b4ddff','#c1e6ff00'));
}
function cStrip(z1,z2,x1,x2,col){
 let n=z1-z2>10?28:1;ctx.fillStyle=col;ctx.beginPath();
 for(let j=0;j<=n;j++){let a=project(14/((1-j/n)*14/(14+z1)+(j/n)*14/(14+z2))-14,x1);ctx.lineTo(a[0],a[1])}
 for(let j=n;j>=0;j--){let a=project(14/((1-j/n)*14/(14+z1)+(j/n)*14/(14+z2))-14,x2);ctx.lineTo(a[0],a[1])}
 ctx.fill()
}
function scenery(z,d){
 let n=Math.round((z+d)/5);
 for(let s of [-1,1]){
 let t=Math.sin(n*19.874+s*4);
 for(let i=0;i<2;i++){
 if((n+(s+1)+i)%3===1)continue;
 let [x,y,l]=project(z,s*(2.28+t*.29+i*1.25)),w=l*(.78+.29*t+i*.39);
 if(x+w/2<0||x-w/2>W)continue;
 ctx.globalAlpha=clamp(1-z*.009,.16,1);dot(x+w*.14,y,w*.51,'#6496d447',w*.079);if(g.stage===3&&i===0)drawTex(chalet,x,y,w*1.43);else drawTex(tree,x,y,w*(g.stage===2?1.38:1));ctx.globalAlpha=1
 }
 if(g.stage===4&&n%2===0){let [x,y,l]=project(z,s*1.73);drawTex(lantern,x,y,l*.52)}
 else if(n%3===0){let [x,y,l]=project(z,s*1.59);ctx.save();ctx.translate(x,y);ctx.scale(s,1);ctx.drawImage(flag,-l*.04,-l*.91,l*.5,l*.91);ctx.restore()}
 }
}
// Glowing pickup medallions and their matching airborne effects.
const prizes={};
for(const kind of ['fly','magnet'])prizes[kind]=surface(180,180,c=>{
 const fly=kind==='fly';
 dot(90,96,80,fly?'#0659ac':'#582490');
 dot(90,88,80,'#fff');dot(90,88,73,grad(38,18,122,165,...(fly?['#6bffff','#00acef','#254bdb']:['#efacff','#ab42ed','#5b28be'])));
 if(fly){
   for(let side of [-1,1]){
     c.save();c.translate(90,90);c.scale(side,1);
     path('M4 2 Q12-28 64-39 Q63-20 49-12 L58-14 Q53 2 39 7 L47 6 Q38 25 14 25Z','#fff','#247acc',3);
     c.restore()
   }
   star(90,94,36,'#e37f11');star(90,88,34,'#ffe543');star(90,86,20,'#fff59b')
 }else{
   c.translate(90,90);c.rotate(.32);c.lineCap='butt';
   for(const [color,w] of [['#553784',37],['#fff',32],['#ff2839',24]]){
     c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(-34,-43);c.lineTo(-34,7);c.arc(0,7,34,Math.PI,0,true);c.lineTo(34,-43);c.stroke()
   }
   for(let x of [-34,34])box(x-14,-44,28,24,'#d6f7ff',2)
   path('M-5 -39 L-16 -7 H-3 L-9 18 L17 -17 H4 L14 -39Z','#fff273')
 }
});
function medal(kind,x,y,l,t){
 const r=l*(.264+.014*Math.sin(5*t));
 let glow=ctx.createRadialGradient(x,y,0,x,y,r*1.75);
 glow.addColorStop(0,'#fff');glow.addColorStop(.57,kind==='fly'?'#28dcff87':'#c947ff80');glow.addColorStop(1,'#ffffff00');
 dot(x,y,r*1.75,glow);
 drawTex(prizes[kind],x,y+r,r*2);
 star(x+r*.72,y-r*.62,r*(.19+.09*Math.cos(6*t)),'white')
}
function coinAt(x,y,l,t,phase){
 let size=l*.21;
 dot(x,y,size*.67,'#ffef7e42');drawTex(coin,x,y+size*.5,size*(.32+.68*Math.abs(Math.cos(t*3.1+phase*.13))),size)
}
function drawPulls(g){
 for(const p of g.pulls){
   let f=p.age/p.duration,u=f*f*(3-2*f);
   let [x,y,l]=project(p.dist*(1-f),p.lane);
   let targetX=W/2+g.pos*L,targetY=feet-P*(g.alt+.48);
   let X=x+(targetX-x)*u,Y=(y-l*p.h)*(1-u)+targetY*u-Math.sin(f*Math.PI)*P*.54;
   ctx.save();ctx.globalAlpha=.65;dot(X+(x-X)*.16,Y-P*.04,l*.08,'#ffef81');ctx.restore();
   coinAt(X,Y,l,g.t,0)
 }
}
function wingPack(t){
 for(let side of [-1,1]){
   ctx.save();ctx.scale(side,1);ctx.translate(50,-88);
   ctx.rotate(-.14+.22*Math.sin(8*t));
   path('M-14 -20 Q15-48 100-72 Q92-45 70-36 L91-42 Q84-14 52-9 L72-11 Q57 15 8 18 L-10 13Z',grad(35,-50,63,18,'white','#d3fbff','#57c7ff'),'#177fc3',4);
   path('M6-8Q27-23 63-29 M9 3Q20-5 43-4',null,'#8dd8fe',4);
   ctx.restore()
 }
}
function airTrail(g,x,y){
 const strength=clamp(g.alt/1.1),tail=P*1.42*strength;
 if(tail<=1)return;
 ctx.save();
 for(let j=-2;j<=2;j++){
   let X=x+j*.122*P;
   let c=['#ff6172','#ffbe2f','#fff575','#49fbd3','#44bcff'][j+2];
   ctx.beginPath();ctx.moveTo(X,y-6);
   ctx.quadraticCurveTo(X+P*.13*Math.sin(g.t*5),y+tail*.55,X+j*.08*P+(g.pos-g.dir)*P*.5,y+tail);
   ctx.lineWidth=P*.123;ctx.strokeStyle=grad(0,y,0,y+tail,c,c+'00');ctx.stroke()
 }
 for(let i=0;i<12;i++){
   let progress=mod(i*.37+g.t*1.4,1);
   star(x+Math.sin(i*16)*P*.44,y+progress*tail,P*.061*(1-progress),'#fff')
 }
 ctx.restore()
}
const ballRunout=24;
function obstacle(o,z,t,visibility=1){
 if(o.k==='mini'){if(z> -1.5)missile(o,z,t);return}

 let k=o.k,[x,y,l]=project(k==="ball"?Math.max(z,0):z,o.x);ctx.save();ctx.globalAlpha=clamp((94-z)/22);
 // Behind the board, project toward the bottom of the view, not a fixed cutoff.
 if(k==='ball'&&z<0){
   // Continue below the board without crossing the perspective singularity.
   const u=clamp(-z/ballRunout);
   x+=o.x*L*.12*u;
   y+=u*(H-feet+L*1.42+24);
   l*=1+.42*u
 }else y+=H*.016*Math.min(0,z)**2;
 if(k!=='ramp'&&y-l*1.2>H+20){ctx.restore();return}
 if(o.struck!==undefined)ctx.globalAlpha*=.76+.24*Math.cos((t-o.struck)*32);
 if(!hazards[k]||['jump','duck','man'].includes(k))ctx.globalAlpha*=visibility;
 if(hazards[k]&&!['jump','duck','man'].includes(k)){drawHazard(o,z,t,x,y,l,visibility)}else if(animals[k]){
   const h=l*.55,cy=y-h*(.08+.05*Math.sin(t*5+o.z));
   dot(x,y,l*.29,'#3970be55',l*.06);
   drawTex(coin,x,y+l*.01,l*.58,l*.105);
   ctx.shadowColor='#fff';ctx.shadowBlur=5;
   drawTex(animals[k],x,cy,h*.96,h);
   star(x-h*.47,cy-h*.71,h*(.09+.04*Math.cos(7*t)),'#ffd027');
   star(x+h*.52,cy-h*.53,h*.11,'white')
 }else if(pets[k]){star(x,y-l*.34,l*.2,'#ffad26')
 }else if(isPower(k)){
   dot(x,y,l*.19,'#37629b50',l*.047);
   if(k==='fly'&&bull){
     ctx.translate(x,y-l*(.09+.047*Math.sin(5*t)));ctx.scale(l/200,l/200);
     dot(0,-71,86,'#51eaff55');wingPack(t);
     ctx.shadowColor='#eeffff';ctx.shadowBlur=7;
     ctx.drawImage(bull,-48,-156,96,156);star(56,-132,13,'#fff')
   }else medal(k,x,y-l*(.48+.053*Math.sin(4*t)),l,t)
 }else if(k==='coin'){
   const height=g.fly?Math.max(o.h,g.alt*P/L+.32):o.h;
   dot(x,y,l*.11,'#4175af44',l*.023);
   coinAt(x,y-l*(height+.037*Math.sin(t*4+o.z)),l,t,o.z)
 }else{
 dot(x,y,l*.48,'#3a78b544',l*.058);
 if(k==='ramp'){
 let [u,v,b]=project(z+4,o.x);v+=H*.016*Math.min(0,z+4)**2-b*.36;
 path('M'+(x-l*.48)+' '+y+'L'+(x+l*.48)+' '+y+'L'+(u+b*.48)+' '+v+'L'+(u-b*.48)+' '+v+'Z',grad(0,v,0,y,'#0087d8','#40e6ff'),'#0871cc',l*.02);
 for(let j=1;j<4;j++){let f=j/4,X=x+(u-x)*f,Y=y+(v-y)*f,w=(b*f+l*(1-f))*.19;path('M'+(X-w)+' '+Y+'l'+w+' '+(-(y-v)*.115)+' '+w+' '+((y-v)*.115),null,'white',l*.046)}
 }else if(k==='man')drawTex(man,x,y,l*.845);
 else if(k==='jump')drawTex(barrier,x,y,l*.96);
 else drawTex(gate,x,y,l*.995);
 }
 ctx.restore()
}
function player(g,t){
 let x=W/2+g.pos*L,dy=g.alt*P,y=feet-dy;
 let pct=g.air/g.duration,spin=g.flip?TAU*(.5+.5*Math.cos(Math.PI*pct)):0;
 if(g.flip&&g.turnAt!==null)spin+=TAU*(.5+.5*Math.cos(Math.PI*g.air/g.turnAt));
 let side=g.face,
 crouch=g.duck>0,hit=g.immune>.42;
 if(g.immune>0&&!hit&&Math.sin(t*33)<-.25)ctx.globalAlpha=.5;
 let h=P*(hit?.93:crouch?.535:g.air?.93:1),w=hit?h*.507:crouch?h*1.09:g.air?h*.95:h*.9;
 if(hit&&(g.lastHit==="失控车"||g.lastHit==="雪地车"))w=h*.87;
 let squash=.16*Math.sin(Math.PI*g.land/.3)*(g.land/.3);
 h*=1-squash;w*=1+squash*.42;
 dot(x,feet+4,L*.41,'#30599640',P*.11);
 if(g.fly)airTrail(g,x,y);
 if(g.fuseTime)formation(x,y,t);
 if(g.shield||g.magnet){
   ctx.save();ctx.lineWidth=P*.023;ctx.strokeStyle=g.shield?'#2ab4ff':'#b24ff2';
   ctx.globalAlpha=g.shield?.76:.48;
   ctx.beginPath();ctx.ellipse(x,y-.43*P,P*.60,P*(g.shield?.66:.20),0,0,TAU);ctx.stroke();ctx.restore()
 }
 if(g.joy>=g.charge){
 let halo=ctx.createRadialGradient(x,y-P*.5,P*.13,x,y-P*.5,P*.96);halo.addColorStop(0,'#fff484e6');halo.addColorStop(1,'#ffb40000');dot(x,y-P*.5,P*.96,halo)
 }
 ctx.save();ctx.translate(x,y-P*.41);ctx.rotate(spin+(g.dir-g.pos)*.26+(g.air?-.17*side:Math.sin(t*4)*.036));ctx.translate(0,P*.41);
 if(riding('bean'))ctx.scale(.77,.77);let s=P/200;ctx.scale(s,s);
 if(g.fly&&bull){
   const fit=Math.min(1,H*.326/(P*(g.rides.length?1.92:1.6)));ctx.scale(fit,fit);
   const bob=4*Math.sin(t*8);
   ctx.translate(0,12+bob);wingPack(t);
   ctx.drawImage(bull,-60,-183,120,195);
   ctx.translate(0,-151);ctx.scale(.78,.78)
 }else{
 if(g.fly)wingPack(t);
 path('M-116-17Q-113 7-76 9H81Q115 9 120-19Q109-29 89-22L-94-23Q-112-26-116-17','#93213e');
 path('M-116-20Q-101 0-78 0H77Q110 1 120-23Q100-28 88-23Q0-12-93-23Q-113-29-116-20',grad(0,-24,0,2,'#ffe290',wardrobe[outfit][2]),'#981640',2);
 path('M-94-20L-80-3M-80-20L-66-3',null,'#fffdce',6);star(94,-14,8,'#fff');
 }
 ctx.scale(1/s,1/s);
 // Each new companion slides under the rest of the stack.
 const count=g.rides.length;
 if(count){
   const jumpSquish=.12*Math.sin(Math.PI*g.rebound/.32);
   const step=P*(count===1?.52:count===2?.37:.29)*(1-jumpSquish);
   let base=-P*.045;
   for(let i=0;i<count;i++){
     const kind=g.rides[i],pet=animals[kind];
     let sway=Math.sin(t*7+i*.84),size=step*(1+sway*.03);
     let dx=P*.018*sway+(kind==='dog'?-size*.24:0);
     if(crouch){
       dx=P*(i-(count-1)*.5)*.32;
       size=P*.30
     }
     if(pet)drawTex(pet,dx,base,size*(kind==='dog'?1.47:1.11),size);
     if(!crouch)base-=size*(kind==='dog'?.50:.81)
   }
   if(crouch){base-=P*.225;w*=.81;h*=.57}
   else{let scale=1-.10*count;h*=scale;w*=scale*.87}
   ctx.translate(g.rides[count-1]==='dog'&&!crouch?P*.045:0,base+P*.067)
 }
 if(laughPose&&(t<g.laughUntil||t<g.recordUntil)&&!hit){
   const beat=Math.sin(31*(g.laughUntil-t));
   ctx.save();if(side>0)ctx.scale(-1,1);
   ctx.rotate(-.045*beat);
   dress(ctx,outfit,laughPose,0,-P*.05,h*(crouch?1.13:.86),h*(.94+.045*beat),crouch,true);
   ctx.restore();ctx.restore();ctx.globalAlpha=1;return
 }
 const stunt=g.flip&&g.turnAt!==null;
 if(stunt)w=h*1.08;
 const pose=frames[hit&&(g.lastHit==='失控车'||g.lastHit==='雪地车')?3:hit?0:(crouch||stunt)?2:side<0?5:1];
 let offset=Math.sin(t*9)*P*.015;
 if(pose)dress(ctx,outfit,pose,hit?0:side*P*.026,-P*.05,w,h+offset,crouch||stunt,side<0);
 ctx.restore();ctx.globalAlpha=1
}
// Distance drives the banks so replay and revival keep the same visibility.
function fogDensity(d){
 if(d<=1500)return 0;
 const strength=.52+.48*clamp((d-1500)/2000);
 const wave=.5-.5*Math.cos(TAU*(d-1500)/640);
 return strength*wave*wave*(3-2*wave)
}
function fogVisibility(z,speed,density){
 // At least the last second of travel stays clear, even during flight.
 const near=Math.max(24,speed);
 const x=clamp((z-near)/Math.min(38,91-near));
 return 1-.97*density*x*x*(3-2*x)
}
function valleyFog(g,density){
 const span=feet-horizon;
 const skyFog=ctx.createLinearGradient(0,horizon-H*.27,0,horizon+span*.48);
 skyFog.addColorStop(0,'#e4f3ff00');skyFog.addColorStop(.34,'#e4f3ffa6');
 skyFog.addColorStop(.55,'#f0faff');skyFog.addColorStop(.76,'#e4f3ffdc');
 skyFog.addColorStop(1,'#e4f3ff00');
 ctx.save();ctx.globalAlpha=density;box(0,0,W,H,skyFog);
 for(let i=0;i<5;i++){
   const x=W*(mod(g.t*.045+i*.39,1.8)-.4);
   const y=horizon+span*(.1+.11*Math.sin(i*4+g.t*.58));
   ctx.save();ctx.translate(x,y);ctx.scale(W*.5,span*(.17+.04*(i%3)));
   const wisp=ctx.createRadialGradient(0,0,0,0,0,1);
   wisp.addColorStop(0,'#ffffffa0');wisp.addColorStop(1,'#ffffff00');
   box(-1,-1,2,2,wisp);ctx.restore()
 }
 ctx.restore()
}
function render(g){
 let d=g.d,t=g.t;ctx.save();
 if(mode==='replay'&&replayZoom){
   const x=W/2+g.pos*L,y=feet-P*.5;
   ctx.translate(x,y);ctx.scale(1+replayZoom,1+replayZoom);ctx.translate(-x,-y)
 }
 if(g.shake>0)ctx.translate(Math.sin(t*125)*g.shake*18,Math.cos(t*106)*g.shake*12);
 const danger=g.chasing?clamp((15-g.gap)/15):0;
 if(danger>.01){ctx.translate(Math.sin(t*89)*danger*3,Math.sin(t*71)*danger*2)}
 if(g.zoom){
  const zoom=.087*Math.sin(g.zoom/.75*Math.PI);
  sky(t,d);box(0,feet,W,H-feet,'#def3ff');
  ctx.translate(W*.5*zoom,H*.48*zoom);ctx.scale(1-zoom,1-zoom)
 }
 sky(t,d);
 const solid=alpine&&alpine.draw(g);
 if(solid){
   ctx.drawImage(alpine.canvas,0,0,W,H);
   weather(g);
   const air=climate(g);
   if(air.cave){
     ctx.save();ctx.globalAlpha=air.cave;
     box(0,0,W,H,grad(0,horizon*.54,0,feet-P*.3,'#04071a','#091735ed','#0a193e65','#07193200'));
     ctx.restore()
   }else alpineSky(g,air);
   const mist=fogDensity(d)*(1-air.cave);if(mist>.001)valleyFog(g,mist);
   arena(g);
   for(const o of g.items){
     if(o.gone)continue;
     const z=o.z-d;
     if(o.k==='mini'&&z> -1.5)missile(o,z,t);
     if(z<=0||z>64||!hazards[o.k]||['jump','duck','man','rear','mini'].includes(o.k))continue;
     const [x,y,l]=project(z,o.x);
     if(o.k==='dudu'||o.k==='ball'||o.k==='pit'||o.k==='hole'||o.k==='pine'){
       ctx.save();ctx.translate(x,y-l*(o.k==='dudu'?1.24:o.k==='ball'?1.04:.54));alertMark(Math.min(102,l*.9));ctx.restore()
     }else if(o.to!==undefined&&o.locked&&o.x!==o.to){
       const [tx,ty]=project(z,o.to);
       ctx.save();ctx.translate(tx,ty-l*.25);alertMark(l,Math.sign(o.to-o.from));ctx.restore()
     }
   }
 }else{
 road(d);if(g.stage===1)ice(d);carve(g);
 for(let i=19;i>=0;i--)scenery(i*5-mod(d,5),d);
 weather(g);const conditions=climate(g);alpineSky(g,conditions);
 const fog=fogDensity(d)*(1-conditions.cave);if(fog>.001)valleyFog(g,fog);arena(g);
 for(let i=g.items.length-1;i>=0;i--){let o=g.items[i],z=o.z-d;
  if(o.k==="rear")continue;
  if(o.gone||z>94||z< -10)continue;
  if(z<0&&OBSTACLES.has(o.k))continue;
  const fade=conditions.cave*clamp((z-Math.max(20,g.speed*.95))/15);
  obstacle(o,z,t,(1-fade)*(fog?fogVisibility(z,g.speed,fog):1))
 }
 }
 for(let p of g.fx){let a=p.life/p.max;ctx.globalAlpha=clamp(a*2);if(p.col==='gold')star(p.x,p.y,p.r*a,'#ffbf00');else dot(p.x,p.y,p.r*a,p.col)}
 ctx.globalAlpha=1;
 for(const lost of g.dropped){
   const u=lost.age/.62,h=P*.45*(1-u*.36);
   ctx.save();ctx.globalAlpha=1-u*u;
   ctx.translate(W/2+lost.x*L+lost.side*P*u*1.42,feet-P*lost.alt+P*(3.5*u*u-2.25*u-.16));
   ctx.rotate(lost.side*TAU*u*.7);
   const pet=animals[lost.k];if(pet)ctx.drawImage(pet,-h/2,-h/2,h,h);ctx.restore()
 }
 for(const o of g.items)if(o.k==='rear'&&o.locked&&o.z<d&&!solid)rearCar(o);
 if(!solid)outgoingBalls(g);
 windScreen(g,danger);
 if(solid){
   const x=W/2+g.pos*L,y=feet-g.alt*P;
   if(g.fly)airTrail(g,x,y);
   if(g.fuseTime)formation(x,y,t)
 }else{
 player(g,t);
 // Draw passed rails in front of the board so the rider passes underneath gates.
 for(let i=g.items.length-1;i>=0;i--){
   let o=g.items[i],z=o.z-d;
   if(o.k!=="rear"&&!o.gone&&z<0&&OBSTACLES.has(o.k))obstacle(o,z,t)
 }
 }
 for(const o of g.items)if(o.k==='rear'&&o.locked&&o.z>=d)rearCar(o,solid);
 drawPulls(g);snow(t,true);
 if(g.flip){
 for(let [u,v,r] of flakes.slice(0,38)){
 let k=mod(t*1.5+u,1),xx=Math.cos(v*TAU)*W*.76,yy=Math.sin(v*TAU)*H*.71;
 ctx.strokeStyle='#ffffffa8';ctx.lineWidth=r*4;ctx.beginPath();ctx.moveTo(W/2+xx*(.38+k),H/2+yy*(.38+k));ctx.lineTo(W/2+xx*(.48+k),H/2+yy*(.48+k));ctx.stroke()
 }}
 if(g.chasing)avalanche(g);
 for(const o of g.items)if(o.k==='rear'&&o.locked)rearBubble(o);
 extras(g,solid);emotion(g);
 if(g.shake>0)box(0,0,W,H,'rgba(255,65,45,'+g.shake*.45+')');
 ctx.restore()
}

// The snow front follows the actual chase distance. Keep the centre unobstructed until impact.
const plume=surface(280,218,c=>{
 const lobes=[[127,116,81],[79,131,56],[184,124,68],[39,151,36],[227,157,49],[100,157,56],[168,161,52]];
 for(let [x,y,r] of lobes){
   let b=c.createRadialGradient(x-r*.27,y-r*.52,r*.21,x,y,r);
   b.addColorStop(0,'#fff');b.addColorStop(.58,'#deefff');b.addColorStop(1,'#90bdec');
   dot(x,y,r,b)
 }
 box(0,128,280,90,grad(0,128,0,216,'#9fcbff00','#c3e3ff'))
});
function avalanche(g){
 const near=1-g.shownGap/50,t=g.t,wall=H*(1.032-.217*near-.054*Math.pow(near,7));
 ctx.save();
 for(let row=0;row<2;row++){
   let w=Math.min(H*.36,W*.46)*(1+row*.28),h=w*.78;
   let count=Math.ceil(W/w*1.7)+4;
   let offset=(.33*Math.sin(t*.94+row*2)+.5)*w;
   let y=wall+row*H*.06;
   for(let i=-3;i<count;i++){
     let x=w*.59*i+offset;
     let sides=Math.pow(Math.abs((x+w*.5-W*.5)/W*2),2);
     let top=y-H*(.015*Math.sin(t*4+i*1.29)+.075*near*sides);
     ctx.drawImage(plume,x,top-h*.17,w,h)
   }
 }
 for(let [a,b,r] of flakes){
   let f=mod(t*(.6+r)+a*11,1),y=wall-H*(.04+near*.105)*f;
   dot((b+.02*Math.sin(13*a+t))*W,y,(.9+3*r)*(1-f),'#ffffffce')
 }
 ctx.restore()
}
function drawBurial(progress,reduced){
 const p=clamp(progress);
 const lift=s=>clamp(s)*clamp(s)*(3-2*clamp(s));
 const fade=1-lift((p-.70)/.30);
 ctx.save();
 if(reduced){
   ctx.globalAlpha=.52*lift(p/.48)*fade;
   box(0,0,W,H,'#d9edff');ctx.restore();return
 }
 const rise=lift(p/.63);
 const wall=H*(.89-1.16*rise);
 const size=Math.max(Math.min(W,H)*.37, W/11), stride=size*.57;
 ctx.globalAlpha=fade;
 box(0,Math.max(0,wall+size*.39),W,H,grad(0,wall,0,wall+H*.77,'#eaf8ff','#c3ddf7','#98bfe6'));
 for(let row=0;row<2;row++){
   let offset=(row*.42+Math.sin(p*6+row)*.19)*stride;
   for(let x=-size;x<W+size;x+=stride){
     let y=wall+row*size*.23+size*.12*Math.sin(x/size*3+p*12);
     ctx.drawImage(plume,x+offset,y-size*.24,size*(1+row*.16),size*.78)
   }
 }
 ctx.globalAlpha=fade*.85*lift(p/.13);
 for(let i=0;i<Math.min(36,flakes.length);i++){
   const [a,b,r]=flakes[i];
   const drift=p*(.06+a*.10);
   const x=(a+drift*(b<.5?-1:1))*W;
   const y=wall+H*(.26*b-(.04+.35*b)*rise);
   dot(x,y,1+r*(2+rise*3),'#fff')
 }
 ctx.restore()
}
function carve(g){
 let tracks=g.tracks;
 for(let i=1;i<tracks.length;i++){
  const from=tracks[i-1],to=tracks[i];
  if(!from.ground||!to.ground)continue;
  const z=from.d-g.d;if(z< -5)continue;
  let [x1,y1,l]=project(z,from.x),[x2,y2,b]=project(to.d-g.d,to.x);
  for(let j of [-1,1]){
   ctx.beginPath();ctx.moveTo(x1+j*l*.235,y1);ctx.lineTo(x2+j*b*.235,y2);
   ctx.lineCap='round';ctx.strokeStyle='#95c2e3';ctx.lineWidth=Math.max(2,l*.027);ctx.stroke();
   ctx.strokeStyle=wardrobe[outfit][3];ctx.lineWidth=Math.max(1,l*(outfit==='plain'?.016:.032));ctx.stroke()
  }
 }
}
function sunset(d){
 // Keep the sky bloom in sync with the cross-fade into the village.
 let k=ctx.globalAlpha;
 if(k<.01)return;
 ctx.save();ctx.globalAlpha=k;
 box(0,0,W,H,grad(0,0,0,H*.61,'#231677bb','#ed738966','#ffb760a6','#ffe4dc55'));
 let bloom=ctx.createRadialGradient(W*.66,H*.24,0,W*.66,H*.24,H*.32);
 bloom.addColorStop(0,'#fffbeab8');bloom.addColorStop(1,'#ffc04100');
 box(0,0,W,H*.6,bloom);ctx.restore()
}
