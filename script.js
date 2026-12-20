const cols=110, rows=196, cell=5, A=rows/cols, LOOP=17, PI=Math.PI;
const view=document.getElementById('view'); view.width=cols*cell; view.height=rows*cell;
const g=view.getContext('2d');
const big=document.createElement('canvas'); big.width=cols*2; big.height=rows*2;
const c=big.getContext('2d');
const sm=document.createElement('canvas'); sm.width=cols; sm.height=rows;
const s=sm.getContext('2d',{willReadFrequently:true});
const cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)), ease=v=>v*v*(3-2*v);

// direction of a petal at azimuth a / elevation e, after tilting + rolling the flower
function rot3(a,e,tilt,roll){
  const x=Math.cos(a)*Math.cos(e), y=Math.sin(a)*Math.cos(e), z=Math.sin(e);
  const y2=y*Math.cos(tilt)-z*Math.sin(tilt), z2=y*Math.sin(tilt)+z*Math.cos(tilt);
  return[x*Math.cos(roll)-y2*Math.sin(roll), x*Math.sin(roll)+y2*Math.cos(roll), z2];
}

function lily(c,x,y,sz,tilt,roll,open,bud){
  if(open<.02) return;
  const N=8, P=[];
  const glow=c.createRadialGradient(x,y,0,x,y,sz*1.1);
  glow.addColorStop(0,'rgba(255,110,180,.05)'); glow.addColorStop(1,'rgba(255,110,180,0)');
  c.fillStyle=glow; c.fillRect(x-sz*1.2,y-sz*1.2,sz*2.4,sz*2.4);
  const e0=bud?1.1:.3-.15*open, rec=bud?-.47:.8*open, L=sz*(bud?open:.3+.7*open);
  for(let i=0;i<6;i++){
    const a=i*PI/3, W=sz*(bud?.17:.15+.06*(i%2));
    let px=x, py=y, pz=0; const pts=[[px,py]];
    for(let n=1;n<=N;n++){
      const d=rot3(a,e0-rec*Math.pow(n/N,bud?.6:2),tilt,roll);
      px+=d[0]*L/N; py+=d[1]*L/N; pz+=d[2]*L/N; pts.push([px,py]);
    }
    const sd=rot3(a+PI/2,0,tilt,roll), sl=Math.hypot(sd[0],sd[1])||1, k=Math.max(sl,.4)/sl;
    P.push({pts,sx:sd[0]*k,sy:sd[1]*k,W,z:pz});
  }
  P.sort((p,q)=>p.z-q.z);
  for(const p of P){
    const {pts,sx,sy,W}=p;
    const wd=n=>W*Math.pow(Math.sin(PI*Math.pow(n/N,.8)),.8);
    const Lf=pts.map((q,n)=>[q[0]+sx*wd(n),q[1]+sy*wd(n)]);
    const Rt=pts.map((q,n)=>[q[0]-sx*wd(n),q[1]-sy*wd(n)]);
    const gr=c.createLinearGradient(pts[0][0],pts[0][1],pts[N][0],pts[N][1]);
    if(bud){gr.addColorStop(0,'#a8cf80');gr.addColorStop(.3,'#e8a0b8');gr.addColorStop(1,'#c2468d');}
    else{gr.addColorStop(0,'#fff6ee');gr.addColorStop(.15,'#f9b3d3');gr.addColorStop(.5,'#e8408f');gr.addColorStop(1,'#b3126b');}
    const br=.72+.5*cl(.5+p.z/(L*1.6));
    [[Lf,.12],[Rt,-.12]].forEach(([E,dl])=>{
      c.beginPath(); c.moveTo(pts[0][0],pts[0][1]);
      for(const q of E) c.lineTo(q[0],q[1]);
      for(let n=N;n>=0;n--) c.lineTo(pts[n][0],pts[n][1]);
      c.closePath(); c.fillStyle=gr; c.fill();
      const b=br+dl;
      c.fillStyle=b>1?'rgba(255,255,255,'+(b-1)*.9+')':'rgba(35,0,30,'+(1-b)*.8+')'; c.fill();
    });
    c.beginPath(); c.moveTo(pts[0][0],pts[0][1]);
    for(const q of Lf) c.lineTo(q[0],q[1]);
    for(let n=N;n>=0;n--) c.lineTo(Rt[n][0],Rt[n][1]);
    c.strokeStyle='rgba(255,235,245,.9)'; c.lineWidth=sz*.02; c.stroke();
    c.beginPath(); c.moveTo(pts[0][0],pts[0][1]);
    for(const q of pts) c.lineTo(q[0],q[1]);
    c.strokeStyle='rgba(255,246,250,.5)'; c.lineWidth=sz*.012; c.stroke();
    if(!bud){
      c.fillStyle='rgba(120,0,60,.75)';
      for(let j=0;j<16;j++){
        const n=1+(j>>2), q=pts[n], o=(j%2?1:-1)*(.1+.12*(j%3))*wd(n);
        c.beginPath(); c.arc(q[0]+sx*o,q[1]+sy*o,sz*.014,0,7); c.fill();
      }
    }
  }
  if(!bud) for(let j=0;j<6;j++){
    const d=rot3(j*1.05+.3,1+.12*Math.sin(j*2),tilt,roll), l=sz*.6*open;
    const ex=x+d[0]*l, ey=y+d[1]*l;
    c.strokeStyle='#f6edc9'; c.lineWidth=sz*.018;
    c.beginPath(); c.moveTo(x,y); c.lineTo(ex,ey); c.stroke();
    c.fillStyle='#c25a1c'; c.beginPath(); c.ellipse(ex,ey,sz*.06,sz*.026,Math.atan2(d[1],d[0]),0,7); c.fill();
    c.fillStyle='#f08a2a'; c.beginPath(); c.arc(ex,ey,sz*.014,0,7); c.fill();
  }
}

