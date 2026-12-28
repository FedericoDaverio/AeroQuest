/* Lightweight interactive 3D geometry, drawn on-demand. Educational exterior models, not engineering drawings. */
const PARTS={
 fuselaje:['Fuselaje','La estructura principal aloja la cabina, pasajeros y carga.'],
 ala:['Ala','Genera sustentación al avanzar por el aire.'],
 motor:['Motor','Proporciona el empuje necesario para desplazar el avión.'],
 cabina:['Cabina de pilotos','Desde aquí la tripulación controla y supervisa el vuelo.'],
 flaps:['Flaps','Superficies en la parte interior del borde de salida del ala; aumentan sustentación y resistencia.'],
 alerones:['Alerones','Superficies exteriores del borde de salida; controlan el alabeo.'],
 timon:['Timón de dirección','Superficie móvil del estabilizador vertical; controla la guiñada.'],
 elevadores:['Elevadores','Superficies móviles de la cola horizontal; controlan el cabeceo.'],
 estabilizador:['Estabilizador vertical','Ayuda a mantener la estabilidad direccional.'],
 horizontal:['Estabilizador horizontal','Superficie fija de la cola que contribuye a la estabilidad longitudinal.'],
 tren:['Tren de aterrizaje','Soporta al avión en tierra y durante aterrizaje y despegue.'],
 spoilers:['Spoilers','Paneles sobre el ala que reducen la sustentación y aumentan la resistencia al desplegarse.'],
 slats:['Slats','Superficies del borde de ataque que ayudan a aumentar la sustentación a baja velocidad.'],
 winglet:['Winglets','Dispositivos en la punta del ala que reducen parte de la resistencia inducida.'],
 helice:['Hélice','Transforma la potencia del motor en empuje.']
};
const MODEL_SPECS=[
 {id:'a320',name:'Airbus A320',desc:'Pasillo único · dos motores',len:10.6,rad:.57,span:10.1,sweep:1.9,engines:2,tail:1.9,winglet:true},
 {id:'b747',name:'Boeing 747-400',desc:'Jumbo · cuatro motores · joroba superior',len:15,rad:.85,span:13.3,sweep:3.0,engines:4,tail:2.65,hump:true,winglet:true},
 {id:'a380',name:'Airbus A380',desc:'Doble cubierta · cuatro motores',len:14.7,rad:1.02,span:15.7,sweep:3.15,engines:4,tail:2.8,double:true,winglet:true},
 {id:'c172',name:'Cessna 172 Skyhawk',desc:'Ala alta · motor de pistón · hélice',len:8.2,rad:.48,span:11.1,sweep:.1,engines:1,tail:1.55,prop:true}
];
Object.assign(PARTS,{
 rotorPrincipal:['Rotor principal','Sus palas giratorias producen la sustentación del helicóptero.'],
 rotorCola:['Rotor de cola','Compensa el par del rotor principal y permite controlar la guiñada.'],
 mastil:['Mástil del rotor','Transmite el giro al conjunto del rotor principal.'],
 patines:['Patines de aterrizaje','Soportan el helicóptero cuando está en tierra.'],
 botalon:['Botalón de cola','Une el fuselaje con el conjunto de cola.'],
 tomaAire:['Toma de aire','Conduce aire hacia el motor.'],
 tobera:['Tobera','Salida posterior de los gases del motor de reacción.'],
 flaperones:['Flaperones','Superficies móviles del ala que combinan funciones de flap y alerón.'],
 estabiladores:['Estabilizadores móviles','Superficies horizontales completas de cola que controlan el cabeceo.']
});
MODEL_SPECS.push(
 {id:'f16',name:'General Dynamics F-16',desc:'Caza monomotor · ala en flecha · cabina de burbuja',len:10.6,rad:.58,span:7.1,tail:2.0,fighter:true,parts:['fuselaje','cabina','ala','flaperones','tomaAire','tobera','estabilizador','timon','estabiladores','tren']},
 {id:'bell206',name:'Bell 206 JetRanger',desc:'Helicóptero ligero · rotor bipala · patines',len:9,rad:.77,span:10.8,heli:true,parts:['fuselaje','cabina','motor','rotorPrincipal','rotorCola','mastil','botalon','patines','estabilizador','horizontal']}
);
// Solid, closed meshes and independent click surfaces. Coordinates: nose is -X, up is +Y.
function solids(f){
 const add=(id,col,p)=>f.push({id,col,p});
 const sub=(a,b)=>a.map((x,i)=>x-b[i]), cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=a=>{let m=Math.hypot(...a)||1;return a.map(x=>x/m)};
 function tube(id,col,a,b,ra,rb=ra,N=24){const t=unit(sub(b,a)),u=unit(cross(t,Math.abs(t[1])<.85?[0,1,0]:[1,0,0])),v=cross(t,u);const ring=(p,r)=>Array.from({length:N},(_,i)=>p.map((q,j)=>q+r*(u[j]*Math.cos(i*2*Math.PI/N)+v[j]*Math.sin(i*2*Math.PI/N))));let A=ring(a,ra),B=ring(b,rb);for(let i=0;i<N;i++){let k=(i+1)%N;add(id,col,[A[i],A[k],B[k],B[i]])}add(id,col,A);add(id,col,B)}
 function loft(id,col,sections,N=40){let r=sections.map(([x,y,z,ry,rz])=>Array.from({length:N},(_,i)=>[x,y+ry*Math.cos(i*2*Math.PI/N),z+rz*Math.sin(i*2*Math.PI/N)]));for(let j=0;j<r.length-1;j++)for(let i=0;i<N;i++){let k=(i+1)%N;add(id,col,[r[j][i],r[j][k],r[j+1][k],r[j+1][i]])}add(id,col,r[0]);add(id,col,r.at(-1))}
 function skin(id,col,P,th=.06,axis=1){let A=P.map(p=>p.map((x,i)=>x+(i===axis?th:0))),B=P.map(p=>p.map((x,i)=>x-(i===axis?th:0)));add(id,col,A);add(id,col,B);for(let i=0;i<P.length;i++){let k=(i+1)%P.length;add(id,col,[A[i],A[k],B[k],B[i]])}}
 function ell(id,col,c,rx,ry,rz,N=32){const sect=Array.from({length:21},(_,i)=>{let a=Math.PI*i/20;return [c[0]-rx*Math.cos(a),c[1],c[2],ry*Math.max(.005,Math.sin(a)),rz*Math.max(.005,Math.sin(a))]});loft(id,col,sect,N)}
 return {add,tube,loft,skin,ell}
}
function specialGeometry(s){
 const f=[],{add,tube,loft,skin,ell}=solids(f);
 if(s.heli){
  loft('fuselaje','#c6dce4',[[-3.4,-.10,0,.06,.06],[-3.23,-.05,0,.43,.42],[-2.92,.02,0,.77,.69],[-2.45,.05,0,.87,.79],[-1.7,.06,0,.86,.79],[-.65,.03,0,.73,.68],[-.05,.03,0,.53,.48],[.36,.1,0,.28,.3]]);
  // Glazed cabin: wide front windscreen and side glazing above the lower fuselage.
  for(const face of f){if(face.id!=='fuselaje')continue;const c=face.p.reduce((a,p)=>a.map((v,i)=>v+p[i]/face.p.length),[0,0,0]);if(c[0]<-2.85&&c[0]>-3.32&&c[1]>.04){face.id='cabina';face.col='#294b63'}}
  for(let z of [-1,1]){
   skin('cabina','#32546b',[[-2.46,.68,z*.69],[-1.85,.72,z*.78],[-1.78,.10,z*.80],[-2.38,.10,z*.78]],.018,2);
   skin('cabina','#32546b',[[-1.68,.70,z*.77],[-1.03,.57,z*.69],[-.96,.08,z*.72],[-1.69,.08,z*.81]],.018,2);
   // Stripe and panel seam along body.
   add('fuselaje','#357f9d',[[-3.12,-.22,z*.48],[-2.5,-.20,z*.78],[-1.65,-.20,z*.80],[-.7,-.19,z*.66],[-.2,-.14,z*.47],[-.2,-.28,z*.42],[-.7,-.35,z*.60],[-1.65,-.36,z*.74],[-2.5,-.36,z*.71],[-3.12,-.33,z*.42]]);
  }
  loft('motor','#9aafb9',[[-1.9,.75,0,.12,.25],[-1.68,.81,0,.29,.44],[-.92,.82,0,.32,.45],[-.5,.78,0,.20,.36],[-.22,.72,0,.08,.18]]);
  loft('botalon','#a4bbc6',[[.1,.17,0,.32,.37],[.8,.22,0,.25,.28],[2.25,.42,0,.17,.20],[4.12,.62,0,.11,.13]]);
  tube('mastil','#869aa6',[-1.19,1,0],[-1.19,1.6,0],.11,.10);
  ell('mastil','#5d7684',[-1.19,1.63,0],.24,.09,.22);
  for(let z of [-1,1]){
   skin('rotorPrincipal','#485d6a',[[-1.36,1.65,z*.15],[-1.55,1.65,z*5.45],[-1.16,1.65,z*5.45],[-.99,1.65,z*.15]],.026);
   skin('horizontal','#a0b9c6',[[2.95,.43,0],[3.1,.43,z*1.11],[3.73,.43,z*1.04],[3.82,.43,0]],.045);
   tube('patines','#879aa4',[-2.51,-1.08,z*.91],[.23,-1.08,z*.91],.075,.075);
   tube('patines','#879aa4',[-2.51,-1.08,z*.91],[-2.82,-.83,z*.91],.075,.055);
   for(let x of [-2.22,-.67])tube('patines','#aebfc8',[x,-.53,z*.40],[x,-1.08,z*.91],.064,.055);
  }
  skin('estabilizador','#a7bfcc',[[3.67,.52,0],[4.22,.47,0],[4.32,1.81,0],[3.98,1.58,0]],.05,2);
  skin('estabilizador','#a7bfcc',[[3.63,.52,0],[4.23,.47,0],[4.04,-.14,0],[3.78,.11,0]],.045,2);
  tube('rotorCola','#687f8c',[4.12,.8,-.06],[4.12,.8,.26],.09,.09,18);
  for(let a of [.65,Math.PI+.65]){
   const p=(r,t)=>[4.12+r*Math.cos(a+t),.80+r*Math.sin(a+t),.28];
   skin('rotorCola','#435866',[p(.08,-.62),p(.86,-.13),p(.86,.08),p(.12,.62)],.025,2)
  }
 }else{
  loft('fuselaje','#9eafb9',[[-5.4,0,0,.035,.035],[-4.9,.04,0,.17,.18],[-4.1,.1,0,.33,.40],[-3.2,.08,0,.49,.60],[-2.1,.04,0,.58,.71],[-.6,.02,0,.61,.69],[1.5,.02,0,.5,.56],[3.0,.02,0,.46,.48],[4.6,.02,0,.40,.41]]);
  ell('cabina','#36556a',[-2.7,.59,0],1.07,.41,.51);
  loft('tomaAire','#70828d',[[-2.9,-.53,0,.20,.35],[-2.78,-.60,0,.30,.51],[-2.30,-.53,0,.34,.50],[-.8,-.37,0,.26,.40]]);
  add('tomaAire','#243743',Array.from({length:44},(_,i)=>[-2.912,-.55+.17*Math.cos(i*Math.PI/14),.32*Math.sin(i*Math.PI/14)]));
  tube('tobera','#687983',[4.52,.02,0],[5.05,.02,0],.42,.39,36);
  add('tobera','#29343d',Array.from({length:36},(_,i)=>[5.052,.02+.30*Math.cos(i*Math.PI/18),.30*Math.sin(i*Math.PI/18)]));
  for(let z of [-1,1]){
   skin('ala','#a6b8c2',[[-1.75,-.05,z*.47],[.55,-.02,z*3.57],[1.42,-.02,z*3.57],[1.8,-.04,z*.65]],.085);
   skin('flaperones','#8199a6',[[1.43,-.02,z*3.57],[1.95,-.02,z*3.57],[2.38,-.04,z*.72],[1.81,-.04,z*.65]],.049);
   skin('estabiladores','#9cafba',[[3.05,.02,z*.38],[3.98,.01,z*2.10],[4.66,.01,z*2.10],[4.55,.02,z*.38]],.067);
  }
  skin('estabilizador','#8ea6b4',[[1.92,.28,0],[3.5,.4,0],[4.22,2.32,0],[3.62,2.32,0]],.07,2);
  skin('timon','#718c9b',[[3.51,.4,0],[4.53,.4,0],[4.8,2.32,0],[4.23,2.32,0]],.04,2);
  for(let [x,z,r] of [[-2.3,0,.23],[.71,.76,.30],[.71,-.76,.30]]){
   tube('tren','#99afb9',[x,-.37,z],[x,-1.05,z],.075,.065);
   tube('tren','#354754',[x,-1.05,z-.11],[x,-1.05,z+.11],r,r,24);
   tube('tren','#96a9b3',[x,-1.05,z-.114],[x,-1.05,z+.114],r*.40,r*.40,20);
  }
 }
 return f;
}

