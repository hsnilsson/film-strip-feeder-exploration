import { f, record, sheet, roller, shaft, end, side, iso, plan, detail } from './shared.js';
import { gretagHopper } from './swinging-strip.js';
import { drawReceptacle, drawSorter } from './receptacles.js';

function mount(g,x,y,z,part='steel'){
  g.frame(part,x,y,z,2.90,2.91,.105,.38);
  sheet(g,'film',x,y,z+.026,2.13,2.13);
}

function rotaryTray(g,{sector=false,detached=false,index=0}={}) {
  const y=detached?-3.40:-.80, cx=2.86, cz=.681;
  const point=(r,a,at)=>[cx-r*Math.cos(a*Math.PI/180),at,cz+r*Math.sin(a*Math.PI/180)];
  const rings=[[1.35,1.48],[4.29,4.42]];
  if(sector) {
    for(let i=-21;i<21;i+=3) for(const [inner,outer] of rings) {
      const section=at=>[point(inner,i,at),point(outer,i,at),point(outer,i+3,at),point(inner,i+3,at)];
      g.solid('support',section(y-1.42),section(y+1.42),false);
    }
  } else {
    for(const [inner,outer] of rings) g.cylinder('support',[cx,y-1.42,cz],[cx,y+1.42,cz],outer,inner,80);
    g.cylinder('steel',[cx,y+1.43,cz],[cx,y+1.74,cz],1.26,.60,40);
    g.cylinder('drive',[cx,y+1.74,cz],[cx,y+2.17,cz],.48,.24,24);
    for(const x of [cx-.57,cx+.57]) g.box('moving',x,y+1.85,cz-.24,.26,.27,2.1);
    g.box('moving',cx,y+1.85,cz-.47,1.39,.27,.25);
    if(detached) g.cylinder('drive',[cx+.61,y+2.54,cz-.56],[cx+.61,y+3.03,cz-.56],.34);
  }
  const count=sector?10:80;
  for(let i=0;i<count;i++) {
    const angle=(i-Math.floor(count/2)+.5)*4.5+index;
    g.around('y',[cx,y,cz],angle,()=>g.box('steel',0,y,cz-.019,2.81,2.83,.038));
  }
  for(const a of [-13.5,-9,-4.5,4.5,9,13.5])
    g.around('y',[cx,y,cz],a+index,()=>mount(g,0,y,cz-.043,'support'));
  // The stationary base has only one opening, at the index used by the transfer guide.
  const steps=sector?12:120, from=sector?-18:-180;
  for(let i=0;i<steps;i++) {
    const angle=from+i*3;
    if(angle>=-3&&angle<3) continue;
    const section=at=>[point(1.47,angle,at),point(4.29,angle,at),
      point(4.29,angle+3,at),point(1.47,angle+3,at)];
    g.solid('support',section(y+1.42),section(y+1.51),false);
  }
}

