import * as THREE from 'three';

/**
 * PAIA BOWL • Three.js r170 • navigateur avec Canvas 2D
 * Origine au centre du dessous du bol, verticale +Y. 1 unité = 1 m.
 * Protéines : saumon, thon, poulet, crevettes, tofu.
 * Garnitures : avocat, mangue, ananas, edamame, concombre, radis, chou rouge,
 * wakamé, mâche, tomates cerises, noix de cajou, graines de courge, grenade,
 * sésame blanc, sésame noir, oignons frits, cébette, crème cheese, citron vert.
 * Accents, espaces et traits d’union facultatifs.
 * Les trois listes définissent le placement : secteurs, pluie, pièces individuelles.
 * recipe.seed (facultatif) permet de changer la découpe. Chaque bol possède ses ressources.
 * À la suppression : bowl.removeFromParent(); bowl.dispose();
 */
const PALETTE = { // couleur de chair, rugosité, vernis, intensité de la microtexture
  kraft: ['#b88655',.86,0,.15], riz:['#fff8e9',.38,.12,.028],
  grain:['#fff9ec',.35,.17,.012],
  saumon:['#ff6d43',.275,.39,.17], thon:['#b52e39',.28,.45,.042],
  poulet:['#d4843d',.41,.2,.17], crevettes:['#ffede0',.32,.36,.06],
  tofu:['#efbd76',.51,.1,.105], avocat:['#e1e984',.5,.1,.07],
  mangue:['#ffad09',.33,.27,.12], ananas:['#ffdd74',.37,.24,.085],
  edamame:['#8ac83b',.36,.19,.14], concombre:['#dcf298',.32,.25,.04],
  radis:['#fff9f3',.36,.2,.035], chourouge:['#89205c',.4,.15,.06],
  wakame:['#31783a',.28,.42,.055], mache:['#488125',.43,.14,.08],
  tomatecerise:['#e72910',.26,.47,.03], cajou:['#f5d399',.61,.04,.09],
  courge:['#747e36',.48,.06,.05], grenade:['#dc0b35',.21,.56,.032],
  sesameblanc:['#fce5b2',.53,.03,.044], sesamenoir:['#252124',.36,.1,.035],
  oignonsfrits:['#bd661c',.62,.02,.19], cebette:['#8cc447',.35,.15,.04],
  cremecheese:['#fff8e8',.49,.1,.03], citronvert:['#ddec81',.32,.3,.06]
};
const ALIAS={
  crevette:'crevettes',salmon:'saumon',tuna:'thon',chicken:'poulet',shrimp:'crevettes',
  avocatendes:'avocat',edamames:'edamame',chou:'chourouge',chourougeemince:'chourouge',
  alguewakame:'wakame',algueswakame:'wakame',tomate:'tomatecerise',tomates:'tomatecerise',
  tomatescerises:'tomatecerise',tomatescerise:'tomatecerise',noixdecajou:'cajou',
  grainesdecourge:'courge',grainedecourge:'courge',grainesdegrenade:'grenade',
  sesame:'sesameblanc',sesames:'sesameblanc',grainesdesesame:'sesameblanc',sesames:'sesameblanc',oignonfrit:'oignonsfrits',
  cebettes:'cebette',creamcheese:'cremecheese',fromagefrais:'cremecheese',
  citron:'citronvert',lime:'citronvert',rondelledecitronvert:'citronvert'
};
const clean=s=>String(s).normalize('NFD').toLowerCase().replace(/[^a-z]/g,'');
const key=s=>ALIAS[clean(s)]||clean(s);
function list(items=[]){
  if(!Array.isArray(items))throw TypeError('Une liste d’ingrédients est attendue');
  return [...new Set(items.flatMap(s=>['sesameblancetnoir','sesamenoiretblanc','sesameblancnoir','sesamemixte','sesamenoirblanc'].includes(clean(s))?['sesameblanc','sesamenoir']:[key(s)]))].map(k=>{
    if(!Object.prototype.hasOwnProperty.call(PALETTE,k)||['kraft','grain','riz'].includes(k))throw RangeError('Ingrédient inconnu : '+k);
    return k;
  });
}
const PI=Math.PI, TAU=2*PI, {cos,sin,abs,sqrt,max,min,pow}=Math;
const V=THREE.Vector3, C=THREE.Color, clamp=(x,a=0,b=1)=>max(a,min(x,b));
function random(seed){
  let s=seed|0;
  return (a=0,b=1)=>{s=(Math.imul(s,1664525)+1013904223)|0;return a+(b-a)*((s>>>0)/4294967296)};
}
function noise(r){
  const n=Float32Array.from({length:65536},()=>r(-1,1));
  return (x,y)=>{
    const i=Math.floor(x),j=Math.floor(y),a=i&255,b=(i+1)&255,c=(j&255)<<8,d=((j+1)&255)<<8;
    let u=x-i,v=y-j; u*=u*(3-2*u);v*=v*(3-2*v);
    return (n[a+c]*(1-u)+n[b+c]*u)*(1-v)+(n[a+d]*(1-u)+n[b+d]*u)*v;
  };
}
// Textures de couleur et de relief indépendantes. Les coupes utilisent des UV polaires.
function surface(k){
  const [hex,roughness,clearcoat,bump]=PALETTE[k], r=random(9381+k.length), N=noise(r);
  const cut=['concombre','radis','citronvert','tomatecerise'].includes(k);
  const S=k==='kraft'?512:cut||k==='saumon'||k==='riz'?256:128;
  function canvas(){
    const c=typeof document==='undefined'?new OffscreenCanvas(S,S):document.createElement('canvas');
    c.width=c.height=S;return c.getContext('2d');
  }
  const ctx=canvas(),height=canvas(),img=ctx.createImageData(S,S),h=height.createImageData(S,S);
  const base=parseInt(hex.slice(1),16);
  for(let y=0,i=0;y<S;y++)for(let x=0;x<S;x++,i+=4){
    const u=x/S,v=y/S,X=2*u-1,Y=2*v-1,d=sqrt(X*X+Y*Y),a=Math.atan2(Y,X);
    const m=N(6*u,6*v),f=N(30*u,30*v),g=r(-1,1),t=N(85*u,85*v);
    let R=base>>16,G=base>>8&255,B=base&255,L=1+.088*m+.045*f+.027*g+.027*t;
    let H=128+38*m+25*f+18*t+13*g;
    const mix=(rgb,w)=>{w=clamp(w);R+=((rgb>>16)-R)*w;G+=((rgb>>8&255)-G)*w;B+=((rgb&255)-B)*w};
    if(k==='kraft'){
      L=1+.028*m+.033*f+.081*g+.03*t; H+=55*g;
    }else if(k==='saumon'||k==='thon'){
      const salmon=k==='saumon';
      const p=u+.17*v+.058*sin(5*v+u*2)+.009*m+.002*f;
      const b=p*(salmon?4.06:5.4), w=abs(b-Math.round(b));
      const vein=clamp((.069+.024*sin(b*2.7)+.024*m+.009*f-w)*32);
      mix(salmon?0xd53c17:0x650a28,.13-.19*m+.09*f);
      mix(0xffddd0,(salmon?.84:.19)*vein);
      mix(0xffbf9a,(salmon?.16:.06)*clamp((.21-w)*7));
      const fibre=N(p*90,v*5);
      L+=.084*fibre;H=126+16*m+31*fibre+14*t+g*8-26*vein;
    }else if(k==='poulet'||k==='tofu'||k==='oignonsfrits'){
      const dark=m+.5*f+.31*t+.16*g;
      mix(0xffe6aa,-dark*.58);mix(0x743010,(dark+.05)*(k==='tofu'?.38:.86));
      mix(0x351609,(dark-.65)*(k==='tofu'?.35:1.9));H+=28*t+25*g;
      if(k==='tofu'&&t>.68){mix(0x804217,.4);H-=60}
    }else if(k==='ananas'||k==='mangue'){
      L+=N(u*45,v*6)*(k==='ananas'?.12:.044);mix(0xff8600,.18-.21*m);
    }else if(k==='crevettes'){
      const p=TAU*(u*7.2+.22*cos(TAU*v)+.023*f);
      mix(0xff7643,clamp(.65+.4*cos(p)+.21*m+.16*f)*(.62+.44*cos(TAU*v)));
      mix(0xcd401d,pow(max(0,cos(p+.6)),6)*.43);H+=32*cos(p);
    }else if(k==='chourouge'||k==='wakame'||k==='mache'){
      const spine=abs(Y+.055*m);
      mix(k==='chourouge'?0xffc7ea:0xbada65,(k==='chourouge'?.65:.38)*clamp((.12-spine)*14));
      if(k==='mache')L+=.065*cos(42*u-8*spine);
      L+=N(6*u,46*v)*.09;H+=38*clamp((.09-spine)*19);
    }else if(cut){
      const edge=d+.012*f+.006*t;
      if(k==='citronvert'){
        const angle=a+.006*f+.018*m;
        const wall=abs(sin(angle*5));
        const cell=N(62*angle,12*d);
        mix(0x81a31b,.38+.22*cell+.28*m);L+=.14*cell+.09*t;H+=52*cell;
        mix(0xfffed4,max(clamp((.066-wall*d)*22),clamp((.145-edge)*39),clamp((edge-.835)*55)));
        mix(0x51810e,(edge-.932)*100);
      }else if(k==='concombre'){
        mix(0xfafad5,(edge-.55)*2.65);
        mix(0x91ae3b,.52*clamp((.64-edge)*8)+.24*cos(3*a)*clamp(1-d));
        mix(0x609627,(edge-.845)*14);mix(0x194f17,(edge-.934)*60);
        L+=.055*cos(21*a)*d;
      }else if(k==='radis'){
        mix(0xff94a0,(edge-.8+.04*m)*8);mix(0xcf103d,(edge-.913)*37);
        L+=.018*sin(45*a+m)*d;
      }else{
        const chamber=abs(sin(a*1.5));
        mix(0xf89531,clamp((chamber*d-.088)*13)*clamp((.76-d)*16)*.82);
        mix(0xffd28e,clamp((.25-d+.07*m)*7));mix(0xb90b03,(edge-.9)*6);
      }
    }else if(k==='grenade'){
      mix(0xff7c77,clamp(.42-m*.48-abs(Y)*.54));mix(0x810025,.32+.33*m);
    }
    const p=img.data,q=h.data;
    p[i]=R*L;p[i+1]=G*L;p[i+2]=B*L;p[i+3]=255;
    q[i]=q[i+1]=q[i+2]=H;q[i+3]=255;
  }
  ctx.putImageData(img,0,0);height.putImageData(h,0,0);
  function oval(x,y,w,b,a,color){
    ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,w,b,a,0,TAU);ctx.fill();
  }
  if(k==='citronvert'){
    for(let i=0;i<1480;i++){
      const a=r(0,TAU),d=sqrt(r(.027,.674));
      if(abs(sin(a*5))*d<.06)continue;
      const x=S*(.5+.5*d*cos(a)),y=S*(.5+.5*d*sin(a));
      oval(x,y,r(2.2,6.4),r(.51,1.58),a+r(-.15,.15),i%3?'#fcffbb67':'#5f850743');
    }
  }
  if(k==='concombre'||k==='tomatecerise'){
    const c=k==='concombre',s=S*.5;
    for(let j=0;j<3;j++)for(let i=0;i<6;i++){
      const a=(j+(c?0:.5))*TAU/3+(i%2?1:-1)*(.24+r(-.06,.06));
      const d=(.22+Math.floor(i/2)*.14+r(-.04,.04))*(c?1:1.16);
      const x=s+s*d*cos(a),y=s+s*d*sin(a),rot=a+(i%2?.43:-.43);
      oval(x,y,s*.117,s*.052,rot,c?'#798e3744':'#ae2909a0');
      oval(x+1,y-1,s*.091,s*.036,rot,c?'#f8f6c6e8':'#ffda79f0');
      oval(x,y-2,s*.06,s*.012,rot,'#fffbdba8');
    }
  }
  if(k==='kraft'||k==='riz'){
    for(let i=0;i<(k==='kraft'?4100:1000);i++){
      const x=r(0,S),y=r(0,S),a=r(0,PI);
      if(k==='kraft')oval(x,y,r(1,6),r(.15,.55),a,i%2?'#49281036':'#fff3c13b');
      else{oval(x,y,8,4,a,'#ae896c77');oval(x,y-1,7,3.8,a,'#fff9ed')}
    }
  }
  function map(c,color){
    const t=new THREE.CanvasTexture(c.canvas);
    if(color)t.colorSpace=THREE.SRGBColorSpace;
    if(!cut)t.wrapS=t.wrapT=THREE.RepeatWrapping;
    if(k==='kraft')t.repeat.set(6,1);
    if(k==='riz')t.repeat.set(3.5,3.5);
    t.anisotropy=4;return t;
  }
  const mat=new THREE.MeshPhysicalMaterial({
    name:k,map:map(ctx,true),bumpMap:map(height,false),bumpScale:bump,
    roughness,clearcoat,clearcoatRoughness:roughness*.68,vertexColors:true,
    side:['mache','chourouge','wakame','oignonsfrits'].includes(k)?THREE.DoubleSide:THREE.FrontSide
  });
  if(k==='grenade'){mat.sheen=.4;mat.sheenColor.set(0xff5264);mat.ior=1.38;mat.transmission=.19;mat.thickness=.003;mat.attenuationColor.set(0xff2542);mat.attenuationDistance=.004}
  return mat;
}

