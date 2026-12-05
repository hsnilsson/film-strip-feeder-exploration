import { figures as f, record, sheet, roller, shaft, iso, plan, end, side, detail } from './geometry.js';
import { bufferedTransport, hoffmanDuplex, pressureShoe } from './vacuum-printing.js';

function flangedRoll(g, material, y, z, radius, width) {
  roller(g,material,y,z,radius,width);
  for (const s of [-1,1]) roller(g,'steel',y,z,radius+.035,.13,s*width/2);
}

function negativeSprocket(g,x,y,radius,teeth,phase,flexible) {
  const axis=[x,y,1.44];
  shaft(g,x,y,.36,.113,2.24);
  g.cylinder('moving',axis,[x,y,2.69],radius,.88*radius,32);
  // The missing teeth correspond to an unperforated joining blank.
  g.around('z',axis,phase,()=> {
    g.cylinder('drive',[x,y,2.62],[x,y,2.73],radius);
    for (let i=0;i<teeth;i++) {
      if(i===0 || (!flexible && i===teeth/2)) continue;
      const a=i/teeth*2*Math.PI;
      g.sweep('drive',[x+.98*radius*Math.cos(a),y+.98*radius*Math.sin(a),1.52],
        [x+(radius+.094)*Math.cos(a),y+(radius+.094)*Math.sin(a),1.52],.13,.089);
    }
  });
  if (flexible) {
    shaft(g,x,y,2.73,.227,.13,'dark');
    g.spring('spring',[x,y,.65],[x,y,1.40],.25,.049,7);
  }
}

function negativeHead(g,state,pose) {
  const advance=pose.advance ?? 0;
  const gateHeight=2.06;
  g.frame('base',0,0,.06,6.86,9.40,.33,.41);
  for (const [x,y,r] of [[-.31,-3.90,.81],[-.61,3.55,1.05]]) {
    shaft(g,x,y,.40,.101,2.41);
    g.cylinder('film',[x,y,1.40],[x,y,2.62],r);
    for (const z of [1.32,2.617]) g.cylinder('support',[x,y,z],[x,y,z+.092],r+.075);
    for (const z of [.63,.78]) g.cylinder(y<0?'steel':'drive',[x,y,z],[x,y,z+.081],.352);
    g.spring('spring',[x,y,.42],[x,y,.62],.193,.035,4);
  }
  negativeSprocket(g,.61,-1.98,.60,8,-advance/.60*180/Math.PI,true);
  negativeSprocket(g,1.21,2.14,1.20,16,-advance/1.20*180/Math.PI,false);
  g.cylinder('steel',[.64,-1.98,.55],[.64,2.14,.55],.090);
  for (const y of [-1.98,2.14]) roller(g,'drive',y,.55,.189,.29,.64);
  for (const [x,y] of [[-.23,-1.98],[-.24,2.14]]) {
    shaft(g,x,y,1.47,.235,1.11,'dark');
    g.sweep('moving',[x,y,1.42],[x-.66,y+.42,1.42],.158);
    g.spring('spring',[x-.65,y+.42,1.42],[x-.77,y-.44,1.42],.095,.025,4);
  }
  g.ribbon('film',[[-.91,-3.35,gateHeight],[-.26,-2.62,gateHeight],[.005,-1.98,gateHeight],
    [0,-1.30,gateHeight],[0,1.40,gateHeight],[.006,2.14,gateHeight],[.18,2.76,gateHeight],
    [-1.41,3.67,gateHeight]],1.24,[0,0,1]);
  // The two removable members 171/172 enclose adjacent negative frames.
  for (const x of [-.11,.12]) g.around('y',[x,0,gateHeight],90,()=> {
    g.frame('steel',x,0,gateHeight-.073,1.55,2.77,.146,.271,.17);
    g.box('steel',x,0,gateHeight-.073,1.55,.14,.146);
  });
  for (let y=-1.24+advance%.62;y<1.38;y+=.62) for (const s of [-1,1]) {
    g.box('paper',s*.015,y,1.514,.009,.088,.087);
  }
  for (const y of [-.645,.645]) {
    if(pose.expose>.02) g.box('light',.017,y,1.57,.013,.50,.96);
    if(state==='machine' || state==='lamp') {
      g.box('support',-1.10,y,1.25,1.28,1.12,1.64);
      g.cylinder('glass',[-.52,y,gateHeight],[-.37,y,gateHeight],.41);
      g.cylinder('drive',[.70,y,gateHeight],[1.24,y,gateHeight],.41,.335);
      g.cylinder('glass',[.87,y,gateHeight],[.97,y,gateHeight],.327);
      if(pose.expose>.02) g.sweep('light',[.99,y,gateHeight],[2.43,y,gateHeight],.13);
    }
  }
}

