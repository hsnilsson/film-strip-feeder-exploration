import { film, roller, pile, tray, gear } from './shared.js';
import { sheetOnPath } from './sheet-path.js';

function camTrack(g,x,y,z,width,rotation,phase,rise) {
  const radius=(a)=>.70+rise*Math.max(0,Math.cos((a+phase)*Math.PI/180));
  const edge=(x,a)=>[x,y+radius(a)*Math.cos((a+rotation)*Math.PI/180),
    z+radius(a)*Math.sin((a+rotation)*Math.PI/180)];
  const left=x-width/2, right=x+width/2;
  for(let i=0;i<36;i++) {
    const a=10*i, b=a+10;
    g.face('steel',[[left,y,z],edge(left,a),edge(left,b)],false);
    g.face('steel',[[right,y,z],edge(right,a),edge(right,b)],false);
    g.face('moving',[edge(left,a),edge(right,a),edge(right,b),edge(left,b)],false);
  }
}

export function drawCammedPin(g,state,pose) {
  const bowed=state==='bow', touch=state==='touch';
  tray(g,{y:-.63,length:6.40,wall:.74});
  const stock=pile(g,{y:-.69,length:6.19,height:.64,part:'film'});
  const pinZ=stock+(pose.pin ?? (touch||bowed?0:.45));
  const pinY=pose.y ?? (bowed?.91:1.55);
  const bend=pose.arch ?? (bowed?1:0);
  const guide=pose.guide ?? (bowed?0:46);
  const rotation=pose.turn ?? (bowed?121:touch?55:0);
  const carrier=pose.carrier ?? (touch||bowed?12:0);
  const shaftY=2.31, shaftZ=2.60;
  const commonY=1.10, commonZ=2.36;
  const guideY=1.62, guideZ=3.30;

  for(const x of [-2.57,2.57]) {
    g.box('support',x,.55,.24,.17,4.87,.238);
    g.sweep('support',[x,2.59,.41],[x,1.76,3.54],.274,.20);
  }
  roller(g,'steel',shaftY,shaftZ,.106,5.25);
  const rad=carrier*Math.PI/180;
  const camY=shaftY+(commonY-shaftY)*Math.cos(rad)-(commonZ-shaftZ)*Math.sin(rad);
  const camZ=shaftZ+(commonY-shaftY)*Math.sin(rad)+(commonZ-shaftZ)*Math.cos(rad);
  g.around('x',[0,shaftY,shaftZ],carrier,()=>{
    g.track('support',[[0,shaftY,shaftZ],[0,2.02,2.26],[0,1.77,1.72]],4.29,.140);
    roller(g,'steel',commonY,commonZ,.117,4.76);
    roller(g,'support',commonY,commonZ,.635,3.64);
    for (const x of [-1.23,.02,1.27]) roller(g,'drive',commonY,commonZ,.766,.539,x);
    g.around('x',[0,commonY,commonZ],rotation,()=>gear(g,-2.14,commonY,commonZ,.78,.128));
    for(const [x,p,d] of [[-1.96,12,.139],[-1.81,91,.091],[-1.68,211,.129]])
      camTrack(g,x,commonY,commonZ,.102,rotation,p,d);
  });
  for(const x of [-2.26,2.26]) {
    // The carrier cheeks turn with the cam shaft but the guide’s hinge stays on the frame.
    g.sweep('moving',[x,shaftY,shaftZ],[x,camY,camZ],.241,.207);
  }
  roller(g,'steel',camY,camZ-.83,.103,.25,-1.80);
  gear(g,-2.19,shaftY,shaftZ,.47,.153);

  const bell=[1.54,1.85,1.85+.015*carrier];
  const follower=[-1.95,camY+.807,camZ+.10];
  g.track('moving',[follower,[-1.81,1.87,bell[2]],bell,[1.54,pinY-.15,pinZ+.36]],.155,.109);
  g.cylinder('steel',[1.54,pinY,pinZ],[1.54,pinY-.16,pinZ+.37],.055,0,14);
  roller(g,'steel',follower[1],follower[2],.109,.158,follower[0]);
  g.spring('spring',[-1.86,1.72,bell[2]],[-1.86,2.12,2.49],.076,.023,4);

  roller(g,'steel',guideY,guideZ,.10,5.16);
  g.around('x',[0,guideY,guideZ],guide,()=>{
    for(const x of [-2.12,2.12]) {
      g.track('moving',[[x,guideY,guideZ],[x,2.45,2.93],[x,2.48,1.52],[x,1.77,1.34]],.15,.156);
    }
    for(const s of [-1,1]) g.face('moving',[[0,.82,1.195],[s*2.08,1.15,1.205],
      [s*2.08,2.48,1.485],[0,2.48,1.485]]);
    roller(g,'steel',2.24,1.511,.129,4.48);
    roller(g,'moving',1.31,1.386,.207,4.36);
    roller(g,'steel',camY+.74,camZ-.34,.118,.15,-1.68);
  });
  g.spring('spring',[-2.25,2.29,1.95],[-2.45,2.44,2.62],.071,.027,4);

  if(pose.feed>0) {
    const route=[[-3.72,stock],[-.18,stock],[.91,1.203],[1.31,1.617],[1.84,1.60],
      [2.26,1.63],[3.56,1.64],[5.29,1.64]];
    sheetOnPath(g,route,5.36+pose.feed,6.12,4.48);
  } else {
    film(g,[[-3.75,stock],[-1.31,stock],[-.54,stock+bend*.24],[.14,stock+bend*.59],
      [.56,stock+bend*.48],[pinY,stock],[2.38-bend*.38,stock+bend*.062]],4.48);
  }
}
