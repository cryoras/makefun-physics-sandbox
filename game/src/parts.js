// The ten buildable parts: each has a deliberately different mass, surface and job.
export const PARTS=[
  {id:'wood',cost:12,name:'Wooden beam',note:'Light / high friction',w:112,h:20,density:.0018,color:'#b88148'},
  {id:'steel',cost:35,name:'Steel girder',note:'Heavy / rigid',w:128,h:20,density:.0055,color:'#7d969b'},
  {id:'stone',cost:28,name:'Stone block',note:'Heaviest / low bounce',w:48,h:40,density:.009,color:'#9a998f'},
  {id:'wheel',cost:25,name:'Wheel',note:'Rubber / rolls & grips',r:26,density:.0025,color:'#3c4143'},
  {id:'motor',cost:95,name:'Motorized wheel',note:'Powered / drives chassis',r:27,density:.0028,color:'#354347'},
  {id:'spring',cost:70,name:'Spring',note:'Elastic / bounces back',w:86,h:14,density:.0012,color:'#d49a3a'},
  {id:'rope',cost:65,name:'Rope / cable',note:'Flexible / sags under load',w:96,h:8,density:.0007,color:'#b9905c'},
  {id:'ball',cost:40,name:'Steel ball',note:'Heavy / lively bounce',r:19,density:.0055,color:'#93a6a9'},
  {id:'wreck',cost:85,name:'Wrecking ball',note:'Massive / demolition',r:34,density:.008,color:'#5e6d72'},
  {id:'tnt',cost:120,name:'TNT / Bomb',note:'Impact / Wreck fuse 2.8 s',w:36,h:40,density:.003,color:'#c85b32'}
];

export function makePart(type,x,y,angle=0){
  const p=PARTS.find(item=>item.id===type)||PARTS[0];
  const opts={density:type==='spring'?.006:p.density,friction:(type==='wheel'||type==='motor') ? .9 : .65,frictionStatic:.9,restitution:type==='ball' ? .45 : (type==='spring' ? .04 : .08),frictionAir:type==='rope' ? .012 : .004,label:type};
  const b=p.r?Matter.Bodies.circle(x,y,p.r,opts):Matter.Bodies.rectangle(x,y,type==='spring'?64:p.w,type==='spring'?10:p.h,{...opts,chamfer:{radius:2}});
  Matter.Body.setAngle(b,type==='spring'?angle+Math.PI/2:angle);
  b.plugin={part:p,trail:[],strain:0,springAngle:type==='spring'?angle:null};
  return b;
}

function drawWheel(c,p){
  c.beginPath();c.arc(0,0,p.r,0,Math.PI*2);c.fill();c.stroke();
  c.shadowBlur=0;c.shadowOffsetY=0;c.strokeStyle=p.id==='motor'?'#d49a3a':'#737b79';c.lineWidth=p.id==='motor'?5:4;
  c.beginPath();c.arc(0,0,p.r-7,0,Math.PI*2);c.stroke();
  for(let i=0;i<8;i++){const a=i*Math.PI/4;c.save();c.rotate(a);c.fillStyle='#252c30';c.fillRect(p.r-5,-2,5,4);c.restore();}
  c.fillStyle=p.id==='motor'?'#e8a33d':'#d2bc85';c.beginPath();c.arc(-2,-2,p.r*.24,0,Math.PI*2);c.fill();c.strokeStyle='#dbe0d6';c.beginPath();c.arc(-4,-4,p.r*.55,3.7,5);c.stroke();
  if(p.id==='motor'){c.strokeStyle='#f6d17b';c.lineWidth=2;c.beginPath();c.moveTo(-5,-13);c.lineTo(3,-3);c.lineTo(-2,-3);c.lineTo(6,10);c.stroke();}
}

