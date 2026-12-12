// Naiwa Snow Rush • 3D. All distances and timers come from the original simulation.
// One scene, shared primitive batches and a persistent snow mesh. No network assets.
const alpine=(()=>{
 const T=window.THREE;
 if(!T)return null;
 let gl;
 try{gl=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'high-performance'})}
 catch(e){console.warn('WebGL unavailable, using classic view',e);return null}
 const world=new T.Scene(),camera=new T.PerspectiveCamera(),F=6.5,Z=F/14;
 const tint=new T.Color(),m=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),p=new T.Vector3(),s=new T.Vector3();
 const uniform={clearDepth:{value:16},mist:{value:0},shade:{value:0},haze:{value:new T.Color(0xc8e7ff)}};
 const vertex=`
 varying vec3 n,albedo;
 varying float depth,terrain;
 #ifndef USE_INSTANCING
 attribute vec3 ink;
 #endif
 void main(){
   vec4 point=vec4(position,1.);
   #ifdef USE_INSTANCING
    terrain=0.;point=instanceMatrix*point;
    mat3 r=mat3(instanceMatrix);
    n=normalize(r*(normal/vec3(dot(r[0],r[0]),dot(r[1],r[1]),dot(r[2],r[2]))));
    albedo=instanceColor;
   #else
    terrain=1.;n=normal;
    albedo=ink;
   #endif
   vec4 eye=modelViewMatrix*point;
   depth=-eye.z;
   gl_Position=projectionMatrix*eye;
 }`;
 const fragment=`
 varying vec3 n,albedo;
 varying float depth,terrain;
 uniform float mist,shade,clearDepth;
 uniform vec3 haze;
 void main(){
   vec3 N=normalize(n);
   float light=max(0.,dot(N,normalize(vec3(-.55,.84,.44))));
   float edge=pow(1.-abs(N.z),3.);
   vec3 c=albedo*(vec3(.68,.71,.80)+N.y*.115+light*vec3(.34,.30,.24));
   c+=vec3(.12,.165,.18)*edge*max(.0,N.y+.35);
   c+=vec3(.12,.11,.085)*pow(max(0.,dot(N,normalize(vec3(-.34,.48,.83)))),28.);
   if(terrain>.5){
   c=albedo*vec3(.965,.988,1.);
   c*=mix(vec3(1.),vec3(.77,.87,.98),smoothstep(6.,24.,depth));
   }
   c*=mix(vec3(1.),vec3(.38,.52,.73),shade*smoothstep(6.4,17.,depth));
   float fog=mix(smoothstep(9.,62.,depth),smoothstep(clearDepth,clearDepth+17.,depth),mist);
   gl_FragColor=vec4(mix(c,haze,fog),1.);
 }`;
 const mat=new T.ShaderMaterial({vertexShader:vertex,fragmentShader:fragment,uniforms:uniform,side:T.DoubleSide});
 const batches=[];
 function batch(geom,limit){
   const b=new T.InstancedMesh(geom,mat,limit);
   b.instanceMatrix.setUsage(T.DynamicDrawUsage);b.setColorAt(0,tint);
   b.frustumCulled=false;b.count=0;batches.push(b);world.add(b);
   return (parent,color,x,y,z,w,h,d,rx=0,ry=0,rz=0)=>{
     if(b.count>=limit)return;
     transform(m,parent,x,y,z,w,h,d,rx,ry,rz);
     b.setMatrixAt(b.count,m);b.setColorAt(b.count++,tint.set(color))
   }
 }
 function transform(out,parent,x,y,z,w,h,d,rx,ry,rz){
   out.compose(p.set(x,y,z),q.setFromEuler(e.set(rx,ry,rz,'YXZ')),s.set(w,h,d));
   if(parent)out.premultiply(parent);
   return out
 }
 const matrices=[];let cursor=0;
 function group(parent,x,y,z,size=1,rx=0,ry=0,rz=0,sy=size,sz=size){
   const i=cursor++;return transform(matrices[i]??(matrices[i]=new T.Matrix4()),parent,x,y,z,size,sy,sz,rx,ry,rz)
 }
 // Spheres use radii. Boxes use full dimensions.
 const cube=batch(new T.BoxGeometry(),1400),orb=batch(new T.SphereGeometry(1,20,14),340);
 const pebble=batch(new T.SphereGeometry(1,10,7),780),cone=batch(new T.ConeGeometry(1,1,8),820);
 const drum=batch(new T.CylinderGeometry(1,1,1,20),250);
 const ring=batch(new T.TorusGeometry(1,.065,6,36),36);
 const profile=[[0,.13],[.14,.14],[.234,.19],[.288,.30],[.286,.418],[.25,.55],[.183,.69],[.154,.797],[.144,.858],[.114,.916],[.06,.948],[0,.953]];
 const curve=new T.SplineCurve(profile.map(v=>new T.Vector2(...v)));
 const body=batch(new T.LatheGeometry(curve.getPoints(42),44),3);
 const pi=Math.PI,half=pi/2,white=0xfffdf4,blue=0x1562b3,navy=0x142947,red=0xe63a36,gold=0xffc027;
 const sides=[-1,1];
 function link(a,col,A,B,r){
   const x=B[0]-A[0],y=B[1]-A[1],z=B[2]-A[2],len=Math.hypot(x,y,z);
   orb(a,col,A[0]+x/2,A[1]+y/2,A[2]+z/2,r,len*.5+r*.69,r,0,Math.atan2(-z,x),-Math.atan2(Math.hypot(x,z),y))
 }
 function board(a,c){
   cube(a,0x992339,0,.022,0,1.03,.05,.25);
   cube(a,c,0,.055,0,1.03,.035,.256);
   for(const i of sides){
     const tip=group(a,i*.557,.073,0,1,0,0,i*.44);
     orb(tip,c,0,0,0,.095,.035,.128);
     cube(a,white,i*.45,.076,0,.024,.008,.24,0,.18);
     cube(a,white,i*.40,.076,0,.012,.008,.24,0,.18)
   }
 }
 function frog(parent,run,t){
   const low=run.duck>0,hit=run.immune>.42,scared=run.chasing?run.gap<10:run.lives===1;
   const laugh=!hit&&(t<run.laughUntil||t<run.recordUntil),beat=Math.sin(t*29);
   const coat=outfit==='race',muscle=outfit==='sigma',skin=outfit==='pink'?0xff99af:muscle?0xe4a53d:0xffc52a;
   const dark=0x624224;
   const base=group(parent,0,0,0,1,0,.32*run.face+.10*Math.sin(t*4),0);
   const a=group(base,0,low?-.045:.008*Math.sin(t*7),0,low?1.07:1,laugh?.12+.065*beat:-.04,0,laugh?.145:hit?-.17:0,low?.62:1,1);
   for(const i of sides){
     const knee=[i*(low?.32:.235),low?.116:.155,.07];
     const ankle=[i*.228,.045,0];
     link(base,skin,[i*.124,low?.14:.235,0],knee,.087);
     link(base,skin,knee,ankle,.058);
     orb(base,dark,i*.23,.035,.038,.069,.039,.098,0,i*.47);
     for(let j=-1;j<=1;j++)orb(base,dark,i*.233+j*.033,.022,.113,.023,.021,.037)
   }
   body(a,skin,0,0,0,muscle?1.08:1,1,.94);
   if(coat){
     orb(a,0x77a4d5,0,.405,0,.30,.285,.279);
     cube(a,navy,0,.484,.268,.047,.213,.018);
     orb(a,0xffdb77,.112,.554,.217,.04,.05,.032)
   }else{
     orb(a,0xffe3a2,0,.399,.153,.217,.207,.147);
     if(muscle)for(const i of sides)orb(a,skin,.115*i,.575,.144,.143,.103,.108)
   }
   for(const i of sides){
     const elbow=[i*(laugh?.299:.343),laugh?.407:.452+.119*i*run.face,.09];
     const fist=laugh?[i*.059,.339+.015*beat,.31]:low?[i*.24,.716,.168]:[i*(i===run.face?.49:.156),i===run.face?.655+.04*Math.sin(t*5):.405,.273];
     link(a,coat?0x77a4d5:skin,[i*.157,.559,0],elbow,muscle?.122:.081);
     link(a,skin,elbow,fist,muscle?.095:.066);
     orb(a,dark,...fist,.058,.061,.047);
     for(let j=-1;j<=1;j++)orb(a,dark,fist[0]-i*.034,fist[1]+j*.025,fist[2]+.025,.037,.014,.021)
   }
   // The face is pitched up to meet the downhill chase camera.
   const face=group(a,0,.805,0,1,-.285);
   for(const i of sides){
     const eye=group(face,i*.081,.029,.118,1,0,i*.43);
     if(laugh){
       for(const j of sides)orb(eye,0x331e1b,j*.018,0,.006,.025,.008,.009,0,0,-j*.44)
     }else{
       const r=hit?.058:.045;
       orb(eye,0x97bf60,0,0,0,r,r*1.04,.027);
       orb(eye,0x141513,-i*.004,.001,.024,scared?.016:.024,.028,.01);
       orb(eye,white,-.009,.014,.033,.006,.006,.004);
       if(scared)orb(eye,0x4c3423,0,.057,0,.032,.006,.009,0,0,-i*.42)
     }
     if(outfit==='cool'){
       orb(eye,0x132139,0,0,.03,.068,.053,.018);
       orb(eye,0x47dafa,-.015,.013,.048,.024,.005,.003,0,0,.55)
     }
   }
   if(outfit==='cool')cube(face,navy,0,.035,.184,.06,.014,.014);
   if(laugh||low||hit||scared){
     const w=laugh?.089:low?.06:.033;
     orb(face,0x431824,0,-.061,.139,w,laugh?.059:.031,.02);
     if(laugh)orb(face,white,0,-.031,.156,.067,.013,.009);
     if(laugh||low)orb(face,0xff687b,0,-.089,.156,w*.63,low?.055:.021,.012)
   }else for(const i of sides)orb(face,0x6d3919,i*.03,-.042,.161,.034,.006,.009,0,0,.08*i);
   if(coat){
     drum(a,navy,0,.957,0,.174,.09,.161);
     orb(a,0x293858,0,1.002,0,.205,.063,.195);
     orb(a,0x10182b,0,.922,.129,.155,.018,.11);
     orb(a,0xffdd79,0,.985,.184,.035,.04,.015)
   }else if(outfit==='noel'){
     cone(a,red,.037,1.012,0,.168,.235,.155,0,0,-.32);
     orb(a,white,.08,1.12,0,.05,.05,.05);orb(a,white,0,.921,0,.176,.052,.16)
   }else if(outfit==='space'){
     ring(a,white,0,.82,0,.20,.20,.20);
     for(const i of sides)orb(a,blue,i*.18,.815,0,.052,.082,.084)
   }
 }
 const depthX=z=>bend*z*z/(14*(14+z));
 const height=z=>-.108*H/L*Math.sin(z*.085+phase)*z/(14+Math.max(0,z));
 function anchor(z,x=0,y=0,size=1,ry=0){
   return group(null,x+depthX(z),height(z)+y,-z*Z,size,0,ry)
 }
 const geo=new T.BufferGeometry(),xyz=new Float32Array(32000),ink=new Float32Array(32000);
 const normals=new Float32Array(32000);
 for(let i=1;i<normals.length;i+=3)normals[i]=1;
 for(const [key,v] of Object.entries({position:xyz,ink,normal:normals}))geo.setAttribute(key,new T.BufferAttribute(v,3));
 const land=new T.Mesh(geo,mat);land.frustumCulled=false;world.add(land);land.renderOrder=-1;
 let idx;
 function strip(z,z2,x,x2,c,y=0,y2=y){
   tint.set(c);
   for(const j of [0,1,2,2,1,3]){
     const d=j>1?z2:z;
     xyz[idx]=depthX(d)+(j%2?x2:x);
     xyz[idx+1]=height(d)+(j%2?y2:y);
     xyz[idx+2]=-d*Z;tint.toArray(ink,idx);idx+=3
   }
 }
 function ground(run){
   idx=0;
   const ice=run.stage===1,snow=ice?0x84d4f1:0xd4ebfa;
   for(let z=-9;z<129;z+=3){
     const n=z+3;
     strip(z,n,-1.5,1.5,snow);
     strip(z,n,-.5,.5,ice?0x9ceafe:0xe1f4ff,.003);
     for(const i of sides){
       strip(z,n,.5*i-.009,.5*i+.009,white,.008);
       strip(z,n,1.5*i,1.56*i,0x4c98dc);
       strip(z,n,1.56*i,1.85*i,0xf0faff,0,.12);
       strip(z,n,1.85*i,4*i,0xd3e6fa,.12,.28);
       strip(z,n,4*i,18*i,0xb3cfea,.28,1.1)
     }
   }
   for(let j=0;j<44;j++){
     const z=j*2.8-mod(run.d,2.8),k=Math.round((z+run.d)/2.8);
     const x=Math.sin(k*783.44)*1.427;
     strip(z,z+.31,x,x+.013,white,.014);
     strip(z+.055,z+.21,x+.037,x+.048,white,.014)
   }
   for(let j=0;j<24;j++){
     const z=j*5-mod(run.d,5);
     for(const i of sides){
       strip(z,z+2.6,i*1.504,i*1.555,white,.016);
       strip(z,z+1.55,i*.5-.012,i*.5+.012,0x92bbe9,.019)
     }
   }
   for(let j=1;j<run.tracks.length;j++){
     const a=run.tracks[j-1],b=run.tracks[j];if(!a.ground||!b.ground||a.d-run.d< -7)continue;
     for(const i of sides){
       let x=a.x+i*.235,z=a.d-run.d;
       const mid=anchor(z,x,.014);
       cube(mid,wardrobe[outfit][3],(b.x-a.x)/2,0,0,.026,.012,Math.hypot(b.x-a.x,(b.d-a.d)*Z)+.02,0,-Math.atan2(b.x-a.x,(b.d-a.d)*Z))
     }
   }
   for(const o of run.items){
     const z=o.z-run.d;
     if(o.gone||!hazards[o.k]||['jump','man','duck','dudu','rear','mini'].includes(o.k)||z<=0||z/courseSpeed(o.z)>=2.4||(o.to!==undefined&&!o.locked))continue;
     let target=o.to??o.x;
     strip(Math.max(0,z-5),z+1,target-.43,target+.43,0xff8275,.022)
   }
   geo.setDrawRange(0,idx/3);geo.attributes.position.needsUpdate=geo.attributes.ink.needsUpdate=true
 }
 function fir(a,forest=false){
   cube(a,0x80535a,0,.29,0,.11,.57,.11);
   for(let j=0;j<3;j++){
     let r=.44-j*.075,y=.59+j*.33;
     cone(a,forest?0x125855:0x256588,0,y,0,r,.83,r);
     cone(a,0xe0f3ff,0,y+.108,0,r*.95,.786,r*.95)
   }
 }
 function cabin(a){
   cube(a,0xb44f32,0,.51,0,1.48,.99,1.14);
   cube(a,0x653c43,0,.16,0,1.53,.23,1.18);
   cube(a,0x733636,.46,1.35,-.31,.21,.83,.23);
   cube(a,white,.46,1.79,-.31,.25,.08,.27);
   cube(a,0x5c3141,0,.41,.59,.33,.77,.06);
   cube(a,0xac442f,0,.99,0,.997,.997,1.13,0,0,.785);
   for(let i of sides){
     cube(a,0x59324a,i*.43,1.255,0,1.23,.15,1.4,0,0,-i*.73);
     cube(a,white,i*.43,1.36,0,1.31,.17,1.45,0,0,-i*.73);
     for(const j of sides)for(const k of sides)cube(a,0xffcc59,i*.447+j*.085,.585+k*.101,.594,.14,.17,.038)
   }
 }
 function landscape(run,cave){
   for(let i=0;i<26;i++)for(const side of sides){
     const z=i*4.7-mod(run.d,4.7),key=Math.round((z+run.d)/4.7),v=Math.sin(key*73.152+side*27);
     if(cave>.52){
       const a=anchor(z,side*1.91);
       cube(a,0x244165,0,1.13,0,.4,2.4,.42);
       cube(a,0x234576,-side*.93,2.42,0,2.26,.25,.46,0,0,-side*.22);
       cube(a,0xffc05b,-side*.23,1.2,0,.16,.4,.22);
       continue
     }
     const town=run.stage===3||key%11===0;
     const x=2.65+.43*v;
     if(town&&key%2===0)cabin(anchor(z,side*3.1,.19,1.32,-side*.66));
     else{
       const size=.91+.35*v+(run.stage===2?.45:0);
       const a=anchor(z,side*x,.14,size);
       fir(a,run.stage===2);
       pebble(a,0x9dbedf,.14,.026,0,.55,.049,.29)
     }
     if(i<17){
       const a=anchor(z,side*(5.15+v),.22,1.57+.45*v);
       fir(a);
       pebble(a,0xe5f2ff,0,.03,0,1.18,.37,.84)
     }
     if(key%3===0){
       const a=anchor(z,side*1.59);
       cube(a,navy,0,.42,0,.031,.84,.031);
       cube(a,red,side*.161,.721,0,.32,.196,.023,0,side*.35);
       cube(a,white,side*.15,.722,.018,.09,.09,.015,0,side*.35,.78);
       pebble(a,gold,0,.85,0,.042,.042,.042)
     }
     if(run.stage===1&&key%2===0){
       const a=anchor(z,side*1.97,.085);
       for(let j=0;j<3;j++)cone(a,j===0?0x76ccfb:0xabeaff,j*.14,.28,.19*j,.19,.93-.18*j,.21,0,0,side*.23*j)
     }
   }
 }
 function dudu(a,t){
   orb(a,gold,0,.344,0,.327,.336,.286);
   orb(a,0xffe580,0,.283,.17,.239,.232,.168);
   orb(a,gold,0,.616,.067,.207,.219,.225);
   orb(a,gold,0,.538,.218,.19,.137,.174);
   orb(a,0xa22613,0,.567,.367,.091,.068,.057);
   for(const i of sides){
     orb(a,gold,.123*i,.851,.044,.075,.179,.071,0,0,-i*.42);
     orb(a,white,.084*i,.677,.247,.052,.06,.046);
     orb(a,0x441926,.077*i,.68,.285,.026,.03,.023);
     orb(a,gold,i*.199,.105,.15,.125,.125,.192);
     orb(a,gold,i*.259,.426,.163,.067,.14,.075,.81,0,-i*.31)
   }
   orb(a,gold,.32,.197,-.131,.056,.2,.06,0,0,-.83)
 }
 function snowman(a){
   orb(a,0xe5f4ff,0,.302,0,.342,.318,.325);
   orb(a,white,0,.69,0,.257,.245,.248);
   drum(a,navy,0,.915,0,.309,.049,.302);drum(a,navy,0,1.02,0,.208,.219,.202);
   drum(a,red,0,.969,0,.217,.064,.218);
   drum(a,red,0,.521,0,.283,.105,.276);
   cube(a,red,.149,.422,.275,.089,.242,.05,.32,0,.25);
   cone(a,0xff710a,0,.667,.318,.06,.21,.06,half);
   for(let i of sides){
     orb(a,navy,i*.091,.749,.218,.029,.035,.031);
     cube(a,0x855537,i*.351,.405,0,.036,.33,.04,0,0,-i*.93);
     orb(a,navy,0,.271+i*.079,.319,.031,.031,.03)
   }
 }
 function hurdle(a,high){
   const y=high?.747:.257,c=high?blue:red;
   for(const i of sides){
     cube(a,high?navy:0x834436,.410*i,y/2,0,.058,y,.072);
     if(high)for(let j=1;j<=3;j++)cube(a,white,.41*i,j*.18,0,.061,.068,.076);
     else cube(a,0x633940,i*.41,.032,0,.15,.061,.211)
   }
   cube(a,high?navy:0x942735,0,y-.025,0,.945,.231,.12);
   cube(a,c,0,y,0,.945,.216,.14);
   cube(a,white,0,y+.117,0,.959,.037,.144);
   for(let j=-1;j<=1;j++){
     if(high)for(const i of sides)cube(a,white,.273*j+i*.043,y,.076,.128,.037,.014,0,0,i*.7);
     else for(let i of sides)cube(a,white,i*(.302+j*.126),y,.073,.06,.217,.01,0,0,-.38)
   }
   if(!high){
     drum(a,white,0,y,.095,.142,.04,.142,half);
     drum(a,0xff7625,0,y,.12,.123,.032,.123,half);
     cube(a,white,0,y,.142,.026,.144,.01);
     for(let i of sides)cube(a,white,i*.03,y+.04,.142,.103,.026,.01,0,0,-i*.77)
   }
 }
 function buddy(a,k,t){
   const cow=k==='fly',dog=k==='dog'||k==='deer',hen=k==='hen',egg=k==='egg';
   const color=k==='deer'?0xbe7840:k==='puff'?0xc58c4a:gold;
   if(k==='puff'){
     for(let i=0;i<4;i++)orb(a,color,0,.14+i*.20,0,.46-i*.078,.145,.41-i*.061)
   }else{
     orb(a,color,0,.407,0,dog?.455:.372,egg?.455:.375,.336);
     if(!egg)orb(a,0xffe59c,0,.346,.13,.271,.247,.244)
   }
   const head=group(a,dog?-.2:0,egg?.586:.686,dog?.16:.05,dog?1.07:1,0,dog?-.33:0);
   if(!egg&&k!=='puff')orb(head,color,0,0,0,.316,.30,.302);
   for(let i of sides){
     const u=.143*i;
     if(k==='bunny'||k==='mouse'||dog||cow)orb(head,dog?0x704533:color,i*.269,dog?.146:.269,.004,k==='mouse'?.205:.093,k==='bunny'?.317:.17,.087,0,0,-i*(dog?.91:.38));
     if(k==='cat')cone(head,gold,.205*i,.247,0,.112,.25,.119,0,0,-.32*i);
     if(cow||k==='deer'){
       cone(head,0x6b5042,i*.267,.269,0,.081,.294,.072,0,0,-i*.63);
       if(cow)for(let j=0;j<3;j++)orb(a,white,i*(.43+.08*j),.522+.106*j,0,.307,.085,.09,0,0,i*(.33+j*.154+.45*Math.sin(t*14)))
     }
     if(!egg&&k!=='puff')orb(a,color,i*.19,.102,.082,.115,.118,.15);
     const z=egg?.273:k==='puff'?.135:.254;
     orb(head,cow?white:0xb6d95a,u,0,z,.065,cow?.035:.071,.039);
     orb(head,navy,u,.003,z+.036,.039,cow?.021:.042,.021)
   }
   if(hen){
     for(const j of [-1,0,1])orb(head,red,j*.075,.294,0,.064,.103,.054);
     cone(head,0xff8111,0,-.075,.353,.083,.184,.092,half)
   }else if(cow){
     orb(head,0xffc6b2,0,-.112,.289,.2,.121,.09);
     for(const i of sides)orb(head,0x93565b,i*.068,-.1,.373,.024,.015,.012)
   }else{
     orb(head,dog?0x5f221d:0x782f23,0,-.082,egg?.323:k==='puff'?.169:.296,.099,dog?.088:.014,.028);
     if(dog)orb(head,0xff837e,0,-.142,.31,.061,.045,.017)
   }
   if(k==='fish')for(let i of sides)orb(a,color,i*.375,.468,0,.191,.076,.101,0,0,-i*.48)
 }
 function coin3(a,t){
   const b=group(a,0,0,0,1,0,Math.sin(t)*.96);
   drum(b,0xf58c15,0,0,0,.117,.048,.117,half);
   drum(b,0xffce27,0,0,.027,.103,.013,.103,half);
   for(let i=0;i<5;i++){
     const v=i*TAU/5;
     cube(b,0xfffac8,.032*Math.sin(v),.032*Math.cos(v),.038,.037,.086,.013,0,0,-v)
   }
 }
 function vehicle(a,back,cable){
   for(const i of sides){
     if(!cable)for(const j of sides)drum(a,navy,i*.355,.143,j*.284,.144,.126,.144,0,0,half);
     cube(a,navy,i*.272,.18,0,.069,.104,.99)
   }
   cube(a,red,0,.335,0,.804,.314,.843);
   cube(a,navy,0,.596,0,.731,.247,.676);
   cube(a,0x4d92bf,0,.613,.34,.65,.168,.021);
   cube(a,white,0,.737,0,.78,.061,.721);
   cube(a,navy,0,.19,.435,.84,.069,.063);
   for(let i of sides)cube(a,back?0xff6541:white,i*.26,.348,.434,.168,.078,.041);
   if(cable)cube(a,navy,0,1.226,0,.046,1,.046)
 }
 function snowball(a,angle){
   const b=group(a,0,.43,0,1,angle);
   orb(b,0xdbefff,0,0,0,.451,.451,.451);
   for(let j=0;j<12;j++){
     const w=j*2.4,u=Math.sin(j*4)*.31,v=Math.sqrt(.184-u*u);
     pebble(b,j%2?0xaccbea:white,u,Math.cos(w)*v,Math.sin(w)*v,.068,.063,.067)
   }
 }
 function giant(run){
   if(run.ballLane!==null){
     const distance=(run.d%3000-1260)%60-50;
     const progress=clamp(1+distance/50);
     const lane=run.ballLane*(1.18-.18*progress);
     const y=-(H+L*1.24-feet)*(1-progress)/L;
     snowball(group(null,lane,y,0,(1.34-.22*progress)/.9),-distance*.21)
   }
   for(const ball of run.rolling){
     const d=run.d-ball.at;
     if(d>=0&&d<110)snowball(anchor(d*(.39+.014*d),ball.lane,0,1.24),-d*.21)
   }
 }
 function obstacle3(o,run){
   let z=o.z-run.d;
   const k=o.k,t=run.t;
   if(k==='rear'&&o.locked&&!o.gone){
     const eta=z/courseSpeed(o.z);
     if(eta<.62){
       const dz=z>0?-Math.min(7,eta*10):-z*.83;
       const car=anchor(dz,o.x,0,.97);
       vehicle(car,true,false);
       cube(car,0xffcf29,0,.34,.438,.241,.105,.014)
     }
     return
   }
   if(o.gone||k==='mini' ||k==='rear'||z>94||z< -9&&k!=='ball')return;
   if(k==='ball'&&z<0)z=Math.max(-8,z*.36);
   const a=anchor(z,o.x);
   if(k==='coin'){
     const h=run.fly?Math.max(o.h,run.alt*P/L+.32):o.h;
     coin3(group(a,0,h+.037*Math.sin(t*4+o.z),0),t*3+o.z);
     return
   }
   pebble(a,0x99b3d3,.044,.013,0,.442,.014,.237);
   if(k==='jump'||k==='duck')hurdle(a,k==='duck');
   else if(k==='man')snowman(a);
   else if(k==='dudu')dudu(group(a,0,.18*Math.sin(pi*clamp((1.48-z/courseSpeed(o.z))/1.12)),0,1,0,(o.to>o.from?.37:-.37),Math.sin(t*7)*.095),t);
   else if(k==='ball'){
     snowball(a,t*4+o.z-.64*z)
   }else if(k==='pine')fir(group(a,-.44,.28,0,.588,0,0,-half));
   else if(k==='hole'||k==='pit'){
     cube(a,0x143664,0,.018,0,.938,.031,k==='pit'?.89:.62);
     for(let i=0;i<8;i++)cone(a,0x7fd1fe,-.397+i*.112,.081,-.26,.075,.21,.076,0,0,.3*Math.sin(i*7))
   }else if(k==='ramp'){
     const b=group(a,0,.146,-.85,1,.193);
     cube(b,0x0879da,0,0,0,.93,.085,1.75);
     for(let i of sides){
       cube(b,0x69edff,i*.435,.047,0,.049,.015,1.748);
       for(let j=-1;j<=1;j++)cube(b,white,i*.14,.056,j*.41,.34,.016,.089,0,-i*.5)
     }
   }else if(k==='car'||k==='cable')vehicle(group(a,0,k==='cable'?.422:0,0),false,k==='cable');
   else if(k==='magnet'){
     const b=group(a,0,.45+.053*Math.sin(t*4),0,1,0,Math.sin(t*4)*.6,.3);
     for(let i of sides){
       cube(b,0x9d34eb,i*.132,0,0,.116,.318,.145);
       cube(b,white,i*.132,.17,0,.116,.088,.147)
     }
     cube(b,0x9d34eb,0,-.145,0,.38,.106,.145)
   }else if(pets[k]||k==='fly'||k==='deer'){
     if(k!=='deer')drum(a,0xffb525,0,.065,0,.346,.067,.345);
     buddy(group(a,0,k==='deer'?0:.125+Math.sin(t*5)*.043,0,k==='deer'?.93:k==='fly'?.69:.524),k,t)
   }
 }
 function rider(run,t,preview=false){
   const h=preview?(W>H?1.53:Math.min(1.88,H/L*.248)):P/L,low=run.duck>0,count=run.rides.length;
   const jump=run.flip?pi*(1+Math.cos(pi*run.air/run.duration))+(run.turnAt===null?0:pi*(1+Math.cos(pi*run.air/run.turnAt))):0;
   const lean=run.dir-run.pos,turn=preview?.39*Math.sin(t*.91):lean*.39;
   const scale=h*(run.rides.includes('bean')?.77:1);
   const zoom=run.fly?Math.min(1,H*.326/(P*(count?1.92:1.6))):1;
   const pivot=group(null,run.pos,h*run.alt+.45*scale*zoom,0,scale*zoom,-jump+.038*Math.sin(t*3.1),turn+.095*Math.sin(t*2.6),-lean*.25+(run.air?run.face*.20:.038*Math.sin(t*4)));
   let a=group(pivot,0,-.45,0);
   pebble(null,0x829ec3,run.pos,.026,0,h*.552,.023,h*.19);
   if(run.fly){
     buddy(a,'fly',t);
     a=group(a,0,.84,0,.78)
   }else board(a,wardrobe[outfit][2]);
   let y=.072;
   for(let i=0;i<count;i++){
     const size=low?.324:[0,.56,.403,.333][count];
     buddy(group(a,low?(i-(count-1)*.5)*.326:Math.sin(t*6+i)*.023,y,0,size),run.rides[i],t);
     if(!low)y+=size*.762
   }
   if(low&&count)y+=.215;
   const squeeze=1-.156*Math.sin(pi*run.land/.3);
   const size=1-count*.093;
   frog(group(a,0,y,0,size,0,0,0,size*squeeze,size),run,t);
   if(run.shield||run.magnet||run.joy>=run.charge){
     const col=run.shield?0x32caff:run.magnet?0xc334ff:0xffae15;
     const r=.645+.032*Math.sin(t*8);
     ring(a,col,0,.36,0,r,r,r,half+.2*Math.cos(t*3),0,.12);
     for(let j=0;j<7;j++)pebble(a,col,.6*Math.sin(t*4+j),.59+.42*Math.sin(t*5+j*7),.55*Math.cos(t*4+j),.021,.021,.021)
   }
 }
 let w=0,h=0;
 function draw(run,preview=false){
   if(gl.getContext().isContextLost())return false;
   const density=Math.min(D,1.65,1450/Math.max(W,H));
   if(w!==W||h!==H){
     w=W;h=H;gl.setSize(Math.round(W*density),Math.round(H*density),false)
   }
   for(const b of batches)b.count=0;
   cursor=0;
   camera.aspect=W/H;camera.fov=2*Math.atan(H/(2*L*F))*180/pi;
   camera.position.set(0,(feet-horizon)/L,F);
   camera.setViewOffset(W,H,0,H*.5-horizon,W,H);
   {
     phase=run.d*.061;bend=.58*Math.sin(run.d*.016);
     const cave=preview?0:climate(run).cave;
     uniform.mist.value=fogDensity(run.d);
     uniform.clearDepth.value=F+Math.max(24,run.speed||0)*Z;
     uniform.shade.value=Math.max(cave,run.stage===4?.71:0);
     uniform.haze.value.set(cave>.5?0x0a1836:run.stage===4?0x6376ac:run.stage===3?0xffdfd6:0xc6e4ff);
     ground(run);land.visible=true;landscape(run,cave);
     for(const o of run.items)obstacle3(o,run);
     if(!preview)giant(run)
   }
   rider(run,run.t,preview);
   for(const b of batches){
     b.visible=!!b.count;
     if(b.count){b.instanceMatrix.needsUpdate=true;b.instanceColor.needsUpdate=true}
   }
   gl.render(world,camera);return true
 }
 return {draw,canvas:gl.domElement}
})();
const showroom={d:0,t:0,stage:0,pos:0,dir:0,alt:0,land:0,air:0,rides:[],items:[],tracks:[],lives:3,face:-1,charge:1,joy:0};
function alpineHome(t){
 if(!alpine)return;
 const wide=W>H;
 const bottom=wide?.83:Math.min(.604,($('launch').getBoundingClientRect().top-16)/H);
 const x=wide?W*.211/L:0;
 showroom.pos=showroom.dir=x;
 showroom.t=t;showroom.stage=Math.max(0,courseIndex);
 showroom.d=12+Math.sin(t*.15)*1.4;
 if($('art').classList.contains('laughing'))showroom.laughUntil=t+.1;
 else showroom.laughUntil=0;
 const saved=feet;
 try{
   feet=bottom*H;
   sky(t,showroom.d);
   if(alpine.draw(showroom,true))ctx.drawImage(alpine.canvas,0,0,W,H);
   weather(showroom)
 }finally{feet=saved}
}
