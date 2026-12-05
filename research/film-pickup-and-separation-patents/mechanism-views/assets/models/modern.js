import { f, record, sheet, roller, shaft, end, side, iso, plan, detail, pile, tray, film, gear, belt, jet } from './shared.js';
import { sheetOnPath } from './sheet-path.js';

const canonSection = [-86,18,1];

function edgeRetard(g,y,force,phase) {
  const camY=y+.47, camZ=.329;
  roller(g,'steel',camY,camZ,.087,4.63);
  for(const x of [-1.46,1.46]) {
    g.around('x',[x,camY,camZ],23,()=>{
      const lower=.662+force*.074, upper=lower+.507, r=.222;
      for (const s of [-1,1]) {
        g.box('support',x+s*.278,camY,.17,.082,.513,.713);
        g.box('moving',x+s*.196,camY,lower-.14,.063,.52,.953);
      }
      for (const h of [lower,upper]) {
        roller(g,'steel',camY,h,.207,.421,x);
        roller(g,'support',camY,h,.074,.579,x);
      }
      const topArc=g.arc([x,camY,upper],r,0,180,18);
      const bottomArc=g.arc([x,camY,lower],r,180,360,18);
      g.ribbon('dark',[...topArc,...bottomArc,topArc[0]],.423);
      for(const h of [.07,.239,.417]) {
        const zz=lower+(h+phase)%(.49);
        g.sweep('steel',[x-.16,camY-r-.003,zz],[x+.16,camY-r-.003,zz],.018,.015);
      }
      const follower=camZ+.081+force*.178;
      roller(g,'moving',camY,follower,.088,.248,x);
      g.spring('spring',[x,camY,follower+.087],[x,camY,lower-.079],.105,.032,5);
      const offset=.07*force;
      g.around('x',[x,camY,camZ],force*67,()=>roller(g,'drive',camY,camZ+offset,.115,.213,x));
      roller(g,'drive',camY,lower,.095,.105,x+.34);
      roller(g,'drive',camY,camZ,.108,.099,x+.34);
      g.ribbon('spring',[[x+.34,camY-.108,camZ],[x+.34,camY-.095,lower],
        [x+.34,camY+.095,lower],[x+.34,camY+.108,camZ],[x+.34,camY-.108,camZ]],.048);
    });
  }
}

const airPositions=[-1.82,-.91,.91,1.82];

function shieldedPorts(g,y,z,open,visible) {
  const across=-.26*(1-open);
  const bridge=(from,to,dy)=>g.box('moving',(from+to)/2+across,y+dy,z+.078,to-from,.173,.051);
  let start=-2.24;
  for(const x of airPositions) {
    bridge(start,x-.132,0);
    start=x+.132;
    g.cylinder('steel',[x,y+.034,z-.103],[x,y-.081,z+.046],.106,.066,14);
    if(visible&&open>.03) jet(g,[x,y-.12,z+.047],[x,y-.12-.76*open,z+.063+.038*open],.079);
  }
  bridge(start,2.24,0);
  for(const d of [-.151,.151]) g.box('moving',across,y+d,z+.078,4.49,.125,.051);
  g.box('support',2.55,y,z+.035,.437,.472,.282);
  g.cylinder('steel',[2.26+across,y,z+.094],[2.49,y,z+.094],.053,0,14);
}