const pals=[['#e6b0b4','#a8606b'],['#ebdcc0','#b09c6a'],['#d98d98','#8a3f4f'],['#cdb99b','#7d6a48']];
const roses=Array.from({length:40},(_,i)=>{const r=Math.sqrt((i+.5)/40),a=i*2.39996;
  return{x:.5+Math.cos(a)*r*.40,y:.66+Math.sin(a)*r*.33,r:.075+.02*Math.sin(i*3.1),p:pals[(i*7+3)%4],ph:i*1.7};}).sort((a,b)=>a.y-b.y);
const lilies=[[.52,.46,.18,.3,.3],[.30,.55,.16,.5,-.6],[.74,.58,.17,.4,.9],[.46,.70,.19,.3,-.2],
  [.64,.82,.13,.5,.5],[.27,.78,.12,.6,1.2],[.40,.36,.11,.6,-1],[.70,.38,.12,.5,.2]].sort((a,b)=>a[1]-b[1]);

function rose(c,x,y,r,col,ph){
  const gr=c.createRadialGradient(x-r*.3,y-r*.3,0,x,y,r);
  gr.addColorStop(0,col[0]); gr.addColorStop(1,col[1]);
  c.fillStyle=gr; c.beginPath(); c.arc(x,y,r,0,7); c.fill();
  c.strokeStyle='rgba(70,20,30,.4)'; c.lineWidth=r*.07; c.beginPath();
  for(let i=0;i<=60;i++){const a=ph+i*.33, rr=r*.95*i/60; i?c.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr*.9):c.moveTo(x,y);}
  c.stroke();
  c.strokeStyle='rgba(255,235,225,.35)'; c.lineWidth=r*.05; c.beginPath(); c.arc(x,y,r*.88,3.4,5); c.stroke();
}

function paper(c){
  const gr=c.createLinearGradient(.2,.8,.8,1.3);
  gr.addColorStop(0,'#f0b8c4'); gr.addColorStop(.5,'#d98a9d'); gr.addColorStop(1,'#b86a80');
  c.fillStyle=gr; c.beginPath(); c.moveTo(.12,.72); c.lineTo(.88,.72); c.lineTo(.56,1.38); c.lineTo(.44,1.38); c.closePath(); c.fill();
  for(let k=0;k<9;k++){
    const x=.12+k*.084;
    c.fillStyle=k%2?'rgba(255,255,255,.14)':'rgba(80,10,30,.2)';
    c.beginPath(); c.moveTo(x,.72); c.lineTo(x+.084,.72); c.lineTo(.5+(k-4)*.004+.012,1.38); c.lineTo(.5+(k-4)*.004-.012,1.38); c.closePath(); c.fill();
  }
  c.fillStyle='#e9a6b6'; c.beginPath(); c.moveTo(.44,1.38); c.lineTo(.56,1.38); c.lineTo(.63,1.55); c.lineTo(.5,1.59); c.lineTo(.37,1.55); c.closePath(); c.fill();
}

function bow(c){
  c.fillStyle='#f6efe9'; c.strokeStyle='rgba(170,130,130,.7)'; c.lineWidth=.003;
  c.fillRect(.43,1.35,.14,.035);
  for(const s of [-1,1]){
    c.save(); c.translate(.5,1.365); c.rotate(s*.5); c.beginPath(); c.ellipse(s*.07,0,.07,.03,0,0,7); c.fill(); c.stroke(); c.restore();
    c.beginPath(); c.moveTo(.5,1.37); c.lineTo(.5+s*.03,1.37); c.lineTo(.5+s*.09,1.47); c.lineTo(.5+s*.05,1.48); c.closePath(); c.fill(); c.stroke();
  }
}

