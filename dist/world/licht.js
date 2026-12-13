// Canvas fallback for browsers without a WebGL2 context. The same geometry,
// camera, textures and walking limits are used on both paths.
export function rasterizer(canvas,sky,sun){
 const ctx=canvas.getContext('2d',{alpha:false}),clouds=new Uint32Array(sky.getContext('2d').getImageData(0,0,2048,512).data.buffer);
 let pieces=[],shades=[],sw=2048,sh=1408,ox,oz,scale,shadow,depth,ids,pixels,out,fog,zbuf,flags,tw,th,which=0,river=false;
 const ax=sun.x/sun.y,az=sun.z/sun.y;
 // Shared scan conversion. Projected depth is reciprocal camera distance.
 function tri(x0,y0,z0,x1,y1,z1,x2,y2,z2,index){
  let xlo=Math.max(0,Math.ceil(Math.min(x0,x1,x2))),xhi=Math.min(tw-1,Math.floor(Math.max(x0,x1,x2)));
  if(xhi<xlo)return;
  let ylo=Math.max(0,Math.ceil(Math.min(y0,y1,y2))),yhi=Math.min(th-1,Math.floor(Math.max(y0,y1,y2)));
  if(yhi<ylo)return;
  let a=y1-y2,b=x2-x1,c=y2-y0,d=x0-x2,den=(x0-x2)*a+(y0-y2)*b;
  if(Math.abs(den)<.002)return;
  let inv=1/den,du=a*inv,dv=c*inv,dz=(z0-z2)*du+(z1-z2)*dv;
  for(let y=ylo;y<=yhi;y++){
   let x=xlo,hi=xhi;
   // Narrow the span for long, thin faces.
   if(xhi-xlo>52){
    let u=(y-y0)/(y1-y0||1e-9),v=(y-y1)/(y2-y1||1e-9),w=(y-y2)/(y0-y2||1e-9);
    let p=u>=0&&u<=1?x0+u*(x1-x0):Infinity,q=v>=0&&v<=1?x1+v*(x2-x1):Infinity,r=w>=0&&w<=1?x2+w*(x0-x2):Infinity;
    x=Math.max(xlo,Math.ceil(Math.min(p,q,r)-.0001));hi=Math.min(xhi,Math.floor(Math.max(p===Infinity?-Infinity:p,q===Infinity?-Infinity:q,r===Infinity?-Infinity:r)+.0001));
   }
   let u=((x-x2)*a+(y-y2)*b)*inv,v=((x-x2)*c+(y-y2)*d)*inv,z=z2+(z0-z2)*u+(z1-z2)*v;
   for(let i=y*tw+x;x<=hi;x++,i++,u+=du,v+=dv,z+=dz){
    if(u<-.00001||v<-.00001||u+v>1.00001||z<=zbuf[i])continue;
    zbuf[i]=z;if(flags)flags[i]=index
   }
  }
 }
 function load(group,isRiver,centerX,centerZ,radius){
  pieces=[];shades=[null];river=isRiver;
  let num=group.children.reduce((a,m)=>a+m.geometry.attributes.position.count/3,1);
  const props=new Uint32Array(num);let idx=1;
  scale=(river?942:730)/radius;ox=sw*.5-centerX*scale;oz=sh*.5-centerZ*scale;
  shadow=new Float32Array(sw*sh).fill(-400);tw=sw;th=sh;zbuf=shadow;flags=null;
  for(let m of group.children){
   const attrs=m.geometry.attributes,p=attrs.position.array,n=attrs.normal.array,material=m.material,t=material.map,im=t?.image;
   let texture=im?new Uint32Array(im.getContext('2d').getImageData(0,0,im.width,im.height).data.buffer):null;
   const size=t?.userData.size||1,sign=t?.userData.text;
   let levels=[];
   if(texture&&!sign){
    levels.push(texture);let len=512;
    for(let d=0;d<6;d++){
     let data=new Uint32Array(len*len/4),last=levels[d];
     for(let y=0;y<len;y+=2)for(let x=0;x<len;x+=2){
      let i=y*len+x;data[i/2-y*len/4]=((last[i]&255)+(last[i+1]&255)+(last[i+len]&255)+(last[i+len+1]&255))>>>2
     }
     levels.push(data);len>>=1
    }
   }
   const id=shades.length,rgb=material.color.getHex(),nu=attrs.uv.array;
   shades.push({texture,levels,r:rgb>>16,g:rgb>>8&255,b:rgb&255,s:512/size,sign,water:material.name==='water',facades:[]});
   let base=idx;
   for(let k=0;k<p.length;k+=9,idx++){
    let nx=n[k],ny=n[k+1],nz=n[k+2],lam=Math.max(0,nx*sun.x+ny*sun.y+nz*sun.z),axis=Math.abs(ny)>.66?1:Math.abs(nx)>.7?0:2;
    let ambient=Math.max(0,Math.min(255,Math.round(155+ny*33)));
    props[idx]=id+(axis<<12)+(ambient<<16)+(Math.round(lam*255)<<24);
    if(sign){
     let i=k/3*2,U=axis===0?2:0;
     let xs=0,ys=0;
     for(let j=3;j<=6;j+=3){
      if(p[k+U+j]!==p[k+U])xs=(nu[i+j/3*2]-nu[i])/(p[k+U+j]-p[k+U]);
      if(p[k+1+j]!==p[k+1])ys=(nu[i+1+j/3*2]-nu[i+1])/(p[k+1+j]-p[k+1]);
     }
     shades[id].facades[idx]=[xs,nu[i]-xs*p[k+U],ys,nu[i+1]-ys*p[k+1]];
    }
    if(!m.castShadow)continue;
    let y=p[k+1],v=p[k+4],w=p[k+7];
    tri(ox+scale*(p[k]-ax*y),oz+scale*(p[k+2]-az*y),y,ox+scale*(p[k+3]-ax*v),oz+scale*(p[k+5]-az*v),v,ox+scale*(p[k+6]-ax*w),oz+scale*(p[k+8]-az*w),w,idx)
   }
   // Bounding spheres per chunk reject entire blocks outside the view.
   for(let k=0;k<p.length;k+=9*72){
    let end=Math.min(k+9*72,p.length),x0=1e5,y0=1e5,z0=1e5,x1=-1e5,y1=-1e5,z1=-1e5;
    for(let i=k;i<end;i+=3){x0=Math.min(x0,p[i]);x1=Math.max(x1,p[i]);y0=Math.min(y0,p[i+1]);y1=Math.max(y1,p[i+1]);z0=Math.min(z0,p[i+2]);z1=Math.max(z1,p[i+2])}
    pieces.push({p,k,end,base:base+k/9,x:(x0+x1)/2,y:(y0+y1)/2,z:(z0+z1)/2,r:Math.hypot(x1-x0,y1-y0,z1-z0)/2})
   }
  }
  which=props;fog=river?.00265:.00445
 }
 function nearClip(x,y,z,a,b,c,d,e,f,idx,l,w,h){
  let poly=[[x,y,z],[a,b,c],[d,e,f]],edges=[];
  for(let j=0;j<3;j++){
   let p=poly[j],q=poly[(j+1)%3];
   if(p[2]>=.085)edges.push(p);
   if((p[2]>=.085)!==(q[2]>=.085)){
    let a=(.085-p[2])/(q[2]-p[2]);edges.push([p[0]+a*(q[0]-p[0]),p[1]+a*(q[1]-p[1]),.085])
   }
  }
  for(let v of edges){v[2]=1/v[2];v[0]=w+l*v[0]*v[2];v[1]=h-l*v[1]*v[2]}
  for(let j=2;j<edges.length;j++)tri(...edges[0],...edges[j-1],...edges[j],idx)
 }
 function draw(cam,width,height,moving){
  if(!out||width!==canvas.width||height!==canvas.height){
   canvas.width=width;canvas.height=height;depth=new Float32Array(width*height);ids=new Uint32Array(depth.length);out=ctx.createImageData(width,height);pixels=new Uint32Array(out.data.buffer)
  }
  depth.fill(0);tw=width;th=height;zbuf=depth;flags=ids;
  const {x:X,y:Y,z:Z}=cam.position,m=cam.matrixWorld.elements,rx=m[0],rz=m[2],ux=m[4],uy=m[5],uz=m[6],fx=-m[8],fy=-m[9],fz=-m[10];
  const w=width*.5,h=height*.5,l=h*cam.projectionMatrix.elements[5],hw=w/l,hh=h/l,ew=Math.sqrt(hw*hw+1),eh=Math.sqrt(hh*hh+1);
  for(let part of pieces){
   let a=part.x-X,b=part.y-Y,c=part.z-Z,d=a*fx+b*fy+c*fz;
   if(d+part.r<.08||Math.abs(a*rx+c*rz)>hw*d+ew*part.r||Math.abs(a*ux+b*uy+c*uz)>hh*d+eh*part.r)continue;
   const p=part.p;let idx=part.base;
   for(let i=part.k;i<part.end;i+=9,idx++){
    let a=p[i]-X,b=p[i+1]-Y,c=p[i+2]-Z,d=p[i+3]-X,e=p[i+4]-Y,f=p[i+5]-Z,g=p[i+6]-X,k=p[i+7]-Y,n=p[i+8]-Z;
    let z=a*fx+b*fy+c*fz,z1=d*fx+e*fy+f*fz,z2=g*fx+k*fy+n*fz;
    if(z<.085&&z1<.085&&z2<.085)continue;
    let x=a*rx+c*rz,x1=d*rx+f*rz,x2=g*rx+n*rz;
    if((x>z*hw&&x1>z1*hw&&x2>z2*hw)||(x< -z*hw&&x1< -z1*hw&&x2< -z2*hw))continue;
    let y=a*ux+b*uy+c*uz,y1=d*ux+e*uy+f*uz,y2=g*ux+k*uy+n*uz;
    if((y>z*hh&&y1>z1*hh&&y2>z2*hh)||(y< -z*hh&&y1< -z1*hh&&y2< -z2*hh))continue;
    if(z<.085||z1<.085||z2<.085){nearClip(x,y,z,x1,y1,z1,x2,y2,z2,idx,l,w,h);continue}
    z=1/z;z1=1/z1;z2=1/z2;
    tri(w+l*x*z,h-l*y*z,z,w+l*x1*z1,h-l*y1*z1,z1,w+l*x2*z2,h-l*y2*z2,z2,idx)
   }
  }
  const kernel=1/scale;
  for(let row=0,i=0;row<height;row++){
   let u=(h-row)/l,dx=fx+u*ux-hw*rx,dy=fy+u*uy,dz=fz+u*uz-hw*rz;
   for(let col=0;col<width;col++,i++,dx+=rx/l,dz+=rz/l){
    if(!depth[i]){
     let sx=1024+Math.atan2(dz,dx)*325.949,sy=511-326*Math.asin(Math.max(0,dy)/Math.sqrt(dx*dx+dy*dy+dz*dz));
     pixels[i]=clouds[((Math.max(0,sy)|0)<<11)+(sx&2047)];continue
    }
    let distance=1/depth[i],x=X+dx*distance,y=Y+dy*distance,z=Z+dz*distance;
    let bits=which[ids[i]],paint=shades[bits&4095],axis=bits>>12&3,albedo=1,r=paint.r,g=paint.g,b=paint.b;
    if(paint.texture){
     let s=axis===0?z:x,t=axis===1?z:y;
     if(paint.sign){
      let f=paint.facades[ids[i]],c=paint.texture[((((1-(t*f[2]+f[3]))*64)&63)<<9)+(((s*f[0]+f[1])*512)&511)];
      r=c&255;g=c>>8&255;b=c>>16&255;
     }else{
      let area=distance*paint.s/l*(axis===1&&Math.abs(dy)<.35?2.45:.9);
      let level=area<2?0:area<4?1:area<8?2:area<16?3:area<32?4:area<64?5:6;
      let mask=511>>level;
      let c=paint.levels[level][((((-t*paint.s)>>level)&mask)<<(9-level))+(((s*paint.s)>>level)&mask)];
      albedo=(c&255)/255;
      if(paint.water){albedo*=1.24+.036*Math.sin(z*3.1+x*.57+2*Math.cos(x*1.27+z))}
     }
    }
    let shade=bits>>>24,amb=(bits>>16&255)/255,light=shade/255;
    if(shade>0){
     let tx=ox+scale*(x-ax*y),ty=oz+scale*(z-az*y);
     if(tx>1&&tx<sw-2&&ty>1&&ty<sh-2){
      let k=(ty|0)*sw+(tx|0),lim=y+kernel*(1.72/(light+.16))+.015;
      light*=1-.22*((shadow[k]>lim)+(shadow[k+1]>lim)+(shadow[k+sw]>lim)+(shadow[k+sw+1]>lim));
     }
    }
    let ao=1;
    if(!moving&&col>4&&col<width-4&&row>4&&row<height-4){
     let a=depth[i]*1.011;
     ao-=.039*((depth[i+4]>a)+(depth[i-4]>a)+(depth[i+4*width]>a)+(depth[i-4*width]>a))
    }
    let mist=distance*fog;mist=mist*mist;mist=mist/(mist+1);
    let k=albedo*(1-mist)*ao;
    r=r*k*(amb+light*.58)+244*mist;g=g*k*(amb*1.03+light*.49)+224*mist;b=b*k*(amb*1.115+light*.365)+197*mist;
    pixels[i]=0xff000000|(Math.min(255,b)<<16)|(Math.min(255,g)<<8)|Math.min(255,r)
   }
  }
  ctx.putImageData(out,0,0)
 }
 return {load,draw}
}
