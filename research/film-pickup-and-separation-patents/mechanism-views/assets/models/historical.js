import { f, record, sheet, roller, shaft, end, side, iso, plan, detail, pile, tray, film, gear, jet } from './shared.js';
import { drawDispenser, drawFramedPlate } from './pollack.js';
import { drawPairedPack, drawLeaders } from './paired-pack.js';
import { sheetOnPath } from './sheet-path.js';

const oddNotches=[-1.88,-.94,0,.94,1.88];
const evenNotches=[-2.35,-1.41,-.47,.47,1.41,2.35];

function notchedSheet(g,z,even) {
  const w=5.35, d=3.24, depth=.161, halfNotch=.157;
  g.box('film',0,0,z,w,d,.032);
  for(const direction of [-1,1]) {
    let edge=-w/2;
    for(const notch of even?evenNotches:oddNotches) {
      const end=notch-halfNotch;
      g.box('film',(edge+end)/2,direction*(d+depth)/2,z,end-edge,depth,.032);
      edge=notch+halfNotch;
    }
    g.box('film',(edge+w/2)/2,direction*(d+depth)/2,z,w/2-edge,depth,.032);
  }
}

export const models = {
  US571470A: record('Clarke alternating-notch film pack', (g,state,pose) => {
    if (pose.stop !== undefined) {
      const pitch=.057, settle=pose.settle*pitch;
      notchedSheet(g,-pose.drop,false);
      notchedSheet(g,pitch-settle-pose.second,true);
      for (let i=2;i<9;i++) notchedSheet(g,i*pitch-settle,i%2===1);
      // Only the pin ends are specified. The holder and the stop linkage are outside the drawings.
      for (const side of [-1,1]) for (const x of oddNotches) {
        g.cylinder('moving',[x+pose.stop,side*1.98,-.063],[x+pose.stop,side*1.653,-.063],.063,0,12);
      }
    } else if(state==='pack') {
      for(let i=0;i<9;i++) notchedSheet(g,i*.057,i%2===1);
    } else notchedSheet(g,0,state==='even');
  },f(1,[
    ['1','Five paired notches of the first pattern, centred symmetrically between the ends.','odd',plan],
    ['2','Six paired notches of the second pattern, offset by half the pitch.','even',plan],
    ['3','The alternating pack puts an uncut projection behind each exposed notch. Sliding a stop into the notch releases the outer sheet and supports the next one.','pack',iso],
  ])),

  US735746A: record('Plate rack, tipping holder and catch tray', (g,state,pose) => {
    const height=1.30;
    const plate=(y,angle=0,drop=0)=>g.around('x',[0,y,height-drop],angle,()=>{
      const z=height-drop;
      g.box('steel',0,y-.26,z,4.75,.066,3.34);
      g.box('glass',0,y-.149,z+.070,4.49,.119,3.13);
      g.box('steel',0,y-.015,z-.055,4.77,.55,.067);
      for(const s of [-1,1]) {
        g.box('moving',s*2.50,y,z-.055,.274,.54,.067);
        g.box('steel',s*2.34,y-.112,z+.165,.09,.258,3.04);
        g.box('steel',s*2.26,y+.001,z+.165,.185,.049,3.04);
      }
    });
    if(state==='holder') { plate(0); return; }
    if(state==='tray' || state==='rack') {
      g.box('base',0,2.12,0,5.41,4.53,.19);
      g.box('steel',0,.19,.19,4.97,.10,.46);
      for(const x of [-2.52,2.52]) {
        g.box('steel',x,.18,.19,.22,.12,1.05);
        g.box('steel',x,.75,.19,.22,.12,1.05);
        g.box('support',x*1.065,.466,.19,.096,.68,1.05);
      }
    }
    if(state==='tray') return;
    for(const x of state==='guide'?[-2.58]:[-2.58,2.58]) {
      const s=Math.sign(x);
      g.box('steel',x,-1.70,.47,.105,4.91,.73);
      g.box('steel',x+s*.094,-1.70,1.34,.105,4.91,1.16);
      g.box('steel',x+s*.032,-1.70,1.25,.211,4.91,.083);
      g.box('support',x+s*.08,-1.93,2.51,.235,5.37,.092);
      g.box('support',x-s*.085,-1.99,1.159,.27,4.26,.086);
      g.sweep('moving',[x-s*.08,.27,1.355],[x-s*.08,.74,1.200],.265,.090);
    }
    if(state==='guide') {
      g.box('base',-2.86,-1.66,.25,.24,5.18,3.61);
      return;
    }
    for(const y of [-2.84,-2.28,-1.72,-1.16,-.60]) plate(y+(pose.queue ?? 0));
    plate(pose.y ?? .061,pose.angle ?? -29,pose.drop ?? .031);
  },f(1,[
    ['1','The leading holder’s flange tabs run off the ledges and down the inclined lugs into the receiving chutes.','rack',side],
    ['2','A stepped sheet-metal guide locates against the case recess. Its ledge and inclined stop lug are formed from the sheet.','guide',iso],
    ['3','Folded wings capture the sides of the sensitive plate. The lower flange carries it and extends into the guides.','holder',detail],
    ['4','The transverse wall of the exposed-plate tray ends in two vertical chutes that hold the flange tabs.','tray',iso],
  ])),

  US758453A: record('Lagerman tilting suction mouthpiece', (g,state,pose) => {
    const angle=pose.setting ?? {flat:0,angled:17,steep:31,valve:0}[state];
    const pump=pose.pump ?? 1, pivotY=1.67;
    tray(g,{length:5.4,wall:.49});
    const stock=pile(g,{length:5.18});
    const manifoldZ=stock+.59, manifoldY=pivotY+.30;
    g.around('x',[0,pivotY,stock],angle,()=>{
      roller(g,'steel',manifoldY,manifoldZ,.151,4.24);
      for(const x of [-1.54,1.54]) {
        g.frame('moving',x,pivotY+.44,stock,.67,.87,.102,.104,.108);
        g.box('moving',x,pivotY+.44,stock+.102,.67,.87,.097);
        g.cylinder('steel',[x,pivotY+.37,stock+.19],[x,manifoldY,manifoldZ],.121,.064,16);
        g.sweep('steel',[x,pivotY,stock],[x,manifoldY,manifoldZ],.13,.098);
      }
    });
    for (const s of [-1,1]) {
      const x=s*2.15;
      g.box('support',x,1.86,.24,.14,.67,.68);
      g.cylinder('steel',[x-.15,pivotY,stock],[x+.15,pivotY,stock],.104,0,14);
      for(const radius of [.68,.93]) {
        const path=g.arc([x,pivotY,stock],radius,-10,72,12);
        for(let i=1;i<path.length;i++) g.sweep('support',path[i-1],path[i],.105,.105);
      }
      for(const a of [-10,72]) {
        const [p]=g.arc([x,pivotY,stock],.69,a,a,1);
        const [q]=g.arc([x,pivotY,stock],.95,a,a,1);
        g.sweep('support',p,q,.107,.116);
      }
      const [bolt]=g.arc([x,pivotY,stock],.803,angle+13,angle+13,1);
      g.sweep('moving',[x,pivotY,stock],bolt,.122,.082);
      roller(g,'steel',bolt[1],bolt[2],.109,.185,x);
    }
    const theta = angle * Math.PI / 180;
    const lip = pose.seal ?? 1;
    const front = [pivotY + .92 * (1 - lip + lip*Math.cos(theta)), stock + lip * .92*Math.sin(theta)];
    const center = [pivotY + .49 * (1 - lip + lip*Math.cos(theta)), stock + lip * .49*Math.sin(theta)];
    film(g,[[-2.60,stock],[.89,stock],[1.67,stock],center, front],4.46,'paper');
    if(state==='flat' || state==='valve') {
      const hinge=-1.85, baseZ=2.06, endY=.26, topZ=baseZ+.24+.79*pump;
      g.box('steel',0,(hinge+endY)/2,baseZ-.12,1.81,endY-hinge,.132);
      const rim=Array.from({length:11},(_,i)=>{
        const k=i/10, inset=i%2?.055:0;
        return [[-.90+inset,hinge,baseZ+.075*k],[.90-inset,hinge,baseZ+.075*k],
          [.90-inset,endY-inset,baseZ+(topZ-baseZ)*k],[-.90+inset,endY-inset,baseZ+(topZ-baseZ)*k]];
      });
      for (let i=1;i<rim.length;i++) for(let j=0;j<4;j++) {
        const k=(j+1)%4;
        g.face('spring',[rim[i-1][j],rim[i-1][k],rim[i][k],rim[i][j]],false);
      }
      const [a,b,c,d]=rim.at(-1);
      g.solid('steel', [a,b,c,d], [a,b,c,d].map(([x,y,z])=>[x,y,z+.087]));
      const inlet=[0,endY,baseZ+.103];
      const pipe=[0,pivotY+.30*Math.cos(theta)-.59*Math.sin(theta),stock+.30*Math.sin(theta)+.59*Math.cos(theta)];
      g.track('air',[inlet,[0,.86,2.54],[0,1.68,2.72],[0,2.54,2.39],pipe],.134);
      g.cylinder('support',[0,.47,2.263],[0,.88,2.55],.183,.087,16);
      g.sweep('moving',[-.20,.69,2.423],[.29,.69,2.423],.086,.041);
      if(state==='valve') g.spring('spring',[0,.77,2.45],[0,.89,2.54],.060,.019,3);
      g.spring('spring',[.95,-.30,topZ],[1.05,-.62,3.42],.105,.035,5);
      gear(g,1.18,-.62,3.42,.15,.13);
      g.track('drive',[[1.03,-1.62,2.59],[1.13,-1.31,2.30],[1.13,-.75,topZ+.137]],.123);
    }
  },f(1,[
    ['1','The hinged bellows supplies both flat-faced mouths through one pivoting pipe. The exhaust damper meters suction.','flat',iso],
    ['2','With the journal in the plane of the face, the inclined mouths peel the top edge up from the underlying sheet.','angled',side],
    ['3','The higher inclination increases the bend for thin flexible stock.','steep',side],
    ['4','The bearing, concentric slot and clamping bolt fix the selected mouth angle. The spring check valve controls reverse flow.','valve',end],
  ])),

  US1646681A: record('Carlton suction carriage with timed air blast', (g,state,pose) => {
    const close=['acquire','nozzles','blower'].includes(state);
    const y=pose.y ?? (state==='handoff'?2.55:1.65);
    const overrun=pose.overrun ?? (close?.76:0);
    const carriage=y-overrun;
    for(const x of [-2.73,2.73]) {
      g.box('base',x,0,0,.30,7.13,1.48);
      for (const z of [1.731,2.08]) g.box('support',x,.105,z,.31,6.52,.109);
      g.box('steel',x*.942,1.205,1.86,.19,.26,.40);
    }
    g.box('support',0,0,.39,4.96,5.34,.26);
    const top=pile(g,{z:.65, length:4.95,height:.67});
    for (const d of [-.26,.28]) g.box('support',0,y+d,1.85,5.36,.15,.187);
    for (const d of [-1.22,-.67]) g.box('moving',0,carriage+d,1.85,5.38,.16,.187);
    const rise=.325*(1-overrun/.76), z=top+rise;
    const camLow=top+.376, camHigh=camLow+.325;
    for(const x of [-2.41,2.41]) {
      const s=Math.sign(x);
      g.box('support',x,y,1.83,.38,.77,.20);
      g.box('moving',x,carriage-.99,1.836,.37,1.11,.212);
      for(let tooth=0;tooth<11;tooth++) g.box('drive',x,carriage-1.48+tooth*.099,1.794,.225,.040,.048);
      const cam=[[carriage-.77,1.815],[carriage+.90,1.63],[carriage+.90,camLow],
        [carriage+.76,camLow],[carriage,camHigh],[carriage-.77,camHigh]];
      g.solid('steel',cam.map(([p,h])=>[x-.083,p,h]),cam.map(([p,h])=>[x+.083,p,h]));
      g.box('support',x+s*.168,y,1.90,.11,.34,.538);
      for(const d of [-.177,.177]) g.box('support',x+s*.087,y+d,1.90,.16,.068,.538);
      g.box('moving',x+s*.027,y,z+.10,.118,.24,.653);
      roller(g,'drive',y,z+.485,.109,.216,x-s*.081);
      g.spring('spring',[x+s*.125,carriage-.46,2.02],[x+s*.125,y-.31,2.02],.086,.027,5);
    }
    g.box('moving',0,y,z+.166,4.58,.266,.131);
    roller(g,'steel',.46,2.58,.117,5.20);
    for(const x of [-1.67,1.67]) {
      g.frame('moving',x,y,z,.48,.35,.069,.083,.073);
      g.box('steel',x,y,z+.069,.48,.35,.094);
      shaft(g,x,y,z+.159,.085,.222);
      g.track('air',[[x,y,z+.32],[x,y-.16,2.52],[x,y-.60,2.85],[x,.90,2.82],[x,.46,2.58]],.081);
    }
    if(pose.hold !== undefined) {
      const sheetZ = z - pose.release;
      const edge = [2.47 + pose.hold*(y+.59-2.47), top + pose.hold*(sheetZ-top)];
      const plane = [[-3.35,top],[-.92,top],[y-.77,top+.27*pose.hold*(sheetZ-top)],
        [y,top+pose.hold*(sheetZ-top)],edge];
      const length = plane.slice(1).reduce((l,p,i)=>l+Math.hypot(p[0]-plane[i][0],p[1]-plane[i][1]),0);
      plane.push([edge[0]+pose.feed,edge[1]]);
      sheetOnPath(g,plane,length+pose.feed,4.79,4.50);
    } else if(close || state==='handoff') film(g,[[-2.43,top],[.6,top],[y,z],[2.78,z+.08]],4.50,'paper');
    const blow = pose.blow ?? Number(close);
    g.around('x',[0,2.69,1.10],10-32*blow,()=>{
      roller(g,'air',2.69,1.10,.16,4.89);
      for(const x of [-1.8,-.9,0,.9,1.8]) {
        g.box('support',x,2.52,1.13,.17,.40,.13);
        if(blow>.025) jet(g,[x,2.38,1.18],[x,2.38-.55*blow,1.18+.17*blow]);
      }
      g.sweep('drive',[2.51,2.69,1.10],[2.51,2.52,.76],.111);
    });
    const leverEnd=[2.51,1.51-.22*blow,1.85-.15*blow];
    g.sweep('steel',[2.51,1.54,1.25],leverEnd,.122);
    g.sweep('steel',[2.51,1.54,1.25],[2.51,1.83,.85],.115);
    g.sweep('drive',[2.51,1.83,.85],[2.51,2.52-.12*blow,.76+.084*blow],.091);
    for(const z of [1.42,1.87]) roller(g,'drive',3.23,z,.21,4.9);
    if(state==='elevator' || state==='working') {
      for (const x of [-2.31,2.31]) g.box('base',x,-.46,-1.30,.28,.41,1.60);
      g.box('support',0,-.46,-.81,4.75,.41,.21);
      shaft(g,0,-.49,-1.02,.148,1.63);
      for (let h=-.89;h<.57;h+=.125) shaft(g,0,-.49,h,.178,.035,'drive');
      gear(g,-.34,-.49,-.48,.24,.16);
      g.cylinder('steel',[-2.63,-.49,-.48],[-.34,-.49,-.48],.080);
      gear(g,-2.66,-.49,-.48,.37,.14);
      g.sweep('drive',[-2.68,-.54,-.54],[-2.68,-1.05,.17],.132);
    }
    if(state==='valve' || pose.release!==undefined) {
      const open=pose.release ?? .14;
      g.cylinder('air',[2.59,.46,2.58],[3.01,.46,2.58],.197,.099);
      g.cylinder('steel',[2.96,.46,2.58],[3.29+open,.46,2.58],.069);
      g.spring('spring',[3.01,.46,2.58],[3.27+open,.46,2.58],.104,.020,4);
    }
  },f(1,[
    ['1','Two carriage sections share the frame grooves. The ratchet and screw lift the sheet table.','working',side],
    ['2','End view of the carriage and nozzle spacing.','acquire',end],
    ['8','The blower manifold turns its outlets toward the leading edges during acquisition.','blower',detail],
    ['9','The timed vacuum valve releases the sheet when the host rollers take it.','valve',iso],
  ]),f(2,[['3','The pickup carriage moves along the feed direction between its two side guides.','handoff',plan]]),
  f(3,[['4','Section through the pickup carriage, feed region and table lift.','elevator',side],
    ['5','Detached portion of the guided nozzle carriage.','working',iso],
    ['6','The nozzle hanger rises and falls in vertical channels on carriage E.','nozzles',detail],
    ['7','The ramps on driven carriage F travel below the hanger followers. Lost motion at the stop lowers and raises the nozzles.','handoff',iso]])),

  US2423404A: record('Pollack stepped plate dispenser', (g,state,pose) => {
    if(state==='plate') { drawFramedPlate(g,0,.03,true); return; }
    const advance=state==='onward'?3.4:state==='stroke'?1.35:0;
    drawDispenser(g,{
      stroke:pose.stroke ?? (state==='machine'?0:.27+advance),
      advance:pose.advance ?? advance,
      stations:state==='machine' || pose.stroke!==undefined,
    });
  },f(1,[
    ['1','Feed rails run through the supply magazine, exposure region and receiving chamber.','machine',side],
    ['2','Plan view of the guide, stack and reciprocating member.','station',plan],
    ['3','The stepped member is beneath the stack and catches the lowest frame.','station',side],
    ['4','The projector’s low shoulders ride in a recessed guide and under retaining straps. The plates ride on separate bevelled rails.','station',end],
    ['5','The bottom frame has advanced along the plate rails.','stroke',side],
    ['6','The pusher and the plate bear against separate guide surfaces.','onward',end],
    ['7','The moulded frame forms a liquid-retaining recess around the sensitized plate.','plate',iso],
    ['8','Opposed bevels form the wedge edge that fits the rails and the recessed projector nose.','plate',end],
  ])),

  US3469834A: record('Stationary curved retard and moving separator belt', (g,state,pose) => {
    const relay=state==='control' || state==='registration';
    const service=state==='service';
    const detailOnly=state==='retard' || state==='cut';
    const cy=.93,cz=.93,r=.57;
    const beltWidth=1.13, retardSwing=service?-26:0;
    const tangent=g.arc([0,cy,cz],r+.025,121,68,15);
    const beltPath=[[0,-.11,2.185],[0,-.34,2.11],[0,-.425,1.87],[0,-.31,1.63],[0,-.11,1.543],
      ...tangent,[0,1.64,1.415],...g.arc([0,2.05,1.69],.401,-152,90,17),[0,-.11,2.185]];
    if(!detailOnly) {
      tray(g,{y:-1.42,length:4.94,wall:1.02});
      g.box('support',0,-1.44,.24,1.06,4.63,.32);
      for(let i=0;i<7;i++) {
        const z=.421+i*.060;
        g.ribbon('paper',[[-2.25,-1.44,z],[-.65,-1.44,z+.12],[0,-1.44,z+.21],
          [.65,-1.44,z+.12],[2.25,-1.44,z]],4.65,[0,1,0]);
      }
      roller(g,'drive',-.85,1.372,.366,.75);
      g.sweep('steel',[.55,-.11,1.86],[.55,-.85,1.375],.126,.21);
      roller(g,'steel',-.85,1.372,.133,.16,.51);
    }
    roller(g,'steel',.24,.681,.124,5.48);
    g.around('x',[0,.24,.681],retardSwing,()=>{
      roller(g,'steel',cy,cz,.421,1.04);
      for(const x of [-.40,-.20,0,.20,.40]) roller(g,'support',cy,cz,r,.171,x);
      roller(g,'steel',cy,cz,.153,1.31);
      for(const s of [-1,1]) {
        g.sweep('moving',[s*.49,.24,.681],[s*.55,cy,cz],.218,.265);
        g.sweep('moving',[s*.79,.24,.681],[s*.79,1.99,1.107],.153,.183);
        roller(g,'steel',2.02,1.11,.185,.217,s*.79);
      }
      g.ribbon('support',g.arc([0,cy,cz],.609,193,128,10),1.25);
    });
    g.spring('spring',[-.65,.43,.70],[-.65,1.09,.39],.071,.031,4);
    g.sweep('moving',[2.39,.24,.681],[2.39,.55,service?.81:1.14],.151);
    roller(g,'drive',2.05,1.69,.38,1.81);
    roller(g,'drive',-.11,1.86,.30,beltWidth);
    g.ribbon('dark',beltPath,beltWidth);
    for(let i=1;i<beltPath.length;i++) {
      const [,y,z]=beltPath[i];
      g.sweep('drive',[-.52,y,z],[.52,y,z],.031,.020);
    }
    if(!detailOnly) {
      for (const [y,z] of [[-.11,1.86],[2.05,1.69]]) roller(g,'steel',y,z,.083,5.25);
      for(const x of [-2.04,-1.38,1.38,2.04]) {
        const back=g.arc([x,-.11,1.86],.283,91,270,10);
        const front=g.arc([x,2.05,1.69],.312,-90,90,10);
        g.ribbon('dark',[...back,...front,back[0]],.139);
        roller(g,'drive',-.11,1.86,.271,.151,x);
        roller(g,'drive',2.05,1.69,.299,.151,x);
      }
    }
    if(!detailOnly) {
      const buckle=pose.buckle ?? (relay?.34:0);
      const route = [[-3.79,1.005],[-.76,1.005],[.27,1.34],...tangent.map(([,y,z])=>[y,z-.031]),
        [2.10,1.293],[2.43,1.287+.58*buckle],[2.73,1.25+buckle],[3.00,1.235+.68*buckle],
        [3.38,1.225],[4.84,1.225]];
      if (pose.lead === undefined) film(g,route,4.31,'paper');
      else sheetOnPath(g,route,pose.lead,3.65,4.31);
      g.box('support',0,2.74,.57,5.47,2.82,.24);
      for(const x of [-1.76,-.88,0,.88,1.76]) {
        roller(g,'drive',3.42,1.004,.213,.49,x);
        roller(g,'moving',3.42,1.408,.174,.47,x);
      }
      roller(g,'steel',3.42,1.408,.080,5.22);
      for(const x of [-1.33,-.43,.43,1.33]) {
        g.around('x',[0,3.42,1.408],pose.gate ?? 0,()=>{
          for(const a of [0,180]) g.around('x',[0,3.42,1.408],a,()=>{
            g.track('moving',[[x,3.42,1.408],[x,3.13,1.319],[x,3.13,1.163]],.119,.089);
          });
        });
      }
      if(relay || state==='detect') {
        g.box('dark',2.42,2.49,.89,.54,.43,.29);
        g.track('spring',[[.80,2.022,1.11],[.82,2.49,1.019],[2.14,2.49,1.019]],.076);
      }
    }
    if(state==='machine') {
      g.box('base',0,0,-.89,5.8,8.4,.93);
      g.frame('base',0,1.87,2.0,5.8,4.01,.46,.37);
    }
  },f(1,[['1','The feed console and the path into the copying machine.','machine',iso]]),
  f(2,[['2','The hopper, feed belt and outfeed in perspective.','working',iso]]),
  f(3,[['3','The slow nudger delivers the sheet into the arc between the driven belt and stationary retard surface.','working',side]]),
  f(4,[['4','The central separator belt works between four narrower overhead sheet-guide belts.','working',plan]]),
  f(5,[['5','The service shaft retracts the retard assembly and the adjacent takeaway idlers together.','service',side]]),
  f(6,[['6','An idler crank moves the thickness switch when a double feed displaces it.','detect',detail],
    ['7','The stationary retard member carries a grooved friction surface between its two sprung idler cranks.','retard',plan],
    ['8','Section across the retard member and adjacent belt wrap.','cut',side]]),
  f(7,[['9','Rotary registration fingers alternate with the driven rolls. The sheet buckles against the fingers before they release it to the nip.','registration',end]]),
  f(8,[['10','The control circuit coordinates feeding, registration and sensing. The model shows the controlled transport.','control',iso]])),

  US3650751A: record('Paired-sheet film pack and coupling leaders', (g,state,pose) => {
    if(state.startsWith('leader')) drawLeaders(g,state);
    else drawPairedPack(g,pose);
  },f(1,[['1 cover','The cover repeats the section through the two compartments and pressure rolls.','working',side]]),
  f(2,[['1','The photosensitive sheet travels around the curved pressure plate. The folded connector delays the receiving sheet until their leading edges register.','working',side]]),
  f(3,[['2','A perforated line in the coupling strip tears when its bead reaches the rolls. The wider handgrip stays accessible for the next pair.','leader',plan],
    ['3','Mask and leader before they are pulled from the pack.','leader-mask',plan]]),
  f(4,[['4','An oblique bead initiates a progressive tear across the coupling strip.','leader-angled',plan],
    ['5','The alternate leader branches into two arms that straddle the photosensitive sheet.','leader-alt',detail]])),

  US3955092A: record('Bottom-film claw and curved exit slot', (g,state,pose) => {
    const shift = pose.claw ?? 0;
    const closed=state==='case';
    const shut=pose.shut ?? (state==='case'?1:0);
    g.box('base',0,-.80,-.21,5.87,6.31,.15);
    for (const x of [-2.85,2.85]) g.box('base',x,-.06,-.21,.171,7.77,state==='case'?1.97:.74);
    g.box('base',0,-3.93,-.21,5.83,.183,1.96);
    for(const x of [-1.57,1.57]) g.box('support',x,-.24,.23,2.25,5.38,.257);
    g.box('base',0,3.20,.69,5.88,.275,1.13);
    // The outlet is cut into the floor and shuttered when the cassette is removed.
    g.box('moving',0,1.86+1.02*shut,-.135,5.45,.95,.101);
    g.box('support',0,-2.92,.59,5.26,.152,.672);
    g.box('steel',closed?0:1.28,-.20,1.12,closed?5.12:2.56,5.40,.134);
    for(const y of [-1.71,1.31]) g.spring('spring',[0,y,1.258],[0,y,1.724],.151,.048,5);
    pile(g,{x:closed?0:1.24,y:-.187,z:.539,width:closed?4.96:2.48,length:5.16,height:.573,sheets:9,part:'glass'});
    if(closed) g.box('base',0,-.24,1.724,5.86,7.38,.172);
    roller(g,'steel',3.28,1.713,.124,5.68);
    const leverAngle=-32*shift;
    g.around('x',[0,-3.56,.161],leverAngle,()=>{
      g.track('moving',[[0,-3.84,.016],[0,-3.56,.161],[0,-3.24,.45]],.36,.124);
    });
    roller(g,'steel',-3.56,.161,.089,1.02);
    g.cylinder('steel',[0,-3.86,-.37],[0,-3.86,-.096+.26*shift],.095,0,14);
    g.box('moving',0,-1.59+shift,.295,1.07,2.22,.142);
    const claw=[[-2.80,.432],[-2.67,.432],[-2.65,.520],[-2.77,.488]];
    g.solid('moving',claw.map(([y,z])=>[-.52,y+shift,z]),claw.map(([y,z])=>[.52,y+shift,z]));
    g.spring('spring',[0,-.52+shift,.348],[0,.91,.348],.091,.028,5);
    g.box('support',0,.99,.283,1.22,.16,.19);
    const cheek=[[2.45,.473],[2.55,.741],[2.55,1.12],[3.10,1.12],[3.10,.665],[2.72,.414]];
    g.solid('support',cheek.map(([y,z])=>[-2.69,y,z]),cheek.map(([y,z])=>[2.69,y,z]));
    roller(g,'steel',2.99,.362,.218,5.43);
    roller(g,'steel',2.57,.097,.225,5.43);
    const route=[[-2.77,.497],[2.26,.497],[2.42,.48],[2.63,.405],[2.765,.267],
      [2.83,.162],[2.96,-.08],[3.20,-.61],[3.56,-1.23],[4.04,-1.68]];
    sheetOnPath(g,route,pose.lead ?? (state==='case'?5.03:5.75),5.16,4.96);
  },f(1,[['drawing cover','A hinged light-tight cassette contains the pressure plate, film stack and bottom outlet shutter.','case',iso]]),
  f(2,[['drawing','The inclined claw projects by four-fifths of a film thickness. The sloped wall deflects the lowest sheet down between the two idlers and out through the uncovered slot.','working',iso]])),
};