function blowingGuides(g,nipY,nipZ,first,next,{covered,old}) {
  const front=1.08, rear=2.37;
  for (const x of [-2.32,2.32]) {
    const duct=[[x,1.08,nipZ-.14],[x,1.29,nipZ-.48],[x,1.83,nipZ-.78],
      [x,2.62,nipZ-.87],[x,2.98,nipZ-.66],[x,3.10,nipZ-.34],[x,2.77,nipZ-.13]];
    g.track('support',duct,.213,.143);
    g.track('air',duct.map(([x,y,z])=>[x*.87,y,z+.088]),.117,.088);
  }
  g.box('support',0,2.30,nipZ-.91,4.78,1.18,.164);
  g.box('support',0,2.71,nipZ-.76,4.78,.53,.124);
  g.cylinder('steel',[1.61,2.38,nipZ-.614],[2.41,2.38,nipZ-.614],.310,.161,24);
  g.cylinder('drive',[2.41,2.38,nipZ-.614],[2.75,2.38,nipZ-.614],.217);
  for(const x of [-1.45,1.45]) {
    g.sweep('support',[x,.55,nipZ-.082],[x,.87,nipZ-.063],1.73,.105);
    g.track('support',[[x,1.24,nipZ-.069],[x,1.77,nipZ-.083],[x,2.13,nipZ-.113]],1.73,.105);
    g.sweep('support',[x,2.56,nipZ-.084],[x,3.19,nipZ-.036],1.73,.105);
    for (const y of [.53,2.32]) g.box('support',x,y,nipZ-.314,1.73,.118,.217);
    if(covered) g.ribbon('support',[[x,.55,nipZ+.168],[x,1.19,nipZ+.115],
      [x,nipY,nipZ+.088],[x,2.32,nipZ+.137],[x,3.16,nipZ+.193]],1.73);
  }
  if(!old) shieldedPorts(g,front,nipZ-.062,first,true);
  shieldedPorts(g,rear,nipZ-.043,next,true);
}