// Les fonctions de sculpture travaillent en millimètres, conversion à l'assemblage.
function grid(n,m,fn,flip=false,wrapU=false,wrapV=false){
  const pos=[],uv=[],col=[],idx=[];
  for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
    const [x,y,z,u=i/n,v=j/m,l=1,g=l,b=l]=fn(i/n,j/m,i,j);
    pos.push(x,y,z);uv.push(u,v);col.push(l,g,b);
    if(i<n&&j<m){
      const a=i+(n+1)*j,b=a+n+1;
      if(flip)idx.push(a,b,a+1,b,b+1,a+1);else idx.push(a,a+1,b,b,a+1,b+1);
    }
  }
  const geo=new THREE.BufferGeometry();
  for(const [k,v,d] of [['position',pos,3],['uv',uv,2],['color',col,3]])geo.setAttribute(k,new THREE.Float32BufferAttribute(v,d));
  geo.setIndex(idx);geo.computeVertexNormals();
  const normals=geo.attributes.normal;
  function weld(a,b){
    const p=new V().fromBufferAttribute(normals,a).add(new V().fromBufferAttribute(normals,b)).normalize();
    normals.setXYZ(a,p.x,p.y,p.z);normals.setXYZ(b,p.x,p.y,p.z);
  }
  if(wrapU)for(let j=0;j<=m;j++)weld(j*(n+1),j*(n+1)+n);
  if(wrapV)for(let i=0;i<=n;i++)weld(i,i+m*(n+1));
  return geo;
}
function paper(){
  // Profil de révolution : fond intérieur, paroi, bord roulé, pied et dessous.
  const profile=[[0,1.8,.66],[62.7,1.8,.71],[63.9,2,.75],[86.6,61,.81],[86.5,62.9,.94]];
  for(let i=0;i<=12;i++){
    const a=PI-PI*i/8;
    profile.push([88.25+1.75*cos(a),63.25+1.75*sin(a),1.16+.13*sin(a)]);
  }
  profile.push([87.7,61.25,.65],[87.32,60.9,.91],[65,2,1],[65,.48,.97],[64.6,0,.91],[63.45,0,.86],[63.2,.9,.76],[0,.9,.69]);
  return grid(96,profile.length-1,(u,v,i,j)=>{
    const [rho,y,l]=profile[j],a=TAU*u;
    return [rho*cos(a),y,rho*sin(a),u,y/65,l];
  },false,true);
}
function riceBase(){
  return grid(64,15,(u,v)=>{
    const a=u*TAU,rho=v*84.6,x=rho*cos(a),z=rho*sin(a);
    return [x,bed(rho)+.65*sin(.4*x)*cos(.6*z),z,x/170+.5,z/170+.5,1-.28*v**6];
  },false,true);
}
function bed(rho){return 62.6-6.1*(rho/85)**2}
function cube(k,variant){
  const chunky=k==='poulet'||k==='tofu', n=k==='poulet'?6:4, r=random(805+variant*17+k.length);
  const geo=new THREE.BoxGeometry(2,2,2,n,n,n),{position:p,uv}=geo.attributes;
  const col=[],rad=r(.14,.28),s=r(.8,5.7),twist=r(-.14,.14),offset=r(-.4,.4);
  const axis=x=>sin(x*1.35)/sin(1.35);
  for(let i=0;i<p.count;i++){
    const x=axis(p.getX(i)),y=axis(p.getY(i)),z=axis(p.getZ(i)),b=1-rad;
    const c=new V(clamp(x,-b,b),clamp(y,-b,b),clamp(z,-b,b));
    const q=new V(x,y,z).sub(c).setLength(rad).add(c);
    const f=sin(4*x-2*y+z+s)*sin(y*4+z*2+s);
    q.multiplyScalar(1+f*(k==='poulet'?.166:chunky?.043:.052)+twist*y*.38);
    p.setXYZ(i,q.x+.09*y+.04*z*y,q.y+.057*sin(x*3+z+s),q.z+twist*x+.06*x*y);
    if(k==='saumon'||k==='thon'){
      const u=.49+offset*.17+.264*q.x+.127*q.z+.086*q.y;
      const v=.51+.196*q.z-.233*q.y-.031*q.x;
      uv.setXY(i,.5+(u-.5)*(.85+.07*variant),v);
    }else uv.setXY(i,uv.getX(i)*.83+offset,uv.getY(i)*.88+offset);
    const l=.92+.08*y+.07*f;
    if(k==='avocat'){
      const d=clamp(.73*z-.26*y+.46+.16*f);
      col.push(l*(1-.91*d),l*(1-.53*d),l*(1-.87*d));
    }else if(k==='poulet'){
      const d=clamp(.48*f+.3*y+.27*z);
      col.push(l*(1-.49*d),l*(1-.77*d),l*(1-.88*d));
    }else col.push(l,l,l);
  }
  geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3));geo.computeVertexNormals();
  // Partage des normales sur les arêtes sans effacer les coutures UV.
  const sums=new Map(),normal=geo.attributes.normal,ids=[];
  for(let i=0;i<p.count;i++){
    const id=[p.getX(i),p.getY(i),p.getZ(i)].map(x=>Math.round(x*1e4)).join('/');
    ids.push(id);if(!sums.has(id))sums.set(id,new V());
    sums.get(id).add(new V().fromBufferAttribute(normal,i));
  }
  ids.forEach((id,i)=>{const a=sums.get(id).normalize();normal.setXYZ(i,a.x,a.y,a.z)});
  return geo;
}
function oval(k){
  const small=['grain','sesameblanc','sesamenoir'].includes(k), bean=k==='edamame',red=k==='grenade';
  const g=new THREE.SphereGeometry(1,small?6:bean||red?12:8,small?4:bean||red?8:5);
  const p=g.attributes.position,c=[];
  for(let i=0;i<p.count;i++){
    let x=p.getX(i),y=p.getY(i),z=p.getZ(i),l=.89+.11*y;
    if(bean){
      z+=.36*x*x-.17; y*=1-.11*cos(x*3);
      if(z>.44)l*=1-.46*max(0,1-abs(x)*1.62);
    }else if(k==='grenade'){
      const shape=t=>Math.sign(t)*abs(t)**.73;
      x=shape(x)*(1-y*.17);z=shape(z)*(1-y*.17);y=shape(y);
      l+=.14*cos(4*z+2*x);
    }else if(k==='courge'||k.startsWith('sesame')){z*=1+.34*x;y*=1+.18*x}
    else if(k==='grain'){y+=.19*x*x;z*=1+.12*x}
    p.setXYZ(i,x,y,z);c.push(l,l,l);
  }
  g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.computeVertexNormals();return g;
}
function slice(k){
  const tomato=k==='tomatecerise',lime=k==='citronvert';
  const rings=tomato?[[0,1,0],[.44,1,.44],[.91,1,.91],[.995,.92,.99],[.99,.43,1],[.89,-.22,1],[.6,-.77,1],[.22,-.98,1],[0,-1,1]]:
    [[0,1,0],[.55,1,.55],[.925,1,.925],[.99,.94,.99],[1,.68,1],[1,-.72,1],[.98,-.97,.98],[.91,-1,.91],[0,-1,0]];
  return grid(lime?40:24,rings.length-1,(u,v,i,j)=>{
    const [radius,y,t]=rings[j],a=u*TAU,rho=radius*(1+.024*sin(3*a+.8)+.012*sin(6*a));
    const l=tomato&&j>=4?.9+.1*sin(a*7):1;
    return [rho*cos(a),y+.036*radius*sin(3*a),rho*sin(a),.5+.499*t*cos(a),.5+.499*t*sin(a),l];
  },false,true);
}
// Tube effilé, section elliptique. L'ondulation de la carapace suit les bandes de couleur.
function curved(k){
  if(k==='cremecheese'){
    // Poche à douille cannelée : plis hélicoïdaux et pointe recourbée.
    return grid(56,24,(u,v)=>{
      const a=TAU*u,t=1-v,peak=t**7;
      const fold=cos(8*a-11*t+1.6*sin(5*t));
      const radius=pow(max(0,sin(PI*v)),.45)*(1.26-.96*t)*(.95+.128*fold-.038*fold*fold);
      const l=.92+.085*fold;
      return [radius*cos(a)+.21*peak,1.29-2.29*v+.13*sin(3*a)*radius*t,radius*sin(a)-.18*peak,u,v,l];
    },false,true);
  }
  const shrimp=k==='crevettes',onion=k==='cebette';
  return grid(shrimp?42:onion?12:14,shrimp?12:6,(u,v)=>{
    const a=(u-.5)*(onion?TAU:shrimp?4.75:3.85),b=v*TAU;
    let rho=.63,h=0,t=.34,dy=.81;
    if(onion){rho=.855+.047*sin(3*a);t=.104+.028*sin(2*a);dy=1.38;h=.09*sin(a*2)}
    else{
      const end=pow(max(0,sin(PI*u)),.28);
      t=end*(shrimp?(.58-.345*u+.04*cos(7.2*TAU*u)):.343+.051*cos(8*u));
      h=shrimp?.175*sin(a*1.3)+.24*u:.06*cos(a*3);
    }
    const dr=rho+t*cos(b),l=.89+.12*sin(b)+(onion?.21*sin(a):0);
    return [dr*cos(a),h+t*dy*sin(b),dr*sin(a),u,v,l];
  },true,onion,true);
}
function leaf(k,variant){
  const green=k==='mache',sea=k==='wakame',fried=k==='oignonsfrits',s=variant*1.77;
  return grid(green?12:sea?21:13,green?6:2,(u,v)=>{
    const x=u*2-1,w=v*2-1;
    const width=green?pow(max(0,sin(u*PI)),.55)*(.9+.42*x):.79+.2*sin(u*8+s);
    const a=sin(u*(sea?11:7)+s),b=cos(u*8+s);
    const y=green?.58*x*x+.27*abs(w)+w*x*.28:.47*a+.32*w*b+.28*x;
    const l=.9+.1*a+.09*w;
    return [x,y+(fried?.34*w:0),width*w*(.83+.2*b)+(green?.11:sea?1.55:1.04)*b,u,v,l];
  },true);
}