export const models = {
  US2227987A: record('Tuttle and Bornemann projection printer', (g, state, pose) => {
    const paper = state === 'paper' || state === 'perforator' || state === 'shutter';
    const drive = ['drive','clutch','cam','electrical'].includes(state);
    if (paper) {
      g.frame('base',0,0,0,6.75,6.7,.37,.38);
      flangedRoll(g,'paper',-2.61,1.44,1.06,5.12);
      flangedRoll(g,'drive',0,1.40,1.30,5.20);
      flangedRoll(g,'paper',2.73,1.47,.82,5.12);
      g.ribbon('paper',[[0,-2.8,2.49],[0,-1.62,2.13],...g.arc([0,0,1.40],1.31,146,34),[0,2.72,2.31]],4.9);
      if (state === 'perforator') {
        g.box('support',0,-.80,2.63,5.60,.39,.13);
        for (const x of [-2.26,0,2.26]) {
          g.box('steel',x,-.74,2.77,.38,.53,.14);
          shaft(g,x,-.74,2.74,.073,.51,'drive');
          g.spring('spring',[x,-.74,2.91],[x,-.74,3.25],.104,.026,5);
        }
        roller(g,'steel',-.74,3.25,.107,5.65);
        roller(g,'drive',-.61,3.29,.34,.23,2.65);
      }
      if (state === 'shutter') {
        for (const s of [-1,1]) {
          const x=s*2.52;
          shaft(g,x,.49,2.79,.091,.54);
          g.around('z',[x,.49,3.03],s*27,()=> {
            g.box('moving',s*1.25,0,3.03,2.51,.94,.096);
            g.sweep('moving',[x,.49,3.07],[s*1.5,.20,3.07],.106);
          });
        }
      }
      return;
    }
    if (drive) {
      g.box('base',0,0,0,6.55,4.05,.33);
      roller(g,'steel',0,1.12,.15,6.12);
      for (const s of [-1,1]) {
        const x=s*2.64;
        g.cylinder('drive',[x-.18,0,1.12],[x+.18,0,1.12],.493,.19);
        roller(g,'moving',0,1.12,.423,.14,x+s*.255);
        g.sweep('moving',[x,.41,1.13],[x,1.15,.84],.165);
        g.box('support',x,1.16,.33,.29,.37,.545);
        g.track('steel',[[x,1.16,.84],[x*.67,1.37,.82],[s*.76,1.37,.82]],.103);
      }
      const x = state === 'clutch' ? 2.52 : .88;
      for (const y of [-.77,1.22]) roller(g,'steel',y,.86,.10,5.92);
      roller(g,'moving',-.21,1.52,.53,.31,x);
      for (const a of [35,126,214,306]) g.around('x',[x,-.21,1.52],a,()=> {
        g.sweep('drive',[x,-.21,1.97],[x,-.21,2.15],.22,.16);
      });
      roller(g,'steel',.05,2.18,.19,.27,x);
      g.track('moving',[[x,.05,2.18],[x,1.62,2.18],[x,1.84,1.45]],.16);
      return;
    }
    negativeHead(g,state,pose);
  }, f(1,[['1','The apparatus combines negative feed, illumination, transport drive and paper feed.','machine'],['27','Short groups of negatives are spliced into a continuous strip. The model shows the transport for that strip.','working',plan]]),
  f(2,[['2','Section through lamps and the gate-opening region.','lamp',side],['3','The lamp and photoelectric housings in plan.','lamp',plan]]),
  f(3,[['4','The drive, shutter and control shafts lie behind the side plate.','drive',side],['16','Cam profile controlling the lamp resistances.','cam',side],['17','Upper end of the resistance mechanism.','drive',detail],['18','Gate end with removable film-clamping members.','working',end]]),
  f(4,[['5','Paper feed and perforating mechanisms at the right end.','paper',side]]),
  f(5,[['6','Plan of the control mechanism and its shafts.','drive',plan],['7','Elevation of the same control shafts.','drive',side],['8','One clutch on the control shaft.','clutch',end],['9','A second clutch shown end-on.','clutch',side]]),
  f(6,[['10','Small spring-coupled sprocket 107 tensions the strip against the keyed indexing sprocket 95. Both wheels have a blank where the splice passes.','working',plan],
    ['11','The smaller sprocket turns twice for each turn of the larger one. Its internal spring maintains a backward pull between advances.','working',end],
    ['12','The take-up spindle is driven by a slipping clutch.','working',side],
    ['13','A friction brake under the supply spindle prevents overrun.','working',detail]]),
  f(7,[['14','Cam and resistance-control linkages.','drive',side],['15','Section through resistance switching.','cam',end]]),
  f(8,[['19','Paper support drum and reel spindles.','paper',end],['28','Layout of the exposed paper web with trimming and identifying perforations.','paper',plan]]),
  f(9,[['20','Section across the upper paper-feed unit.','paper',plan],['21','The perforating unit sits over the paper-advance drum.','perforator',end],['22','The perforator and its cam drive in elevation.','perforator',side],['23','Paper meets the shutter and support drum in section.','shutter',side]]),
  f(10,[['24','Paper gate and the framing advance.','shutter',end],['25','Wiring diagram. The model locates the controlled drive train.','electrical',iso]]),
  f(11,[['26','Timing chart. The complementary view locates the mechanically timed shafts and cams.','cam',iso]])),
  US2248646A: record('Small bowed-spring film tensioner', (g, state, pose) => {
    const open = state.endsWith('open');
    const rod = state.startsWith('lever');
    const screw = state.startsWith('slide');
    const load = pose.load ?? Number(!open);
    const retract = Math.max(0,1-2*load);
    const spread = Math.max(0,2*load-1);
    const margin = 1.88+.20*spread;
    const contactZ = .348+.275*retract;
    g.frame('base',0,0,0,6.40,6.91,.24,.89,1.10);
    for (const x of [-1.89,1.89]) g.box('steel',x,0,.23,.31,4.63,.105);
    sheet(g,'film',screw?.15*spread:0,0,.339,4.30+.24*spread,6.91);
    for (const s of [-1,1]) {
      const x = s*(screw ? 1.88+Number(s>0)*.35*spread : margin);
      if (screw) {
        g.box('support',x,0,.25,.35,4.53,.087);
        g.cylinder('steel',[x,-2.29,.403],[x,2.29,.403],.076);
        g.around('y',[x,0,.403],s*29*retract,()=> {
          g.box('moving',x-s*.132,0,.349,.27,4.43,.101);
          g.box('moving',x,0,.448,.11,4.43,.21);
        });
        g.track('spring',[[x+s*.21,0,.33],[x+s*.075,0,.59],[x-s*.18,0,.50]],.092,.037);
      } else {
        const profile = g.arc([x,0,contactZ+.17],.17,0,180,12)
          .map(([,u,z])=>[x+u,z]);
        const lip = profile.map(([a,b])=>[a,-2.20,2*(contactZ+.17)-b]);
        g.solid('moving',lip,lip.map(([a,,b])=>[a,2.20,b]),false);
      }
    }
    if (screw) {
      for (const y of [-1.57,1.57]) g.cylinder('steel',[-1.88,y,.575],[1.88+.35*spread,y,.575],.085);
      g.box('support',2.52,0,.245,1.08,1.79,.23);
      g.cylinder('steel',[2.02+.35*spread,0,.395],[3.32,0,.395],.081);
      g.cylinder('drive',[3.22,0,.395],[3.56,0,.395],.225);
      for (let x=2.49;x<3.19;x+=.088) g.cylinder('steel',[x,0,.395],[x+.035,0,.395],.111);
      return;
    }
    // At each end of the slide one bow spans both gripping bars.
    const crest = contactZ+.19+.61-.49*spread;
    for (const y of [-2.27,2.27]) {
      const arch=Array.from({length:17},(_,i) => {
        const t=i/8-1;
        return [margin*t,y,contactZ+.19+(.61-.49*spread)*(1-t*t)];
      });
      g.track('spring',arch,.159,.048);
      g.box('support',-2.67,y,.246,.36,.29,1.31);
      g.box('support',2.67,y,.246,.36,.29,1.31);
      g.box('support',0,y,1.53,5.52,.29,.12);
      roller(g,'steel',y,crest,.084,.368);
      if (rod) {
        shaft(g,0,y,crest,.082,1.80-crest);
        g.spring('spring',[0,y,crest+.071],[0,y,1.51],.139,.034,5);
      } else {
        const hinge=[-2.11,y,.82];
        g.sweep('moving',hinge,[0,y,crest+.061],.161);
        g.cylinder('steel',[-2.11,y-.20,.82],[-2.11,y+.20,.82],.093);
        g.track('spring',[[-2.14,y,1.31],[-1.98,y,1.49],[.43,y,1.39],
          [.71,y,1.18],[.40,y,crest+.095]],.075,.046);
        g.sweep('moving',[1.10,y,.94],[.30,y,crest-.065],.127);
        g.cylinder('steel',[.30,y-.12,crest-.065],[.30,y+.12,crest-.065],.091);
      }
    }
    g.cylinder('steel',[1.10,-2.59,.94],[1.10,2.59,.94],.088);
    g.around('y',[1.10,0,.94],rod?23*(1-retract):47*retract-23,()=> {
      g.track('moving',[[1.10,-2.52,.94],[2.67,-2.52,.88],[3.12,-2.24,.816],
        [3.12,2.24,.816],[2.67,2.52,.88],[1.10,2.52,.94]],.112);
    });
    if (state === 'projector') {
      g.box('support',-3.1,0,0,.39,.58,4.5);
      shaft(g,0,0,2.0,.79,1.41,'dark');
    }
  }, f(1,[['I','Film-tensioning slide installed in the projection printer.','projector',side],['II','End elevation of the slide and projecting gate.','working',end],['III','Section through the removable slide in the projector.','projector',end]]),
  f(2,[['IV','Perspective of the carrier showing its opening and handle.','working',iso],['V','Longitudinal section through the carrier.','working',side],
    ['VI','The hairpin springs flatten the two transverse bows, shifting the already-seated gripping bars outward.','working',end],
    ['VII','Raise the bail to hold the levers up on their latch rollers. The gripping bars clear the film.','bow-open',end]]),
  f(3,[['VIII','Perspective of the alternative grip and operated bail.','lever-working'],['IX','With the bow springs flattened, the grippers bear on the film.','lever-working',side],['X','The bail retracts the gripping members.','lever-open',side]]),
  f(4,[['XI','End view of the screw-driven slide construction.','slide-working',end],['XII','Spacer rods span the holder between the two pivoted angle bars.','slide-open',plan],
    ['XIII','The tilted angle bars leave clearance to insert the film.','slide-open',end],
    ['XIV','Turning the screw closes the two angle bars before it shifts one ledge outward.','slide-working',end]])),
  US2357707A: record('Four-roller film pressure pad', (g, state, pose) => {
    const pad = state==='pad';
    const z = .738;
    const ys = [-1.67,-.55,.55,1.67];
    if (!pad) {
      g.frame('base',0,0,0,5.6,6.2,.362,.87,2.17);
      const route=[[-1.67,.412],[-.55,.393],[.55,.393],[1.67,.412]];
      for (const [material,offset,endZ] of [['paper',-.021,.19],['film',0,.91]]) {
        g.ribbon(material,[[0,-3.29,endZ],...route.map(([y,h])=>[0,y,h+offset]),[0,3.29,endZ]],3.61);
      }
      if (pose.travel !== undefined) {
        const y=pose.travel;
        const h=.412+Math.max(0,Math.abs(y)-1.67)*.498/1.62;
        g.box('film',0,y,h+.011,2.63,.09,.007);
      }
    }
    for (const [i,y] of ys.entries()) {
      const outside = i===0 || i===3;
      roller(g,'steel',y,z,.094,4.57);
      if (outside) roller(g,'moving',y,z,.326,4.10);
      else {
        roller(g,'moving',y,z,.345,2.56,.078);
        for (const x of [-1.69,1.75]) roller(g,'moving',y,z,.284,.755,x);
      }
    }
    for (const x of [-2.13,2.13]) {
      g.box('support',x,0,.42,.23,4.29,.66);
      for (const y of ys) roller(g,'steel',y,z,.131,.086,x*1.10);
    }
    g.box('steel',0,0,1.078,4.53,4.30,.13);
    if (!pad) {
      g.box('support',0,0,1.87,4.88,.59,.22);
      g.spring('spring',[0,0,1.21],[0,0,1.87],.211,.045,5);
    }
  }, f(1,[['1','The spring-loaded pad holds the two films in contact at the camera gate.','working',side],
    ['2','Side runners 23 and 24 retain four parallel rollers in the removable pad.','pad'],
    ['3','Rollers 27 and 28 press slightly farther into the picture area to drive out trapped air.','working',side],
    ['4','The middle rollers have reduced ends for the soundtrack and perforations. Both outer rollers bear across the full width.','pad',[26,-42,1.13]] ])),
  US2741154A: record('Ludwig sprung negative carrier', (g, state, pose) => {
    const angle = pose.angle ?? (state==='open'?54:state==='catch'?19:0);
    const full = ['machine','carrier'].includes(state);
    const offset = (pose.withdraw ?? 0)*2.52;
    const lower = pose.lower ?? 0;
    const springs = state==='alternative' ? [-2.38,2.38] : [-1.46,1.46];
    if (full) {
      for (const x of [-3.33,3.33]) {
        g.box('support',x,-.27,-.32,.24,7.05,.29);
        g.box('steel',x,-.27,-.11,.29,7.05,.079);
        g.cylinder('steel',[x-.16,2.24,-.11],[x+.16,2.24,-.11],.087);
        g.track('spring',[[x,-.81,.89],[x*.87,-.25,.84],[x*.87,.43,.658]],.13,.052);
      }
      if (state==='machine') {
        g.frame('base',0,0,-.54,6.92,7.31,.27,.39);
        shaft(g,0,0,.82,1.21,.19,'glass');
        shaft(g,0,0,1.01,1.66,1.90,'dark');
        shaft(g,0,0,-1.39,.79,.51,'drive');
        g.box('base',0,0,-2.61,7.75,7.80,.27);
        g.box('support',-3.45,-2.87,-2.34,.34,.63,5.12);
      }
    }
    g.around('x',[0,-2.40+offset,-.13],-18*lower,()=> {
      if (full) {
        g.frame('support',0,offset,-.245,6.52,5.58,.22,.37);
        g.box('moving',0,offset+2.88,-.18,.79,.45,.17);
        for (const x of [-2.18,2.18]) shaft(g,x,offset+2.30,-.026,.091,.15);
      }
      g.frame('base',0,offset,.02,6.07,5.06,.273,.70);
      g.box('support',0,offset+2.48,.294,2.4,.129,.15);
      sheet(g,'film',0,offset,.302,4.78,4.18);
      const pivot=[0,offset-2.49,.43];
      g.around('x',pivot,angle,()=> {
        for (const x of [-2.61,2.61]) g.box('moving',x,offset+.32,.313,.63,4.28,.28);
        g.box('moving',0,offset+2.16,.313,4.59,.47,.28);
        const gaps=springs.flatMap(x=>[x-.155,x+.155]);
        const edges=[-2.93,...gaps,2.93];
        for (let i=1;i<edges.length;i+=2)
          g.box('moving',(edges[i-1]+edges[i])/2,offset-2.15,.313,edges[i]-edges[i-1],.62,.28);
        for (const x of springs) g.box('steel',x,offset-2.48,.329,.32,.13,.245);
      });
      for (const x of springs) {
        shaft(g,x,offset-2.53,.39,.089,.092);
        const tips = .305+Math.max(0,angle-19)*.011;
        g.track('spring',[[x,offset-2.52,.451],[x,offset-2.37,.626],
          [x,offset-2.12,tips+.22],[x,offset-1.91,tips]],.104,.045);
      }
    });
  }, f(1,[['1','Side section of the enlarger and its negative carrier.','machine',side],['2','The holder slides as an assembly into the enlarger.','machine',end]]),
  f(2,[['3','The glassless holder forms a frame around the negative.','working',plan],['4','The spring members hold the lid open and lift the gripping tips clear.','open',side],
    ['5','The turned ends 82b grip the negative before the hinged cover seats.','catch',side],
    ['6','The large-aperture lid has cutaways for the two outer spring members.','alternative',plan],
    ['7','The carrier shoulder 74b registers the base plate before the whole holder slides under the enlarger.','carrier',iso]])),
  US2964995A: record('Tondreau optical and contact printer', (g,state,pose) => {
    const gate = state==='gate' || state==='pressure';
    const optical = state==='optical' || state==='matte' || state==='screen';
    if (!gate) {
      for (const y of [-4,4]) flangedRoll(g,'film',y,1.33,1.22,2.58);
      for (const y of [-2.49,2.49]) roller(g,'drive',y,1.07,.44,3.03);
      g.frame('base',0,0,0,6.52,9.4,.39,.43);
      g.ribbon('film',[[0,-4,2.55],[0,-2.40,1.45],[0,-1.55,.866],[0,1.55,.866],[0,2.40,1.45],[0,4,2.55]],2.41);
    } else sheet(g,'film',0,0,.866,2.55,4.73);
    const jaw = pose.jaw ?? .918;
    g.frame('support',0,0,.39,4,3.33,.47,.63,.54);
    g.frame('steel',0,0,.835,3.11,2.82,.029,.36,.33);
    g.frame('moving',0,0,jaw,3.09,2.82,.13,.35,.33);
    for (const x of [-1.35,1.35]) {
      g.box('steel',x,0,jaw-.035,.124,2.30,.034);
      g.box('support',x*1.48,0,.54,.27,2.22,.24);
      g.sweep('moving',[x,0,jaw+.112],[x*1.62,0,jaw+.201],.237,.135);
    }
    if (state==='pressure' || optical) sheet(g,'paper',0,0,.881,2.32,2.98);
    if (state==='matte') sheet(g,'film',0,0,.900,2.20,2.88);
    if (gate || state==='drive') {
      // The threaded collar shifts the sleeve and entire pull-down unit along the optical axis.
      const x=2.24;
      g.cylinder('base',[x,0,.55],[x,0,1.57],.391,.303);
      g.cylinder('moving',[x,0,jaw-.19],[x,0,jaw+.77],.282,.190);
      g.cylinder('steel',[x,0,.56],[x,0,jaw+.92],.130);
      g.cylinder('drive',[x,0,1.50],[x,0,1.686],.426,.176);
      for (let i=0;i<24;i++) {
        const a=i*Math.PI/12+(1.32-jaw)*9;
        g.sweep('steel',[x+.361*Math.cos(a),.361*Math.sin(a),1.689],
          [x+.408*Math.cos(a),.408*Math.sin(a),1.689],.018,.018);
      }
      g.cylinder('steel',[x,0,jaw+.48],[x,0,jaw+.54],.290,.159);
      shaft(g,2.77,.25,.68,.079,.70);
      g.spring('spring',[2.77,.25,.85],[2.77,.25,jaw+.45],.122,.027,4);
      g.sweep('moving',[2.77,.25,jaw+.46],[x+.21,.13,jaw+.46],.088);
      g.sweep('drive',[x,0,jaw+.201],[x,.83,jaw+.201],.096);
      g.sweep('drive',[x,.83,jaw+.201],[1.22,.91,jaw-.083],.084);
    }
    if (optical) {
      for (const z of [1.64,2.53,3.63]) {
        g.cylinder('drive',[0,0,z-.16],[0,0,z+.19],.74,.63);
        shaft(g,0,0,z,.62,.18,'glass');
      }
      g.frame('support',0,0,3.10,3.54,3.02,.16,.39);
      g.frame('steel',0,0,3.268,2.51,2.37,.105,.26);
      sheet(g,state==='matte'?'paper':'film',0,0,3.376,2.24,2.92);
      for (const x of [-.72,.72]) g.sweep('light',[x,0,.90],[.45*x,0,3.82],.065);
      if (state==='screen') g.box('paper',0,0,3.87,3.44,2.91,.085);
    }
    if (state==='drive') {
      for (const [y,r] of [[-1.07,.68],[0,.42],[.94,.49]]) {
        g.cylinder('drive',[2.34,y,1.02],[2.62,y,1.02],r,.14);
      }
      g.track('dark',[[2.49,-1.55,1.18],[2.49,-.45,1.64],[2.49,.95,1.56],[2.49,1.43,1.03]],.13);
    }
  }, f(1,[['1','Combination optical and contact printer with its feed and take-up.','working',side]]),
  f(2,[['2','Printer viewed end-on.','working',end],['3','Aperture adjustment seen at the projecting head.','gate',end],['6','Section through an adjustable optical support.','optical',side]]),
  f(3,[['4','Projection mechanism in elevation.','optical',side]]),f(4,[['5','Magnified projector mechanism and film path.','optical',iso]]),
  f(5,[['7','Section through the precision gate and pressure members.','gate',end]]),
  f(6,[['8','Rotate the indexed collar 157 to set the position of the pressure assembly for one, two or three films.','pressure',end],
    ['8A','Sleeve 154 shifts axially in its casting. A sprung pin bears on the sleeve to maintain thrust.','pressure',detail],
    ['9','Drive components along the base.','drive',side]]),
  f(7,[['10','Registration diagram. The model shows the related optical chain.','optical',iso],['11','Projection screen at the viewing end.','screen',plan]]),
  f(8,[['12','One printing arrangement uses a travelling matte and a film stack.','matte',end]])),
  US3007368A: record('Web transport with vacuum stop and loop storage', bufferedTransport,
    f(1,[['1','Rollers 7 and 15 are carried on one freely pivoting cross arm. A spring returns lever 11 after the vacuum platen releases the strip.','working',side],
      ['2','An independent take-up motor replaces the slip clutch in the alternate drive. The two-loop compensator operates the same way.','alternative',side]])),
  US3237543A: record('Hoffman portable duplex vacuum film holder', hoffmanDuplex,
    f(1,[['1','Both faces of chamber 22 carry film. The front light shield is withdrawn for exposure.','working',plan],
      ['2','The rear shield slides in its own pair of grooves and can stay closed while the opposite side exposes.','reverse',[165,-57,1,[0,1.6,-.1,5.7]]],
      ['3','The two phenolic faces are held apart by bonded spacer blocks. Their apertures are staggered to keep light from crossing between films.','section',end],
      ['4','The resilient baffles on crosspiece 18 close the shield gaps on either side of the vacuum coupling.','section',side],
      ['5','The lower hinged members open for loading. Inserting a shield into its groove locks the corresponding hinge closed.','section',detail]])),
  US3574460A: record('Fluid-pressure contact printing shoe', (g,state,pose) => {
    if (state==='code') {
      g.box('film',0,0,.02,3.05,7.54,.035);
      for (const y of [-2.48,0,2.48]) {
        g.box('glass',0,y,.056,2.61,2.08,.017);
        g.frame('film',0,y,.059,2.64,2.11,.019,.053);
      }
      for (const y of [-1.24,1.24]) g.box('dark',0,y,.057,3.05,.073,.018);
      return;
    }
    pressureShoe(g,state,pose);
  }, f(2,[['1','The stationary shoe fits around the drum with a small radial escape gap. The window seals the central exposure cavity.','working',side],
    ['2','The drum steps 25 at both ends leave room for the lateral shoe edges.','working',end],
    ['3','Gas enters through hollow pivot 15 and the ducts on either side of the window. The optional drum vacuum acts from below.','control',iso],
    ['4','The illustrative code is a bar across the negative between successive frames. The detector uses it to trigger the printing cycle.','code',plan]])),
};