function butterfly(c,x,y,sz,t){
  const f=Math.abs(Math.cos(t*9))*.85+.15;
  c.save(); c.translate(x,y); c.rotate(Math.sin(t*1.3)*.4);
  for(const s of [-1,1]){
    c.save(); c.scale(s*f,1);
    const gr=c.createLinearGradient(0,0,sz,-sz*.3); gr.addColorStop(0,'#1c5fd6'); gr.addColorStop(1,'#59b7ff');
    c.fillStyle=gr; c.beginPath(); c.moveTo(0,0);
    c.bezierCurveTo(sz*.5,-sz,sz*1.2,-sz*.7,sz*1.05,-sz*.1);
    c.bezierCurveTo(sz,sz*.4,sz*.5,sz*.7,0,sz*.1); c.fill();
    c.strokeStyle='#0a1a3a'; c.lineWidth=sz*.05; c.stroke();
    c.restore();
  }
  c.fillStyle='#0a1020'; c.fillRect(-sz*.04,-sz*.3,sz*.08,sz*.6);
  c.restore();
}

function dust(c,t){
  for(let i=0;i<500;i++){
    const h1=Math.abs(Math.sin(i*12.9898)*43758.5453)%1, h2=Math.abs(Math.sin(i*78.233)*12345.678)%1;
    const bt=h1*2.9, age=(t-bt)/1.4;
    if(age<0||age>1) continue;
    const x=.3+h2*.4-age*(.25+.4*h1), y=1.62-ease(cl((bt-.3)/2.8))*1.35+(h2-.5)*.1+(h1-.5)*age*.15;
    c.fillStyle=(i%7?'rgba(255,225,235,':'rgba(120,190,255,')+.8*(1-age)+')';
    c.fillRect(x,y,.008,.008);
  }
}

function scene(t){
  c.setTransform(big.width,0,0,big.width,0,0);
  c.fillStyle='#000'; c.fillRect(0,0,1,A);
  const k=ease(cl((t-6.5)/2))*(1-ease(cl((t-12)/2.4)));
  c.save();
  c.translate(.5,A/2); c.scale(1+2*k,1+2*k); c.rotate(Math.sin(t*.5)*.025*(1-k)); c.translate(-(.5-.04*k),-(.92-.22*k));
  c.save(); c.beginPath(); c.rect(-2,1.62-ease(cl((t-.3)/2.8))*1.35,5,5); c.clip();
  paper(c); bow(c);
  c.fillStyle='#1c0d10'; c.beginPath(); c.ellipse(.5,.66,.42,.36,0,0,7); c.fill();
  roses.forEach(r=>rose(c,r.x,r.y,r.r,r.p,r.ph));
  lilies.forEach(([x,y,sz,tilt,roll],i)=>lily(c,x,y,sz,tilt+Math.sin(t*.4+i)*.05,roll+Math.sin(t*.5+i)*.08,1,false));
  c.restore();
  dust(c,t);
  if(t>3) butterfly(c,.5+.38*Math.cos(t*.7),.3+.12*Math.sin(t*1.1),.06,t);
  c.restore();
  s.drawImage(big,0,0,cols,rows);
}

function gems(t){
  const d=s.getImageData(0,0,cols,rows).data;
  g.fillStyle='#000'; g.fillRect(0,0,view.width,view.height);
  const hi=new Path2D(), sh=new Path2D();
  for(let y=0;y<rows;y++) for(let x=0;x<cols;x++){
    const i=(y*cols+x)*4, L=.3*d[i]+.59*d[i+1]+.11*d[i+2];
    if(L<6) continue;
    const h=Math.abs(Math.sin(x*12.9898+y*78.233)*43758.5453)%1;
    const m=1+Math.max(0,Math.sin(t*2.2+h*40)-.985)*40*(L>90);
    g.fillStyle='rgb('+Math.min(255,d[i]*m|0)+','+Math.min(255,d[i+1]*m|0)+','+Math.min(255,d[i+2]*m|0)+')';
    g.fillRect(x*cell,y*cell,cell,cell);
    hi.rect(x*cell,y*cell,cell,1); sh.rect(x*cell,y*cell+cell-1,cell,1);
  }
  g.fillStyle='rgba(255,255,255,.1)'; g.fill(hi);
  g.fillStyle='rgba(0,0,0,.28)'; g.fill(sh);
}

let t0=performance.now();
document.addEventListener('click',()=>{t0=performance.now();});
function frame(now){
  const t=Math.max(0,now-t0)/1000%LOOP;
  scene(t); gems(t);
  const fade=t<.3?1-t/.3:t>LOOP-.8?(t-(LOOP-.8))/.8:0;
  if(fade>0){g.fillStyle='rgba(0,0,0,'+fade+')'; g.fillRect(0,0,view.width,view.height);}
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