// Demi-dimensions en mm. Les écarts de calibre sont appliqués à chaque morceau.
const SIZE={
  saumon:[7.6,6.6,7.3],thon:[7.8,6.7,7.2],tofu:[7.4,6.9,7.2],poulet:[8.6,6.5,7.2],
  crevettes:[15.1,13,14],avocat:[7.8,6.8,7.1],mangue:[7.6,6.5,7.1],ananas:[8,6.6,7.5],
  edamame:[7.2,4.1,4.8],concombre:[21,1.95,21],radis:[14,1.45,14],
  chourouge:[18,6,2.4],wakame:[16,5.6,1.8],mache:[17,8,8.5],
  tomatecerise:[11,5.9,10.6],cajou:[10.8,9.3,9],courge:[5.6,1.2,3.3],
  grenade:[3.8,3.6,3.2],sesameblanc:[1.86,.52,1.04],sesamenoir:[1.83,.5,1],
  oignonsfrits:[5,3.2,2.25],cebette:[4,7.3,3.85],cremecheese:[16,11,16],citronvert:[22,2.7,22]
};
const faces=g=>g.index.count/3;
const area=181,at=(x,z)=>clamp(Math.round(x)+90,0,180)+area*clamp(Math.round(z)+90,0,180);
// Carte de hauteur temporaire au pas de 1 mm : appui des petites pièces et occlusion
// ambiante cuite dans les couleurs. Aucun éclairage ni passe de rendu imposés à l'app AR.
function imprint(g,H,under=false){
  const gaps=under?[]:null;
  const p=g.attributes.position.array,id=g.index.array;
  for(let i=0;i<id.length;i+=3){
    const a=3*id[i],b=3*id[i+1],c=3*id[i+2];
    const x=p[a],z=p[a+2],x1=p[b],z1=p[b+2],x2=p[c],z2=p[c+2];
    const dx=x1-x,dz=z1-z,ex=x2-x,ez=z2-z,det=dx*ez-ex*dz;
    if(under?det<=1e-6:det>=-1e-6)continue;
    const xmax=max(x,x1,x2),zmax=max(z,z1,z2);
    for(let j=Math.ceil(min(z,z1,z2));j<=zmax;j++)for(let l=Math.ceil(min(x,x1,x2));l<=xmax;l++){
      const u=((l-x)*ez-(j-z)*ex)/det,v=((j-z)*dx-(l-x)*dz)/det;
      if(u>=0&&v>=0&&u+v<=1){
        const f=at(l,j),y=(1-u-v)*p[a+1]+u*p[b+1]+v*p[c+1];
        if(under)gaps.push(H[f]-y);else H[f]=max(H[f],y);
      }
    }
  }
  if(under&&gaps.length){
    gaps.sort((a,b)=>a-b);
    // Appui sur la surface sous la pièce en autorisant un léger tassement.
    g.translate(0,gaps[Math.floor(.984*gaps.length)]-.52,0);
  }
}
const rays=Array.from({length:10},(_,i)=>[cos(i*TAU/10),sin(i*TAU/10)]);
function occlusion(H,x,y,z,nx,ny,nz){
  let shade=0;
  for(const [a,b] of rays){
    const d=a*nx+b*nz;
    if(d<-.48)continue;
    let h=0;
    for(const radius of [3,7,14]){
      const delta=H[at(x+a*radius,z+b*radius)]-y;
      h=max(h,clamp((delta+radius*.38*d-.7)/(radius+2))*(1-.025*radius));
    }
    shade+=h*(.86+.44*d);
  }
  return max(.105,(1-.16*shade)*(.76+.24*ny));
}
function combine(parts,H){
  let count=0,length=0;
  for(const {g} of parts){count+=g.attributes.position.count;length+=g.index.count}
  const out=new THREE.BufferGeometry(),idx=count>65535?new Uint32Array(length):new Uint16Array(length);
  for(const name of ['position','normal','color','uv']){
    const d=name==='uv'?2:3;
    out.setAttribute(name,new THREE.BufferAttribute(new Float32Array(count*d),d));
  }
  let offset=0,index=0;
  for(const {g,tint} of parts){
    const {position:p,normal:n,color:c}=g.attributes;
    for(let i=0;i<p.count;i++){
      const hidden=clamp((H[at(p.getX(i),p.getZ(i))]-p.getY(i)-.9)*.135);
      const l=occlusion(H,p.getX(i),p.getY(i),p.getZ(i),n.getX(i),n.getY(i),n.getZ(i))*(1-.38*hidden);
      c.setXYZ(i,c.getX(i)*tint.r*l,c.getY(i)*tint.g*l,c.getZ(i)*tint.b*l);
    }
    for(const name of Object.keys(out.attributes)){
      const a=out.attributes[name];a.array.set(g.attributes[name].array,a.itemSize*offset);
    }
    for(const n of g.index.array)idx[index++]=n+offset;
    offset+=p.count;
  }
  out.setIndex(new THREE.BufferAttribute(idx,1));return out;
}

