import { f, record, sheet, roller, shaft, end, side, iso, plan, detail, pile, tray, film, gear, belt } from './shared.js';
import { sheetOnPath } from './sheet-path.js';
import { drawCammedPin } from './cammed-pin.js';
import { drawDarkslide } from './darkslide.js';

function pendulumFeed(g, { position, wedge, peel, fall }) {
  const lower = 1.31, upper = 5.03, halfWidth = 2.26;
  const tilt = (z) => .04 - Math.tan(Math.PI/18)*(z-lower);
  const swing=Math.asin(position/3.40)*180/Math.PI;
  const rise=3.40*(1-Math.cos(swing*Math.PI/180));
  g.frame('base',0,0,0,5.62,3.28,.23,.31);
  for (const x of [-2.38,2.38]) {
    g.sweep('support',[x,-.41,lower],[x,-1.06,upper],.26,.19);
    g.box('support',x,-.81,.37,.23,.29,4.65);
  }
  g.track('support',[[0,-.96,4.97],[0,-.77,3.66],[0,-.43,1.73]],4.57,.156);
  for (const x of [-1.68,1.68]) g.box('support',x,-.43,1.27,1.14,.28,.45);
  for (let i = 7; i >= 0; i--) {
    const cut = (i % 2 ? .64 : -.64);
    const y = -.072*i, drop = i ? 0 : fall;
    const bend = i ? 0 : peel;
    const edge = (z) => [y+tilt(z)+bend*(1-(z-lower)/(upper-lower)*.76), z-drop+rise];
    const draw = (left, right, path) => film(g,path,right-left,i ? 'glass' : 'film',(left+right)/2);
    draw(-halfWidth,halfWidth,[edge(lower+.13),edge(upper)]);
    draw(-halfWidth,cut-.16,[edge(lower),edge(lower+.13)]);
    draw(cut+.16,halfWidth,[edge(lower),edge(lower+.13)]);
  }
  const pivot=[0,-1.03,4.48];
  roller(g,'steel',pivot[1],pivot[2],.109,5.05);
  for(const x of [-2.36,2.36]) roller(g,'support',pivot[1],pivot[2],.192,.219,x);
  g.around('y',pivot,-swing,()=>{
    const y=wedge-.62, z=1.08;
    g.sweep('moving',pivot,[0,y-.16,z],.204,.167);
    g.cylinder('steel',[0,y-.28,z],[0,y+.61,z],.066,0,14);
    g.cylinder('moving',[0,y-.18,z],[0,y+.27,z],.228,.069,24);
    g.cylinder('steel',[0,y+.27,z],[0,y+.40,z],.126,.067,16);
    const tip=[[-.12,z+.075],[.12,z+.075],[.055,z+.373],[-.055,z+.373]];
    g.solid('steel',tip.map(([x,zz])=>[x,y+.37,zz]),tip.map(([x,zz])=>[x,y+.50,zz-.025]));
  });
}

function thicknessGauge(g,angle) {
  const x=-1.52, pivot=[x,2.52,1.486];
  g.track('support',[[x,1.49,.89],[x,1.91,1.048],[x,2.42,1.048],[x,2.78,.93]],.57,.108);
  g.box('support',x,2.58,1.38,.66,.42,.18);
  g.sweep('spring',pivot,[x,2.23,1.412],.29,.047);
  g.around('x',pivot,angle,()=>{
    const arm=[[2.42,1.52],[2.12,1.50],[1.897,1.258],[1.90,1.189],[2.00,1.081],
      [2.14,1.098],[2.27,1.367],[2.42,1.377]];
    g.solid('moving',arm.map(([y,z])=>[x-.098,y,z]),arm.map(([y,z])=>[x+.098,y,z]));
    g.box('steel',x,2.06,1.48,.074,.117,.426);
  });
  for(const s of [-1,1]) g.box('support',x+s*.246,2.057,1.695,.25,.27,.39);
  g.box('drive',x-.116,2.057,1.80,.097,.171,.172);
  g.box('dark',x+.123,2.057,1.80,.072,.162,.144);
}