function slideLoader(g,{load=0,send=170,jaw=0,scan=0,position,index=0,showTray=true,arms=true,optics=false}={}) {
  const radians = Math.PI / 180;
  const travel = send >= 170 ? -.765 + 2.17*Math.sin(load*radians) :
    Math.max(-.765, .52 + 2.31*Math.sin(Math.min(70.9,send)*radians) - 1.455);
  g.frame('base',0,.32,.21,6.45,6.70,.28,.39);
  if(showTray) rotaryTray(g,{sector:true,index});
  for (const x of [-1.62,1.62]) {
    g.box('support',x,-.806,.53,.24,2.81,.20);
    g.box('steel',x,-.18,.603,.31,1.22,.070);
    g.cylinder('steel',[-2.90,x*.194+1.27,.46],[2.91,x*.194+1.27,.46],.091);
    const s=Math.sign(x), pressureX=scan+s*(1.448+jaw);
    for (const [low,high] of [[.569,.682],[.805,.682]]) {
      const jawProfile=[[pressureX-s*.105,low],[pressureX+s*.37,low],
        [pressureX+s*.37,high],[pressureX+s*.008,high]];
      g.solid('moving',jawProfile.map(([xx,h])=>[xx,.28,h]),jawProfile.map(([xx,h])=>[xx,2.38,h]));
    }
    for (const y of [.48,2.10]) {
      const link=[scan+s*1.97,y+.17,.52];
      g.sweep('steel',link,[pressureX+s*.201,y,.601],.117,.073);
      shaft(g,link[0],link[1],.465,.052,.149,'steel');
    }
    g.spring('spring',[scan+s*1.05,1.37,.533],[pressureX+s*.22,1.37,.533],.072,.026,4);
  }
  g.frame('support',scan,1.26,.493,3.95,2.98,.119,.57,.45);
  shaft(g,scan+.74,2.77,.576,.068,.302,'steel');
  g.box('dark',scan+1.28,2.48,.878,.25,.379,.189);
  g.sweep('light',[scan+1.28,2.48,.878],[scan+1.28,2.48,.662],.063);
  mount(g,scan,position ?? travel,.638,'moving');
  if(optics) {
    shaft(g,0,1.26,1.38,.54,.73,'glass');
    shaft(g,0,1.26,-.46,.46,.39,'glass');
    g.sweep('light',[0,1.26,-.116],[0,1.26,1.38],.074);
    g.box('light',0,1.26,2.05,1.73,.54,.371);
  }
  if(!arms) return;
  const loading = [-2.26,-2.22,.69], returning = [2.18,.52,.69];
  for(const [x,y] of [loading,returning]) {
    shaft(g,x,y,.28,.189,.31,'drive');
    shaft(g,x,y,.53,.124,.28,'steel');
    g.spring('spring',[x,y,.537],[x,y,.686],.089,.024,3);
  }
  for (const z of [.54,.79]) roller(g,'steel',-2.22,z,.105,.35,-.67);
  g.around('z',loading,load,()=>{
    g.track('moving',[loading,[-1.88,-2.64,.69],[-.39,-2.56,.69],[-.09,-2.22,.69]],.14,.11);
  });
  g.around('z',returning,-send,()=>{
    g.track('drive',[returning,[1.78,.23,.69],[.29,.17,.69],[-.13,.52,.69]],.14,.11);
  });
}

function layeredMount(g,y,z,part,arch=0) {
  if(arch===0) {
    g.frame('support',0,y,z,2.91,2.91,.068,.418);
    g.frame(part,0,y,z+.065,2.89,2.89,.074,.359);
    sheet(g,'film',0,y,z+.079,2.16,2.16);
    for (const d of [-1,1]) g.box('moving',0,y+d*1.092,z+.054,2.13,.089,.059);
    return;
  }
  const archCurve=x=>z+arch*Math.max(0,1-(x/1.45)**2);
  for (const s of [-1,1]) g.box(part,s*1.276,y,z, .329,2.91,.134);
  for(let i=0;i<16;i++) {
    const x=-1.125+2.25*i/16, b=x+2.25/16;
    const tip=(at)=>[at,y,archCurve(at)];
    g.ribbon('film',[tip(x),tip(b)].map(([a,b,c])=>[a,b,c+.077]),2.15,[0,1,0]);
    for(const dy of [-1.268,1.268]) {
      const section=(py)=>[[x,py,archCurve(x)],[b,py,archCurve(b)],
        [b,py,archCurve(b)+.134],[x,py,archCurve(x)+.134]];
      g.solid(part,section(y+dy-.181),section(y+dy+.181),false);
    }
  }
}

