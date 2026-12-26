// Coordinates are in the illustrator’s half-size frame. Every joint is local
// to this frame, including on phones where the artwork is cropped from one side.
(()=>{
const W=887,H=444,pi=Math.PI, sin=Math.sin,cos=Math.cos,clamp=x=>Math.min(1,Math.max(0,x));

const scene=document.querySelector('.reading .poster')||document.querySelector('.cover');
const id=scene.classList.contains('cover')?0:Number(scene.querySelector('img').getAttribute('src').match(/asset(\d+)/)[1])-53;
const original=scene.querySelector('img')||new Image();
if(!id) original.src='asset4.webp';
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
let paused=reduce.matches;
try{paused=localStorage.getItem('youth-motion')==='paused'||paused}catch{}
const toggle=document.querySelector('.motion');
if(id) document.querySelector('#chapter nav').append(toggle);
function sync(){
 motion(paused);
 toggle.setAttribute('aria-pressed',String(paused));
}
sync();
function layer(w,h,cls){
 const el=document.createElement('canvas');el.width=w;el.height=h;
 if(cls){el.className=cls;el.setAttribute('aria-hidden','true');scene.append(el)}
 return el.getContext('2d',{willReadFrequently:!cls});
}
original.decode().then(start).catch(e=>console.warn('Illustration statique',e));
function start(){
 const art=scene.querySelector('.art')||original;
 const c=layer(1774,888,'film'), sky=layer(640,640);
 const base=layer(1774,888);base.scale(2,2);base.drawImage(original,0,0,W,H);
 const joints=[];
 let join;
 const localFile=location.protocol==='file:';
 // Separate an inked part at its pivot. Extend neighboring background
 // colors a few pixels under its moving edge to avoid doubled outlines.
 function joint(x,y,d,pose){
  if(localFile)return;
  const cut=new Path2D(d),mask=layer(1774,888);
  mask.scale(2,2);mask.fill(cut);
  const a=mask.getImageData(0,0,1774,888).data;
  const pixels=base.getImageData(0,0,1774,888),p=pixels.data;
  const q=[],stride=1774*4,dirs=[-4,4,-stride,stride];
  for(let n=3;n<a.length;n+=4){
   if(!a[n])continue;
   for(const off of dirs)if(!a[n+off]){q.push(n+off);break}
  }
  for(let t=0;t<q.length;t++){
   const k=q[t];
   for(const off of dirs){
    const n=k+off;if(!a[n])continue;
    a[n]=0;p[n-3]=p[k-3];p[n-2]=p[k-2];p[n-1]=p[k-1];q.push(n)
   }
  }
  base.putImageData(pixels,0,0);
  joints.push(t=>{
   const [degrees,dx=0,dy=0]=pose(t);
   c.save();c.translate(x+dx,y+dy);c.rotate(degrees*pi/180);c.translate(-x,-y);
   c.clip(cut);c.drawImage(original,0,0,W,H);c.restore();
  });
 }
 // Joint cuts follow the glove, strap, or shoe rather than bending it.
 const beat=t=>Math.pow(.5+.5*cos(t*2.9),6);
 switch(id){
 case 0:
  joint(649,268,'M640 267L617 301L538 277Q525 272 513 299Q496 336 513 341Q527 346 533 329Q554 347 558 315L617 335Q636 338 646 312L672 255L667 254Q660 260 640 264Z',t=>[2.1*sin(t*5.5)]);
  joint(568,99,'M570 88Q536 98 521 100C474 103 470 74 412 85C369 70 362 121 410 110C466 91 478 138 542 118L570 110Z',t=>[3.4*sin(t*4.4)]);
  break;
 case 2:
  joint(437,91,'M407 88Q405 69 415 60L431 56L443 80L465 82L471 96L446 121L425 119L401 110Z',t=>[9*sin(t*4),10*sin(t*1.7)+8*mx,6*cos(t*2)]);
  joint(619,103,'M610 104C610 73 562 111 520 94C459 63 510 5 572 17Q605 19 616 53C632 -9 755 -15 723 50Q709 90 648 91Q631 88 630 104Z',t=>[3.1*sin(3.8*t)]);
  break;
 case 3:
  joint(518,183,'M508 189C456 179 451 144 485 95C472 43 518 14 549 28Q566 32 562 59C584 80 546 92 528 92Q524 108 503 110Q480 151 529 168L524 189Z',t=>[3.1*sin(5*t)]);
  break;
 case 4:
  joint(569,211,'M574 201Q537 189 543 151C575 119 556 80 526 83C497 86 477 128 505 144Q508 156 519 160Q520 208 567 227L574 202Z',t=>[4.3*sin(4*t)]);
  break;
 case 5:
  joint(625,116,'M599 128L597 103L625 95L638 97L658 90L664 108L655 115L612 131Z',t=>[1.9*sin(t*2.7),0,-1.7*(1+sin(t*2.7))]);
  joint(798,44,'M735 49Q754 55 774 43L774 35L801 35Q840 18 843 6L862 7L857 35L819 59L834 72L805 75L798 60L776 71L738 74Z',t=>[2*sin(t*1.6),-9*sin(t*.7)+mx*10,3*sin(t*1.4)+my*3]);
  break;
 case 6:
  joint(523,198,'M515 192L528 163Q521 160 521 151Q512 129 529 127Q536 102 559 110Q577 111 563 151Q567 164 553 169L545 192L526 214Z',t=>[8.1*beat(t)-1.4]);
  joint(601,197,'M616 192L605 167Q610 163 611 155Q628 145 618 130Q614 106 586 109Q568 116 578 150Q570 164 582 169L586 190L600 214Z',t=>[-8.1*beat(t)+1.4]);
  break;
 case 7:
  joint(534,164,'M531 177Q454 184 462 103C448 66 468 42 498 42Q524 41 522 66Q539 100 492 103Q482 147 521 150Z',t=>[2.8*sin(t*3.5)]);
  break;
 case 8:
  joint(543,103,'M469 24L590 4L618 93L504 118Z',t=>[0,2.1*(1+sin(t*1.6)),4*(1+sin(t*1.6))]);
 }
 let phone,ratio,crop,top=0,time=0,frame=0,last=0,visible=true;
 const ink='#391043';
 const dot=(x,y,r,col,ry=r)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,r,ry,0,0,2*pi);c.fill()};
 function line(path,color,width){
  c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.stroke(new Path2D(path));
 }
 function star(x,y,r,col){
  c.save();c.translate(x,y);c.scale(r,r);c.fillStyle=col;
  c.fill(new Path2D('M0 -1Q.1 -.12 .86 0Q.1 .12 0 1Q-.1 .12 -.86 0Q-.1 -.12 0 -1'));c.restore()
 }
 function blink(t,x,y,gap,slope,color){
  const cycle=t%4.8;
  const shut=Math.max(0,1-Math.abs(cycle-1.6)/.13,1-Math.abs(cycle-1.91)/.09);
  if(!shut)return;
  for(let i=0;i<2;i++){
   const u=x+i*gap,v=y+i*slope;dot(u,v,9.3,color);
   dot(u,v,7.2,ink,Math.max(1.3,7*(1-shut*1.6)))
  }
 }
 function mouth(t){
  c.save();
  const g=c.createRadialGradient(685,188,32,685,188,39);
  g.addColorStop(0,'#fcb0de');g.addColorStop(1,'#fcb0de00');
  c.beginPath();c.roundRect(662,157,48,66,8);c.fillStyle=g;c.fill();
  const open=(.56+.25*sin(14*t)+.18*sin(22*t))*(sin(2*t)>.68?.1:1);
  c.beginPath();c.moveTo(668,160);c.quadraticCurveTo(684,171,707,166);
  c.bezierCurveTo(703,178+open*39,659,182+open*53,668,160);
  c.fillStyle=ink;c.fill();c.clip();dot(679,186+open*22,18,'#ff5e63',14);c.restore();
 }
 function effect(t){
  if(id===0){
   blink(t,730.4,135.6,33.6,10.6,'#ffbde7');
   for(let j=0;j<4;j++){
    const u=(t*1.7+j*.24)%1;
    c.globalAlpha=sin(pi*u);line('M'+(527-137*u)+' '+[129,162,243,278][j]+'h'+(12+35*u),'#fff7dd',1.8);
   }
   c.globalAlpha=1;
  }else if(id===1){
   blink(t,676.4,141.9,30.2,6,'#fcb0de');
   mouth(t);
   c.save();c.beginPath();c.roundRect(380,235,66,21,4);c.clip();c.fillStyle='#552047';c.fillRect(379,234,69,24);
   for(let j=0;j<21;j++){let v=2+15*Math.abs(sin(j*.7+t*6)*sin(t*3+j*.16));c.fillStyle='#ffde71';c.fillRect(382+j*3,245-v/2,1.9,v)}
   c.restore();
   for(let j=0;j<3;j++){const a=(t*.54+j/3)%1;
    c.globalAlpha=.6*sin(a*pi);dot(810+sin(a*8)*3,258-a*30,1+a*2,'#fff1c9',3)}
   c.globalAlpha=1
  }else if(id===2){
   for(let j=0;j<11;j++){
    const a=(t*1.15+j*.37)%1,x=697+(j%2?1:-1)*a*(22+8*j),y=408-(35+j%4*11)*4*a*(1-a);
    c.globalAlpha=sin(pi*a);dot(x,y,3.8,ink,5);dot(x,y,2.4,'#87efff',3.6)
   }
   c.globalAlpha=1;
  }else if(id===3){
   c.save();c.clip(new Path2D('M581 132L652 122Q643 179 586 155ZM664 121L732 115Q707 184 664 121'));
   const x=535+(t%2.1)*178;line('M'+x+' 173l52 -70','#fff9cd',7);c.restore();
   for(let k=0;k<6;k++){
    const u=(t*2.7+.17*k)%1;
    c.globalAlpha=sin(pi*u);line('M'+(534-u*225)+' '+(179+k*17)+'h'+(22+25*u),k%2?'#ffed3c':'#fffdda',1.6)
   }c.globalAlpha=1;
  }else if(id===4){
   c.fillStyle='#fff9bf';c.font='bold 21px monospace';c.textAlign='center';
   const seconds=820+Math.floor(t)%2700;
   c.fillText('01:'+String(Math.floor(seconds/60)%60).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0'),652,62);
  }else if(id===5){
   const u=t%3/3;dot(736,180,4+10*u,'rgba(255,87,104,'+(.65*(1-u))+')');dot(736,180,3,'#fffadb');
   for(let k=0;k<7;k++)star(192+k*29,317+(k*37)%85,4*(1+sin(t*3+k*4)),'#fffce7');
  }else if(id===6){
   star(571,124,18*Math.pow(beat(t),2),'#fffce5');
   for(let j=0;j<4;j++){
    const a=(t*.65+j*.25)%1;
    star(83+j*69,373-j*4+sin(t*3+j)*5,6*sin(pi*a),'#fff4ba')
   }
  }else if(id===7){
   for(const [x,y] of [[492,313],[529,348],[737,274],[774,238]]){
    const a=t*7;dot(x+5*cos(a),y+5*sin(a),1.9,'#fffee0')
   }
   for(const [x,y] of [[499,203],[544,40],[680,46],[749,177]])star(x,y,7+5*sin(t*4+x),'#fffcef');
  }else{
   blink(t,559.6,134.6,30,-6.8,'#ffb5eb');
   const f=Math.pow(.5+.5*sin(t*1.6),90);
   star(634,121,f*38,'#fffde1');star(608+sin(t*2)*8,174+cos(t*2)*7,5,'#fffde1')
  }
 }
 function particles(t){
  const palette=['#ffea70','#fffccc','#ff87b3','#9ff9dd'];
  for(let j=0;j<(id===4?33:15);j++){
   const depth=1+j%3;
   const a=(t*(.046+.019*depth)+j*.371)%1;
   let x=25+(j*131.249)%845+sin(a*6.28+j)*16+mx*5*depth;
   let y=444*a+(my*4+scroll*12)*depth;
   c.globalAlpha=.85*sin(pi*a);
   if([2,4,6].includes(id)){
    c.save();c.translate(x,y);c.rotate(a*8+j);
    c.fillStyle=id===4?palette[j%4]:'#ffbadc';c.strokeStyle=ink;c.lineWidth=.8;
    c.beginPath();c.ellipse(0,0,depth*1.9,depth*.96,0,0,pi*2);c.fill();c.stroke();c.restore();
   }else star(x,444-y,(1+depth)*(1+.7*sin(t*2+j)),j%2?'#fffbd9':'#ffe681');
  }c.globalAlpha=1
  // Nearby flecks pass the lens faster than the horizon.
  for(let j=0;j<6;j++){
   const x=(j*173+42)+mx*16+6*sin(t+j);
   const y=412+(j%3)*15-scroll*(65+j*7)+my*11+6*cos(t*.8+j);
   if([0,2,6].includes(id)){
    c.save();c.translate(x,y);c.rotate(.7*sin(t*1.3+j)-.6);
    c.fillStyle=j%2?'#ffadc8':'#ffdc62';c.lineWidth=1.5;c.strokeStyle=ink;
    const petal=new Path2D('M-8 1Q-1 -9 9 0Q0 8 -8 1Z');c.fill(petal);c.stroke(petal);c.restore();
   }else star(x,y,3.8+1.6*cos(j+t*2),'#fff2b0')
  }
 }
 let mx=0,my=0,tx=0,ty=0,scroll=0;
 function size(){
  const w=art.clientWidth,h=art.clientHeight;if(!w||!h)return;
  ratio=w/h;phone=ratio<1.6;crop=(W-H*ratio)*(id===6?.88:id?.94:1);
  const scale=Math.min(2,devicePixelRatio||1,1774/w);
  const full=scene.clientHeight;
  top=phone?(full-h)*H/h:0;
  c.canvas.width=Math.round(w*scale);c.canvas.height=Math.round(full*scale);
  c.canvas.style.height=full+'px';
  if(phone){
   const sw=sky.canvas.width=c.canvas.width,sh=sky.canvas.height=Math.round(top*scale*h/H)+1;
   // Continue the printed sky up to the title. Sample away from any
   // stars, type or props. Soften the join without fading the character.
   sky.drawImage(original,id===5?365:150,70,185,90,0,0,sw,sh);
   // The upper background uses only clear sky, never a stretched
   // row of pixels from branches, roofs or confetti at the frame edge.
   sky.save();sky.globalAlpha=.6;
   sky.drawImage(original,id===5?366:195,80,183,95,0,0,sw,sh);
   sky.restore();
   // Only blend sky pixels. Preserve objects that cross the horizon.
   join=layer(sw,Math.round(30*scale*h/H));
   const strip=join.canvas.height;
   join.drawImage(sky.canvas,0,sh-strip,sw,strip,0,0,sw,strip);
   if(!localFile){
    const src=layer(sw,strip);
    src.drawImage(original,crop*2,0,ratio*H*2,60,0,0,sw,strip);
    const dst=join.getImageData(0,0,sw,strip),fg=src.getImageData(0,0,sw,strip).data;
    const rgba=dst.data;
    for(let k=0;k<rgba.length;k+=4){
     const delta=Math.hypot(fg[k]-rgba[k],fg[k+1]-rgba[k+1],fg[k+2]-rgba[k+2]);
     rgba[k+3]=255*clamp((72-delta)/38)*(1-k/rgba.length)**2
    }
    join.putImageData(dst,0,0)
   }else join=null;
  }
  draw()
 }
 function draw(){
  const el=c.canvas,w=el.width,h=el.height;
  const z=paused?1:phone?1.004:1.021;
  const scale=h/(H+top);
  c.setTransform(scale,0,0,scale,0,scale*top);
  if(phone)c.drawImage(sky.canvas,0,-top,H*ratio,top+2);
  c.save();c.beginPath();c.rect(0,0,H*ratio,H);c.clip();
  c.save();c.translate(H*ratio/2,H/2);c.scale(z,z);
  c.translate(-H*ratio/2-crop+(paused?0:mx*(phone?1.5:6)),-H/2+(paused?0:(my*1.35+scroll*2.7)*(phone?.2:1)));
  if(paused)c.drawImage(original,0,0,W,H);
  else{
   c.drawImage(base.canvas,0,0,W,H);
   for(const move of joints)move(time);
   effect(time);particles(time)
  }
  c.restore();c.restore();
  if(phone){
   if(join)c.drawImage(join.canvas,0,0,H*ratio,30);
   finishSky(paused?0:time)
  }
 }
 function finishSky(t){
  c.save();c.translate(-crop,0);
  // Upper edges of the radio window, blossoms and rooftops continue
  // into the title rather than ending at the mobile crop.
  function cloud(x,y,size){
   c.save();c.translate(x,y);c.scale(size,size);
   const p=new Path2D('M-80 5Q-81 -14 -59 -13Q-52 -35 -26 -24C-11 -65 37 -61 41 -28Q72 -36 72 -9Q91 -9 88 8Q55 19 -9 15Q-69 15 -80 5Z');
   c.fillStyle='#ffbccd';c.strokeStyle=ink;c.lineWidth=3.5;c.fill(p);c.stroke(p);
   c.translate(0,-6);c.scale(1,.95);c.fillStyle='#fff3d4';c.fill(p);c.stroke(p);c.restore()
  }
  if(id===1){
   // Continuation of the studio's arched window.
   const arch='M534 2Q590 -49 878 -53L886 4Q735 18 534 2Z';
   c.save();c.fillStyle='#240780';c.fill(new Path2D(arch));
   line('M534 3Q590 -49 878 -53',ink,22);
   line('M534 3Q590 -49 878 -53','#f390dc',16);
   line('M534 3Q590 -49 878 -53','#ffe8d9',6);
   line('M711 3L751 -52',ink,18);line('M711 3L751 -52','#ffade9',11);
   line('M860 3L851 -52',ink,16);line('M860 3L851 -52','#ffade9',10);
   for(let j=0;j<13;j++)star(620+j*19,-6-(j*29)%31,1.5+j%3,'#fffada');
   c.restore()
  }else if(id===2){
   line('M892 -55Q862 -23 812 1','#422044',10);
   line('M892 -55Q862 -23 812 1','#ae5146',5);
   for(const [x,y,r] of [[864,-13,15],[827,-3,9],[846,-14,8],[884,-32,13],[792,-19,4]]){
    for(let j=0;j<5;j++){
     let a=t*.2+j*2*pi/5;
     const u=x+r*cos(a),v=y+r*sin(a);
     dot(u,v,r*.87,ink);dot(u,v,r*.87-1.6,'#ffbace')
    }
    dot(x,y,r*.54,ink);dot(x,y,r*.38,'#ffde5c')
   }
  }else if(id===6){
   c.fillStyle='#ffcb95';c.fill(new Path2D('M740 2L890 -63V3Z'));
   line('M746 3L889 -60',ink,17);
   line('M746 3L889 -60','#bf6588',11);
   line('M746 5L889 -58','#ffe9b7',3);
   for(let j=0;j<10;j++){dot(752+j*3,-j*1.5,7,ink);dot(752+j*3,-j*1.5,5,'#91bd47')}
  }
  else if(id===3){
   c.fillStyle='#fff500';c.fill(new Path2D('M480 5L527 -34L501 4Z'));
   cloud(879,-3,.72)
  }
  for(const [x,y,r] of [[.09,.7,7],[.89,.44,5],[.19,.15,4],[.81,.85,5]]){
   star(crop+x*ratio*H,-top*y,r*(1+.22*sin(t*3+x*6)),'#fffad4')
  }
  c.restore()
 }
 function run(now){
  frame=0;if(!visible||paused||document.hidden)return;
  if(now-last>=1000/32){
   time+=Math.min(.065,(now-last)/1000);last=now;
   const rect=art.getBoundingClientRect();
   scroll=clamp((scene.offsetTop-rect.top+(phone?scene.clientHeight-rect.height:0))/rect.height);
   mx+=(tx-mx)*.11;my+=(ty-my)*.11;
   scene.style.setProperty('--shift',Math.round(scroll*26+my*3)+'px');
   draw()
  }
  frame=requestAnimationFrame(run)
 }
 function update(){
  if(!frame&&visible&&!paused&&!document.hidden)frame=requestAnimationFrame(run)
 }
 scene.addEventListener('pointermove',e=>{
  if(e.pointerType==='touch')return;
  const r=scene.getBoundingClientRect();
  tx=2*(e.clientX-r.left)/r.width-1;ty=2*(e.clientY-r.top)/r.height-1
 });
 scene.addEventListener('pointerleave',()=>tx=ty=0);
 toggle.onclick=()=>{paused=!paused;try{localStorage.setItem('youth-motion',paused?'paused':'on')}catch{}sync();scene.style.removeProperty('--shift');draw();update()};
 reduce.onchange=e=>{if(e.matches){paused=true;sync();draw()}};
 const io=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;update()});
 io.observe(art);document.addEventListener('visibilitychange',update);
 new ResizeObserver(size).observe(scene);size();update();
}
})();
