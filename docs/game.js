const W=300,H=100,G=88;
const SPRITES=[[0,0,32,43],[64,0,31,44],[128,0,49,40],[192,0,47,39],[0,64,50,33],[64,64,47,33],[128,64,48,30],[192,64,50,33],[0,128,47,31],[64,128,47,31],[128,128,47,28],[192,128,46,33],[0,192,32,42],[64,192,45,30],[128,192,47,28],[192,192,46,26]];
const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
export class LabradorPark {
  constructor(){this.x=55;this.home=55;this.face=1;this.state='idle';this.message='Ready to play!';this.time=0;this.age=0;this.fetches=0;this.ball=null;this.particles=[];}
  transition(state,message){this.state=state;this.time=0;this.message=message;}
  throwAt(x){
    const target=clamp(x,16,284),side=target>=this.x?1:-1;
    this.home=clamp(this.x,30,270);this.target=target;this.face=side;
    this.catchX=clamp(target-side*18,27,273);
    if(Math.abs(this.catchX-this.x)<10){this.catchX=clamp(this.x+side*12,27,273);this.target=clamp(this.catchX+side*18,16,284);}
    this.ball={start:clamp(this.home-16,3,297),x:clamp(this.home-16,3,297),y:79};
    this.transition('throw','Watch the ball!');
  }
  throwRandom(){const x=this.x<150?205+Math.random()*65:30+Math.random()*65;this.throwAt(x);}
  pet(){this.ball=null;this.transition('pet','Aww! He loves that.');for(let i=0;i<5;i++)this.particles.push({x:this.x+(i-2)*5,y:G-37,life:1.4+i*.12,max:1.4+i*.12,vx:(i-2)*5});}
  chew(){this.ball=null;this.transition('chew','Happy chewing!');}
  nap(){if(this.state==='sleep'){this.transition('idle','Wide awake again!');}else{this.ball=null;this.transition('sleep','Sweet dreams…');}}
  moveTo(target,dt,speed){let distance=target-this.x;if(Math.abs(distance)<.9){this.x=target;return true;}this.face=distance>0?1:-1;this.x+=Math.sign(distance)*Math.min(Math.abs(distance),speed*dt);return this.x===target;}
  update(dt){
    this.time+=dt;this.age+=dt;for(const p of this.particles){p.life-=dt;p.y-=dt*13;p.x+=p.vx*dt;}this.particles=this.particles.filter(p=>p.life>0);
    if(this.state==='throw'){
      const p=clamp(this.time/1.1,0,1);this.ball.x=this.ball.start+(this.target-this.ball.start)*p;this.ball.y=79+5*p-37*4*p*(1-p);
      if(this.time>.33)this.moveTo(this.catchX,dt,45);
      if(p>=1){this.ball.x=this.target;this.ball.y=84;this.transition('chase','Go, go, go!');}
    }else if(this.state==='chase'){
      if(this.moveTo(this.catchX,dt,70)){this.face=this.target>=this.x?1:-1;this.ball=null;this.transition('pick','Got it!');}
    }else if(this.state==='pick'&&this.time>.6){this.transition('return','Bringing it back!');}
    else if(this.state==='return'){
      if(this.moveTo(this.home,dt,70)){this.fetches++;this.transition('offer','Here you go!');}
    }else if(this.state==='offer'&&this.time>2.2){this.ball={x:clamp(this.x+18,5,295),y:84};this.transition('idle','Throw it again!');}
    else if(this.state==='pet'&&this.time>2.6){this.transition('idle','Ready to play!');}
    else if(this.state==='chew'&&this.time>5.5){this.transition('idle','That was fun!');}
  }
  pose(){
    let idx=0,lift=0,face=this.face;
    if(this.state==='idle'){idx=Math.floor(this.time/1.8)%2;face=1;}
    else if(this.state==='throw'&&this.time<=.33){idx=2+Math.floor(this.time*9)%2;}
    else if(this.state==='throw'||this.state==='chase'){const p=Math.floor(this.age*9)%4;idx=[4,5,6,7][p];lift=[1,0,4,0][p];}
    else if(this.state==='pick'){idx=8;}
    else if(this.state==='return'){const p=Math.floor(this.age*9)%3;idx=[9,10,11][p];lift=[2,4,0][p];}
    else if(this.state==='offer'){idx=12;face=1;}
    else if(this.state==='pet'){idx=Math.floor(this.time*4)%2;face=1;}
    else if(this.state==='chew'){idx=13+Math.floor(this.time*4)%2;face=1;}
    else if(this.state==='sleep'){idx=15;face=1;}
    return {idx,face,lift};
  }
  hitDog(x,y){const {idx,lift}=this.pose(),[, ,w,h]=SPRITES[idx];return x>=this.x-w/2-5&&x<=this.x+w/2+5&&y>=G-h-lift-5&&y<=G+4;}
}
function ball(ctx,x,y){ctx.fillStyle='#774449';ctx.beginPath();ctx.arc(x,y,4.3,0,Math.PI*2);ctx.fill();ctx.fillStyle='#e99da9';ctx.beginPath();ctx.arc(x,y,3.7,0,Math.PI*2);ctx.fill();ctx.fillStyle='#ffe2db';ctx.fillRect(Math.round(x-2),Math.round(y-2),2,1);}
function heart(ctx,x,y){x=Math.round(x);y=Math.round(y);ctx.fillStyle='#d26080';ctx.fillRect(x-3,y-3,2,2);ctx.fillRect(x+1,y-3,2,2);ctx.fillRect(x-3,y-1,6,2);ctx.fillRect(x-2,y+1,4,1);ctx.fillRect(x-1,y+2,2,1);}
function draw(ctx,game,park,atlas){
  ctx.clearRect(0,0,W,H);ctx.drawImage(park,0,0,W,H);const {idx,lift,face}=game.pose();const [sx,sy,sw,sh]=SPRITES[idx];
  ctx.fillStyle=lift?'#456c2b35':'#456c2b66';ctx.beginPath();ctx.ellipse(game.x,G,sw*.43,3,0,0,Math.PI*2);ctx.fill();
  ctx.save();ctx.translate(Math.round(game.x),G-lift);ctx.scale(face,1);ctx.drawImage(atlas,sx,sy,sw,sh,-Math.round(sw/2),-sh,sw,sh);ctx.restore();
  if(game.ball)ball(ctx,game.ball.x,game.ball.y);
  for(const p of game.particles){ctx.globalAlpha=Math.min(1,p.life/.4);heart(ctx,p.x,p.y);}ctx.globalAlpha=1;
  if(game.state==='sleep')for(let k=0;k<3;k++){let a=(game.time*.72+k/3)%1,x=Math.round(game.x+18+a*12),y=Math.round(58-a*18);ctx.strokeStyle='#325f73';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+4,y);ctx.lineTo(x,y+4);ctx.lineTo(x+4,y+4);ctx.stroke();}
}
async function start(){
 const canvas=document.getElementById('park'),ctx=canvas.getContext('2d');const scene=document.getElementById('scene'),status=document.getElementById('status'),score=document.getElementById('fetches'),sleepLabel=document.getElementById('sleep-label'); const game=new LabradorPark();
 const load=(src)=>new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=()=>reject(new Error('Could not load '+src));img.src=src;});
 let park,atlas;try{[park,atlas]=await Promise.all([load('park.png'),load('pup.png')]);}catch(e){status.textContent='The park could not load. Refresh to try again.';return;}
 ctx.scale(2,2);ctx.imageSmoothingEnabled=false;
 document.getElementById('throw').addEventListener('click',()=>game.throwRandom());document.getElementById('pet').addEventListener('click',()=>game.pet());document.getElementById('chew').addEventListener('click',()=>game.chew());document.getElementById('sleep').addEventListener('click',()=>game.nap());
 scene.addEventListener('pointerup',e=>{const r=canvas.getBoundingClientRect();const x=(e.clientX-r.left)/r.width*W,y=(e.clientY-r.top)/r.height*H;if(game.hitDog(x,y))game.pet();else game.throwAt(x);});
 scene.addEventListener('keydown',e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();game.throwRandom();}});
 let prev=performance.now(),lastMessage='',lastCount=-1,lastSleeping=null;
 function frame(now){let elapsed=Math.min(1,Math.max(0,(now-prev)/1000));prev=now;while(elapsed>0){const dt=Math.min(.05,elapsed);game.update(dt);elapsed-=dt;}draw(ctx,game,park,atlas);if(game.message!==lastMessage){lastMessage=game.message;status.textContent=lastMessage;}if(lastCount!==game.fetches){lastCount=game.fetches;score.textContent=lastCount;}const sleeping=game.state==='sleep';if(sleeping!==lastSleeping){lastSleeping=sleeping;sleepLabel.textContent=sleeping?'Wake up':'Nap';}requestAnimationFrame(frame);}
 requestAnimationFrame(frame);
}
if(typeof document!=='undefined')start();