export function drawPart(c,b,ghost=false,heatmap=false){
  const p=b.plugin.part;if(!p)return;
  if(p.id==='spring'&&b.plugin.spring&&!ghost){
    const spring=b.plugin.spring,a=b.position,z=spring.other?.position||spring.anchor,dx=z.x-a.x,dy=z.y-a.y,length=Math.hypot(dx,dy),ux=dx/Math.max(1,length),uy=dy/Math.max(1,length),nx=-uy,ny=ux,coil=heatmap?(spring.strain>.7?'#d4573d':spring.strain>.3?'#e8a33d':'#65b477'):'#f5d17c';
    const start=Math.min(8,length*.16),end=Math.max(start,length-Math.min(8,length*.16)),turns=Math.max(4,Math.min(14,Math.round(spring.restLength/9)));
    c.save();c.lineCap='round';c.lineJoin='round';c.beginPath();c.moveTo(a.x+ux*start,a.y+uy*start);
    for(let i=1;i<turns*2;i++){const t=start+(end-start)*i/(turns*2);const side=i%2?1:-1;c.lineTo(a.x+ux*t+nx*side*6,a.y+uy*t+ny*side*6);}
    c.lineTo(a.x+ux*end,a.y+uy*end);c.strokeStyle='#49351d';c.lineWidth=6;c.stroke();c.strokeStyle=coil;c.lineWidth=2.5;c.stroke();
    c.strokeStyle='#49351d';c.lineWidth=8;c.beginPath();c.moveTo(a.x+nx*30,a.y+ny*30);c.lineTo(a.x-nx*30,a.y-ny*30);c.stroke();c.strokeStyle='#e8a33d';c.lineWidth=4;c.stroke();
    c.strokeStyle='#49351d';c.lineWidth=6;c.beginPath();c.moveTo(z.x+nx*9,z.y+ny*9);c.lineTo(z.x-nx*9,z.y-ny*9);c.stroke();c.strokeStyle='#f5d17c';c.lineWidth=2.5;c.stroke();
    for(const point of [a,z]){c.fillStyle='#ffe6a1';c.strokeStyle='#6d4b1e';c.lineWidth=2;c.beginPath();c.arc(point.x,point.y,4,0,Math.PI*2);c.fill();c.stroke();}
    c.restore();return;
  }
  c.save();c.translate(b.position.x,b.position.y);c.rotate(b.angle);if(ghost)c.globalAlpha=.5;
  c.shadowColor='#0e151966';c.shadowBlur=3;c.shadowOffsetY=3;c.fillStyle=p.color;c.strokeStyle='#23272f';c.lineWidth=2;
  if(p.r){drawWheel(c,p);}
  else if(p.id==='spring'){
    c.fillRect(-p.w/2,-p.h/2,p.w,p.h);c.strokeRect(-p.w/2,-p.h/2,p.w,p.h);c.shadowBlur=0;c.shadowOffsetY=0;
    c.strokeStyle='#f5d17c';c.lineWidth=2;c.beginPath();c.moveTo(-p.w/2+6,0);
    for(let i=0;i<8;i++){const x=-p.w/2+10+i*9;c.lineTo(x,(i%2?-4:4));}c.lineTo(p.w/2-6,0);c.stroke();
    c.fillStyle='#ffe6a1';c.fillRect(-p.w/2,-2,7,4);c.fillRect(p.w/2-7,-2,7,4);
  }else if(p.id==='rope'){
    c.fillRect(-p.w/2,-p.h/2,p.w,p.h);c.strokeRect(-p.w/2,-p.h/2,p.w,p.h);c.shadowBlur=0;c.shadowOffsetY=0;
    c.strokeStyle='#e3c18b';c.lineWidth=2;c.beginPath();c.moveTo(-p.w/2+4,0);c.bezierCurveTo(-p.w*.2,-7,p.w*.2,7,p.w/2-4,0);c.stroke();
    c.fillStyle='#f0d09b';c.fillRect(-p.w/2-2,-3,5,6);c.fillRect(p.w/2-3,-3,5,6);
  }else{
    c.fillRect(-p.w/2,-p.h/2,p.w,p.h);c.strokeRect(-p.w/2,-p.h/2,p.w,p.h);c.shadowBlur=0;c.shadowOffsetY=0;
    if(p.id==='tnt'){c.fillStyle='#efbe68';c.fillRect(-18,-5,36,10);c.fillStyle='#322b26';c.font='900 11px system-ui';c.textAlign='center';c.fillText('TNT',0,4);c.strokeStyle='#e8a33d';c.beginPath();c.moveTo(0,-20);c.quadraticCurveTo(12,-33,17,-23);c.stroke();}
    if(p.id==='wood'){c.strokeStyle='#785129';c.lineWidth=1;for(let i=0;i<3;i++){c.beginPath();c.moveTo(-p.w/2+5,-5+i*5);c.bezierCurveTo(-20,-9+i*5,12,0+i*4,p.w/2-5,-5+i*5);c.stroke();}c.beginPath();c.ellipse(20,0,8,3,0,0,7);c.stroke();}
    if(p.id==='steel'){c.fillStyle='#455e65';c.fillRect(-p.w/2+3,-3,p.w-6,6);c.fillStyle='#c6d0c9';for(const x of [-p.w/2+8,p.w/2-8])for(const y of [-5,5]){c.beginPath();c.arc(x,y,2,0,7);c.fill();}}
    if(p.id==='stone'){c.fillStyle='#b0afa2';c.fillRect(-21,-17,42,3);c.strokeStyle='#666b65';c.lineWidth=1.5;c.beginPath();c.moveTo(-8,-19);c.lineTo(-4,-6);c.lineTo(8,0);c.lineTo(2,10);c.lineTo(10,20);c.moveTo(8,0);c.lineTo(24,-5);c.stroke();for(let i=0;i<10;i++)c.fillRect((i*17%40)-20,(i*13%32)-16,2,2);}
  }
  c.restore();
}
