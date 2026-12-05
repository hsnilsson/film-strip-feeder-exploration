import { figures as f, record, sheet, roller, shaft, perforatedStrip, iso, plan, end, side, detail } from './geometry.js';

const lens = (g,z,r=.63) => shaft(g,0,0,z,r,.18,'glass');

function bearingPlate(g,z,side,slits) {
  const outer=z+side*.37;
  for (const x of [-2.49,2.49]) g.box('support',x,0,Math.min(z,outer),.37,3.98,.37);
  let start=-1.99;
  for (const next of [...slits,2.12]) {
    const stop=next-.118;
    g.box('support',0,(start+stop)/2,Math.min(z,outer)+ (side<0?0:.051),
      4.65,stop-start,.319);
    for (const x of [-1.17,-.55,0,.55,1.17]) {
      g.box('steel',x,(start+stop)/2,Math.min(z,z+side*.055),.361,stop-start,.054);
    }
    for (const x of [-.87,-.27,.28,.87]) {
      g.track('air',[[x,start+.045,z],[x,stop-.039,z]],.043,.036);
      g.cylinder('steel',[x,(start+stop)/2,z],[x,(start+stop)/2,z+side*.113],.035,.021,12);
    }
    start=next+.118;
  }
  g.cylinder('steel',[2.57,.48,z+side*.217],[3.07,.48,z+side*.217],.167,.098);
  g.cylinder('air',[2.47,.48,z+side*.217],[3.26,.48,z+side*.217],.089);
}

function sphericalMirror(g, centerZ, radius, diameter) {
  const limit=diameter/2;
  const surface=(r,i)=> {
    const theta=i*Math.PI/18;
    return [r*Math.cos(theta),r*Math.sin(theta),centerZ+Math.sqrt(radius*radius-r*r)];
  };
  const apex=[0,0,centerZ+radius];
  for(let i=0;i<36;i++) {
    g.face('glass',[apex,surface(limit/5,i),surface(limit/5,i+1)],false);
    for(let n=1;n<5;n++) {
      const a=limit*n/5, b=limit*(n+1)/5;
      g.face('glass',[surface(a,i),surface(b,i),surface(b,i+1),surface(a,i+1)],false);
    }
  }
  const rimZ=centerZ+Math.sqrt(radius*radius-limit*limit);
  g.cylinder('steel',[0,0,rimZ-.047],[0,0,rimZ+.051],limit+.079,limit-.017,36);
}

function contactPrinter(g) {
  const z=1.57, radius=1.048;
  roller(g,'support',0,z,radius,3.98);
  roller(g,'steel',0,z,.14,4.62);
  for (const x of [-1.52,1.52]) {
    for(let a=0;a<360;a+=20) g.around('x',[0,0,z],a,()=>g.box('steel',x,0,z+radius-.023,.128,.103,.109));
  }
  const threaded=(part,r,high)=>{
    const arc=g.arc([0,0,z],r,163,17,26), y=high?3.11:2.44, h=high?2.16:.80;
    g.ribbon(part,[[0,-4.01,h+.16],[0,-y,h-.16],...arc,[0,y,h-.16],[0,4.01,h+.16]],3.35);
    for(const s of [-1,1]) {
      roller(g,'steel',s*y,h-.35,.213,3.56);
      const center=[0,s*4.32,h-.29];
      roller(g,part,center[1],center[2],.569,3.48);
      for (const x of [-1.74,1.74]) {
        g.cylinder('steel',[x-.034,center[1],center[2]],[x+.034,center[1],center[2]],.624,.519,32);
        for(let angle=0;angle<360;angle+=60) g.around('x',center,angle,()=>
          g.box('steel',x,center[1],center[2]+.088,.045,.080,.493));
      }
    }
  };
  threaded('paper',radius+.026,false);
  threaded('film',radius+.049,true);
  g.box('support',0,0,3.39,3.87,.85,.39);
  g.box('light',0,0,3.355,3.09,.225,.040);
  g.face('light',[[-1.40,0,z+radius+.051],[1.40,0,z+radius+.051],[1.40,0,3.355],[-1.40,0,3.355]],false);
}

