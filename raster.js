// Small CPU renderer for browsers with WebGL disabled. It consumes the same
// Three.js batches, transforms and camera as the GPU path, including replays.
function softwareSnow(T){
 const domElement=document.createElement('canvas'),ctx=domElement.getContext('2d');
 const x=new Float32Array(12000),y=new Float32Array(12000),z=new Float32Array(12000);
 const r=new Float32Array(12000),g=new Float32Array(12000),b=new Float32Array(12000);
 const lod=new WeakMap(),eye=new T.Matrix4();
 let width,height,img,pixels,depth;
 function setSize(w,h){
   const scale=Math.min(1,Math.sqrt(435000/(w*h)));
   width=domElement.width=Math.round(w*scale);height=domElement.height=Math.round(h*scale);
   img=ctx.createImageData(width,height);pixels=new Uint32Array(img.data.buffer);
   depth=new Float32Array(width*height)
 }
 // Pixel-centre sampling with an inverse-depth buffer. Projected triangle
 // edges give the span for each row, avoiding a full bounding-box walk.
 function triangle(i,j,k){
   if(z[i]<=0||z[j]<=0||z[k]<=0)return;
   if(y[i]>y[j]){let t=i;i=j;j=t}
   if(y[i]>y[k]){let t=i;i=k;k=t}
   if(y[j]>y[k]){let t=j;j=k;k=t}
   const y0=Math.max(0,Math.ceil(y[i])),y1=Math.min(height,Math.ceil(y[k]));
   if(y0>=y1)return;
   const xa=x[i],ya=y[i],xb=x[j]-xa,yb=y[j]-ya,xc=x[k]-xa,yc=y[k]-ya;
   const det=xb*yc-xc*yb;
   if(Math.abs(det)<.00001)return;
   const di=1/det,s1=xc/yc,s2=yb?xb/yb:0,s3=yc>yb?(xc-xb)/(yc-yb):0;
   const da=z[i],db=z[j]-da,dc=z[k]-da;
   const ra=r[i],rb=r[j]-ra,rc=r[k]-ra,ga=g[i],gb=g[j]-ga,gc=g[k]-ga,ba=b[i],bb=b[j]-ba,bc=b[k]-ba;
   const dx=(db*yc-dc*yb)*di,rx=(rb*yc-rc*yb)*di,gx=(gb*yc-gc*yb)*di,bx=(bb*yc-bc*yb)*di;
   for(let line=y0;line<y1;line++){
     const dy=line-ya,u=xa+s1*dy,v=dy<yb?xa+s2*dy:x[j]+s3*(dy-yb);
     const start=Math.max(0,Math.ceil(Math.min(u,v))),end=Math.min(width,Math.ceil(Math.max(u,v)));
     const f=((start-xa)*yc-xc*dy)*di,h=(xb*dy-yb*(start-xa))*di;
     let zz=da+db*f+dc*h,rr=ra+rb*f+rc*h,gg=ga+gb*f+gc*h,bl=ba+bb*f+bc*h;
     for(let col=start,at=line*width+start;col<end;col++,at++,zz+=dx,rr+=rx,gg+=gx,bl+=bx){
       if(zz<=depth[at])continue;
       depth[at]=zz;
       pixels[at]=0xff000000|(Math.min(255,bl)<<16)|(Math.min(255,gg)<<8)|Math.min(255,rr)
     }
   }
 }
 function detail(geometry,small){
   if(!small)return geometry;
   if(lod.has(geometry))return lod.get(geometry);
   const simple=geometry.type==='SphereGeometry'?new T.SphereGeometry(1,8,5):
     geometry.type==='CylinderGeometry'?new T.CylinderGeometry(1,1,1,10):geometry;
   lod.set(geometry,simple);return simple
 }
 function ramp(a,c,d){let f=(d-a)/(c-a);return f<0?0:f>1?1:f*f*(3-2*f)}
 function render(world,camera){
   pixels.fill(0);depth.fill(0);
   camera.updateMatrixWorld();
   const cam=camera.position,P=camera.projectionMatrix.elements;
   const fx=width*P[0]/2,fy=height*P[5]/2,cx=width*(1-P[8])/2-.5,cy=height*(1+P[9])/2-.5;
   // Camera is axis aligned. All rotations are carried by the instances.
   for(const obj of world.children){
     if(!obj.visible)continue;
     const ground=!obj.isInstancedMesh,uni=obj.material.uniforms;
     const fog=uni.haze.value,shade=uni.shade.value,mist=uni.mist.value,clear=uni.clearDepth.value;
     const instances=ground?1:obj.count;
     const m=ground?eye.elements:obj.instanceMatrix.array;
     const col=ground?obj.geometry.attributes.ink.array:obj.instanceColor.array;
     for(let n=0;n<instances;n++){
       const a=n*16,tx=m[a+12]-cam.x,ty=m[a+13]-cam.y,tz=cam.z-m[a+14];
       const xx=m[a],xy=m[a+1],xz=m[a+2],yx=m[a+4],yy=m[a+5],yz=m[a+6],zx=m[a+8],zy=m[a+9],zz=m[a+10];
       const sx=xx*xx+xy*xy+xz*xz,sy=yx*yx+yy*yy+yz*yz,sz=zx*zx+zy*zy+zz*zz;
       const radius=Math.sqrt(sx+sy+sz);
       if(!ground&&(tz+radius<0||Math.abs(tx)>radius+width*(tz+radius)/(2*fx)||ty+radius<(cy-height)*(tz+radius)/fy||ty-radius>cy*(tz+radius)/fy))continue;
       const geo=detail(obj.geometry,fx*radius<tz*34),pos=geo.attributes.position.array,norm=geo.attributes.normal.array;
       const count=ground?geo.drawRange.count:pos.length/3;
       for(let i=0;i<count;i++){
         const j=i*3,X=pos[j],Y=pos[j+1],Z=pos[j+2];
         const d=tz-xz*X-yz*Y-zz*Z,inv=1/d;
         x[i]=cx+fx*(tx+xx*X+yx*Y+zx*Z)*inv;
         y[i]=cy-fy*(ty+xy*X+yy*Y+zy*Z)*inv;z[i]=inv;
         const index=ground?j:n*3;
         let R=col[index],G=col[index+1],B=col[index+2];
         if(ground){
           const far=ramp(6,24,d);
           R*=.965*(1-.23*far);G*=.988*(1-.13*far);B*=1-.02*far
         }else{
           const nx=norm[j]/sx,ny=norm[j+1]/sy,nz=norm[j+2]/sz;
           const u=xx*nx+yx*ny+zx*nz,v=xy*nx+yy*ny+zy*nz,w=xz*nx+yz*ny+zz*nz;
           const len=1/Math.sqrt(u*u+v*v+w*w+1e-20);
           const l=Math.max(0,(-.50*u+.77*v+.40*w)*len),up=.115*v*len;
           const rim=1-Math.abs(w*len),edge=rim*rim*rim*Math.max(0,v*len+.35);
           R=R*(.68+up+.34*l)+edge*.12;G=G*(.71+up+.30*l)+edge*.165;B=B*(.80+up+.24*l)+edge*.18
         }
         const night=shade*ramp(6.4,17,d),fade=(1-mist)*ramp(9,62,d)+mist*ramp(clear,clear+17,d);
         r[i]=255*(R*(1-.62*night)*(1-fade)+fade*fog.r);
         g[i]=255*(G*(1-.48*night)*(1-fade)+fade*fog.g);
         b[i]=255*(B*(1-.27*night)*(1-fade)+fade*fog.b)
       }
       if(ground){for(let i=0;i<count;i+=3)triangle(i,i+1,i+2)}
       else{
         const ids=geo.index.array;
         for(let i=0;i<ids.length;i+=3)triangle(ids[i],ids[i+1],ids[i+2])
       }
     }
   }
   ctx.putImageData(img,0,0)
 }
 return {domElement,setSize,render,getContext:()=>({isContextLost:()=>false})}
}