function geometry(s){
 if(s.fighter||s.heli)return specialGeometry(s);
 const f=[],L=s.len,R=s.rad,half=s.span/2;
 const add=(id,col,pts)=>f.push({id,col,p:pts});
 function tube(id,col,a,b,r1,r2,segments=18){const rings=[]; for(let i=0;i<=1;i++){let x=i?b[0]:a[0],y=i?b[1]:a[1],z=i?b[2]:a[2],r=i?r2:r1; rings.push(Array.from({length:segments},(_,j)=>[x,y+r*Math.cos(j*Math.PI*2/segments),z+r*Math.sin(j*Math.PI*2/segments)]))}
 for(let j=0;j<segments;j++){let k=(j+1)%segments;add(id,col,[rings[0][j],rings[0][k],rings[1][k],rings[1][j]])}add(id,col,[...rings[0]].reverse());add(id,col,rings[1])}
 const prof=[[-.50,.04],[-.48,.38],[-.43,.76],[-.35,.98],[-.26,1],[-.06,1],[.19,1],[.32,.88],[.41,.57],[.48,.17],[.50,.03]];
 const smoothProf=prof.flatMap(([x,r],i)=>i===prof.length-1?[[x,r]]:Array.from({length:4},(_,k)=>{const t=k/4,[nx,nr]=prof[i+1],pr=prof[Math.max(0,i-1)][1],nn=prof[Math.min(prof.length-1,i+2)][1];const v=.5*((2*r)+(-pr+nr)*t+(2*pr-5*r+4*nr-nn)*t*t+(-pr+3*r-3*nr+nn)*t*t*t);return [x+(nx-x)*t,Math.max(.025,v)]}));
 const rings=smoothProf.map(([x,r])=>Array.from({length:44},(_,j)=>{const a=j*2*Math.PI/44,extra=s.double?1.17:1;let y=R*r*Math.cos(a)*extra;if(s.hump&&x<-.05&&x>-.42&&Math.cos(a)>.1)y+=R*.42*Math.cos(a)*Math.sin((x+.42)/.37*Math.PI);return [x*L,y,R*r*Math.sin(a)]}));
 for(let i=0;i<rings.length-1;i++)for(let j=0;j<44;j++){let k=(j+1)%44,pts=[rings[i][j],rings[i+1][j],rings[i+1][k],rings[i][k]];let cab=i>=8&&i<11&&(j<8||j>36),color=cab?'#19394d':j>11&&j<33?'#c4d4de':'#e9f1f4';add(cab?'cabina':'fuselaje',color,pts)}
 // Cabin glazing, rows of passenger windows and doors. Same click ID as fuselage.
 for(const side of [-1,1]){
  for(const deck of (s.double?[.18,.59]:[.20])){
   if(s.prop){add('cabina','#25495c',[[-L*.25,R*.45,side*R*.95],[-L*.02,R*.45,side*R*.95],[-L*.02,-R*.04,side*R*.99],[-L*.25,-R*.04,side*R*.99]])}
   else for(let x=-L*.28;x<L*.29;x+=L*.044){const w=L*.010,h=R*.095,y=R*deck;const point=(xx,yy)=>{const i=Math.max(0,smoothProf.findIndex(t=>t[0]>=xx/L)-1),a=smoothProf[i],b=smoothProf[i+1]||a,rr=R*(a[1]+(b[1]-a[1])*((xx/L-a[0])/(b[0]-a[0]||1))),z=side*(Math.sqrt(Math.max(.01,rr*rr-(yy/(s.double?1.17:1))**2))+.019);return [xx,yy,z]};add('fuselaje','#36556a',[point(x-w,y-h),point(x+w,y-h),point(x+w,y+h),point(x-w,y+h)])}
  }
 }
 function wing(side,tail=false){
  const rootY=s.prop&&!tail?R*.89:tail?R*.35:-R*.15;
  const z0=side*(tail?R*.35:R*.76), span=(tail?half*.31:half), z1=side*span;
  let rlead=tail?L*.31:-L*.14,rtrail=tail?L*.45:L*.14, tlead=tail?L*.42:rlead+s.sweep,ttrail=tail?L*.49:tlead+L*(s.prop?.13:.075), tipY=rootY+(tail?.08:.34);
  const P=(u,v,offset=0)=>{let lead=rlead+(tlead-rlead)*u,tr=rtrail+(ttrail-rtrail)*u;return [lead+(tr-lead)*v,rootY+(tipY-rootY)*u+offset,z0+(z1-z0)*u]};
  function panel(id,c,u0,u1,v0,v1){let A=[P(u0,v0,.045),P(u1,v0,.045),P(u1,v1,.045),P(u0,v1,.045)],B=[P(u0,v0,-.045),P(u1,v0,-.045),P(u1,v1,-.045),P(u0,v1,-.045)]; for(let i=0;i<4;i++){let j=(i+1)%4;add(id,c,[A[i],A[j],B[j],B[i]])}add(id,c,[P(u0,v0,.045),P(u1,v0,.045),P(u1,v1,.045),P(u0,v1,.045)]);add(id==='spoilers'?'ala':id,id==='spoilers'?'#c7d6df':c,[P(u0,v0,-.045),P(u0,v1,-.045),P(u1,v1,-.045),P(u1,v0,-.045)])}
  if(tail){panel('horizontal','#bdcbd4',0,1,0,.70);panel('elevadores','#9eafbb',0,1,.70,1)}
  else{
   panel('ala','#c7d6df',0,1,0,s.prop?.68:.12);
   if(!s.prop){panel('slats','#b1c3cf',0,.96,0,.12);panel('ala','#d0dce4',.96,1,0,.12);panel('ala','#c7d6df',0,1,.12,.53);panel('spoilers','#a8bbc8',.07,.58,.53,.68);panel('ala','#c7d6df',.58,1,.53,.68);panel('ala','#c7d6df',0,.07,.53,.68)}
   panel('flaps','#b0c2ce',0,.64,.68,1);panel('alerones','#9eafbc',.64,1,.68,1);
   if(s.winglet){add('winglet','#e4edf2',[P(1,0),P(1,1),[ttrail+.15,tipY+(s.double?.42:.75),z1+side*.15],[tlead+.35,tipY+(s.double?.55:.9),z1+side*.12]]);if(s.double)add('winglet','#c3d0da',[P(1,0),P(1,1),[ttrail+.15,tipY-.3,z1+side*.1],[tlead+.3,tipY-.35,z1+side*.08]])}
  }
 }
 for(let side of [-1,1]){wing(side);wing(side,true)}
 // Vertical fin and hinged rudder, each side.
 let vz=R*.10, bx=L*.31,tx=L*.43, h=s.tail;
 for(const side of [-1,1]){
  add('estabilizador','#d2e0e7',[[bx,R*.55,side*vz],[L*.425,R*.55,side*vz],[L*.465,h,side*.038],[tx,h,side*.038]]);
  add('timon','#aebfcb',[[L*.425,R*.55,side*vz],[L*.49,R*.55,side*vz],[L*.49,h,side*.038],[L*.465,h,side*.038]]);
 }
 if(s.prop){
  for(const side of [-1,1])solids(f).tube('ala','#859ba7',[L*.02,-R*.38,side*R*.85],[-L*.035,R*.98,side*half*.67],.037,.045,12);
  tube('motor','#c6d5df',[-L*.49,0,0],[-L*.32,0,0],R*.68,R*.95);
  tube('helice','#4e626d',[-L*.535,0,0],[-L*.48,0,0],R*.16,R*.20,12);
  for(const a of [.16,Math.PI+.16]){const p=(r,t)=>[-L*.535,r*Math.cos(a+t),r*Math.sin(a+t)];add('helice','#536976',[p(.05,-.4),p(1.22,-.08),p(1.22,.055),p(.18,.44)])}
 }else{
  let ys=-R*.78, eR=s.double?.44:s.hump?.38:.32;
  for(const side of [-1,1])for(const pos of (s.engines===4?[.29,.56]:[.34])){
   let z=side*half*pos,x=-L*.12+s.sweep*pos-.26,r=eR;
   const solid=solids(f);solid.skin('motor','#9bafb9',[[x-.22,ys,z],[x+.35,ys,z],[x+.6,-R*.12,z],[x-.04,-R*.12,z]],.11,2);
   tube('motor','#c2d6e0',[x-.6,ys,z],[x+.72,ys,z],r,r*.85,20);
   tube('motor','#dbe7ed',[x-.68,ys,z],[x-.58,ys,z],r*.94,r,20);
   add('motor','#344a56',Array.from({length:20},(_,i)=>[x-.695,ys+r*.75*Math.cos(i*Math.PI/10),z+r*.75*Math.sin(i*Math.PI/10)]));
   for(let k=0;k<18;k++){let a=k*2*Math.PI/18;const p=(rr,t)=>[x-.701,ys+rr*Math.cos(a+t),z+rr*Math.sin(a+t)];add('motor','#8097a4',[p(r*.19,-.1),p(r*.69,.03),p(r*.69,.14),p(r*.19,.25)])}
   add('motor','#657c89',Array.from({length:12},(_,i)=>[x-.704,ys+r*.22*Math.cos(i*Math.PI/6),z+r*.22*Math.sin(i*Math.PI/6)]));
  }
 }
 // Landing gear in extended configuration: separate wheels, supports and hubs.
 function gear(x,z,sz){const y=-R-(s.prop?.48:.72);
  add('tren','#67808c',[[x-.05,-R,z-.05],[x+.06,-R,z-.05],[x+.06,y,z-.05],[x-.05,y,z-.05]]);
  const w=.105; for(const side of [-1,1]){const zz=z+side*w;const circle=Array.from({length:18},(_,j)=>[x+sz*Math.cos(j*Math.PI/9),y+sz*Math.sin(j*Math.PI/9),zz]);add('tren','#29363d',circle);add('tren','#a1b1b8',circle.map(v=>[x+(v[0]-x)*.36,y+(v[1]-y)*.36,zz+side*.004]))}
  for(let j=0;j<18;j++){let a=j*Math.PI/9,b=(j+1)*Math.PI/9;add('tren','#34464e',[[x+sz*Math.cos(a),y+sz*Math.sin(a),z-w],[x+sz*Math.cos(b),y+sz*Math.sin(b),z-w],[x+sz*Math.cos(b),y+sz*Math.sin(b),z+w],[x+sz*Math.cos(a),y+sz*Math.sin(a),z+w]])}
 }
 gear(-L*.28,0,s.prop?.19:.23);for(const side of [-1,1]){gear(L*.07,side*(s.prop?.88:R*.78),s.prop?.24:.31);if(s.engines===4)gear(L*.14,side*R*1.25,.32)}
 return f;
}
class CanvasAircraftView{
 constructor(canvas,select,gl=null){this.canvas=canvas;this.ctx=gl?null:canvas.getContext('2d');this.onSelect=select;this.yaw=-.42;this.pitch=-.46;this.zoom=1;this.faces=[];this.drawn=[];this.chosen=null;this.hover=null;this.drag=null;this.pending=false;this.resize=new ResizeObserver(()=>this.request());this.resize.observe(canvas);
 canvas.addEventListener('pointerdown',e=>{this.drag={x:e.clientX,y:e.clientY,startX:e.clientX,startY:e.clientY,moved:false};canvas.setPointerCapture(e.pointerId);canvas.style.cursor='grabbing'});
 canvas.addEventListener('pointermove',e=>{if(this.drag){let d=this.drag,dx=e.clientX-d.x,dy=e.clientY-d.y;if(Math.hypot(e.clientX-d.startX,e.clientY-d.startY)>5)d.moved=true;if(d.moved){this.yaw+=dx*.010;this.pitch=Math.max(-1.52,Math.min(1.52,this.pitch+dy*.010));this.hover=null;this.request()}d.x=e.clientX;d.y=e.clientY}else{const hit=this.hit(e);if(hit!==this.hover){this.hover=hit;this.request()}canvas.style.cursor=hit?'pointer':'grab'}});
 canvas.addEventListener('pointerup',e=>{let d=this.drag;this.drag=null;canvas.style.cursor='grab';if(d&&!d.moved){let id=this.hit(e);if(id)this.onSelect(id)}});
 canvas.addEventListener('pointercancel',()=>{this.drag=null;canvas.style.cursor='grab'});
 canvas.addEventListener('pointerleave',()=>{this.hover=null;this.request()});
 canvas.addEventListener('wheel',e=>{e.preventDefault();this.zoom=Math.max(.6,Math.min(3,this.zoom*Math.exp(-e.deltaY*.0015)));this.request()},{passive:false});
 canvas.addEventListener('keydown',e=>{let change=true;switch(e.key){case 'ArrowLeft':this.yaw-=.14;break;case 'ArrowRight':this.yaw+=.14;break;case 'ArrowUp':this.pitch=Math.min(1.52,this.pitch+.14);break;case 'ArrowDown':this.pitch=Math.max(-1.52,this.pitch-.14);break;case '+':this.zoomBy(1.15);break;case '-':this.zoomBy(.87);break;default:change=false}if(change){e.preventDefault();this.request()}});
 }
 setModel(s){this.spec=s;this.faces=geometry(s);this.hover=null;this.highlight(null);this.setView('orbit')}
 setView(v){this.zoom=1;[this.yaw,this.pitch]=v==='top'?[0,-1.5]:v==='side'?[0,0]:v==='bottom'?[0,1.5]:[-.42,-.46];this.request()}
 zoomBy(v){this.zoom=Math.max(.6,Math.min(3,this.zoom*v));this.request()}
 highlight(id){this.chosen=id;this.request()}
 request(){if(!this.pending){this.pending=true;requestAnimationFrame(()=>{this.pending=false;this.render()})}}
 hit(e){let r=this.canvas.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;for(let i=this.drawn.length-1;i>=0;i--){let f=this.drawn[i];if(this.ctx.isPointInPath(f.path,x,y))return f.id}return null}
 render(){if(!this.spec)return;const c=this.canvas,ctx=this.ctx,r=c.getBoundingClientRect();let w=r.width,h=r.height;if(!w||!h)return;let d=Math.min(devicePixelRatio||1,2);if(c.width!==Math.round(w*d)||c.height!==Math.round(h*d)){c.width=Math.round(w*d);c.height=Math.round(h*d)}ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,w,h);
 let cy=Math.cos(this.yaw),sy=Math.sin(this.yaw),cp=Math.cos(this.pitch),sp=Math.sin(this.pitch);
 let rotate=([x,y,z])=>{let X=x*cy+z*sy,Z=-x*sy+z*cy;return [X,y*cp+Z*sp,Z*cp-y*sp]};
 let faces=this.faces.map(f=>{let p=f.p.map(rotate),z=p.reduce((s,v)=>s+v[2],0)/p.length;return {...f,p,z}}).sort((a,b)=>a.z-b.z);
 let all=faces.flatMap(f=>f.p), minX=Math.min(...all.map(p=>p[0])),maxX=Math.max(...all.map(p=>p[0])),minY=Math.min(...all.map(p=>p[1])),maxY=Math.max(...all.map(p=>p[1]));let isMain=c.id==='aircraft',top=isMain?Math.min(h*.43,Math.max(128,(document.querySelector('.part-question')?.offsetHeight||140)+28)):5,bottom=isMain?50:5;let midX=(minX+maxX)/2,midY=(minY+maxY)/2,screenY=(top+h-bottom)/2;let scale=Math.min(w*.85/(maxX-minX),Math.max(160,h-top-bottom)*.94/(maxY-minY))*this.zoom;
 this.drawn=[];let dark=document.documentElement.dataset.theme==='dark';
 for(const f of faces){let path=new Path2D(),points=f.p.map(([x,y])=>[w/2+(x-midX)*scale,screenY-(y-midY)*scale]);path.moveTo(...points[0]);points.slice(1).forEach(p=>path.lineTo(...p));path.closePath();let [a,b,e]=f.p,u=b.map((x,i)=>x-a[i]),v=e.map((x,i)=>x-a[i]),normal=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],mag=Math.hypot(...normal)||1;let lum=.76+.24*Math.abs((normal[0]*-.2+normal[1]*.65+normal[2]*.72)/mag);
 let ch=f.id===this.chosen,hover=f.id===this.hover&&!this.chosen;let base=f.col.substring(1).match(/.{2}/g).map(v=>parseInt(v,16)*lum|0);
 ctx.fillStyle=ch?'#20b98e':hover?'#f0ba61':'rgb('+base.join(',')+')';ctx.fill(path);const curved=['fuselaje','cabina','motor','botalon','mastil','tren','patines','tobera','tomaAire'].includes(f.id);ctx.strokeStyle=curved?ctx.fillStyle:ch?'#d8fff4':hover?'#f9dfaf':dark?'#49616e55':'#748e9c55';ctx.lineWidth=curved?.55:.35;ctx.stroke(path);this.drawn.push({path,id:f.id})
 }
 ctx.setTransform(1,0,0,1,0,0);
 }
}
// GPU renderer: true depth testing, directional lighting, no perpetual animation loop.
// A Canvas renderer remains available for devices without WebGL.
class WebGLAircraftView extends CanvasAircraftView{
 constructor(canvas,select,gl){
  super(canvas,select,gl);this.gl=gl;const vs=`attribute vec3 aPosition,aNormal,aColor;attribute float aPart;uniform float uYaw,uPitch,uDepth,uChosen,uHover;uniform vec2 uScale,uOffset;varying vec3 vColor,vNormal;vec3 orbit(vec3 p){float cy=cos(uYaw),sy=sin(uYaw),cp=cos(uPitch),sp=sin(uPitch);float z=-p.x*sy+p.z*cy;return vec3(p.x*cy+p.z*sy,p.y*cp+z*sp,z*cp-p.y*sp);}void main(){vec3 p=orbit(aPosition);gl_Position=vec4(p.xy*uScale+uOffset,-p.z/uDepth,1.0);vNormal=orbit(aNormal);vColor=aColor;if(abs(aPart-uChosen)<0.1)vColor=vec3(0.08,0.82,0.59);else if(abs(aPart-uHover)<0.1)vColor=vec3(1.0,0.69,0.22);}`;
  const fs=`precision mediump float;varying vec3 vColor,vNormal;void main(){vec3 n=normalize(vNormal);if(!gl_FrontFacing)n=-n;float light=abs(dot(n,normalize(vec3(-0.35,0.85,0.75))));float edge=pow(abs(n.z),6.0);vec3 col=vColor*(0.62+0.38*light)+vec3(0.05)*edge;gl_FragColor=vec4(col,1.0);}`;
  function shader(type,source){const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s}
  const prog=gl.createProgram();gl.attachShader(prog,shader(gl.VERTEX_SHADER,vs));gl.attachShader(prog,shader(gl.FRAGMENT_SHADER,fs));gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));this.prog=prog;
  this.buf=gl.createBuffer();this.attrs=['aPosition','aNormal','aColor','aPart'].map(a=>gl.getAttribLocation(prog,a));this.u=Object.fromEntries(['uYaw','uPitch','uDepth','uScale','uOffset','uChosen','uHover'].map(n=>[n,gl.getUniformLocation(prog,n)]));this.ids=Object.keys(PARTS);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
 }
 setModel(s){super.setModel(s);let data=[],triangles=[];for(const f of this.faces){let [a,b,c]=f.p;if(!c)continue;let u=b.map((x,i)=>x-a[i]),v=c.map((x,i)=>x-a[i]),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],mag=Math.hypot(...n)||1;n=n.map(x=>x/mag);let col=f.col.slice(1).match(/../g).map(x=>parseInt(x,16)/255),id=this.ids.indexOf(f.id)+1;for(let j=1;j<f.p.length-1;j++){let p=[a,f.p[j],f.p[j+1]];triangles.push({id:f.id,p});for(const pt of p)data.push(...pt,...n,...col,id)}}this.tris=triangles;this.n=data.length/10;let gl=this.gl;gl.bindBuffer(gl.ARRAY_BUFFER,this.buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW)}
 render(){if(!this.spec)return;let c=this.canvas,r=c.getBoundingClientRect(),w=r.width,h=r.height;if(!w||!h)return;let d=Math.min(devicePixelRatio||1,2),gl=this.gl;if(c.width!==Math.round(w*d)||c.height!==Math.round(h*d)){c.width=Math.round(w*d);c.height=Math.round(h*d)}gl.viewport(0,0,c.width,c.height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 let cy=Math.cos(this.yaw),sy=Math.sin(this.yaw),cp=Math.cos(this.pitch),sp=Math.sin(this.pitch);const rotate=([x,y,z])=>{let X=x*cy+z*sy,Z=-x*sy+z*cy;return [X,y*cp+Z*sp,Z*cp-y*sp]};
 let minX=Infinity,maxX=-Infinity,minY=Infinity,maxY=-Infinity,depth=1;for(const f of this.faces)for(const p of f.p){let [x,y,z]=rotate(p);minX=Math.min(minX,x);maxX=Math.max(maxX,x);minY=Math.min(minY,y);maxY=Math.max(maxY,y);depth=Math.max(depth,Math.abs(z))}
 let top=c.id==='aircraft'?Math.min(h*.43,Math.max(128,(document.querySelector('.part-question')?.offsetHeight||140)+28)):5,bottom=c.id==='aircraft'?50:5,midX=(minX+maxX)/2,midY=(minY+maxY)/2,screenY=(top+h-bottom)/2,scale=Math.min(w*.88/(maxX-minX),Math.max(120,h-top-bottom)*.92/(maxY-minY))*this.zoom;this.project=p=>{let [x,y,z]=rotate(p);return [w/2+(x-midX)*scale,screenY-(y-midY)*scale,z]};
 gl.useProgram(this.prog);gl.bindBuffer(gl.ARRAY_BUFFER,this.buf);this.attrs.forEach((a,i)=>{gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,i===3?1:3,gl.FLOAT,false,40,[0,12,24,36][i])});let u=this.u;gl.uniform1f(u.uYaw,this.yaw);gl.uniform1f(u.uPitch,this.pitch);gl.uniform1f(u.uDepth,depth*1.18);gl.uniform2f(u.uScale,2*scale/w,2*scale/h);gl.uniform2f(u.uOffset,-2*midX*scale/w,1-2*screenY/h-2*midY*scale/h);gl.uniform1f(u.uChosen,this.ids.indexOf(this.chosen)+1);gl.uniform1f(u.uHover,this.chosen?0:this.ids.indexOf(this.hover)+1);gl.drawArrays(gl.TRIANGLES,0,this.n)
 }
 hit(e){if(!this.project)return null;let r=this.canvas.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top,best=-Infinity,hit=null;for(const tri of this.tris){let [a,b,c]=tri.p.map(this.project);let den=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1]);if(Math.abs(den)<.00001)continue;let u=((b[1]-c[1])*(x-c[0])+(c[0]-b[0])*(y-c[1]))/den,v=((c[1]-a[1])*(x-c[0])+(a[0]-c[0])*(y-c[1]))/den,w=1-u-v;if(u>=0&&v>=0&&w>=0){let z=a[2]*u+b[2]*v+c[2]*w;if(z>=best){best=z;hit=tri.id}}}return hit}
}
class AircraftView{
 constructor(canvas,select){const gl=canvas.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:false});if(!gl)return new CanvasAircraftView(canvas,select);return new WebGLAircraftView(canvas,select,gl)}
}
