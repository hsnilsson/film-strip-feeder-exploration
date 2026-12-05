import { figures as f, record, sheet, roller, shaft, perforatedStrip, iso, plan, end, side, detail } from './geometry.js';

export const models = {
  US3746444A: record('Microfiche recorder with moving vacuum platen', (g,state,pose) => {
    const section=state==='section';
    const x=pose.x ?? 0, y=pose.y ?? 0;
    const grip=pose.grip ?? Number(state==='transfer');
    const advance=pose.advance ?? (state==='transfer'?1.72:0);
    const knife=pose.knife ?? 0;
    const transport=pose.transport ?? 0;
    const cut=pose.cut ?? 0;
    const lead = 2.45+y+advance+transport;
    g.frame('base',0,.43,0,6.91,section?4.70:10.22,.35,1.25,section?1.65:4.42);
    g.cylinder('drive',[0,0,-.85],[0,0,.24],.60,.51);
    shaft(g,0,0,.09,.496,.085,'glass');
    if (pose.light>.02) g.sweep('light',[0,0,.16],[0,0,.54],.17);
    g.frame('support',x,y,.57,5.47,4.29,.34,.25);
    g.box('support',x+(section?1.14:0),y,.606,section?2.36:4.97,3.94,.118);
    for (const dx of (section?[.93,1.68]:[-1.88,-.94,0,.94,1.88])) for (const dy of [-1.48,-.78,0,.78,1.48]) {
      shaft(g,x+dx,y+dy,.573,.048,.042,'dark');
    }
    for (const s of [-1,1]) g.box('steel',x+s*2.39,y,.49,.21,4.30,.078);
    const supplyEnd = cut>.5?2.241:lead;
    g.ribbon('film',[[x,y-3.45,1.17],[x,y-2.84,.62],[x,y-2.13,.554],
      [x,supplyEnd,.554]],4.64);
    if (cut>.5) g.ribbon('film',[[0,2.295+transport,.554],[0,lead,.554]],4.64);
    g.cylinder('steel',[-3.13,y+.19,1.26],[3.13,y+.19,1.26],.093);
    g.cylinder('steel',[x+.98,-3.12,1.48],[x+.98,3.03,1.48],.098);
    g.box('moving',x,y+.19,1.06,.64,.48,.43);
    g.box('moving',x+.98,y+.56,1.28,.51,.68,.39);
    for (let a=-2.85;a<2.86;a+=.17) {
      g.cylinder('drive',[a,y+.58,1.26],[a+.055,y+.58,1.26],.115,0,12);
      g.cylinder('steel',[x+1.32,a,1.48],[x+1.32,a+.055,1.48],.115,0,12);
    }
    if (!section) {
      roller(g,'film',y-3.37,1.34,.66,4.69,x);
      for (const s of [-1,1]) roller(g,'steel',y-3.37,1.34,.705,.102,x+s*2.41);
      roller(g,'steel',y-2.7,.735,.105,4.69,x);
      g.box('base',0,4.88,.35,5.90,1.34,1.28);
      for (const gx of [-2.59,2.59]) g.cylinder('steel',[gx,2.28,.70],[gx,5.51,.70],.087);
      g.box('moving',0,2.45+advance,.59+.48*(1-grip),4.98,.24,.14);
      g.box('steel',0,2.45+advance,.439-.31*cut,4.98,.24,.113);
      g.box('drive',0,2.27,1.21,5.30,.31,.32);
      g.box('steel',0,2.27,.83-.30*knife,4.83,.08,.381);
      for (const gx of [-2.19,2.19]) for (const cy of [2.91,3.77,4.49]) {
        roller(g,'moving',cy,.76,.177,.30,gx);
        roller(g,'steel',cy,.345,.198,.30,gx);
      }
    }
  }, f(2,[['1','System layout places the step-and-repeat platen between recording and processing.','transfer',plan]]),
  f(3,[['2','The film supply travels with the X–Y platen.','working',iso]]),
  f(4,[['3','Lead screws slide the vacuum platen over the fixed optical opening while the web stays registered to its underside.','section',end],
    ['4','The electromagnet closes clamp 80 at home. The carriage pulls the exposed length to cutter 90 and the downstream rollers take it.','transfer',side]])),
  US3966320A: record('Microfilm camera with travelling suction holder', (g,state,pose) => {
    const lifted = state==='lifted' || state==='camera';
    const z = pose.z ?? (lifted ? 2.24 : .565);
    const index = pose.index ?? 0;
    const seated = pose.suction ?? Number(z<.61);
    g.frame('base',0,0,0,6.68,5.28,.36,.70);
    g.frame('support',0,0,.36,4.87,4.21,.171,1.12,1.19);
    g.frame('steel',0,0,.531,4.87,4.21,.027,1.12,1.19);
    g.frame('air',0,0,.433,4.64,4.03,.099,1.00,1.04);
    for (const x of [-1.22,1.22]) for (const y of [-.805,-.41,0,.41,.805]) shaft(g,x,y,.553,.047,.012,seated?'air':'dark');
    for (const y of [-.805,.805]) for (const x of [-.86,-.43,0,.43,.86]) shaft(g,x,y,.553,.047,.012,seated?'air':'dark');
    g.frame('moving',index,0,z+.02,4.91,4.16,.285,.13);
    g.box('moving',index,0,z+.26,4.91,4.16,.073);
    g.box('steel',index,0,z+.001,4.63,3.95,.062);
    g.ribbon('film',[[index,-1.96,z-.004],[index,-.91,z-.009],[index,0,z-.009-.010*seated],
      [index,.91,z-.009],[index,1.96,z-.004]],4.50);
    for (const y of [-2.37,2.37]) {
      g.cylinder('steel',[-3.41,y,3.26],[3.41,y,3.26],.12);
      g.cylinder('moving',[index-.78,y,3.26],[index+.78,y,3.26],.208,.128);
    }
    shaft(g,index,0,z+.31,.126,3.42-z-.31);
    g.cylinder('support',[index,0,3.11],[index,0,3.54],.237,.142);
    g.box('support',index,0,3.20,1.48,4.43,.125);
    g.track('dark',[[index,.02,3.45],[index,1.80,3.48],[1.61,2.43,3.48],
      [2.96,2.47,2.16],[3.2,1.52,.68]],.113);
    if (state==='camera') {
      g.box('support',-3.21,0,-3,.42,.83,6.25);
      g.box('base',0,0,-3,6.8,6.01,.26);
      shaft(g,0,0,-.95,.66,.9,'glass');
    }
    g.track(seated?'air':'dark',[[2.24,.75,.44],[2.93,.75,.44],[3.27,1.49,.54]],.11);
    g.cylinder('support',[2.91,.73,.43],[3.11,.73,.43],.175,.086);
    g.cylinder('moving',[3.13,.73,.43],[3.53,.73,.43],.17);
    shaft(g,3.02,.73,.52,.070,.37-.17*seated,'steel');
    g.spring('spring',[3.02,.73,.59],[3.02,.73,.90-.17*seated],.092,.025,4);
    if (state==='third') {
      g.cylinder('drive',[1.77,-.80,-.31],[1.77,-.80,-.20],.59);
      g.box('steel',2.24,-.80,-.30,.24,.27,.12);
      g.track('steel',[[2.37,-.80,-.22],[2.66,-.02,-.14],[3.49,.72,.26]],.062);
    }
  }, f(2,[['1','The suction carriage is above the optical gate and subject table.','camera',side]]),
  f(3,[['2','The mobile vacuum plate holds the sheet while lifted clear of the gate.','lifted',side],['3','Enlarged film gate and contact reference.','gate',detail]]),
  f(4,[['4','A second suction chamber grips the local film area at the gate as the travelling plate seats.','seated',end]]),
  f(5,[['5','In the third version the shutter cam controls the gate-vacuum valve. The travelling plate stays connected to suction.','third',side]])),
  US4145127A: record('Projector shuttle and selectable film gate', (g,state,pose) => {
    const detailCam=['cam','shuttle','claw'].includes(state);
    const open=state==='thread';
    const still=state==='still';
    const z=open?1.28:.50;
    if (!detailCam) {
      g.frame('base',0,0,0,5.9,6.50,.35,.48);
      g.frame('support',0,0,.35,4.30,4.68,.115,.50);
      perforatedStrip(g,{width:3.65,length:6.91,center:.44+(pose.travel??0),pitch:.48,edge:1.67,
        holeWidth:.174,holeLength:.182,elevation:()=>.478});
      g.frame('moving',0,0,z,4.21,4.82,.19,.46);
      for (const y of [-1.70,1.70]) {
        g.spring('spring',[1.68,y,z+.19],[1.68,y,1.84],.16);
        g.box('support',1.75,y,1.78,.77,.47,.16);
      }
      const bearing=Array.from({length:31},(_,i) => {
        const t=i/30;
        return [-2.11,-2.16+4.32*t,.641+.14*Math.cos(4*Math.PI*t)];
      });
      g.track('spring',bearing,.102,.049);
      for (const y of [-2.15,0,2.15]) shaft(g,-2.10,y,.351,.092,.331);
    }
    const clear = pose.clear ?? Number(still||open);
    const y = pose.claw ?? .44, x = 1.67+clear*.42;
    const pivot = [2.41,-2.29,.89];
    g.cylinder('steel',[2.14,-2.29,.89],[3.23,-2.29,.89],.100);
    for (const h of [2.21,2.75,2.96]) g.cylinder('steel',[h,-2.29,.89],[h+.064,-2.29,.89],.189,.109);
    g.track('moving',[pivot,[2.42,-.49,1.062],[2.20,y-.61,.80],[x,y,.59+clear*.24]],.187,.128);
    g.box('moving',x,y,.420+clear*.25,.082,.107,.18);
    g.spring('spring',[2.48,-2.14,.795],[2.95,-.85,.61+.10*(y-.44)],.085,.024,5);
    const [cy,cz] = [-.91,1.75];
    const camPhase = pose.cam ?? (still?280:111);
    g.cylinder('steel',[2.33,cy,cz],[3.54,cy,cz],.116);
    // The periphery drives the pull-down stroke. The dished face selects engage or clear.
    g.around('x',[0,cy,cz],camPhase,()=> {
      const rings = Array.from({length:41},(_,i) => {
        const t=2*Math.PI*i/40;
        const r=.71+.159*Math.max(0,Math.sin(t+.62))**2;
        const depth = .060+.121*Math.max(0,Math.cos(t+.36))**2;
        const p=(a,k)=>[a,cy+k*Math.cos(t),cz+k*Math.sin(t)];
        return [p(2.84,r),p(3.12,r),p(3.11-depth,.57),p(3.11-depth,.42),p(3.10,.36),p(3.10,.17)];
      });
      for (let i=1;i<rings.length;i++) for (let j=1;j<rings[i].length;j++)
        g.face(j===3?'moving':'drive',[rings[i-1][j-1],rings[i][j-1],rings[i][j],rings[i-1][j]],false);
      g.cylinder('drive',[2.82,cy,cz],[2.87,cy,cz],.71,.12);
    });
    const follower = [3.15,cy+.24,cz-(still||open?.31:.46)];
    g.track('steel',[[3.13,-2.29,.89],[3.18,-1.82,.91],follower],.138);
    g.cylinder('paper',[2.99,follower[1],follower[2]],[3.21,follower[1],follower[2]],.071);
    if (state==='camera' || state==='shutter') {
      for (const y of [-3.19,3.19]) roller(g,'drive',y,1.33,.82,3.85);
      g.cylinder('dark',[.0,0,1.6],[.0,0,1.69],1.47,.29);
      for (const a of [0,120,240]) g.around('z',[0,0,1.63],a,()=>g.box('moving',.65,0,1.695,1.56,.36,.075));
    }
  }, f(2,[['1','The transport module sits inside the projector.','camera',side],['2','The drive side shows rollers and linkage behind the housing.','camera',iso]]),
  f(3,[['3','The removed module in profile at the gate.','working',side],['4','Its opposite side and the selector linkage.','still',side]]),
  f(4,[['5','Forward mode lets the spring-steel shuttle enter a perforation.','working',side],
    ['6','The raised periphery drives the feed stroke. The recessed outer face track and its ramps time claw engagement.','cam',detail],
    ['7','Section through shuttle and gate in a running mode.','working',end],['9','The shifter and shuttle share an axle with a spring washer between them.','shuttle',iso]]),
  f(5,[['8','The shifter follows the flat inner track in still mode. The shuttle still reciprocates, with the claw clear of the film.','still',end],['11','Forward shuttle position and cam.','working',side]]),
  f(6,[['10','Front view of cam and shuttle in the alternative position.','still',side],['12','The end of the shuttle presents the film-engaging claw.','claw',end],['15','Pressure relief for threading; the film is free between the plates.','thread',end],['16','Section at the film gate mechanism.','working',end]]),
  f(7,[['13','The shuttle shown apart from its mount.','shuttle',plan],['17','Gate retention spring in cross section.','working',detail],['18','Shutter on the transport drive.','shutter',side]]),
  f(8,[['14','Film gate and framing mechanism with pressure plate and control lever.','working',plan]])),
  US4203658A: record('Microimage cassette glass gate', (g,state,pose) => {
    const exploded=state==='exploded';
    const separated=state==='search' || exploded;
    const z=pose.z ?? (separated?1.13:.732);
    const y=pose.slide ?? (exploded?-1.38:0);
    const gap =(z-.732)/.398;
    g.frame('base',0,.33,0,7.79,4.96,.21,.37,.45);
    for (const x of [-3.35,3.35]) {
      g.cylinder('steel',[x,-1.62,2.15],[x,2.19,2.15],.073);
      g.box('moving',x,y+.38,2.13,.37,1.38,.22);
      g.box('support',x,y+1.40,.27,.25,1.37,1.92);
      g.box('base',x*.82,y+.49,.391,1.69,2.44,.15);
      g.box('support',x*.82,y+.49,.542,1.69,2.44,.91);
      g.cylinder('drive',[x*.82,y-.71,1.05],[x*.82,y+1.95,1.05],.124);
      g.cylinder('dark',[x*.82,y-.79,1.05],[x*.82,y-.61,1.05],.548,.137);
      g.cylinder('film',[x*.82,y-.60,1.05],[x*.82,y+.77,1.05],.495);
      g.cylinder('steel',[x*.82,y+.77,1.05],[x*.82,y+.88,1.05],.531,.141);
      g.cylinder('support',[x*.63,y-1.42,.90],[x*.63,y+.12,.90],.135);
    }
    g.frame('base',0,y-.66,.462,4.62,1.92,.17,.48,.27);
    g.box('glass',0,y-.66,.54,3.70,1.48,.181);
    const h=.724+.185*gap;
    g.ribbon('film',[[-2.81,y-.66,1.47],[-2.13,y-.66,.775],[-1.77,y-.66,h],
      [1.77,y-.66,h],[2.13,y-.66,.775],[2.81,y-.66,1.47]],1.37,[0,1,0]);
    for (let x=-1.60+(pose.advance??0)%.59;x<1.53;x+=.59) {
      g.frame('film',x,y-.66,h+.005,.41,1.05,.006,.035);
    }
    const upperZ=z+(exploded?.39:0);
    g.box('glass',0,y-.66,upperZ,4.13,1.72,.143);
    const retain=(exploded?1.51:1.28);
    for (const x of [-1.91,1.91]) for (const side of [-1,1]) {
      const sy=y-.66+side*.77;
      shaft(g,x,sy,.49,.190,.155,'support');
      g.spring('spring',[x,sy,.646],[x,sy,upperZ],.116,.024,5);
      g.box('steel',x,sy,retain,.47,.23,.106);
    }
    // Viewer plate 118 acts as the clamp. It remains separate from the cassette.
    const headZ=upperZ+.143+(exploded?.53:.23*gap);
    g.frame('moving',0,y-.66,headZ,4.23,1.80,.133,.28,.21);
    shaft(g,0,y-.66,headZ+.12,.521,.78,'drive');
    shaft(g,0,y-.66,headZ+.17,.409,.101,'glass');
    for (const x of [-1.30,1.30]) shaft(g,x,y-.66,headZ+.11,.082,.66);
    if (state==='projection' || state==='machine') {
      g.box('base',-3.78,1.40,.22,.21,.49,4.61);
      g.box('base',3.78,1.40,.22,.21,.49,4.61);
      g.box('glass',0,-1.42,2.83,6.73,.127,2.01);
      g.box('base',0,1.43,4.79,7.58,.26,.23);
      g.around('x',[0,-.13,3.64],46,()=>g.box('glass',0,-.13,3.64,4.72,1.63,.085));
      g.sweep('light',[0,y-.66,headZ+.23],[0,-.24,3.62],.11);
    }
  }, f(2,[['1','The cassette enters a movable viewer carriage.','exploded'],['2','The viewer carries the cassette between addressing and projecting positions.','machine',side],['3','The cassette aperture in plan.','search',plan],['4','The transparent plates face each other across the strip passage.','working',end]]),
  f(3,[['5','Springs 28 lift the upper glass until it contacts the opening rim. The idlers hold the film at the traversing plane.','search',end],
    ['6','Perspective showing the viewer assembly.','machine'],
    ['7','The translating carriage keeps the lens mount and clamp separate from the removable U-shaped cassette.','exploded',detail],
    ['8','The clamp lowers the upper glass through the traversing plane and holds the film against plate 24.','working',end],
    ['9','The projected light passes through the glass-closed film plane.','projection',side]])),
  US4249821A: record('Vacuum-belt microfilm camera', (g,state,pose) => {
    const magazines=state==='magazines' || state==='machine';
    g.frame('base',0,0,0,6.72,6.71,.38,.48);
    const a=-2.13,b=2.13,z=.92,r=.33;
    const lanes=[-1.69,-.56,.56,1.69];
    g.frame('support',0,0,.38,5.35,4.18,.52,.27);
    g.box('air',0,0,.58,4.9,3.84,.457);
    for (const x of lanes) {
      g.box('steel',x,0,1.061,.92,4.22,.171);
      for (const cy of [a,b]) {
        roller(g,'support',cy,z,r-.018,.92,x);
        roller(g,'moving',cy,z,r,.47,x);
      }
      const run=[...g.arc([x,b,z],r+.008,90,-90,12),...g.arc([x,a,z],r+.008,-90,-270,12)];
      g.ribbon('dark',[...run,run[0]],.91);
      if (pose.travel !== undefined) for (let y=-1.96+pose.travel%.68;y<1.99;y+=.68) {
        g.box('steel',x,y,1.256,.46,.042,.006);
      }
    }
    for (const x of [-1.13,0,1.13]) {
      let start=-2.11;
      for (const y of [-1.72,-.93,-.16,.61,1.38,1.90]) {
        g.box('steel',x,(start+y-.07)/2,1.061,.21,y-.07-start,.171);
        g.cylinder('air',[x,y,.98],[x,y,1.180],.066);
        start=y+.07;
      }
      g.box('steel',x,(start+2.11)/2,1.061,.21,2.11-start,.171);
    }
    for (const cy of [a,b]) roller(g,'steel',cy,z,.105,5.47);
    for (const x of [-2.49,2.49]) {
      g.box('support',x,b-.19,.43,.273,.79,.48);
      g.cylinder('steel',[x,b-.17,z],[x,b+.38,z],.085);
      g.spring('spring',[x,b-.38,z],[x,b-.105,z],.102,.027,4);
      g.box('steel',x,0,1.308,.29,4.23,.063);
    }
    sheet(g,'film',0,0,1.267,4.66,4.41);
    if (pose.travel !== undefined) {
      for (let y = -1.91 + pose.travel % .96; y < 2; y += .96) {
        g.frame('film',0,y,1.269,4.01,.82,.004,.047);
      }
      if (pose.exposure > .03) g.box('light',0,0,1.281,3.98,.74,.02);
    }
    g.cylinder('steel',[2.39,.71,.61],[3.23,.71,.61],.146,.089);
    g.track('dark',[[3.19,.71,.61],[3.44,1.08,.61],[3.58,1.41,.61]],.125);
    if (magazines) {
      for (const s of [-1,1]) {
        const y=s*4.44;
        const loop=[...g.arc([0,s*3.22,.95],.40,s>0?179:1,s>0?361:-181,14)];
        roller(g,'film',y,2.39,.96,4.70);
        roller(g,'steel',s*3.72,1.71,.211,4.75);
        g.ribbon('film',[[0,y,1.45],[0,s*3.51,1.79],...loop,[0,s*2.15,1.266]],4.65);
        g.box('base',0,s*3.22,.25,5.17,1.25,.25);
        for (const x of [-2.48,2.48]) g.box('support',x,s*3.22,.50,.241,1.25,1.42);
        for (const h of [.72,1.06,1.40]) g.cylinder('steel',[2.53,s*3.22,h],[2.82,s*3.22,h],.098,.053);
      }
    }
    if (state==='shutter') {
      shaft(g,0,0,2.0,1.78,.22,'drive');
      g.box('air',1.39,-.1,2.22,.39,.47,.40);
    }
    if (['control','motor','driver'].includes(state)) {
      g.box('drive',3.28,2.13,.56,.82,.83,.79);
      roller(g,'steel',2.13,.92,.105,1.0,2.83);
      g.box('dark',2.93,-.72,.45,1.08,.94,.39);
    }
  }, f(2,[['1','Forward elevation of the microfilm camera and belt path.','machine',side]]),
  f(3,[['2','Feed and take-up magazines sit on opposite sides of the camera.','magazines',side]]),
  f(4,[['3','Four continuous belts run on crowned pulleys. Fixed vacuum ports in the spaces between the belts draw film onto their common face.','working',plan]]),
  f(5,[['4','Rear elevation exposes rollers and drive side.','machine',[155,45,1]]]),
  f(6,[['5','Shutter and sensor above the transport.','shutter',plan]]),
  f(7,[['6','Logic diagram. The corresponding 3D scene locates the clocked belt drive and sensor.','control',iso]]),
  f(8,[['7','Belt pull-down circuit and the controlled drive.','motor',detail]]),
  f(9,[['8','Stepper driver and phase timing. The scene shows which motor makes the pull-down.','driver',end]]),
  f(10,[['9','Shutter control schematic. The scene identifies the sensing point at the shutter.','shutter',detail]]),
  f(11,[['10','Feed and take-up control. The scene shows the two coupled magazine paths.','magazines',iso]])),
  GB2138152A: record('Transverse vacuum bar and embossed film cover', (g,state,pose) => {
    const station=state==='station';
    const vacuum=pose.vacuum ?? Number(state!=='loading');
    const sweep=pose.sweep ?? (vacuum?1:0);
    const retreat=pose.retreat ?? 0;
    const front=-4.53+6.60*retreat;
    const height=y=> {
      const fall = Math.max(0,Math.min(1,(y+4.5-9*sweep)/1.07));
      return .352+.69*fall*Math.sin(Math.PI*(y-front)/(4.60-front));
    };
    g.frame('base',0,0,-.21,6.22,10.05,.24,.47,.42);
    g.box('glass',0,0,.033,5.21,9.17,.282);
    for (const x of [-2.64,2.64]) g.box('steel',x,0,.10,.281,9.64,.225);
    g.frame('support',0,-4.59,.05,5.69,.67,.26,.23,.17);
    g.box('air',0,-4.59,.117,5.18,.327,.137);
    for (const x of [-2.39,2.39]) {
      shaft(g,x,-4.59,-.38,.112,.51);
      shaft(g,x,-4.59,-.47,.16,.09,'steel');
    }
    const points=Array.from({length:25},(_,i) => front+(4.60-front)*i/24);
    g.ribbon('glass',points.map(y=>[0,y,height(y)]),5.41);
    g.ribbon('film',points.filter(y=>y<4.46).map(y=>[0,y,height(y)-.034]),4.78);
    for (const s of [-1,1]) {
      for (let i=0;i<8;i++) {
        const x=s*(2.45-i*.112);
        for (const y of [front+.28+i*.064,4.37-i*.061]) {
          g.sweep('support',[x-.044,y,height(y)-.019],[x+.062,y+.15,height(y+.15)-.019],.044,.023);
        }
      }
      for (const x of [s*.43,s*.65,s*.87]) {
        const y=front+1.25+.29*Math.abs(x);
        g.sweep('support',[x,y,height(y)-.020],[x,y+.39,height(y+.39)-.020],.041,.025);
      }
      g.box('spring',s*2.61,(front+4.60)/2,.323,.071,4.60-front,.019);
    }
    g.box('glass',0,front+1.56,height(front+1.56),3.12,.21,.035);
    roller(g,'drive',front-.30,.68,.283,5.55);
    roller(g,'steel',front-.30,.68,.095,6.00);
    if(station || pose.retreat !== undefined) {
      g.box('base',0,front-1.10,.44,5.78,1.52,1.68);
      roller(g,'film',front-1.27,1.32,.68,4.97);
      for (const x of [-2.98,2.98]) g.cylinder('steel',[x,-6.14,.20],[x,4.90,.20],.094);
      g.cylinder('steel',[-2.81,front-.43,.526],[2.81,front-.43,.526],.093);
      g.sweep('moving',[2.71,front-.43,.53],[2.71,front-.75,.97],.13);
    }
  }, f(1,[['1 cover','The cover repeats the camera transport drawing.','station',side]]),
  f(2,[['1','Transport moves the cut-film carrier past the camera opening.','station',side]]),
  f(3,[['2','The flexible sheet seals around the transparent platen.','working',plan],['3','The side supports hold the edges of the plastic cover.','working',end],
    ['4','The transverse groove in vacuum bar 44 starts evacuating air at the trailing edge.','working',[156,24,1.18,[0,-4.36,.45,2.98]]]]),
  f(4,[['5','Embossed regions on plastic sheet 37 surround the corners and the narrow viewing window 40.','working',plan],
    ['6','Section of the edge with flexible cover lifted schematically.','loading',end],['7','Short embossed passages let air escape and ease film sliding.','working',detail],
    ['8','The alternative textured surface provides many small air passages.','working',iso]])),
  US4483612A: record('Copy master with opposed flap clamps', (g,state,pose) => {
    const angle=pose.angle ?? (state==='open'?25:0);
    const center=pose.center ?? 0;
    g.frame('base',0,0,0,6.54,7.85,.30,.49,1.38);
    sheet(g,'paper',0,0,.308,4.71,7.96);
    for (const y of [-3.02,0,3.02]) sheet(g,'film',0,y+center,.322,4.42,2.48);
    for (const x of [-2.27,2.27]) {
      g.track('spring',[[x,-3.66,.711],[x,-2.84,.358],[x,2.84,.358],[x,3.66,.711]],.26,.072);
      for (const y of [-3.17,3.17]) g.box('support',x,y,.30,.50,.23,.204);
    }
    const bridge=[];
    for (const s of [-1,1]) {
      const y=s*1.98;
      roller(g,'steel',y,.324,.084,5.64);
      for (const d of [-1,1]) {
        const section=[[-.05,.127],[.58,.107],[.735,.015],[.09,.025]]
          .map(([n,h])=>[y-s*n,.324+d*h]);
        g.around('x',[0,y,.324],-s*d*angle,()=> {
          g.solid(d>0?'moving':'steel',section.map(([p,q])=>[-2.58,p,q]),section.map(([p,q])=>[2.58,p,q]));
          g.box('moving',2.74,y+s*.12,.301+d*.105,.30,.54,.093);
          if(d>0) shaft(g,2.77,y,.248,.055,.34);
          else {
            g.track('spring',[[2.77,y,.271],[2.98,y+s*.18,.223],[2.98,y+s*.34,.223]],.095,.035);
            shaft(g,2.97,y+s*.31,.129,.072,.149);
          }
        });
      }
      const a=angle*Math.PI/180;
      bridge.push([2.83,y+s*(.21*Math.cos(a)+.21*Math.sin(a)),.324+.21*Math.cos(a)-.21*Math.sin(a)]);
    }
    g.sweep('drive',bridge[0],bridge[1],.13,.089);
    g.box('support',3.24,0,.30,.48,1.33,.79);
    g.cylinder('steel',[2.83,0,.65],[3.25,0,.65],.115);
    if (state==='detail') g.box('steel',3.19,1.98,.05,.22,.85,.23);
  }, f(2,[['1','Two upper-and-lower flap pairs open like beaks across the transport path.','open',side],
    ['2','The four flaps close on the front and rear edges while lateral spring strips hold the other two sides.','working',side],
    ['3','The flap axles run across the web. The connecting rod moves both upper flaps together.','working',plan]]),
  f(3,[['4','The upper pin couples to a spring strap on the lower flap. The lower adjusting screw sets the stop.','detail',side],
    ['5','The electromagnet drives the rod linking both upper flap tangs.','detail',detail]])),
  US4761675A: record('Rotatable negative-mask carrier', (g,state,pose) => {
    const exploded=state==='exploded';
    const z=.31+(pose.lift ?? (exploded?1.21:0));
    const open=pose.open ?? (exploded?27:0);
    const angle=pose.angle ?? (state==='turned'?-90:0);
    g.frame('base',0,0,0,7.06,6.76,.31,.89);
    for (const x of [-3.02,3.02]) g.box('base',x,0,.31,1.02,6.74,.23);
    g.box('base',0,-2.94,.31,5.12,.85,.23);
    for (const x of [-1.49,1.49]) g.box('base',x,2.94,.31,2.13,.85,.23);
    for (const x of [-1.56,1.56]) {
      g.track('spring',[[x,-2.89,.57],[x,-2.61,.62],[x,-2.49,.46]],.153,.086);
    }
    g.box('support',-2.95,-2.72,.31,.61,.91,.39);
    shaft(g,-2.95,-2.81,.68,.216,.56,'drive');
    g.around('x',[0,-2.87,.97],-open*.48,()=> {
      g.track('moving',[[-2.93,-2.84,.97],[-2.78,-2.43,.97],[-2.41,-2.20,1.035]],.150);
      for (const h of [1.01,1.18]) g.box('steel',-2.32,-2.20,h,.39,.39,.068);
      g.box('steel',-2.54,-2.20,1.021,.09,.39,.212);
    });
    g.around('z',[0,0,0],angle,() => {
      g.frame('support',0,0,z,5.15,5.15,.202,.42);
      const maskZ=z+.19+(exploded?.34:0);
      g.frame('moving',0,0,maskZ,4.21,4.38,.134,.62,1.47);
      if (z<.38) perforatedStrip(g,{width:3.34,length:7.17,center:pose.travel ?? 0,
        pitch:.46,edge:1.47,holeWidth:.13,holeLength:.169,elevation:()=>maskZ+.136});
      for (const x of [-1.83,1.83]) {
        g.box('steel',x,0,maskZ+.13,.34,4.46,.136);
        g.box('support',x,-2.21,z+.19,.24,.31,.55);
      }
      const pinZ=z+.77;
      g.around('x',[0,-2.20,pinZ],open,() => {
        g.track('moving',[[-1.81,-2.20,pinZ],[-1.78,-1.03,pinZ+.052],[-1.52,0,pinZ+.056]],.185);
        g.track('moving',[[1.81,-2.20,pinZ],[1.78,-1.03,pinZ+.052],[1.52,0,pinZ+.056]],.185);
        g.box('moving',0,-1.18,pinZ+.023,3.58,.29,.12);
        g.frame('steel',0,0,maskZ+.142,3.27,1.93,.137,.29,.260);
        for (const x of [-1.52,1.52]) {
          shaft(g,x,0,maskZ+.254,.064,.62);
          g.spring('spring',[x,0,maskZ+.28],[x,0,pinZ+.031],.091,.021,4);
        }
        for (const s of [-1,1]) g.cylinder('steel',[s*1.76,-2.20,pinZ],[s*2.35,-2.20,pinZ],.067);
      });
      roller(g,'steel',-2.20,pinZ,.087,3.93);
    });
  }, f(2,[['1','First film-feed orientation.','working',plan],
    ['2','The presser frame floats on two spring-loaded pins inside the mask groove.','working',end],
    ['3','Holder 10 and the presser arm pivot separately. The loose tab in the groove transmits the closing motion.','working',side]]),
  f(3,[['4','Lift the nested mask assembly, turn it 90° and reseat it. The alternate tab now engages the fixed holder.','turned',plan],
    ['5','Exploded recess, removable mask and hinged presser.','exploded',iso]])),
  US4774553A: record('Four-edge film gate on a positioning stage', (g,state,pose) => {
    const close=pose.close ?? Number(state==='clamp');
    const dx=pose.x ?? 0, dy=pose.y ?? 0;
    const angle=pose.angle ?? 0;
    const travel=pose.travel ?? 0;
    const glide=.37, filmZ=.686-.081*close;
    g.cylinder('base',[0,0,0],[0,0,.211],3.89,1.62,48);
    g.cylinder('support',[0,0,.222],[0,0,glide],3.51,2.91,48);
    for (const a of [0,120,240]) g.around('z',[0,0,0],a,()=> {
      g.cylinder('steel',[3.32,0,.173],[3.32,0,.315],.171,.073);
      shaft(g,3.32,0,.19,.076,.209);
    });
    g.around('z',[0,0,0],angle,()=> {
      g.cylinder('steel',[dx,dy,.213],[dx,dy,glide],2.20,1.36,40);
      g.frame('support',dx,dy,glide,4.04,7.62,.212,.48,2.73);
      g.box('steel',dx,dy-1.10,.546,3.07,.23,.054);
      g.box('steel',dx,dy+1.10,.546,3.07,.23,.054);
      for (const s of [-1,1]) {
        const x=dx+s*1.47;
        g.box('support',dx+s*1.77,dy,.552,.21,7.61,.224);
        g.box('steel',dx+s*1.525,dy,.723,.219,7.61,.091);
        for (const y of [-3.39,3.39]) roller(g,'drive',dy+y,.512,.165,.31,x);
        const route=[...g.arc([x,dy+3.39,.512],.169,90,-90,12),
          ...g.arc([x,dy-3.39,.512],.169,-90,-270,12),
          [x,dy-1.32,.681],[x,dy-.95,.681-.122*close],
          [x,dy+.95,.681-.122*close],[x,dy+1.32,.681]];
        g.ribbon('dark',[...route,route[0]],.210);
        const pivot=[x+s*.21,dy-2.16,.842];
        roller(g,'steel',pivot[1],pivot[2],.067,.32,pivot[0]);
        g.sweep('moving',pivot,[x+s*.21,dy+2.23,.99-.258*close],.102,.089);
        g.sweep('moving',[x+s*.21,dy,filmZ+.233],[dx+s*1.21,dy,filmZ+.155],.090);
      }
      perforatedStrip(g,{width:3.28,length:7.67,x:dx,center:dy+travel,pitch:.464,
        edge:1.42,holeWidth:.138,holeLength:.186,elevation:y=>.686-.081*close*Math.max(0,1-Math.max(0,Math.abs(y-dy)-.99)/.35)});
      g.frame('moving',dx,dy,filmZ+.009+.18*(1-close),3.12,2.26,.105,.27,.25);
      g.sweep('moving',[dx-1.68,dy+2.23,.99-.258*close],[dx+1.68,dy+2.23,.99-.258*close],.114);
      shaft(g,dx,dy+2.19,1.05,.230,.49,'drive');
      shaft(g,dx,dy+2.19,.99-.258*close,.076,.48);
      const barX=2.68;
      g.box('support',barX,-1.48,.43,.33,.41,.42);
      g.box('support',barX,1.48,.43,.33,.41,.42);
      g.box('moving',barX,dy,.554,.196,3.59,.138);
      g.sweep('steel',[dx+1.84,dy-.63,.637],[barX,dy-.63,.637],.105);
      g.cylinder('drive',[2.89,0,.861],[3.49,0,.861],.311);
      g.cylinder('steel',[2.59,0,.861],[2.91,0,.861],.141,.053);
      g.track('spring',[[2.71,dy-1.48,.693],[2.66,-.13,1.01],[2.66,.14,1.01],[2.71,dy+1.48,.693]],.053);
      for (const [x,y] of [[-2.67,-2.11],[-2.67,2.11],[2.67,2.11]]) shaft(g,x,y,.482,.191,.11,'drive');
      shaft(g,-2.91,0,.543,.224,.28,'drive');
      g.track('dark',[[dx-1.76,dy-2.11,.593],[-2.67,-2.11,.593],[-2.91,0,.593],
        [-2.67,2.11,.593],[2.67,2.11,.593],[dx+1.76,dy+2.11,.593]],.036);
      g.spring('spring',[-3.29,dy+2.11,.601],[dx-1.75,dy+2.11,.601],.081,.025,5);
      g.spring('spring',[3.29,dy-2.11,.601],[dx+1.75,dy-2.11,.601],.081,.025,5);
    });
    if (state==='optics') {
      g.cylinder('drive',[0,0,-1.25],[0,0,-.17],.669,.512);
      shaft(g,0,0,-.87,.483,.14,'glass');
      g.sweep('light',[0,0,-.64],[0,0,.62],.105);
    }
  }, f(2,[['1','The entire guideway moves with the circular bearing pad. It can translate in two directions and rotate for cropping.','working',plan]]),
  f(3,[['2','End elevation through the gate and film entry.','working',end]]),
  f(4,[['3','The capstan moves bar 64 in the feed direction. Its notch transmits motion to the guideway projection while allowing lateral travel.','drive',iso],
    ['4','The cable is anchored at both ends of the sliding bar, on opposite sides of the capstan.','drive',end]]),
  f(5,[['5','Solenoid 46 drives the two lever arms together. Their frame clamps the four edges and depresses the compliant belts into relief channels.','clamp',iso]]),
  f(6,[['6','The pad, lens and guideway share the base reference.','optics',side]])),
};