export const models = {
  US3966189A: record('Self-tightening toggle retard pad', (g,state,pose) => {
    const reverse=state==='reverse';
    const bypass=state==='bypass';
    const zipped=state==='towed';
    const isolated=state==='drive';
    if(!isolated) {
      const stock=state==='empty'?0:.76;
      const drawer=state==='drawer';
      const pivot=[0,1.40,.88];
      const angle=pose.pad ?? (reverse?22:-9);
      const rad=angle*Math.PI/180;
      const padContact=1.327+(1.334-pivot[2])*(Math.cos(rad)-1)+(.62-pivot[1])*Math.sin(rad);
      const beltSpan=Math.max(1.326,padContact+.015);
      const center=-.89, from=-1.05,to=1.05, z=1.77;
      const carrier=(draw)=>g.around('x',[0,1.60,1.78],drawer?-23:0,draw);
      tray(g,{y:-1.76-(drawer?.62:0),length:5.28,wall:1.11,back:false});
      if(stock) pile(g,{y:-1.76-(drawer?.62:0),length:4.95,height:stock});
      carrier(()=>{
        for(const y of [from,to]) {
          roller(g,'drive',y,z,.431,2.36,center);
          roller(g,'steel',y,z,.098,4.59);
        }
        const path=[...g.arc([center,from,z],.444,90,270,18),[center,.62,beltSpan],
          ...g.arc([center,to,z],.444,-90,90,18)];
        g.ribbon('dark',[...path,path[0]],2.37);
        for(const x of [-2.32,2.32]) g.sweep('support',[x,-1.44,1.82],[x,1.60,1.78],.224);
        g.around('x',pivot,angle,()=>{
          g.box('moving',center,.763,1.154,2.48,.91,.145);
          g.box('spring',center,.696,1.299,2.36,.74,.035);
          for(const x of [-2.07,.27]) {
            g.box('moving',x,1.172,.917,.165,.266,.312);
            for(const y of [1.29,1.50]) g.box('moving',x,y,.764,.165,.105,.25);
          }
          shaft(g,-.84,1.33,.924,.073,.204,'steel');
        });
        roller(g,'steel',pivot[1],pivot[2],.067,2.71,center);
        shaft(g,-.85,.56,1.405,.070,.189,'steel');
        g.box('support',center,1.53,1.04,2.61,.288,.106);
        g.ribbon('support',[[0,-.55,1.83],[0,-.14,1.62],[0,.81,1.60],[0,1.32,1.50]],4.29);
        for(const x of [-2.09,2.09]) g.sweep('support',[x,-.55,1.83],[x,.16,1.62],.329,.078);
      });
      if(drawer) g.box('moving',0,.61,.64,4.54,.14,.53);
      if(state!=='empty') {
        const curve=pose.buckle ?? (state==='buckle'?.50:state==='assist'?.31:.12);
        const route=[[-4.30,1.04],[-1.44,1.04],[-1.05,1.30],[.62,Math.min(padContact+.008,beltSpan-.007)],
          [1.26,1.29],[1.67,1.35+.45*curve],[2.08,1.31+curve],[2.72,1.30],[2.98,1.29],[4.55,1.29]];
        if (!drawer) {
          if (pose.lead === undefined) film(g,route,4.36,'paper');
          else sheetOnPath(g,route,pose.lead,4.1,4.36);
        }
        g.track('support',[[0,-.23,1.09],[0,1.11,1.155],[0,1.65,1.195],[0,2.11,1.204],[0,3.12,1.204]],4.49,.117);
      }
      if(zipped) {
        for(const x of [-1.48,1.48]) g.around('z',[x,2.93,1.1],x>0?-8:8,()=>{
          roller(g,'drive',2.93,1.55,.25,1.3,x); roller(g,'drive',2.93,1.05,.25,1.3,x);
        });
      } else {
        for(const z of [1.04,1.55]) roller(g,'drive',2.93,z,.25,4.57);
      }
      if(!drawer) {
        const gate=pose.gate ?? (bypass?65:0);
        roller(g,'steel',3.09,1.64,.075,4.7);
        g.around('x',[0,3.09,1.64],gate,()=>{
          g.ribbon('moving',[[0,2.48,1.63],[0,2.72,1.56],[0,3.10,1.57]],4.31);
          for(const x of [-1.76,-.88,0,.88,1.76]) g.box('moving',x,2.68,1.253,.138,.101,.312);
        });
        for(const x of [-1.68,-.58,.59,1.68])
          g.sweep('steel',[x,1.49,1.79],[x,1.91,1.39+(pose.buckle ?? 0)*.46],.114,.061);
        g.box('dark',2.40,2.27,1.03,.22,.35,.27);
        g.sweep('steel',[2.36,2.10,1.20],[2.05,2.29,1.36],.068,.048);
        if(state==='assist'||state==='buckle')
          g.sweep('moving',[-2.21,1.62,1.29],[2.21,1.62,1.29],.17,.102);
      }
      if(state==='both') {
        pile(g,{y:-1.76,z:2.33,length:4.95,height:.78});
        belt(g,{x:1.28,from:-1.25,to:1.15,z:2.02,radius:.23,width:1.2});
      }
    }
    if(isolated||state==='control'||state==='drawer'){
      const shift=state==='drawer'?-.64:0;
      const pivotY=1.60+shift, driveZ=1.78, fixedY=2.93;
      roller(g,'steel',fixedY,1.04,.102,5.63);
      gear(g,2.59,fixedY,1.04,.818,.153);
      roller(g,'steel',pivotY,driveZ,.102,5.47);
      gear(g,2.59,pivotY,driveZ,.565,.151);
      g.cylinder('steel',[2.37,pivotY,driveZ],[2.54,pivotY,driveZ],.343,.185);
      g.cylinder('drive',[2.13,pivotY,driveZ],[2.39,pivotY,driveZ],.317,.138);
      belt(g,{x:2.24,from:-1.05+shift,to:pivotY,z:driveZ,radius:.234,width:.135});
      g.sweep('support',[2.11,-1.05+shift,driveZ],[2.11,pivotY,driveZ],.235,.183);
      for (const y of [-.54+shift,.55+shift]) g.box('moving',2.24,y,driveZ+.174,.189,.27,.112);
    }
  },f(1,[['6 cover','Cover illustration of the driven belt and pivoted retard pad.','working',side]]),
  f(2,[['1','Feeding assembly in its installed position.','working']]),
  f(3,[['2','The drawer extends for loading and separates from its drive.','drawer',iso]]),
  f(4,[['3A','The downstream pin lets forward drag turn the L-shaped pad carrier into the unsupported belt, up to its stop.','working',side],
    ['3B','Backward pull rotates the forked carrier against the opposite adjustment screw and relieves belt deflection.','reverse',side]]),
  f(5,[['4','Two gears engage when the drawer closes. The clutch and timing belt carry drive from the registration shaft to the feeder pulley.','drive',iso],
    ['12','Alternative lever before helping a buckle form.','assist',side],
    ['13','The assist moves the sheet toward the registration rolls.','buckle',side]]),
  f(6,[['5A','A sheet holds the sensing linkage in its loaded position.','working',side],
    ['5B','In the empty position the sensing linkage changes state.','empty',side]]),
  f(7,[['6','The forked pad rides around a transverse pin below the belt. The downstream tabs and upper guide share a single pivoting gate.','working',side],
    ['7','Alternative arrangement with the registration path and both feeds.','both',side]]),
  f(8,[['8','Buckle-height control flow diagram and the associated gate and sensor location.','buckle',iso],
    ['9','Electrical schematic for the buckle-height system. Its controlled part is shown in 3D.','control',iso]]),
  f(9,[['10','Timing diagram for the coupled feed and registration functions.','buckle',side],
    ['16A','Plan of a sheet constrained at the separator and registration rolls.','working',plan],
    ['16B','End view of those roller contacts.','working',end],
    ['17A','A pre-registration bump changes the region between the two contacts.','buckle',plan],
    ['17B','End view of the guide and pre-registration bump.','buckle',end],
    ['18A','Toe-out of the two registration rolls.','towed',plan],
    ['18B','Roller toe-out viewed from the feed end.','towed',end]]),
  f(10,[['11A','Pivoted chute in the feeding position.','working',iso],
    ['11B','The bypass chute opens access for another feed path.','bypass',iso]]),
  f(11,[['14','Top and bottom feeders sit on opposite sides of the shared path.','both',side],
    ['15A','One belt feeds from above the tray toward registration.','both',side],
    ['15B','The opposite belt can feed from below.','both',[-86,23,1]]])),

  US4179114A: record('Cam-sequenced pin and film bow',drawCammedPin,
    f(1,[['drawing cover','A common rotating body drives three tracks for the pivot frame, the pin lever and the sheet guide.','working',side]]),
    f(2,[['1','A single bent lever places its pin on the film margin. The V-shaped pickup guide spans the cassette.','working',end],
      ['4','The V-shaped guide pivots into the bow and brings its discharge roller to the driven band on the cam body.','bow',side]]),
    f(3,[['2','The outer track holds the pivot frame up with the pin clear of the film.','working',side],
      ['3','The frame’s weight settles onto the inclined pin. The lever then moves the upper film along its own plane to create the bow.','touch',side]])),

  US4239202A: record('Pendulum-plough dispenser for notched X-ray film', (g,state,pose) => {
    pendulumFeed(g,pose.fall!==undefined?pose:{
      position:state==='detail'?-.64:state==='peel'?-.20:0,
      wedge:state==='working'?.20:.13,peel:state==='peel'?.55:0,fall:state==='peel'?.85:0,
    });
  },f(1,[['1 cover','The cover repeats the dispenser with the traversing pendulum.','working',end]]),
  f(2,[['1','A pendulum swings the stack-support roller and its separator across the bottom edge toward alternate notches.','working',end],
    ['2','The sloped holder supports the stack while one sheet can fall toward the outlet.','peel',side]]),
  f(3,[['3','The bearing-mounted support roller and thin separator share a spindle. Both project through the lower cutout.','detail',iso],
    ['4','The separator touches the next sheet through the exposed notch. Swinging back wedges the outer sheet away.','detail',side]])),

  US4365793A: record('Darkslide cavity and bottom roller feeder', drawDarkslide,
  f(1,[['drawing cover','The cavity’s roller arm presses the stack onto the rubber roller below the separator knife.','feed',side]]),
  f(2,[['1','Overall film handler with side cover and base removed.','machine',iso],
    ['5','The darkslide is closed across the cavity.','working',iso]]),
  f(3,[['2','Standard magazine, with the nested cover partially opened.','magazine',iso],
    ['3','Alternative deep magazine for larger film stacks.','tall',iso],
    ['4','Darkslide passage and alignment surfaces exposed.','open',iso]]),
  f(4,[['6','Section through the handler before a magazine is inserted.','working',side],
    ['7','Magazine and cover in the insertion position.','insert',side]]),
  f(5,[['8','The darkslide pulls the outer shell away while the lid tab retains the inner magazine. The stack drops as both openings clear.','drop',side],
    ['9','The returned darkslide blocks light and pivots the stacking arms into the cavity.','feed',side]]),
  f(6,[['10','The single sheet lifts sensing fingers on the curved exit closure as it opens the light seal.','seal',iso]]),
  f(7,[['11','The recess in the powered roller accepts the deflected stack-support finger. The separator knife is spaced by its metal ends.','feed',iso]]),
  f(8,[['12A','Light-tight interface between the feeder and the adjacent processor.','interface',iso],
    ['12B','Shaped foam block around the processor interface.','seal',detail]])),

  EP0521459A1: record('Upright roller-fed film magazine', (g,state,pose) => {
    g.box('base',0,-.50,0,5.43,2.90,.25);
    for(const s of [-1,1]) g.box('support',s*2.64,-.83,.25,.19,1.95,6.03);
    for(let i=1;i<=9;i++) {
      const y=-.781-i*.074, z=1.589+i*.046;
      film(g,[[y-.345,5.79+i*.042],[y,z]],4.76,i%2?'film':'glass');
    }
    const hinge=[0,-1.949,6.204];
    roller(g,'steel',hinge[1],hinge[2],.085,5.18);
    g.sweep('steel',hinge,[0,-1.505,2.044],4.79,.139);
    const heel=[0,-1.841,.52], tip=[0,-1.650,2.775];
    roller(g,'steel',heel[1],heel[2],.095,4.98);
    g.sweep('moving',heel,tip,.40,.157);
    roller(g,'steel',tip[1],tip[2],.118,.46);
    g.spring('spring',[0,-2.244,1.15],[0,-1.793,1.27],.105,.036,5);
    const y=-.433,z=2.835,r=.448;
    roller(g,'moving',y,z,r,4.79);
    roller(g,'steel',y,z,.133,5.38);
    g.around('x',[0,y,z],pose.spin ?? 0,()=>g.sweep('dark',[2.422,y,z],[2.423,y,z+.39],.035));
    roller(g,'support',.12,1.68,.431,4.84);
    roller(g,'steel',.12,1.68,.123,5.34);
    const wedge=[[-1.81,1.09],[-1.81,2.205],[.314,.932],[.314,.776]];
    g.solid('support',wedge.map(([y,z])=>[-2.41,y,z]),wedge.map(([y,z])=>[2.41,y,z]));
    const route=[[-1.134,5.75],[-.895,2.84],[-.78,1.618],[-.648,1.535],[-.33,1.365],
      [.09,1.125],[.38,.955],[.87,.685],[1.71,.217]];
    sheetOnPath(g,route,pose.lead ?? (state==='overview'?4.14:5.48),4.15,4.75);
    if(state==='overview') g.box('base',2.76,-.77,.25,.113,2.18,6.03);
  },f(1,[['drawing cover','A spring-loaded lever presses the back of a hinged plate. The plate holds the upright films against the driven rubber roller.','overview',side]]),
  f(4,[['drawing','The rubber roller bends the front film down the wedge and around the idle guide. The passage is wider than a single film thickness.','working',[76,29,1]]])),

  EP0405466B1: record('Offset pick roller, dam and retard pad', (g,state,pose) => {
    const force=state==='diagram';
    const late=state==='delivery';
    const manual=state==='manual';
    const detailOnly=['detector','exploded'].includes(state);
    if(!detailOnly) {
      g.around('x',[0,-3.78,.65],11,()=>{
        tray(g,{y:-2.018,z:.18,length:4.45,width:5.39,wall:.69,back:false});
        const top=pile(g,{z:.43,y:-2.04,length:4.29,height:.65});
        if (pose.lead === undefined&&!late&&!manual) film(g,[[-4.18,top],[.103,top]],4.43,'paper');
      });
      if(!force){
        roller(g,'steel',-3.78,.65,.107,5.47);
        g.track('moving',[[2.50,-3.14,.65],[2.50,-2.18,.386],[2.50,-1.67,.224]],.17,.142);
        g.spring('spring',[2.50,-1.68,.22],[2.50,-.18,.30],.113,.036,6);
        g.track('steel',[[2.64,-2.25,.39],[2.64,-1.94,.39],[2.64,-1.15,.82]],.103);
        roller(g,'drive',-1.11,.82,.253,.34,2.62);
      }
      roller(g,'moving',.72,1.73,.59,4.63);
      roller(g,'steel',.72,1.73,.119,5.43);
      g.around('x',[0,.72,1.73],pose.spin ?? 0,()=>g.sweep('steel',[2.34,.72,1.73],[2.34,.72,2.184],.042,.034));
      roller(g,'drive',.72,1.73,.272,.31,2.60);
      const pivot=[0,1.52,.72];
      roller(g,'steel',pivot[1],pivot[2],.097,5.18);
      g.around('x',pivot,pose.pivot ?? (manual?12:0),()=>{
        g.track('moving',[[0,1.52,.72],[0,.49,.62],[0,.35,1.05]],4.67,.172);
        g.track('steel',[[0,.165,1.755],[0,.207,1.51],[0,.365,1.295],[0,.49,1.117]],4.65,.094);
        g.sweep('spring',[0,.455,1.075],[0,1.06,1.127],4.63,.084);
        shaft(g,0,1.22,.485,.069,.212,'steel');
      });
      g.spring('spring',[2.32,.68,.688],[2.39,1.59,1.14],.101,.039,5);
      if (pose.lead !== undefined) {
        const route = [[-4.14,1.015],[-1.84,1.438],[.064,1.793],[.134,1.729],[.184,1.542],
          [.255,1.392],[.40,1.229],[.71,1.133],[1.23,1.086],[2.79,1.08],[4.56,1.08]];
        sheetOnPath(g,route,pose.lead,4.35,4.38);
      } else if(late||manual) film(g,[[.02,1.68],[.69,1.34],[1.04,1.14],[1.44,1.083],[2.79,1.08],[3.86,1.08]],4.38,'paper');
    }
    if(late||manual||detailOnly||state==='control'){
      for (const y of [1.435,2.89]) {
        for(const x of [-1.69,1.52]) g.around('z',[x,y,1.08],-1.5,()=>{
          roller(g,'drive',y,.849,.22,.71,x);
          roller(g,'steel',y,1.31,.221,.64,x);
        });
        roller(g,'steel',y,.849,.079,5.25);
      }
      g.box('support',0,2.49,.56,5.46,2.73,.268);
      g.box('support',-2.38,2.66,.814,.169,3.11,1.535);
      thicknessGauge(g,pose.gauge ?? (detailOnly?-5:0));
    }
    if(state==='exploded') roller(g,'moving',.72,2.64,.58,4.63);
  },f(14,[['1','The offset roller pulls down at the top corner. A low-friction dam leads to the tapered gap at the sprung retard pad.','diagram',side],
    ['2','The offset resolves the roller load at the corner before the edge meets the dam.','diagram',end]]),
  f(15,[['3A','Side elevation at the spring-loaded input tray.','working',side]]),
  f(16,[['3B','The sheet path continues through the central drive and sensing region.','delivery',side]]),
  f(17,[['3C','Side elevation of the downstream transport.','delivery',iso]]),
  f(18,[['4A','Partial top view of the infeed side.','working',plan]]),
  f(19,[['4B','Partial top view of the central and outfeed side.','delivery',plan]]),
  f(20,[['5','Plan of the aligned sheet region and support table.','working',plan]]),
  f(21,[['6','A separate plan view locates the transport features.','delivery',plan]]),
  f(22,[['7','Two angled roller pairs draw the sheet against the reference wall. Between them a contact finger measures sheet thickness.','delivery',side],
    ['8','A leaf flexure supports the sensing arm and guides the interposer between a fixed magnet and the Hall sensor.','detector',end],
    ['9','The interposer moves in the magnetic gap as the sheet lifts the contact finger off its ramp.','detector',plan]]),
  f(23,[['10','The force comparison contrasts different positions of the picking arc at a sheet edge.','diagram',iso]]),
  f(24,[['11','The block diagram connects drive, clutch and sensors. In 3D, the sensing units sit on the outfeed.','control',iso]])),
};
