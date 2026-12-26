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
 // Each painted piece has a clean background and a fixed occlusion line.
 // The moving piece is only ever rotated or translated as a whole.
 const beat=t=>Math.pow(.5+.5*cos(t*2.9),6);
 // Estimate the sky behind each prop from the adjoining unpainted
 // margin. Preserve fine grain and copy only the non-sky pixels.
 function separate(d,left,top,right,bottom,cutoff){
  const shape=new Path2D(d);
  if(localFile)return null;
  const w=(right-left)*2,h=(bottom-top)*2;
  const sprite=layer(w,h);
  sprite.scale(2,2);sprite.translate(-left,-top);sprite.clip(shape);
  sprite.drawImage(original,0,0,W,H);
  const fg=sprite.getImageData(0,0,w,h),bg=base.getImageData(left*2,top*2,w,h);
  // Palette ramps are measured on both sides of each illustration.
  for(let y=0;y<h;y++){
   for(let x=0;x<w;x++){
    const n=(y*w+x)*4;if(!fg.data[n+3])continue;
    const v=y/h;
    let skyColor;
    switch(id){
     case 3: skyColor=[54+6*v,16+3*v,186+15*v];break;
     case 4: skyColor=[252,103+14*v,91-7*v];break;
     case 5: skyColor=[49,170,251];break;
     case 6: skyColor=[254,162+6*v,186+5*v];break;
     case 7: skyColor=[95,38,243];break;
    }
    const dist=Math.hypot(skyColor[0]-fg.data[n],skyColor[1]-fg.data[n+1],skyColor[2]-fg.data[n+2]);
    // Cover compression halos in the sky independently of the sprite alpha.
    const a=clamp((dist-cutoff)/(id===6?32:65));
    const erase=clamp((dist-6)/18);
    const grain=(Math.sin(x*217+y*83)*8342.1%1)*5;
    for(let j=0;j<3;j++)bg.data[n+j]+=(skyColor[j]+grain-bg.data[n+j])*erase;
    fg.data[n+3]*=a
   }
  }
  base.putImageData(bg,left*2,top*2);
  sprite.putImageData(fg,0,0);
  return {shape,sprite,left,top,w,h};
 }
 function plate(d,colors,top,bottom){
  const shape=new Path2D(d);
  base.save();base.clip(shape);
  const g=base.createLinearGradient(0,top,0,bottom);
  colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));
  base.fillStyle=g;base.fillRect(0,0,W,H);base.restore();
  return {shape}
 }
 function piece(shape,x,y,pose,occlusion){
  if(!shape)return;
  const clip=occlusion&&new Path2D(occlusion);
  joints.push(t=>{
   const [degrees,dx=0,dy=0]=pose(t);
   c.save();if(clip)c.clip(clip);
   c.translate(x+dx,y+dy);c.rotate(degrees*pi/180);c.translate(-x,-y);
   if(shape.sprite)c.drawImage(shape.sprite.canvas,shape.left,shape.top,shape.w/2,shape.h/2);
   else{c.clip(shape.shape);c.drawImage(original,0,0,W,H)}
   c.restore();
  });
 }
 function move(d,colors,top,bottom,x,y,pose,clip){
  piece(plate(d,colors,top,bottom),x,y,pose,clip)
 }
 function anchor(x,y,w,h){
  base.save();base.beginPath();base.rect(x,y,w,h);base.clip();
  base.drawImage(original,0,0,W,H);base.restore()
 }
 // Each cuff covers the end of its sleeve. Cut through the ink at the
 // joint, then extend the stationary sleeve underneath the rotating glove.
 function glove(bounds,outline,arm,seam,x,y,angle){
  const hand=separate(outline,...bounds);
  base.save();
  base.clip(new Path2D(arm));
  base.drawImage(original,0,0,W,H);
  base.restore();
  base.strokeStyle='#34093c';base.lineCap='round';
  base.lineWidth=id===3?4.2:3.2;
  base.stroke(new Path2D(seam));
  piece(hand,x,y,t=>[angle(t)])
 }
 if(!localFile)switch(id){
 case 0:
  move('M570 88Q534 96 521 99C474 103 470 74 412 84C369 70 362 121 410 112C466 92 478 138 542 119L569 108Q567 101 570 88Z',['#5731ec','#5831ee'],75,118,568,99,t=>[2.8*sin(t*4.4)]);
  anchor(565,88,9,24);
  break;
 case 2:
  move('M398 70L420 52L451 62L473 79L470 116L419 125L400 111Z',['#4afacc','#4dfaca'],52,125,437,91,t=>[9*sin(t*4),10*sin(t*1.7)+8*mx,6*cos(t*2)]);
  move('M609 102C610 78 568 111 519 96C453 60 510 3 572 14Q605 16 616 51C635 -12 761 -14 724 53Q709 91 648 93Q631 88 630 102Z',['#47facb','#50facd'],10,103,619,102,t=>[1.9*sin(3.2*t)]);
  anchor(606,99,26,6);
  break;
 case 3:
  glove([478,16,571,115,34],'M486 95Q478 85 486 80C469 31 547 -8 564 39L564 58Q581 95 528 99L519 113L507 107Q493 103 486 95Z',
   'M483 98Q494 104 508 104L502 121H466Z','M486 96Q493 104 507 106',496,101,t=>4*sin(4*t));
  break;
 case 4:
  glove([488,81,561,164,45],'M540 146L540 157L552 147L552 135Q574 91 550 95Q543 73 512 87L496 104Q479 131 506 145L509 163L524 162L524 153Q531 146 540 146Z',
   'M521 153Q528 145 542 144L542 153L548 170H520Z','M523 154Q529 145 540 145',531,151,t=>5*sin(3.6*t));
  break;
 case 5:
  piece(separate('M736 49L776 43L774 35L802 31L847 4L865 8L859 42L830 52L836 72L805 76L799 65L774 74L736 74Z',732,2,866,78,28),798,44,t=>[2*sin(t*1.6),-10*sin(t*.7)+mx*10,3*sin(t*1.4)+my*3]);
  break;
 case 6:
  glove([516,106,570,171,26],'M535 162Q542 160 551 166L553 170L562 171L567 112Q549 101 536 111L527 126Q507 139 527 152L529 163L535 163Z',
   'M534 158Q544 157 552 163L552 171L550 176L529 174Z','M535 160Q542 158 552 164',544,162,t=>12*beat(t)-.5);
  glove([572,106,624,171,26],'M584 167Q592 160 601 162L601 163L605 165L610 153Q630 141 615 126L607 111L586 108Q566 114 575 153L576 170L584 170Z',
   'M583 164Q592 156 602 159L605 176H582Z','M585 168L585 165Q592 159 600 160',592,162,t=>-12*beat(t)+.5);
  break;
 case 7:
  glove([451,38,528,117,38],'M466 105L456 108Q444 60 482 46Q515 30 524 65Q539 93 502 104L494 115L486 113L486 110Q474 110 466 105Z',
   'M465 106Q475 109 488 108L487 119H462Z','M465 105Q476 110 487 109',476,108,t=>5*sin(3.5*t));
  break;
 case 8:{
  // Local coordinates from the printed photo, in the unzoomed 887 × 444 frame.
  // Clip inside the ink and redraw its edge, so no sky or hardware travels with it.
  const paper=new Path2D('M505 119 Q489 75 475 36 Q473 30 481 27 Q530 15 582 9.5 Q589 8.5 591 15 Q608 59 615 96 Z');
  const slot=new Path2D('M499.8 113.8 Q551 102 620.5 91.4');
  const housing=new Path2D('M497 99 L618 75 L619 87 L620 93 L504 121 Z');
  // Continue the paper grain through the entire strip of sky, including
  // the top left corner that is exposed when the print retracts.
  const air=base.getImageData(896,0,374,222);
  for(let y=0;y<222;y++)for(let x=0;x<374;x++){
   const k=(y*374+x)*4;
   const mix=clamp(Math.min(x,373-x)/24);
   const grain=8*(Math.random()-.5);
   const tone=[158+.041*x+.128*y,95+.034*x+.101*y,249];
   for(let j=0;j<3;j++)air.data[k+j]+=(tone[j]+grain-air.data[k+j])*mix
  }
  base.save();
  base.clip(new Path2D('M448 0H635V70L618 76L501 99L448 95Z'));
  const skyPatch=layer(374,222);
  skyPatch.putImageData(air,0,0);
  base.drawImage(skyPatch.canvas,448,0,187,111);
  base.restore();
  base.save();
  base.clip(housing);
  base.fillStyle='#ffb9f4';base.fillRect(480,80,160,50);
  base.lineCap='round';base.strokeStyle='#411040';base.lineWidth=4;
  base.stroke(new Path2D('M488 106Q493 103 503 101.5L611 81.7Q624 81 634 89'));
  base.strokeStyle='#ffb9f4';base.lineWidth=8;base.stroke(slot);
  base.strokeStyle='#3c0d3d';base.lineWidth=5;base.stroke(slot);
  base.restore();
  joints.push(t=>{
   const phase=t%6;
   const ease=u=>u*u*(3-2*u);
   const v=ease(clamp((phase-1)/1.3))-ease(clamp((phase-3.1)/.82));
   c.save();
   c.clip(new Path2D('M450 0H640V87L620 92L507 116.8L495 114H450Z'));
   c.translate(12*v,37*v);
   c.save();c.clip(paper);c.drawImage(original,0,0,W,H);c.restore();
   c.lineJoin='round';c.lineWidth=4.2;c.strokeStyle='#3c0b3e';c.stroke(paper);
   c.restore();
   // This front edge is fixed to the camera, drawn last over the photo.
   c.save();c.strokeStyle='#380c3d';c.lineWidth=4.5;c.lineCap='round';
   c.stroke(new Path2D('M500 114Q503 117 507 116.8L620 92'));
   c.restore();
  });
  break;
 }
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
 // Borrow the neighbouring paper texture while eyelids cover the eyes.
 function eyelid(x,y,rx,ry,offset,closed){
  c.save();
  c.beginPath();c.ellipse(x,y,rx+1.4,ry+1.4,0,0,2*pi);c.clip();
  c.drawImage(original,offset,0,W,H);
  c.restore();
  dot(x,y,rx,ink,Math.max(1.2,ry*(1-closed)))
 }
 function blink(t,x,y,gap,slope){
  const cycle=t%4.8;
  const shut=Math.max(0,1-Math.abs(cycle-1.6)/.13,1-Math.abs(cycle-1.91)/.09);
  if(!shut)return;
  for(let i=0;i<2;i++){
   eyelid(x+i*gap,y+i*slope,7.2,7.2,i?-17:18,shut*1.45)
  }
 }
 function studioFace(t){
  const closed=clamp(1-Math.abs(t%4.8-1.6)/.13);
  if(closed){
   for(const [x,y,rx,ry] of [[550,155,5.9,8.2],[578.4,156.5,6.1,8.6]]){
    eyelid(x,y,rx,ry,x<560?-14:14,closed);
   }
  }
  // Anchor the corners and move only the lower lip and tongue.
  const phrase=clamp(2.4*sin(t*1.6));
  if(!phrase)return;
  c.save();
  c.save();
  c.beginPath();c.moveTo(544,174);c.lineTo(583,175);
  c.bezierCurveTo(580,203,545,202,544,174);c.clip();c.drawImage(original,-15,63,W,H);c.restore();
  const depth=15+phrase*(-3+3.8*sin(t*12)+2*sin(t*18));
  c.lineCap='round';c.beginPath();c.moveTo(547.3,178);
  c.quadraticCurveTo(563,184,580,178.7);
  c.bezierCurveTo(576,178+depth*1.32,553,178+depth*1.32,547.3,178);
  c.closePath();c.lineWidth=2.6;c.lineJoin='round';c.strokeStyle=ink;c.stroke();c.fillStyle=ink;c.fill();c.clip();
  dot(564,179+depth,11,'#fa395b',depth*.61);c.restore();
 }
 function effect(t){
  if(id===0){
   blink(t,730.4,135.6,33.6,10.6);
   for(let j=0;j<4;j++){
    const u=(t*1.7+j*.24)%1;
    c.globalAlpha=sin(pi*u);line('M'+(527-137*u)+' '+[129,162,243,278][j]+'h'+(12+35*u),'#fff7dd',1.8);
   }
   c.globalAlpha=1;
  }else if(id===1){
   studioFace(t);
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
   star(571,124,10*Math.pow(beat(t),2),'#fffce5');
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
   blink(t,559.6,134.6,30,-6.8);
   const f=Math.exp(-(((t%6)-3.01)**2)/.009);
   star(634,121,f*21,'#fffde1');star(608+sin(t*2)*8,174+cos(t*2)*7,5,'#fffde1')
  }
 }
 function particles(t){
  const palette=['#ffea70','#fffccc','#ff87b3','#9ff9dd'];
  for(let j=0;j<(id===4?33:15);j++){
   const depth=1+j%3;
   const a=(t*(.046+.019*depth)+j*.371)%1;
   let x=25+(j*131.249)%845+sin(a*6.28+j)*16+mx*5*depth;
   const petal=id===2||id===4||id===6;
   const y=(petal?a:1-a)*444+(my*4+scroll*12)*depth;
   // Fade before reaching faces or the path of a raised fist.
   const edge=Math.max(445-x,x-780,22-y,y-350);
   if(edge<=0)continue;
   c.globalAlpha=.65*sin(pi*a)*clamp(edge/26);
   if(petal){
    c.save();c.translate(x,y);c.rotate(a*8+j);
    c.fillStyle=id===4?palette[j%4]:'#ffbadc';c.strokeStyle=ink;c.lineWidth=.8;
    c.beginPath();c.ellipse(0,0,depth*1.9,depth*.96,0,0,pi*2);c.fill();c.stroke();c.restore();
   }else star(x,y,(1+depth)*(1+.7*sin(t*2+j)),j%2?'#fffbd9':'#ffe681');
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
    // A sky overlay based on the still image must not cover an object
    // entering the top strip. Fade it out before the moving silhouette.
    const motionBand={2:[477,738],3:[481,566],5:[710,887],8:[465,628]}[id];
    const rgba=dst.data;
    for(let k=0;k<rgba.length;k+=4){
     const delta=Math.hypot(fg[k]-rgba[k],fg[k+1]-rgba[k+1],fg[k+2]-rgba[k+2]);
     let fade=k/rgba.length;
     if(motionBand){
      const x=crop+(k/4%sw)*ratio*H/sw;
      const weight=clamp(1-Math.max(motionBand[0]-x,x-motionBand[1])/15);
      fade=clamp(fade*(1+9*weight))
     }
     rgba[k+3]=255*clamp((72-delta)/38)*(1-fade)**2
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