export const models = {
  US6932338B1: record('Independently driven reversible retard roller',(g,state,pose)=>{
    const head=['gate','exploded'].includes(state);
    const exploded=state==='exploded', gateLift=pose.height ?? 0;
    const y=.78, z=1.555+gateLift+(exploded?.44:0), radius=.436;
    const offset=pose.shift ?? (exploded?.38:0);
    if(!head){
      g.around('x',[0,.30,1.05],-44,()=>{
        tray(g,{y:-1.98,z:.72,length:4.44,wall:.59,back:false});
        pile(g,{y:-1.99,z:.98,length:4.17,height:.72});
        g.box('support',0,.22,.85,4.78,.141,.71);
      });
      for(const x of [-1.23,1.23]) {
        const path=[[x,-2.62,3.22],[x,-1.82,2.64],[x,-.75,1.62],[x,.32,1.104],
          ...g.arc([x,y,.705],.406,90,-108,20),[x,-2.68,2.87],[x,-2.75,3.03],[x,-2.62,3.22]];
        g.ribbon('dark',path,.85);
        roller(g,'drive',y,.705,.388,.82,x);
        roller(g,'steel',-2.59,3.045,.170,.82,x);
        belt(g,{x,from:1.20,to:3.98,z:.769,radius:.306,width:.81});
      }
      roller(g,'steel',y,.705,.090,4.85);
      roller(g,'drive',2.81,1.38,.251,4.51);
      const route = [[-3.03,3.69],[-1.61,2.32],[-.70,1.47],[.33,1.112],[y,1.114],[2.80,1.102],[4.99,1.102]];
      if (pose.lead === undefined) film(g,route,4.40,'paper');
      else sheetOnPath(g,route,pose.lead,4.03,4.40);
      if(state==='machine') {
        g.box('base',0,.28,0,6.05,6.49,.25);
        g.box('support',-2.86,.22,.24,.22,6.37,3.79);
      }
    } else for(const x of [-1.23,1.23]) roller(g,'drive',y,.705,.388,.84,x);
    roller(g,'steel',y,z,.113,5.75,offset);
    for (const x of [-1.23+offset,1.23+offset]) {
      roller(g,'spring',y,z,radius,.843,x);
      roller(g,'steel',y,z,.235,.878,x);
      g.around('x',[0,y,z],pose.turn ?? 23,()=>g.sweep('dark',[x+.433,y,z+.145],[x+.433,y,z+.417],.047));
    }
    for(const x of [-2.21,2.21]) {
      g.box('support',x,.89,z-.265,.281,.962,.859);
      g.cylinder('steel',[x-.24,y,z],[x+.24,y,z],.234,.117,20);
      g.cylinder('moving',[x+Math.sign(x)*.63+offset,y,z],[x+Math.sign(x)*.79+offset,y,z],.195);
    }
    g.box('support',0,.917,z+.524,4.61,.879,.153);
    g.cylinder('drive',[-2.15,1.034,z+.864],[-.92,1.034,z+.864],.268);
    g.box('moving',-1.47,1.05,z+.654,.84,.59,.117);
    for (const [yy,h,r,s] of [[1.034,.864,.17,0],[.80,.44,.255,0],[y,0,.172,offset]])
      gear(g,-2.49+s,yy,z+h,r,.126);
    g.frame('support',-2.46,.91,z-.245,.265,1.074,1.348,.05,.172);
    g.box('dark',2.36,1.16,z+.589,.342,.57,.389);
    g.sweep('moving',[2.47,1.03,z+.909],[2.67,1.19,z+.95],.093);
    g.cylinder('steel',[2.35,.96,z-.19],[2.35,.96,z+.045],.069,.041,12);
    const adjustZ=3.12;
    g.box('support',0,.94,adjustZ-.315,.633,.548,.62);
    g.box('steel',0,.94,z+.681,.192,.191,Math.max(.05,adjustZ-.13-(z+.681)));
    g.spring('spring',[0,.94,z+.69],[0,.94,adjustZ-.12],.16,.031,5);
    shaft(g,0,.94,adjustZ+.292,.31,.18,'steel');
    g.around('z',[0,.94,adjustZ+.47],gateLift*230,()=>{
      shaft(g,0,.94,adjustZ+.455,.352,.289,'moving');
      for(let i=0;i<16;i++) g.around('z',[0,.94,adjustZ],i*22.5,()=>g.box('steel',.351,.94,adjustZ+.50,.041,.045,.112));
    });
  },f(1,[['2 cover','Side section on the cover shows the gate and independent upper drive.','working',side]]),
  f(2,[['1','Steep stack tray and downstream feed path in the machine.','machine',iso]]),
  f(3,[['2','Upper and lower surfaces are independently driven. The upper retard roller can turn either way at the sheet contact.','working',side]]),
  f(4,[['3','Two retard tyres share a shaft. A separate motor and three spur gears drive them independently of the feed belts.','gate',end]]),
  f(5,[['4','The dial moves a keyed lift shaft and the entire retard gate. It sets the clearance above the feed belts.','gate',side]]),
  f(6,[['5','The shaft pulls sideways to disengage the last spur gear. A plunger indexes it on return.','exploded',iso]])),

  US7654522B2: record('Ultrasonic overlap detector with guided sheet path',(g,state,pose)=>{
    const double=state==='double'||state==='graph';
    const close=['single','double','graph','rollers','opposed','coax'].includes(state);
    const point=state==='before'?-1.2:state==='after'?1.23:state==='branch'?.78:.10;
    const ribs=state==='opposed'||state==='coax';
    const inclined=['single','double','graph','before','after','branch','working','machine'].includes(state);
    const guideZ=1.03;
    if(!close) {
      tray(g,{y:-2.68,z:.20,width:5.45,length:4.21,wall:.64});
      pile(g,{y:-2.72,z:.44,length:3.90,height:.52});
      roller(g,'drive',-1.34,1.20,.26,4.37);
      roller(g,'spring',-.66,.79,.27,4.65);
      if(state==='machine') {
        g.frame('base',0,.69,-.38,6.14,10.17,.61,.26);
        g.box('base',0,2.30,.20,5.75,2.88,3.51);
        roller(g,'support',2.02,3.49,.40,5.35);
      }
    }
    const sheets=double?2:1;
    if (pose.lead === undefined) {
      for(let i=0;i<sheets;i++) g.box(i?'film':'paper',0,.10+i*.29,guideZ+i*.048,4.57,6.88-1.34*i,.018);
    } else {
      g.box('paper',0,pose.lead-1.66,guideZ,4.57,3.32,.019);
      g.box('film',0,pose.follow-1.43,guideZ+.045,4.57,2.86,.018);
    }
    const lower=guideZ-.279, upper=guideZ+.297;
    for (const x of [-1.43,1.43]) {
      roller(g,'drive',point,ribs&&state==='opposed'?upper:lower,.273,.947,x);
      if(ribs) {
        const h=state==='opposed'?guideZ-.103:guideZ+.019;
        g.box('support',x,point-.095,h,.88,1.22,.084);
        g.sweep('steel',[x,point-.47,h],[x,point+.61,h],.872,.068);
      } else roller(g,'spring',point,upper,.273,.947,x);
      if(!['single','double','graph'].includes(state))
        g.box('support',x,point+1.38,.54,1.18,2.20,.132);
    }
    roller(g,'steel',point,lower,.084,4.74);
    if(!ribs) roller(g,'steel',point,upper,.084,4.74);
    const z=guideZ, dy=inclined?.235:0;
    const a=[0,point-dy,z-.374], b=[0,point+dy,z+.394];
    const angle=Math.atan2(2*dy,.768), step=.283;
    const lowerBack=[0,a[1]-step*Math.sin(angle),a[2]-step*Math.cos(angle)];
    const upperBack=[0,b[1]+step*Math.sin(angle),b[2]+step*Math.cos(angle)];
    for (const [front,back] of [[a,lowerBack],[b,upperBack]]) {
      g.cylinder('moving',front,back,.215,.163,24);
      const plate=front.map((n,i)=>n*.946+back[i]*.054);
      g.cylinder('steel',front,plate,.157,0,20);
      g.track('dark',[back,[.38,back[1],back[2]],[.81,back[1]+.17,back[2]]],.056);
    }
    g.sweep('air',a,[0,point,z-.009],.134,.115);
    const crossing=(leading,length)=>Number(leading>=point&&leading-length<=point);
    const count=pose.lead===undefined?sheets:crossing(pose.lead,3.32)+crossing(pose.follow,2.86);
    g.sweep('air',[0,point,z+.071],b,[.165,.125,.065][count]);
    if(state==='branch') g.sweep('support',[-2.06,point+.71,.98],[2.06,point+.49,1.29],.17,.12);
  },f(1,[['3 cover','Cover illustration of the inclined ultrasonic beam across the feeding path.','single',side]]),
  f(2,[['1','The document feeder sits above the rest of the image-forming machine.','machine',side]]),
  f(3,[['2','Side view of pickup, separation, detector and downstream reading path.','working',side]]),
  f(4,[['3','The transmitter and receiver face each other across the nip as a single sheet passes between the rollers.','single',side],
    ['4','Two overlapping sheets insert a second sheet and air interface between the transducers, reducing the received signal.','double',side],
    ['5','Attenuation graph for successive sheet counts. This view shows the physical measurement through two sheets.','graph',detail]]),
  f(5,[['6','The transducers occupy the axial space between the two roller pairs. The rollers suppress sheet motion at the sensing line.','rollers',plan],
    ['7','Fixed ribs form the opposing pressure surfaces in the alternate nip.','opposed',plan]]),
  f(6,[['8','Detector position in a first modified automatic feeder.','before',side]]),
  f(7,[['9','Detector placement in another section of the feeder.','after',side]]),
  f(8,[['10','A further layout changes how the detector sits beside the sheet path.','branch',side]]),
  f(9,[['11','Guide ribs above the lower rollers constrain the sheet on both sides of the sensing gap.','coax',plan]])),

  US7819396B2: record('Vacuum shuttle with indexing edge retard',(g,state,pose)=>{
    const beltVersion=!['roller','roller-detail','roller-drive'].includes(state);
    const high=state==='loaded'||state==='cross';
    const y=beltVersion?1.70:1.87;
    if(!['free','loaded','cross','roller-detail'].includes(state)) {
      tray(g,{y:-.67,width:5.60,length:5.52,wall:.72});
      const z=pile(g,{y:-.59,length:5.05,height:.87});
      const pick=pose.shuttle ?? (state==='driver'?1.95:state==='reset'?-.38:.55);
      g.frame('moving',0,pick,z+.22,4.71,2.26,.266,.178,.12);
      g.box('moving',0,pick,z+.457,4.69,2.23,.113);
      g.box('steel',0,pick+1.23,z+.196,4.72,.298,.128);
      for(const x of [-1.59,-.52,.52,1.59]) {
        g.box('support',x,pick,z+.222,.426,2.06,.051);
        g.cylinder('steel',[x,pick,z+.186],[x,pick,z+.43],.106,.051,14);
        g.track('air',[[x,pick,z+.30],[x,pick-.43,z+.40],[0,pick-.61,z+.40]],.061);
      }
      for(const x of [-2.58,2.58]) {
        g.cylinder('steel',[x,-2.14,z+.493],[x,3.14,z+.493],.074);
        g.box('support',x,pick,z+.442,.161,.692,.219);
      }
      if (pose.lead === undefined) {
        film(g,[[-3.09,z],[-.86,z],[pick+.35,z+.18],[pick+1.11,z+.18],[3.36,z+.22]],4.48,'paper');
      } else {
        sheetOnPath(g,[[-3.09,z],[-1.30,z],[pick-.65,z+.22],[pick+.45,z+.22],[4.07,z+.22]],pose.lead,4.1,4.48);
      }
      if(state==='driver'||pose.shuttle!==undefined){
        g.box('drive',2.73,-1.67,1.49,.72,.76,.63);
        for(const [yy,h] of [[-1.42,1.76],[y+.47,.329]]) roller(g,'steel',yy,h,.182,.227,2.68);
        g.ribbon('dark',[[2.68,-1.48,1.916],[2.68,y+.51,.49],[2.68,y+.51,.163],
          [2.68,-1.46,1.597],[2.68,-1.48,1.916]],.131);
      }
    }
    if(beltVersion) {
      edgeRetard(g,y,pose.load ?? Number(high),pose.indexMark ?? 0);
    } else {
      roller(g,'steel',y,.93,.122,5.13);
      for(const x of [-1.32,1.32]) roller(g,'spring',y,.93,.416,.659,x);
      for(const x of [-2.28,2.28]){
        g.frame('support',x,y,.29,.26,.735,1.22,.065,.114);
        g.box('moving',x,y+.012,.72,.181,.379,.457);
        g.spring('spring',[x,y+.12,.32],[x,y+.12,.708],.105,.032,5);
        if(state==='roller-drive') {
          const a=[x,y+.004,.93], b=[x,y+.64,.42];
          roller(g,'steel',a[1],a[2],.172,.163,x);
          roller(g,'drive',b[1],b[2],.197,.163,x);
          g.ribbon('dark',[[x,y-.08,1.07],[x,y+.53,.255],[x,y+.79,.55],[x,y+.13,1.04],[x,y-.08,1.07]],.108);
        }
      }
    }
  },f(1,[['4 cover','Cover figure of the one-way rotating retard design.','roller-drive',side],
    ['5 cover','Cover drawing of the alternative edge-retard belt and vacuum shuttle.','driver',side]]),
  f(2,[['1','A retard roller contacts the exit edge while the vacuum head takes the top sheet.','roller',side]]),
  f(3,[['2','End profile of the retard roller and sprung side plates.','roller-detail',side],
    ['3','Cross section across the support and one-way clutch.','roller-detail',end]]),
  f(4,[['4','Driven retard roller, shaft and indexing configuration.','roller-drive',side],
    ['5','Alternative uses an angled belt against the edge of the pile.','working',side]]),
  f(5,[['6','The cam follower sits low during reset. The spring under the sliding belt frame applies less pressure.','free',side],
    ['7','The cam lifts the follower and compresses the spring. The belt then presses harder against the next sheet’s edge.','loaded',side]]),
  f(6,[['8','The O-ring drive and one-way clutch index the retard belt only during return.','cross',end],
    ['9','The shuttle and motor-driven retard assembly in perspective.','driver',iso]])),

  EP1721846B1: record('Spring-set pad with two friction regions',(g,state,pose)=>{
    const loaded=['second','feed'].includes(state);
    const exploded=state==='exploded';
    const active=state==='feed'||state==='initial';
    const gap=exploded?.73:0;
    const offset=pose.pad ?? (loaded?.42:0);
    const hinge=[0,-.96,.418];
    roller(g,'steel',hinge[1],hinge[2],.109,4.61);
    g.around('x',hinge,pose.nip ?? 0,()=>{
      const web=[[0,-.92,.419],[0,.24,.419],[0,.61,.504],[0,.77,.628],[0,.82,1.06],[0,.79,1.168]];
      g.track('support',web,3.85,.137);
      for (const x of [-2.00,2.00]) {
        g.track('support',web.map(([,y,z])=>[x,y,z]),.25,.214);
        g.ribbon('support',g.arc([x,hinge[1],hinge[2]],.165,-33,266,16),.222);
        g.sweep('steel',[x,.39,.616],[x,1.15,.923],.126,.102);
      }
      g.sweep('support',[0,.47,1.165],[0,.831,1.185],4.09,.076);
      for(const x of [-1.52,-.72,0,.72,1.52]) g.box('support',x,.809,1.167,.315,.21,.057);
      g.box('steel',0,.952,.931,4.08,.629,.129);
      g.box('support',0,.992,.873,.248,.313,.064);
      for(const x of [-1.38,1.38]) {
        g.track('moving',[[x,1.16,.957],[x,1.46,.795],[x,1.44,.673]],.132,.098);
        g.box('steel',x,1.49,.62,.20,.27,.11);
      }
      const [a,b]=[[0,.81,.929],[0,1.20,.518]];
      g.spring('spring',a,b,.123,.039,6);
      g.box('support',0,b[1],b[2]-.095,.44,.28,.10);
      const following=[[.516,1.131],[.73,1.170],[.842,1.173],[.875,1.166],
        [1.046,1.166],[1.224,1.192],[1.30,1.194]];
      for(let i=1;i<following.length;i++) {
        const [y0,z0]=following[i-1], [y1,z1]=following[i];
        const high=i>=4;
        g.sweep(high?'spring':'moving',[0,y0+offset,z0+gap+(high?.034:0)],
          [0,y1+offset,z1+gap+(high?.034:0)],3.86,high?.072:.063);
      }
      g.box('moving',0,1.094+offset,.978+gap,3.91,.54,.127);
      for(const x of [-1.78,1.78]) {
        g.track('moving',[[x,.94+offset,.982+gap],[x,.94+offset,.874+gap],
          [x,.77+offset,.847+gap]],.154,.093);
        g.spring('spring',[x,.123,.56],[x,1.01+offset,.865+gap],.080,.027,6);
      }
      g.box('moving',0,.760+offset,.934+gap,.168,.126,.118);
    });
    if(active) {
      tray(g,{y:-2.15,length:4.49,width:5.12,wall:.47});
      const z=pile(g,{y:-2.22,length:4.22,height:.57});
      roller(g,'drive',.873,1.711,.48,4.32);
      roller(g,'steel',.873,1.711,.102,4.80);
      const route=[[-4.25,z],[-1.49,z],[-.27,.91],[.37,1.081],[.824,1.209],[1.27,1.251],[3.56,1.43]];
      if (pose.lead === undefined) film(g,route.slice(0,-1).concat([[loaded?2.31:1.47,loaded?1.26:1.18]]),4.46,'paper');
      else sheetOnPath(g,route,pose.lead,4.54,4.46);
    }
  },f(14,[['1','The bracket shields the low-friction region in the first position.','working',iso],
    ['2','As the pad slides, both friction regions become exposed.','second',iso]]),
  f(15,[['3','The elastomer insert sits in a channel in the pad. Retaining hooks capture the guide beam and two tension springs return the pad.','exploded',iso]]),
  f(16,[['4','The bracket pivots on two end bearings. A separate compression spring sets nip load.','second',[-151,50,1]]]),
  f(17,[['5','End view with the pad displaced to its second position.','second',side],
    ['6','Section with the pad back in its initial position.','working',side]]),
  f(18,[['7','The top sheet meets the high-friction region first.','initial',side],
    ['8','The sheet carries the pad forward and bridges the two contact regions.','feed',side]])),

  US20230202784A1: record('Two-stage upstream air jets and reverse-retard nip',(g,state,pose)=>{
    const cover=state==='overview';
    const jetOnly=state==='shutter';
    const old=state.startsWith('compare');
    const first=pose.air1 ?? Number(['first','both'].includes(state));
    const next=pose.air2 ?? Number(['second','both'].includes(state));
    const display=state==='distributor';
    const nipY=1.79,nipZ=1.13;
    if(jetOnly){
      g.frame('support',0,0,.121,4.87,.78,.203,.127,.123);
      g.box('support',0,.32,.322,4.77,.111,.109);
      shieldedPorts(g,0,.356,0,false);
      shieldedPorts(g,1.16,.356,1,false);
      return;
    }
    if(!display) {
      tray(g,{y:-2.12,width:5.28,length:4.55,wall:.83,back:false});
      const top=pile(g,{y:-2.22,width:4.83,length:4.12,height:.68});
      g.box('support',0,.025,.24,4.91,.129,.563);
      let start=-2.45;
      for (const x of [...airPositions,2.61]) {
        const stop=x-.16;
        g.box('support',(start+stop)/2,.025,.803,stop-start,.129,.166);
        start=x+.16;
      }
      roller(g,'moving',-.63,top+.34,.34,1.17);
      roller(g,'support',-.63,top+.34,.12,4.61);
      const route=[[-4.24,top],[-1.34,top],[-.63,top],[.02,top+.055],[1.08,nipZ-.013],
        [nipY,nipZ],[2.79,nipZ+.06],[3.57,nipZ+.092],[4.90,nipZ+.092]];
      if (pose.lead === undefined) film(g,route,4.68,'paper');
      else sheetOnPath(g,route,pose.lead,4.38,4.68);
      const lowerLead=state==='initial'?1.55:state==='first'?.76:state==='second'?1.81:state==='both'?.54:1.12;
      const lowerZ=old?.968:top-.016;
      if(['initial','first','second','both','compare','compare-air'].includes(state)) {
        for(let i=0;i<5;i++) {
          const opening=(first*.034*(4-i)+next*.035*i)*.78;
          const edge=(pose.overlap ?? lowerLead)+.05*i-first*.068*(4-i);
          const z=nipZ-(pose.lower ?? (first?.22:.091))-(.014+opening)*i*.32;
          film(g,[[-3.24,top-.081-i*.015],[.19,lowerZ-i*.014],[edge,z]],4.64,'paper');
        }
      }
    }
    if(!display) {
      roller(g,'drive',nipY,nipZ+.49,.477,1.12);
      roller(g,'steel',nipY,nipZ+.49,.104,4.87);
    }
    roller(g,'spring',nipY,nipZ-.48,.473,1.11);
    roller(g,'steel',nipY,nipZ-.48,.112,4.81);
    g.cylinder('drive',[2.31,nipY,nipZ-.48],[2.88,nipY,nipZ-.48],.20,.088);
    g.spring('spring',[2.21,1.81,.25],[2.28,1.81,.54],.128,.030,4);
    for(const z of [.985,1.454]) roller(g,'drive',3.59,z,.226,4.68);
    blowingGuides(g,nipY,nipZ,first,state==='compare-air'?1:next,{
      covered:!display&&state!=='exposed',old,
    });
    if(cover||state==='machine') {
      g.frame('base',0,0,-.32,6.31,9.32,.31,.48);
      for(const y of [-1.32,.10,1.42,2.68]) roller(g,'support',y,2.64,.52,4.65);
      if(state==='machine') g.box('dark',0,.61,3.45,5.39,6.85,.53);
    }
  },f(1,[['2A cover','Cover section through the roller and pneumatic separation system.','working',side]]),
  f(2,[['1A','The sheet feeder supplies the image-forming machine from below its transfer mechanism.','machine',side]]),
  f(3,[['1B','Schematic of the transfer and fixing path. The scene shows the corresponding upper transport.','overview',iso]]),
  f(4,[['2A','The pickup roller advances the stack surface into the conveying and reverse-retard pair.','working',canonSection],
    ['2B','The removed covers expose four ports in each row, paired on both sides of the central retard roller.','exposed',iso]]),
  f(5,[['2C','A single blower feeds both rows through the U-shaped duct below the retard roller.','distributor',iso],
    ['2D','The solenoid shifts the perforated shield across the sheet width. Its rectangular openings line up with or cover the outlets.','shutter',iso]]),
  f(6,[['3A-A','Initial condition with air off at both port groups.','initial',canonSection],
    ['3A-B','Overlapped sheet edges before any air is blown.','initial',[-86,17,1.08,[0,1.28,1.12,1.43]]]]),
  f(7,[['3B-A','The upstream outlets are open and the downstream set remains shut.','first',canonSection],
    ['3B-B','Detail of the first separation at the upper sheet edge.','first',[-86,17,1.08,[0,1.17,1.02,1.48]]]]),
  f(8,[['3C-A','The downstream outlets blow back toward the nip while the first set is closed.','second',canonSection],
    ['3C-B','Detail of the corresponding edge contact downstream of the first outlets.','second',[-86,17,1.08,[0,1.63,1.08,1.48]]]]),
  f(9,[['3D-A','Both groups blow upstream, one group at each location.','both',canonSection],
    ['3D-B','The two air stages act on overlapping edges while the separator draws one sheet forward.','both',[-86,17,1.08,[0,1.49,1.05,1.48]]]]),
  f(10,[['4','Comparative feeder with a single blowing region.','compare',side]]),
  f(11,[['5A','The comparative feeder before applying air.','compare',side],
    ['5B','The comparative single jet blowing at the overlapped margin.','compare-air',side]])),
};