function apertureComparison(g) {
  g.frame('support',0,0,0,3.11,2.77,.25,.51);
  sheet(g,'film',0,0,.269,2.06,2.86);
  g.box('steel',.169,.05,.287,.337,.059,.022);
  g.frame('steel',0,0,1.67,1.21,1.05,.075,.263,.234);
  g.cylinder('support',[0,0,1.741],[0,0,2.83],.51,.353,32);
  lens(g,1.79,.335);
  lens(g,2.56,.337);
  shaft(g,0,0,3.14,.36,.065,'glass');
  for (const s of [-1,1]) {
    g.sweep('glass',[.17,0,.316],[s*.31,0,1.746],.044);
    g.sweep('light',[.17,0,.316],[s*.166,0,1.743],.040);
  }
}

export const models = {
  US6020952A: record('Opposed air-bearing film scanner', (g,state,pose) => {
    const optics = ['transmit','single','reflect','fibre'].includes(state);
    const opened=state==='grooves';
    const flight=pose.flight ?? 1;
    const z=opened?1.59:.691+.16*(1-flight);
    const slits=['single','reflect','fibre'].includes(state)?[0]:[-.9,0,.9];
    bearingPlate(g,.48,-1,slits);
    if(opened) g.around('y',[0,0,z],-154,()=>bearingPlate(g,z,1,slits));
    else bearingPlate(g,z,1,slits);
    perforatedStrip(g,{width:4.15,length:6.81,center:pose.travel ?? 0,pitch:.457,edge:1.829,
      holeWidth:.141,holeLength:.170,elevation:()=>.586});
    for (const y of [-2.47,2.47]) {
      roller(g,'moving',y,.367,.216,4.44);
      roller(g,'steel',y,.367,.080,5.02);
    }
    if (!opened) for (const x of [-2.34,2.34]) {
      g.box('base',x,-2.14,.11,.31,.48,.97);
      g.track('spring',[[x,-2.19,1.10],[x,-1.14,1.07],[x,1.14,z+.41]],.22,.057);
      shaft(g,x,1.14,z+.36,.082,.14);
    }
    if (pose.travel!==undefined) g.box('light',0,0,.591,3.29,.047,.012);
    if (optics) {
      if(['transmit','single'].includes(state)) {
        g.box('light',0,0,-1.24,1.62,1.11,.45);
        for(const y of slits) {
          g.box('glass',0,y,.102,3.45,.163,.063);
          for(const x of [-.76,.76]) g.sweep('light',[x,0,-.79],[x*.55,y,.587],.065);
        }
      } else {
        g.box('light',-1.61,0,2.21,.78,.81,.36);
        g.sweep('light',[-1.36,0,2.22],[0,0,.59],.10);
      }
      lens(g,1.73,.72);
      if (state==='fibre') {
        for (const x of [-.31,-.15,0,.15,.31]) g.track('air',[[x,0,1.94],[x-.31,.17,2.44],[x-1.22,1.28,2.79]],.075);
      } else shaft(g,0,0,2.05,.38,.75,'dark');
    }
  },f(2,[['1','Three aligned viewing slits and filter positions read the film as it advances between the air cushions.','transmit']]),
  f(3,[['2','The preloaded flexure lets the upper bearing give vertically while keeping the two viewing planes aligned.','working',end],
    ['3','The two faces carry supply grooves and small metering orifices. The perforation lanes stay clear.','grooves',iso]]),
  f(4,[['4','Single-aperture scanner embodiment.','single',side]]),
  f(5,[['5','Reflective illumination arrangement.','reflect',iso]]),
  f(6,[['6','A fibre bundle collects image light from the air-supported film.','fibre',iso]])),
  US6304315B2: record('Continuous optical film printer with common shaft', (g,state,pose) => {
    const prior=state.startsWith('prior');
    const rays=state==='optical' || state==='aperture';
    if(prior) return state==='prior'?contactPrinter(g):apertureComparison(g);
    for(const x of [-1.63,1.63]) {
      g.cylinder('support',[x-1.34,0,1.74],[x+1.34,0,1.74],1.73,.27,44);
      for (const s of [-1,1]) {
        roller(g,'steel',0,1.74,1.789,.11,x+s*1.28);
        g.cylinder('drive',[x+s*1.34,0,1.74],[x+s*1.44,0,1.74],.456,.197);
      }
      g.ribbon(x<0?'film':'paper',g.arc([x,0,1.74],1.748,-15,178),2.58);
      if (pose.phase !== undefined) {
        for (let a = -12 + pose.phase % 31; a < 176; a += 31) {
          g.ribbon(x<0?'film':'glass',g.arc([x,0,1.74],1.751,a,a+1.8,3),2.39);
        }
      }
    }
    g.cylinder('steel',[-3.18,0,1.74],[3.18,0,1.74],.19);
    if (!rays) {
      g.frame('base',0,0,-.37,6.82,6.94,.37,.42);
      for(const x of [-1.63,1.63]) for(const y of [-2.71,2.71]) roller(g,'moving',y,2.21,.42,2.72,x);
    }
    const center=2.14, primary=3.54, secondary=primary/2;
    sphericalMirror(g,center,primary,4.65);
    sphericalMirror(g,center,secondary,1.47);
    if(state!=='optical') for(const s of [-1,1]) {
      g.around('y',[s*1.63,0,3.66],s*32,()=>g.box('glass',s*1.63,0,3.63,.69,.723,.089));
      g.around('y',[s*1.07,0,4.29],s*39,()=>g.box('glass',s*1.07,0,4.264,.60,.69,.086));
    }
    for(const k of [-.43,-.15,.15,.43]) {
      const y=.16+k*.34;
      const flex=x=>center+Math.sqrt(primary**2-x*x-y*y);
      const from=-1.53+k*.49, to=1.53+k*.49;
      const ray=[[from,y,flex(from)],[k*.43,y,center+Math.sqrt(secondary**2-(k*.43)**2-y*y)],
        [to,y,flex(to)]];
      if(state!=='optical') {
        ray.unshift([-1.63+k,-.34,3.46],[-1.63+k,0,3.66],[-1.07+k,0,4.29]);
        ray.push([1.07+k,0,4.29],[1.63+k,0,3.66],[1.63+k,-.34,3.46]);
      }
      g.track('light',ray,.043,.041);
    }
  },f(2,[['1','The master rides outside the receiving film on the same sprocket. The two strips wrap at different radii below the light slit.','prior',side]]),
  f(3,[['2','Two side-by-side films wrap the common drum axis while the relay links their image lines.','working']]),
  f(4,[['3A','In the earlier imaging geometry, the illumination cone underfills the entrance pupil.','prior-aperture',end],['3B','Illumination and imaging apertures at separated film lines.','aperture',end]]),
  f(5,[['4A','The larger concave mirror reflects twice. Between those reflections the beam meets a convex mirror of half the radius.','optical',end],
    ['4B','The unfolded Offner relay shows the two conjugate paths. Folding mirrors bring the film lines next to each other in the assembled machine.','optical',side]]),
  f(6,[['5','Perspective of the second implementation with film paths and optical group.','working',iso]])),
  US6501530B2: record('Projector optics with film-margin heating', (g,state,pose) => {
    const prior=state.startsWith('prior');
    const profile=state.includes('profile');
    const local=state.startsWith('gate');
    const fly=state.startsWith('fly');
    const heat= (pose.expose ?? 0)*(1-.58*(pose.margin ?? 0));
    const rotation=pose.shutter ?? 0;
    g.frame('base',0,0,0,5.25,5.94,.28,.66,2.24);
    for (const x of [-1.76,1.76]) g.box('steel',x,0,.26,.191,5.42,.049);
    const marginWidth=.27;
    for (const y of [-.78,.78]) g.box('base',0,y,0,3.55,.11,.284);
    if(!prior) for (const x of [-1.64,1.64]) for (const y of [-.57,.57]) {
      g.frame('support',x,y,.154,.50,.92,.116,.115,.098);
      if((pose.margin ?? 1)>.02) g.box('light',x,y,.316,marginWidth,.85,.023);
    }
    perforatedStrip(g,{width:4.02,length:6.36,center:pose.travel ?? 0,pitch:.43,edge:1.824,
      holeWidth:.138,holeLength:.170,elevation:y=>.316+.095*heat*Math.max(0,1-(y/.72)**2)});
    if (pose.travel !== undefined) {
      g.frame('film',0,pose.travel,.314,3.12,1.44,.007,.05);
      if (pose.expose > .02) g.box('light',0,0,.334,2.88,1.21,.018);
    }
    for(const x of [-1.98,1.98]) for(const y of [-1.92,1.92]) {
      g.box('support',x,y,.309,.24,1.26,.16);
    }
    if (profile) {
      if(state==='prior-profileRing'){
        for(const [r,w] of [[1.79,.11],[1.32,.105],[.94,.095]]) g.cylinder('light',[0,0,.328],[0,0,.35],r,r-w);
      } else g.box('light',0,0,.32,2.55,3.31,.035);
      return;
    }
    const top=local?2.63:6.25;
    if(!local) {
      shaft(g,0,0,top,.18,.42,'light');
      g.cylinder('support',[0,0,top+.25],[0,0,top+.46],1.54,.65,32);
      if(fly) {
        for(const [x,y] of [-.48,0,.48].flatMap(x=>[-.48,0,.48].map(y=>[x,y]))) {
          for(const z of [3.82,4.33]) g.box('glass',x,y,z,.43,.43,.14);
        }
        lens(g,5.03,.91);
      }
    }
    if(state!=='gate-film') lens(g,local?1.67:2.38,local?.84:1.13);
    for(const s of [-1,1]) for(const y of [-.59,.59]) {
      const far=prior?s*.81:s*1.80;
      if(state!=='gate-film') g.track('light',[[0,y*.3,top],[s*.55,y*.75,2.49],[s*.89,y*.77,.335]],.073,.061);
      if(!prior && (pose.margin ?? 1) > .02) {
        if (state==='gate-secondary') {
          g.cylinder('glass',[far,y,1.32],[far,y,1.41],.27);
          g.track('light',[[far*.43,y*.46,2.28],[far,y,1.36],[far*.92,y,.343]],.047);
        }
      }
    }
    if(!prior && (pose.margin ?? 1)>.02)
      for (const y of [-.81,.81]) g.box('light',0,y,.322,3.01,.087,.021);
    if(fly||state==='beamB') {
      for(const s of [-1,1]) {
        const topPipe=[s*1.04,0,4.13], foot=[s*1.83,0,.34];
        if(state==='flyC') {
          g.cylinder('glass',[s*1.04,0,4.03],topPipe,.29);
          g.track('glass',[topPipe,[s*1.50,0,3.56],[s*1.95,0,2.69],[s*2.09,0,1.54],[s*1.90,0,.78]],.26,.23);
          g.sweep('light',[s*1.90,0,.78],foot,.082);
        } else {
          const z=state==='beamB'?1.58:2.96;
          g.around('y',[s*1.35,0,z],s*23,()=>g.box('glass',s*1.35,0,z,.60,.58,.16));
          g.track('light',[[0,0,top],[s*1.35,0,z],foot],.07);
        }
      }
    }
    if (state==='timing' || pose.shutter!==undefined) {
      g.around('z',[1.04,-.48,.96],rotation,()=>{
        shaft(g,1.04,-.48,.86,.27,.12,'steel');
        for(const a of [0,180]) g.around('z',[1.04,-.48,.92],a,
          ()=>g.box('drive',.12,-.48,.886,1.38,1.61,.083));
      });
      g.box('drive',2.54,-1.72,.45,.72,.47,.289);
    }
  },f(2,[['1','Prior projector, its light source and film gate.','prior',iso]]),
  f(3,[['2A','Prior-art spot profile drawn on its film plane.','prior-profileRing',plan],['2B','Irradiance section. The scene shows the plane sampled by the curve.','prior-profileRing',detail]]),
  f(4,[['3','Alternate prior arrangement of the light-conditioning elements.','prior',iso]]),
  f(5,[['4','Prior transmission path in side section.','prior',side]]),
  f(6,[['5A','Earlier rectangular illumination field at the film.','prior-profile',plan],['5B','Intensity section across the same illuminated area.','prior-profile',detail]]),
  f(7,[['6A','The primary aperture defines the image beam. Auxiliary openings allow heating beside and between the frames.','gate-primary',iso],
    ['6B','Heat in the margins changes the stress that would otherwise bow the image area.','gate-primary',end]]),
  f(8,[['7','The timing chart links film movement, shutter and heating. The scene identifies the drive and illuminated areas.','timing']]),
  f(9,[['8','First illumination arrangement and fly’s-eye elements.','flyA',side]]),
  f(10,[['9','The traditional elliptical-reflector lamp gains separate steering optics for spill light.','beamB',side]]),
  f(11,[['10','The alternate fly’s-eye system couples spill light into pipes that end near the film margins.','flyC',iso]]),
  f(12,[['11','Targeted areas lie beside and between the image regions.','gate-film',iso],['12','Auxiliary optics direct additional light to the designated areas.','gate-secondary',end]])),
  US7106480B2: record('Film scanner with sprung focusing arm', (g,state,pose) => {
    const paired=state==='paired';
    const screw=state==='screw';
    const media=pose.media ?? (state==='tilted'?6:0);
    const forwardSpring=state==='spring-between';
    const overhead=state==='spring-above';
    const pivot=forwardSpring||overhead?2.04:.45;
    const press=overhead?-1.21:forwardSpring?.88:2.11;
    const foot=-1.54;
    const mediaAxis=.54, scan=pose.scan ?? 0;
    const contact=.89;
    const joint=overhead?1.67:1.40;
    const radians=media*Math.PI/180;
    const heightAt=(x)=>(contact-mediaAxis-x*Math.sin(radians))/Math.cos(radians)+mediaAxis;
    const separation=(angle)=>{
      const rx=foot-pivot, rz=contact-joint;
      const x=scan+pivot+rx*Math.cos(angle)+rz*Math.sin(angle);
      const z=joint+rz*Math.cos(angle)-rx*Math.sin(angle);
      return z-heightAt(x);
    };
    let lo=-.40, hi=.40;
    for(let i=0;i<16;i++) {
      const m=(lo+hi)/2;
      if(separation(m)>0) hi=m;
      else lo=m;
    }
    const tilt=(lo+hi)/2*180/Math.PI;
    g.frame('base',0,0,0,6.84,6.27,.38,.54);
    g.around('y',[0,0,mediaAxis],media,()=>{
      g.frame('support',0,0,.41,5.15,5.18,.21,.55);
      sheet(g,'film',0,0,.625,3.94,4.56);
      for (const y of [-1.79,1.79]) g.box('steel',0,y,.632,5.12,.501,.258);
      if(paired) g.frame('support',-foot,0,.63,.92,4.21,.26,.16);
    });
    g.around('y',[scan+pivot,0,joint],tilt,()=>{
      g.frame('moving',scan,0,joint-.07,5.07,1.35,.249,.24,.212);
      const head=(local)=>{
        const x=local+scan;
        g.frame('moving',x,0,1.08,.88,3.83,.28,.16);
        const shoe=[[-.42,1.17],[.36,1.17],[.36,1.019],[.10,contact],[-.10,contact],[-.42,1.038]];
        for(const y of [-1.79,1.79]) g.solid('steel',shoe.map(([dx,z])=>[x+dx,y-.11,z]),
          shoe.map(([dx,z])=>[x+dx,y+.11,z]));
        g.box('glass',x,0,1.067,.169,1.43,.05);
        shaft(g,x,0,1.20,.25,.127,'glass');
        g.around('y',[x,0,1.41],-43,()=>g.box('glass',x,0,1.401,.52,.75,.046));
        g.cylinder('glass',[x,0,1.48],[scan+.89,0,1.48],.223);
        g.box('drive',scan+1.23,0,1.31,.38,.53,.44);
        g.sweep('light',[x,0,.59],[x,0,1.43],.041);
      };
      head(foot);
      if(paired) head(-foot);
    });
    if (overhead) {
      g.sweep('support',[2.82,.44,.4],[2.82,.44,2.51],.22);
      g.sweep('support',[2.82,.44,2.51],[-1.41,.44,2.51],.20);
      shaft(g,scan+pivot,0,joint,.16,.81,'dark');
      g.spring('spring',[scan+press,0,1.67],[scan+press,.36,2.48],.15);
    } else {
      g.box('support',scan+pivot,0,.36,.33,.41,joint-.36);
      g.cylinder('steel',[scan+pivot,-.53,joint],[scan+pivot,.53,joint],.095);
      const armHeight=joint+(pivot-press)*Math.sin(tilt*Math.PI/180);
      g.track('spring',[[scan+press+.31,0,.604],[scan+press+.39,0,.744],[scan+press,0,armHeight]],.137,.045);
    }
    g.box('moving',scan+foot,0,.32,.72,2.08,.20);
    g.box('light',scan+foot,0,.522,.361,1.71,.074);
    g.box('support',scan,-1.96,.29,5.14,.314,.208);
    if(screw || state==='assembly' || pose.scan!==undefined){
      g.cylinder('steel',[-2.95,-2.68,.47],[2.94,-2.68,.47],.16);
      for(const x of [-1.37,1.37]) g.cylinder('drive',[scan+x-.19,-2.68,.47],[scan+x+.19,-2.68,.47],.24,.164);
      for(let x=-2.8;x<2.8;x+=.23) g.cylinder('moving',[x,-2.68,.47],[x+.06,-2.68,.47],.166,.14,12);
    }
  },f(2,[['1','Scanner structure carries the optics and moving media holder.','assembly',iso]]),
  f(3,[['2','The optical and media-holder parts are biased together.','working',side]]),
  f(4,[['2-1','The rear spring rocks the module about its fulcrum and holds the two guide shoes against the media rails.','working',end],
    ['3-1','The reflector, lens and sensor keep their spacing as the slotted pressure guide rides the media reference.','working',end]]),
  f(5,[['3-2','The contact guide follows the tilted reference surface.','tilted',end],['3-3','The paired view shows two focus windows and their local film-plane references.','paired',end]]),
  f(6,[['4','Alternate carrier and lens reference.','working',side],['5','A pair of capture positions can share the moving media holder.','paired',end]]),
  f(7,[['6-1','The tension device sits between the pressure guide and the rear fulcrum.','spring-between',end],['6-2','The spring and fulcrum are both above the optical arm in this alternative.','spring-above',end],['7','Lead screw and mounting block drive the relative scan motion.','screw',iso]])),
  US7210259B2: record('Sliding-lid holder with guided flattening bar', (g,state,pose) => {
    const prior=state==='prior';
    const apart=state==='exploded' || state==='top';
    const locked=state==='locked';
    const shift=pose.shift ?? (locked?.72:0);
    const z=pose.z ?? (apart?1.45:.435);
    const angle=pose.angle ?? (state==='top'?41:0);
    const travel=.31*shift/.72;
    g.frame('base',0,0,0,6.59,7.38,.42,.72);
    const bows=.26*(1-shift/.72);
    const width=2.46+travel*.50;
    const points=Array.from({length:19},(_,i) => {
      const t=i/9-1;
      return [t*width+travel*.50,0,.426+bows*(1-t*t)];
    });
    g.ribbon('film',points,6.17,[0,1,0]);
    for(const s of [-1,1]){
      g.box('support',s*3.108,0,.42,.17,6.84,.255);
      if(!prior){
        for(const y of [-2.57,-.85,.86,2.57]) g.box('steel',s*2.95,y,.602,.29,1.15,.071);
        if(s>0) for(const y of [-2.19,0,2.15]) {
          // Each pin slides within an open pocket, whose inner wall moves outward in plan.
          const cut = [[2.56,y-.147],[2.67,y-.147],[2.97,y+.88],
            [2.83,y+.89],[2.56,y+.06]];
          g.solid('support',cut.map(([x,y])=>[x,y,.42]),cut.map(([x,y])=>[x,y,.545]));
          g.box('support',3.115,y+.38,.42,.14,1.04,.132);
        }
      }
    }
    g.around('x',[0,-3.39+shift,z+.106],angle,()=>{
      g.frame('moving',0,shift,z+.09,6.29,6.93,.18,.385,.39);
      if(prior) {
        g.box('spring',2.30,shift,z-.010,.30,6.14,.097);
        return;
      }
      const x=2.38+travel;
      g.box('steel',-2.49,shift,z+.04,.241,6.47,.14);
      g.box('moving',x,shift,z+.037,.348,6.45,.142);
      g.box('spring',x-.09,shift,z-.009,.252,6.26,.051);
      for (const y of [-2.19,0,2.15]) {
        shaft(g,x+.27,y+shift,z-.021,.071,.165);
        g.sweep('steel',[x,y+shift,z+.093],[x+.27,y+shift,z+.091],.085);
      }
      for (const y of [-1.74,1.74])
        g.spring('spring',[x+.16,y+shift,z+.148],[2.99,y+shift,z+.146],.066,.023,4);
      for(const s of [-1,1]) {
        for (const y of [-1.99,0,1.99]) g.box('steel',s*3.07,y+shift,z+.041,.239,.28,.077);
        g.cylinder('steel',[s*2.74,-3.39+shift,z+.095],[s*3.30,-3.39+shift,z+.095],.082);
      }
    });
  },f(2,[['1','Prior film holder with a fixed recess.','prior',side]]),
  f(3,[['2','Enlarged edge section of the earlier design.','prior',end]]),
  f(4,[['3','Separated base, lid and spring-mounted flatting bar.','exploded',iso]]),
  f(5,[['4','The lid recess holds a spring-loaded longitudinal rod with three cylindrical guide pins and a rubber contact strip.','top',iso]]),
  f(6,[['5A','Two parts of the holder before being brought together.','exploded',iso],['5B','The lid is placed on its base before the sliding stroke.','working',iso]]),
  f(7,[['6','Closing the lid rests the rubber strip on the film. Each pin starts against the inboard wall of its slot.','working',end],
    ['8','As the lid slides lengthwise, the sloping slot walls move the rod sideways to stretch the film.','locked',end]]),
  f(8,[['7','Initial combination. The gap leaves room before the lid is slid.','working',detail]]),
  f(9,[['9','After sliding, the guided member presses the film.','locked',detail]])),
  US20240364825A1: record('Drop-in cap film holder on scanner glass', (g,state,pose) => {
    const prior=state.startsWith('prior');
    const lifted=state.endsWith('exploded') || state.endsWith('positive');
    const join=state==='join';
    const negative=-1.24, positive=1.42;
    const length=8.10, top=.397;
    // Thin plate between the through-slots. Each short end has an opposed step.
    const module=(offset)=>{
      const plate=(x,y,w,d)=>g.box('base',x,offset+y,.165,w,d,top-.165);
      for(const [x,w] of [[-2.67,.43],[.075,.37],[2.67,.47]]) plate(x,0,w,length);
      for (const s of [-1,1]) for (const x of [negative,positive]) {
        const extension=prior?0:(x*s>0?.19:-.19);
        const endY=length/2+extension;
        const start=x===negative?3.56:3.60;
        const notchRadius=x===negative?.30:0;
        const left=x===negative?-2.455:.26, right=x===negative?-.11:2.435;
        const bridge=(a,b,depth)=>{
          const inner=start+depth;
          plate((a+b)/2,s*(inner+endY)/2,b-a,endY-inner);
        };
        if(!notchRadius) bridge(left,right,0);
        else {
          bridge(left,x-notchRadius,0);
          bridge(x+notchRadius,right,0);
          for(let i=0;i<10;i++) {
            const a=x-notchRadius+2*notchRadius*i/10, b=a+2*notchRadius/10;
            bridge(a,b,Math.sqrt(Math.max(0,notchRadius**2-((a+b)/2-x)**2)));
          }
        }
      }
      for(const y of [-1.80,0,1.80]) plate(1.345,y,2.18,.18);
      for(const y of [-2.70,-.90,.90,2.70]) {
        for(const x of [.315,2.375]) {
          g.box('support',x,offset+y,.165,.20,1.62,.075);
          for(const d of [-1,1]) g.box('base',x,offset+y+d*.533,.24,.20,.555,top-.24);
        }
        if(state.endsWith('positive')) {
          g.frame('moving',positive-.077,offset+y,1.57,1.858,1.59,.144,.239);
          sheet(g,'film',positive-.077,offset+y,1.60,1.39,1.12);
        }
      }
      for(const x of [negative-1.103,negative+1.103]) {
        if(prior) g.box('support',x,offset,.165,.31,7.12,.10);
        else g.box('spring',x,offset,.164,.125,7.05,.153);
      }
      if(!state.endsWith('positive')) {
        const z=pose.film ?? (lifted?1.26:prior?.269:.179);
        const curl=pose.curl ?? (lifted||prior?.11:0);
        perforatedStrip(g,{x:negative,width:2.07,length:7.03,center:offset,pitch:.377,edge:.934,
          holeWidth:.112,holeLength:.125,elevation:y=>z+curl*(1-((y-offset)/3.515)**2)});
        if(prior) g.frame('moving',negative,offset,lifted?1.98:.281,2.33,7.15,.122,.19);
        else g.box('moving',negative,offset,pose.cap ?? (lifted?1.97:.181),2.066,7.02,.216);
      }
    };
    const spacing=pose.spacing ?? .48;
    g.box('glass',0,0,0,6.42,join?17.95:8.83,.165);
    module(join?-(length+spacing)/2:0);
    if(join) module((length+spacing)/2);
  },f(1,[['1 cover','The abstract repeats the exploded holder, cap and film drawing.','exploded']]),
  f(2,[['1','The strip and flat-bottomed cap fit the long through-slot. Finger recesses at its ends provide access.','exploded']]),
  f(3,[['2','Four individual through-slots accept mounted positives beside the long negative channel.','positive']]),
  f(4,[['3','The flat cap holds the negative against the scan glass. Elastic pads guide its edges and close the gaps beneath the holder.','working',end]]),
  f(5,[['4','The opposed buckling blocks and grooves mate to extend both film lanes end to end.','join',iso]]),
  f(6,[['5','Earlier frame and film stack in exploded view.','prior-exploded']]),
  f(7,[['6','Four mounted positives are aligned with the predecessor’s openings.','prior-positive',iso]]),
  f(8,[['7','The earlier holder supports the negative on ledges beneath an open retaining frame, leaving space for the strip to bow.','prior',end]])),
};