/**
 * @param {{protein?:string,toppings?:string[],sprinkles?:string[],singles?:string[],seed?:number}} recipe
 * @returns {THREE.Group} Groupe en mètres, sans caméra ni lumière. Pour le meilleur
 * rendu, prévoir une carte d'environnement HDR ou des sources lumineuses latérales.
 */
export function buildBowl(recipe={}){
  const protein=key(recipe.protein??'saumon');
  if(!['saumon','thon','poulet','crevettes','tofu'].includes(protein))throw RangeError('Protéine inconnue : '+protein);
  const toppings=list(recipe.toppings),sprinkles=list(recipe.sprinkles),singles=list(recipe.singles);
  const root=new THREE.Group(),r=random(recipe.seed??17082),cache=new Map(),materials=new Map(),parts=new Map();
  const H=new Float32Array(area*area);
  for(let j=0;j<H.length;j++){
    const d=Math.hypot(j%area-90,Math.floor(j/area)-90);
    H[j]=d>85?64:bed(d)+1.2;
  }
  root.name='PAIA BOWL • '+protein;
  let triangles=0;
  const budget=147500;
  function material(k){
    if(!materials.has(k))materials.set(k,surface(k));
    return materials.get(k);
  }
  function mesh(k,g){
    g.scale(.001,.001,.001);
    const m=new THREE.Mesh(g,material(k));m.name=k;m.castShadow=m.receiveShadow=true;
    root.add(m);triangles+=faces(g);return m;
  }
  mesh('kraft',paper());
  mesh('riz',riceBase());
  function shape(k,v){
    const id=k+v;if(cache.has(id))return cache.get(id);
    let g;
    if(['saumon','thon','poulet','tofu','mangue','avocat','ananas'].includes(k))g=cube(k,v);
    else if(['concombre','radis','tomatecerise','citronvert'].includes(k))g=slice(k);
    else if(['crevettes','cajou','cremecheese','cebette'].includes(k))g=curved(k);
    else if(['mache','chourouge','wakame','oignonsfrits'].includes(k))g=leaf(k,v);
    else g=oval(k);
    cache.set(id,g);return g;
  }
  const temp=new THREE.Object3D();
  function piece(k,x,y,z,angle=r(0,TAU),tilt=r(-.29,.29),roll=r(-.27,.27),size=1){
    const variant=Math.floor(r(0,5)),base=shape(k,variant);
    const g=base.clone(),[w,h,d]=SIZE[k],s=size*r(.93,1.07);
    temp.position.set(x,y,z);temp.rotation.set(tilt,angle,roll,'YXZ');
    temp.scale.set(w*s*r(.94,1.06),h*s*r(.91,1.09),d*s*r(.94,1.06));temp.updateMatrix();
    g.applyMatrix4(temp.matrix);
    const tint=new C().setRGB(r(.91,1.06),r(.92,1.06),r(.88,1.06)).multiplyScalar(r(.87,1.14));
    if(k==='edamame'||k==='mache')tint.r*=r(.57,1.22);
    if(k==='mangue')tint.g*=r(.78,1.16);
    if(k==='grenade')tint.r*=r(.68,1.2);
    // Éviter qu’un coin de dé ou une feuille traverse la paroi conique.
    const pos=g.attributes.position;
    for(let i=0;i<pos.count;i++){
      const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i),rho=Math.hypot(x,z);
      const limit=63.55+.376*min(y,61)+clamp((y-65)/9)*4;
      if(rho>limit)pos.setXYZ(i,x*limit/rho,y,z*limit/rho);
    }
    if(!parts.has(k))parts.set(k,[]);
    parts.get(k).push({g,tint});
  }
  function ring(k,rad,n,y,phase,spread){
    for(let i=0;i<n;i++){
      const a=phase+TAU*(i+r(-.06,.06))/n,d=rad+r(-spread,spread);
      piece(k,d*cos(a),y+r(-2,2),d*sin(a),-a+r(-.94,.94),r(-.36,.36),r(-.35,.35));
    }
  }
  if(protein==='crevettes'){
    ring(protein,24,6,66,.32,1);piece(protein,0,66,0);ring(protein,16,3,75,.93,1);
  }else{
    piece(protein,0,66,0);ring(protein,15,6,66,0,1.1);ring(protein,30,12,65.6,.29,1.4);
    ring(protein,21,8,77.4,.11,1.8);ring(protein,8,3,79.8,.46,1);
  }
  const step=TAU/max(1,toppings.length),start=-.61;
  toppings.forEach((k,index)=>{
    const a0=start+step*index;
    const sliced=['concombre','radis','citronvert'].includes(k);
    if(sliced){
      const radish=k==='radis',radius=radish?65:60.5,n=max(1,Math.round((step*radius-(radish?15:24))/(radish?6:9)));
      const span=max(0,step-(radish?.35:.52));
      for(let j=0;j<n;j++){
        const a=a0+step/2+span*(n>1?j/(n-1)-.5:0),d=radius+r(-1.4,1.4);
        piece(k,d*cos(a),66+r(-1,1),d*sin(a),-a-PI/2,r(-.064,.064),-.47+r(-.041,.041),radish?1.13:1);
      }
      return;
    }
    const leafy=['mache','chourouge','wakame','oignonsfrits'].includes(k);
    if(leafy){
      const n=Math.ceil(({mache:121,chourouge:224,wakame:310,oignonsfrits:210})[k]*step/TAU);
      for(let j=0;j<n;j++){
        const a=a0+step*((j*.61803+r(.04,.12))%1*.89+.055),d=r(45,70);
        piece(k,d*cos(a),bed(d)+3+11*j/n,d*sin(a),-a+r(-1.42,1.42),r(-.65,.65),r(-.48,.48));
      }
      return;
    }
    const bean=k==='edamame',tom=k==='tomatecerise',nut=k==='cajou',small=SIZE[k][0]<6;
    const rings=bean?[[42,65],[53,63],[64,62],[75,60],[48,71],[60,69],[71,67]]:
      tom?[[47,65],[69,63]]:nut?[[46,64],[65,62],[56,70]]:
      small?[[41,65],[49,64],[57,63],[65,61],[73,60],[78,60]]:
      [[44,65],[59,64],[74,62],[51,75],[66,73]];
    for(const [rho,y] of rings){
      const spacing=bean?12:tom?20.5:nut?17:small?8.5:14.2;
      const n=max(1,Math.round(rho*step/spacing));
      for(let j=0;j<n;j++){
        const a=a0+step*(j+.5+(bean?r(-.245,.245):r(-.14,.14)))/n,d=rho+r(-1.65,1.65);
        const t=tom?.76:bean?.52:.39;
        piece(k,d*cos(a),y+r(-1.6,1.6),d*sin(a),bean?-a-PI/2+r(-1.28,1.28):r(0,TAU),r(-t,t),r(-t,t));
      }
    }
  });
  // Réduction proportionnelle, en conservant chaque famille, même sur une recette extrême.
  function fit(batches,limit){
    let total=0;
    for(const arr of batches.values())total+=arr.length*faces(arr[0].g);
    if(total<=limit)return;
    const floorCost=[...batches.values()].reduce((s,arr)=>s+faces(arr[0].g),0);
    const scale=clamp((limit-floorCost)/max(1,total-floorCost));
    for(const [k,arr] of batches){
      const n=1+Math.floor((arr.length-1)*scale);
      if(n<arr.length)batches.set(k,Array.from({length:n},(_,i)=>arr[Math.floor((i+.5)*arr.length/n)]));
    }
  }
  const extras=new Map(),dropped=[];
  const reserve=min(50000,singles.reduce((s,k)=>s+faces(shape(k,0)),0)+sprinkles.reduce((s,k)=>s+faces(shape(k,0))*quantity(k),0));
  fit(parts,budget-triangles-reserve-16800);
  let cost=0;
  for(const arr of parts.values())for(const {g} of arr){imprint(g,H);cost+=faces(g)}
  function support(x,z,w){
    const a=[H[at(x,z)],...rays.map(([dx,dz])=>H[at(x+dx*w,z+dz*w)])].sort((a,b)=>a-b);
    return a[7];
  }
  function extra(k,...args){
    piece(k,...args);
    if(!extras.has(k))extras.set(k,[]);
    extras.get(k).push(parts.get(k).pop());
  }
  singles.forEach((k,i)=>{
    const a=start+step-.08+TAU*i/singles.length,d=55,x=cos(a)*d,z=sin(a)*d;
    const lemon=k==='citronvert',h=support(x,z,SIZE[k][0]*.66);
    extra(k,x,h+(lemon?1.4:SIZE[k][1]*.79),z,-a,r(-.15,.15),lemon?-.16:.08);
    const single=extras.get(k).at(-1).g;
    if(lemon||k==='radis'||k==='concombre'||k==='cremecheese')imprint(single,H,true);
    imprint(single,H);
    dropped.push([x,z,SIZE[k][0]*.97]);
  });
  function quantity(k){
    return ({grenade:27,sesameblanc:96,sesamenoir:80,courge:26,cajou:9,cebette:22,oignonsfrits:55})[k]??(SIZE[k][0]>=15?1:10);
  }
  for(const k of sprinkles){
    const n=quantity(k);
    for(let i=0;i<n;i++){
      let x,z;
      for(let a=0;a<15;a++){
        const theta=r(0,TAU),d=sqrt(r())*(k==='grenade'?65:58);
        x=d*cos(theta);z=d*sin(theta);
        if(dropped.every(([u,v,s])=>(x-u)**2+(z-v)**2>(s+SIZE[k][2])**2))break;
      }
      dropped.push([x,z,SIZE[k][2]]);
      const h=support(x,z,SIZE[k][2]*.74),lift=k==='cebette'?.68:k==='cajou'?1.35:SIZE[k][1]*.62;
      extra(k,x,h+lift,z,r(0,TAU),r(-.38,.38),r(-.36,.36));
    }
  }
  fit(extras,budget-triangles-cost-10800);
  for(const [k,arr] of extras){
    for(const {g} of arr)imprint(g,H);
    parts.get(k).push(...arr);
  }
  for(const [k,arr] of parts)mesh(k,combine(arr,H));
  const base=root.getObjectByName('riz').geometry.attributes;
  for(let i=0;i<base.position.count;i++){
    const p=base.position,x=1000*p.getX(i),y=1000*p.getY(i),z=1000*p.getZ(i);
    const l=occlusion(H,x,y+1,z,0,1,0)*base.color.getX(i);
    base.color.setXYZ(i,l,l,l);
  }
  // Grains irréguliers en une seule passe instanciée. Préférence aux zones de riz découvertes.
  const grain=oval('grain'),count=min(1560,Math.floor((budget-triangles)/faces(grain)));
  const grains=new THREE.InstancedMesh(grain,material('grain'),count);
  grains.name='riz • grains';grains.receiveShadow=true;
  const samples=[];
  for(let i=0;i<2200;i++){
    const a=i*2.39996323+r(-.018,.018),d=83*sqrt((i+.5)/2200),x=d*cos(a),z=d*sin(a),y=bed(d);
    samples.push([x,y,z,H[at(x,z)]-y+r(0,5)]);
  }
  samples.sort((a,b)=>a[3]-b[3]);
  for(let i=0;i<count;i++){
    const [x,y,z]=samples[i],l=r(.83,1.06)*occlusion(H,x,y+1,z,0,1,0);
    temp.position.set(x*.001,(y+r(.05,1.38))*.001,z*.001);
    temp.scale.set(r(.0022,.0033),r(.0009,.00145),r(.00113,.00166));
    temp.rotation.set(r(-.38,.38),r(0,TAU),r(-.54,.54),'YXZ');temp.updateMatrix();
    grains.setMatrixAt(i,temp.matrix);grains.setColorAt(i,new C(l,l,l*r(.91,1.02)));
  }
  root.add(grains);triangles+=count*faces(grain);
  root.userData.triangles=triangles;
  root.userData.dimensions={topDiameter:.18,bottomDiameter:.13,height:.065};
  root.dispose=disposeBowl;
  return root;
}
function disposeBowl(){
  this.traverse(o=>{
    if(!o.isMesh)return;
    if(o.isInstancedMesh)o.dispose();
    o.geometry.dispose();
    o.material.map?.dispose();o.material.bumpMap?.dispose();o.material.dispose();
  });
}

// Exemple • Hawaï
// const hawai = buildBowl({
//   protein: 'saumon', toppings: ['concombre', 'edamame', 'mangue'],
//   sprinkles: ['grenade'], singles: ['citron vert']
// });
// scene.add(hawai);