export const models = {
  US5555042A: record('Rotary slide tray, loader and separate return arm',(g,state,pose)=>{
    if(pose.send!==undefined) return slideLoader(g,pose);
    if(state==='tray'||state==='exploded') return rotaryTray(g,{detached:state==='exploded'});
    const gate=state==='gate'||state==='optics'||state==='machine';
    slideLoader(g,{load:gate?68:state==='return'?-25:36,send:state==='return'?41:170,
      jaw:gate?.056:0,showTray:!gate,arms:!gate,optics:state==='optics'||state==='machine'});
  },f(1,[['2 cover','The cover depicts the slide gate and scanner drive assembly.','machine']]),
  f(2,[['1','Optical geometry and the scanning direction relative to the mounted slide.','optics',iso]]),
  f(3,[['2','The scan gate aligns with the light integrator and carriage.','machine',iso]]),
  f(4,[['3','Spring-loaded V jaws locate both edges. A stop pin fixes insertion depth and the corner closes the optical sensor.','gate',detail]]),
  f(5,[['4','The vertical carousel presents one of 80 radial slots to the fixed base opening.','tray',iso]]),
  f(6,[['5','The hub adapter locks the fixed base to a U-shaped receiver while the slide compartments index around it.','exploded',iso]]),
  f(7,[['6','The separate load and return arms share the fixed guide to the scan gate.','load',iso]]),
  f(8,[['7','Plan of the pivots. The second arm sends the mount back to its tray slot.','return',plan]]),
  f(9,[['8','Controller schematic for tray positioning, scan and return. The scene shows the arm and gate controlled by it.','return',iso]])),

  EP0750228A1: record('Photofinishing receptacle sorting and film retainer',(g,state,pose)=>{
    if(state.startsWith('retainer')||state==='single') drawReceptacle(g,state,pose);
    else drawSorter(g,state);
  },f(1,[['1 cover','The cover shows the delivery loop across the photofinishing line.','line',iso]]),
  f(9,[['1','Overall line with receptacles linking print and film operations.','line',iso]]),
  f(10,[['2','Exposure and processing layout. The scene shows the relevant physical station.','exposure',iso]]),
  f(11,[['3','Perspective of the essential transport and sorting loop.','line',[-144,44,1]]]),
  f(12,[['4','Pairs of rollers straddle the rail below each receptacle.','waiting',end],['5','The print tray sits above a separate film-holder pocket.','single',iso]]),
  f(13,[['6','Chains lift the receptacles around the steeper parts of the loop. The loading and waiting stations use gravity and stops.','line',side]]),
  f(14,[['7','A solenoid pivots the loading-station stop clear of its receptacle lug.','release',side],
    ['8','The waiting station uses two pins on one rocker. One frees the leading receptacle as the other holds the queue.','waiting',iso]]),
  f(15,[['9','Photoelectric sensing points across the print loading station.','sensors',plan],
    ['10','Alternative installation of the photofinishing line.','second',iso]]),
  f(16,[['11','A spring-loaded arm reaches through the film-holder frame. The release shaft carries an eccentric roller.','retainerA',iso]]),
  f(17,[['12A','The spring holds the film holder against its receptacle.','retainerA',side],['12B','The cam roller turns with the release shaft and pushes the arm clear.','retainerA-open',side],
    ['12C','One fixed guide leg turns the shaft into its retaining position.','retainerA',plan],['12D','A guide leg on the other side turns the shaft into its release position.','retainerA-open',plan]]),
  f(18,[['13','The second design uses a sliding three-peak cam shaft and a separate anti-rotation guide.','retainerB',iso]]),
  f(19,[['14A','Modified retainer with the film released.','retainerB-open',end],
    ['14B','The release condition viewed in plan.','retainerB-open',plan],
    ['14C','The arm returns to retain the film.','retainerB',end],
    ['14D','Plan view of the same retaining condition.','retainerB',plan]]),
  f(20,[['15A','A second view of the modified retainer in its first position.','retainerB',side],
    ['15B','The arm and guide in the other position.','retainerB-open',side]])),

  US6556276B2: gretagHopper,

  EP1267203B1: record('Slide cartridge with rising separator projection',(g,state,pose)=>{
    const close=['lip','lip-work'].includes(state);
    const lift=state==='lift'||state==='lip-work';
    const frameZ=.64;
    const travel=pose.slide ?? (state==='pick'?.36:lift?1.13:0);
    const mounted=pose.mount ?? travel;
    const tilt=-Math.atan2(.181,3.015-travel)*180/Math.PI*Math.max(0,Math.min(1,(travel-.21)/.39));
    if(close){
      layeredMount(g,lift?.82:.37,frameZ,'moving');
      g.around('x',[0,1.35,.807],lift?-9:-1,()=>layeredMount(g,0,.807,'support'));
      return;
    }
    g.box('base',0,.55,0,5.41,10.0,.28);
    const exploded=state==='exploded', recess=state==='recess';
    for(const x of [-1.57,1.57]) {
      if (exploded) g.box('support',x,0,.56,.184,3.21,2.90);
      else for(const y of [-1.42,1.42]) g.box('support',x,y,.28,.34,.29,2.88);
      g.box('steel',x*.893,-.008,.407,.239,3.04,.231);
      g.box('support',x*.827,2.13,.281,.456,2.92,.351);
      g.box('support',x*.827,4.52,.283,.456,1.88,.351);
    }
    g.box('base',0,2.13,.28,2.17,2.92,recess?.176:.35);
    g.box('support',0,1.52,1.16,3.22,.171,2.01);
    g.box('support',0,-1.55,1.10,3.24,.152,2.16);
    if(!exploded) {
      for(let i=1;i<=7;i++) {
        const z=frameZ+i*.154-(pose.settle ?? 0);
        g.around('x',[0,1.38,z],tilt,()=>layeredMount(g,0,z,'steel'));
      }
      layeredMount(g,mounted,frameZ,'moving',recess?-.17:0);
    }
    if(!exploded) {
      g.box('moving',0,-.96+travel,.294,2.18,1.81,.273);
      g.box('moving',0,-1.474+travel,.552,2.02,.16,.152);
      const projection=[[-1.95+travel,.546],[-1.92+travel,.925],[-1.76+travel,.971],[-1.12+travel,.552]];
      g.solid('moving',projection.map(([y,z])=>[-.187,y,z]),projection.map(([y,z])=>[.187,y,z]));
      roller(g,'steel',-1.785+travel,.936,.076,.375);
      shaft(g,.91,-.76,.163,.427,.135,'drive');
      shaft(g,.91,-1.28+travel,.216,.145,.106,'steel');
    }
    const guardY=exploded?2.36:1.75;
    roller(g,'steel',guardY,1.48,.078,3.24);
    g.around('x',[0,guardY,1.48],pose.guard ?? (state==='pick'||state==='lift'||recess?16:0),()=>{
      g.box('moving',0,guardY,.855,3.07,.15,.625);
      for(const x of [-1.271,1.271]) g.box('moving',x,guardY,.709,.527,.15,.156);
    });
    for (const x of [-1.26,1.26]) g.spring('spring',[x,guardY+.08,.89],[x,guardY+.52,.89],.083,.026,4);
    if(['line','overview','recess'].includes(state)) {
      for(const y of [2.15,3.68]) for(const z of [.475,.80]) roller(g,'drive',y,z,.155,3.27);
      g.frame('support',0,3.47,.292,3.38,1.16,.173,.35);
      g.sweep('light',[0,3.44,.35],[0,3.44,1.29],.092);
      if(!recess) g.frame('base',0,5.36,.27,3.23,2.99,2.24,.148);
    }
  },f(10,[['1','Supply, scanning area and receiving cartridge in the carrier.','overview',iso]]),
  f(11,[['2','Exploded supply cartridge and the spring-biased slot guard.','exploded',iso]]),
  f(12,[['3','Standby. The lowest slide rests on its lateral supports.','working',side],
    ['4','A cam moves the base plate. Its low claw catches only the rear edge of the bottom mount.','pick',side]]),
  f(13,[['5','The rounded tip of the fixed projection slides under the second mount and lifts its rear edge clear of the lower mount’s lip.','lift',side],
    ['6','The feeder returns and the next mount can settle.','working',[-86,20,1]]]),
  f(14,[['7','Front elevation of supply, transport and receiving positions.','line',end]]),
  f(15,[['8','Plan of the feed, sensing and receiving positions.','line',plan]]),
  f(16,[['9','The overlapping lips of the lower two mounts can interfere.','lip',side],
    ['10','With the next mount lifted, the moving lower lip passes free.','lip-work',side]]),
  f(17,[['11','The outgoing base has a lowered centre. The retaining plate also has a cutout above it.','recess',end],
    ['12','Only the lateral edges of a bowed mount rest on the rails as it passes through the recessed base.','recess',side]])),
};
