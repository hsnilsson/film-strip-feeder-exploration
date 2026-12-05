import { f, record, roller, shaft, end, side, iso, plan, detail, pile, tray, jet, gear } from './shared.js';
import { sectionOfPath } from '../../../../film-flatness-patents/mechanism-views/assets/models/geometry.js';
import { asymmetricCup } from './cup-lip.js';
import { airKnife, vacuumDeck, corrugatedSheet } from './pneumatic-hardware.js';
import { cassetteCarriage, curlingLip } from './cassette-pickup.js';

function ventedSucker(g,x,y,z,r,alternate) {
  const inletY=y-(alternate?0:r*.265);
  const ring=(radius,h,center=y)=>Array.from({length:28},(_,i)=>{
    const a=2*Math.PI*i/28;
    const relieve=alternate&&Math.sin(a)<-.93&&h===0?.025*r:0;
    return [x+radius*Math.cos(a),center+radius*Math.sin(a),z+h*r+relieve];
  });
  const rings=[ring(r,0),ring(r*.928,.112),ring(r*.973,.165),ring(r*.866,.222),
    ring(r*.64,.412),ring(r*.17,.413,inletY),ring(r*.17,.29,inletY),ring(r*.57,.178),
    ring(r*.831,.014),ring(r,0)];
  for(let i=1;i<rings.length;i++) for(let j=0;j<28;j++) {
    const k=(j+1)%28;
    g.face('spring',[rings[i-1][j],rings[i-1][k],rings[i][k],rings[i][j]],false);
  }
  g.cylinder('steel',[x,inletY,z+r*.405],[x,inletY,z+r*1.14],r*.205,r*.115,24);
  if(alternate) {
    for(let i=0;i<24;i++) {
      const points=(angle,radius,h)=>[x+radius*Math.cos(angle)*r,y+radius*Math.sin(angle)*r*.69,z+h*r];
      const a=i*Math.PI/12, b=(i+1)*Math.PI/12;
      g.face('moving',[points(a,.16,.273),points(a,.64,.105),points(b,.64,.105),points(b,.16,.273)],false);
    }
  } else {
    for(const s of [-1,1]) {
      const profile=[[-.62,.26],[-.62,.097],[.73,.143],[.60,.268]];
      const edge=(wide)=>profile.map(([dy,dz])=>[x+s*wide*r,y+dy*r,z+dz*r]);
      g.solid('moving',edge(.135),edge(.50));
    }
  }
}

function archedEdge(g,x,y,z,width,length,arch,pads) {
  const positions=Array.from({length:41},(_,i)=>x+width*(i/40-.5));
  const rows=[y-length,y-1.11,y-.55,y-.21,y];
  const vertex=(xx,yy)=>{
    const d=Math.min(...pads.map(px=>Math.abs(xx-px)));
    const ridge=Math.max(0,1-(d/.365)**2);
    return [xx,yy,z+arch*ridge*Math.max(0,1-(y-yy)/1.01)];
  };
  for(let i=1;i<rows.length;i++) for(let j=1;j<positions.length;j++) {
    const a=positions[j-1], b=positions[j];
    g.face('film',[vertex(a,rows[i-1]),vertex(b,rows[i-1]),vertex(b,rows[i]),vertex(a,rows[i])],false);
  }
}

export const models = {
  US4451028A: record('Dual-plenum feeder and converging rear air knife',(g,state,pose)=>{
    const knifeOnly=['knife','footprint','airflow','alternative'].includes(state);
    if(knifeOnly){
      airKnife(g,0,.43,{away:1, alternative:state==='alternative'});
      if(state==='footprint') {
        g.box('paper',0,1.33,.39,5.1,2.45,.038);
        g.cylinder('air',[0,1.17,.43],[0,1.17,.46],.63,0);
      }
      return;
    }
    const moving=state==='overlap'||state==='delivery';
    const rear=pose.rear ?? 1, front=pose.front ?? 1;
    tray(g,{y:-.15,wall:.54,back:false});
    const stock=pile(g,{y:-.27,height:.60});
    const headZ=1.56, feed=pose.lead ?? (moving?6.28:4.70);
    airKnife(g,-2.97,stock+.08,{away:1});
    g.frame('support',0,-1.97,1.11,4.63,.93,.305,.149,.112);
    g.box('support',0,-1.97,1.405,4.63,.91,.107);
    g.box('air',0,-1.97,1.177,4.34,.71,.143);
    g.cylinder('steel',[0,-2.42,1.108],[0,-1.52,1.108],.087,0,18);
    g.track('air',[[0,-1.97,1.51],[0,-1.97,2.39],[0,-1.97,2.83]],.177);
    g.cylinder('support',[-.27,-1.97,2.82],[.28,-1.97,2.82],.261,.113,18);
    g.box('support',.30,-1.97,2.71,.55,.33,.31);
    g.track('air',[[0,-1.97,2.39],[.65,-1.66,2.39],[.65,-.88,2.39]],.136);
    g.cylinder('glass',[.65,-.889,2.39],[.65,-.162,2.39],.241,.207,20);
    const valve=pose.valve ?? (state==='valve'?34:90*front);
    g.around('x',[.65,-.522,2.39],valve,()=>g.cylinder('moving',[.65,-.536,2.39],[.65,-.506,2.39],.196,0,20));
    g.cylinder('steel',[.39,-.522,2.39],[.94,-.522,2.39],.046);
    const crank=[.97,-.522+.16*Math.cos(valve*Math.PI/180),2.39+.16*Math.sin(valve*Math.PI/180)];
    g.sweep('moving',[.95,-.522,2.39],crank,.049);
    for (const zz of [2.04,2.80]) {
      g.box('drive',.99,-.505,zz,.251,.27,.189);
      g.sweep('steel',crank,[.99,-.507,zz+(zz<2.39?.19:0)],.045);
    }
    g.track('air',[[.65,-.16,2.39],[.65,1.07,2.39],[.65,1.07,2.21]],.14);
    vacuumDeck(g,1.07,headZ,{lanes:[-1.70,-.85,0,.85,1.70],width:.68,length:1.58,
      flow:valve/90,phase:feed-4.70});
    for(const x of [-2.04,2.04]) {
      shaft(g,x,-.27,-.63,.092,.80);
      for (let h=-.57;h<.17;h+=.12) shaft(g,x,-.27,h,.131,.035,'drive');
      gear(g,x,-.27,-.54,.207,.142);
      g.sweep('steel',[x,2.27,.68],[x,2.27,1.035],.124,.105);
    }
    const route=[[-2.59,stock+rear*.26],[-1.95,stock+rear*.26],[-.84,stock],
      [.36,stock+front*.398],[1.24,stock+front*.398],[1.84,stock+front*.398],[2.15,1.28],[3.31,1.30],[4.78,1.30]];
    const indentation=y=>Math.max(0,1-Math.abs(y+1.97)/.96)*.117*rear+
      Math.max(0,1-Math.abs(y-1.13)/.96)*.114*front;
    corrugatedSheet(g,sectionOfPath(route,feed,4.70),4.47,indentation);
    const next=pose.next ?? Number(moving);
    if(next>.02) corrugatedSheet(g,[[-2.59,stock+next*.26],[-1.95,stock+next*.26],[-.84,stock],
      [.35,stock],[2.11,stock]],4.45,y=>Math.max(0,1-Math.abs(y+1.97)/.98)*.117*next);
    g.box('dark',2.21,3.17,.97,.23,.18,.28);
    g.sweep('steel',[2.18,3.14,1.18],[1.97,3.34,1.29],.058);
    for(const z of [1.03,1.57]) roller(g,'drive',3.31,z,.26,4.72);
  },f(1,[['1 cover','Cover illustration of the two separately supplied vacuum plenums.','acquire',side]]),
  f(2,[['1','The rear plenum acquires and the forward plenum transports. The air knife feeds the rear edge.','acquire',iso]]),
  f(3,[['2A','Both plenums hold the first sheet at the start of transport.','acquire',side],
    ['2B','The first sheet advances while the rear plenum acquires the following one.','overlap',side]]),
  f(4,[['3A','Five perforated belts run over front plenum apertures. The middle belt runs across the corrugation shoe.','overlap',end],
    ['3B','A projecting rear bar bends the acquired trailing edge between the rear plenum openings.','acquire',[-177,21,1]]]),
  f(5,[['4','Two solenoids push and pull the butterfly valve crank, cycling the front vacuum while the rear remains on.','valve',side]]),
  f(6,[['5','Front view of transport belts and sheet crossing the tray.','delivery',end],
    ['6','Manifold nozzles converge laterally toward the middle of the rear edge.','knife',plan],
    ['11','Additional fluffer openings sit below the main converging row.','knife',end]]),
  f(7,[['7A','Flow diagram showing lateral convergence of the jet paths.','airflow',plan],
    ['7B','Side diagram of the resulting spread in the vertical direction.','airflow',side],
    ['8','Alternative manifold concentrates airflow through differently aimed outlets.','alternative',iso]]),
  f(8,[['9','Pressure-region comparison with the straight air knife. The model shows the converging outlet geometry.','knife',iso],
    ['10','Illustrative pressure footprint at the upper sheet edges.','footprint',plan]])),

  US4627605A: record('Front air knife with auxiliary downcurl jets',(g,state,pose)=>{
    const auxiliary=['detail','flow','outline','downcurl'].includes(state);
    if(['flow','outline'].includes(state)){
      airKnife(g,0,.40,{auxiliary:true});
      return;
    }
    tray(g,{y:-1.00,length:5.75,wall:1.00});
    const top=pile(g,{y:-.95,height:.76,length:5.38});
    const radius=.32,z=1.65;
    vacuumDeck(g,.53,z,{length:2.18,radius,phase:(pose.lead ?? 5.16)-5.16});
    g.track('air',[[.65,.53,2.32],[.65,.53,2.51],[1.71,.53,2.58],[2.68,.53,2.58]],.158);
    airKnife(g,1.95,top+.06,{auxiliary:true});
    const bend=state==='downcurl'?.24:.025;
    if (pose.lead === undefined) {
      corrugatedSheet(g,[[-3.59,top],[-.93,top],[-.21,z-radius-.03],[.91,z-radius-.035],
        [1.40,top+.20],[1.69,top+.08-bend]],4.52,y=>Math.max(0,1-Math.abs(y-.535)/1.10)*.138);
    } else {
      const clear = pose.lift;
      const path=sectionOfPath([[-3.67,top],[-.93,top],[-.21,top+clear*.29],[.91,top+clear*.29],
        [1.45,top-.12+clear*.42],[1.8,1.36],[3.32,1.285],[4.65,1.285]],pose.lead,5.03);
      corrugatedSheet(g,path,4.52,y=>Math.max(0,1-Math.abs(y-.535)/1.10)*.138*clear);
    }
    for(const x of [-2.14,2.14]) {
      g.track('moving',[[x,1.973,.74],[x,1.776,1.03],[x,1.699,1.283]],.141,.088);
      if(auxiliary) jet(g,[x*.90,1.652,top-.14],[x*.73,1.08,top+.07],.095);
    }
    for(const rr of [.98,1.59]) roller(g,'drive',3.32,rr,.29,4.76);
    if(state==='machine') g.frame('base',0,1.32,-.56,5.87,10.31,.56,.65);
  },f(1,[['2 cover','Cover section through the front air knife and vacuum belt.','downcurl',side]]),
  f(2,[['1','The document feed tray and exit path in the host copying machine.','machine',side]]),
  f(3,[['2','The front air knife lifts the leading edge to the vacuum belts, including curled stock.','downcurl',side]]),
  f(4,[['3','One continuously evacuated plenum feeds four perforated belts. The centre corrugator and two fang stops separate the next sheet.','detail',end],
    ['6','One auxiliary nozzle aims at the troublesome downcurl region.','outline',detail],
    ['7A','Plan diagram of converging jet paths.','flow',plan],
    ['7B','Lateral convergence causes the stream to spread vertically.','flow',side]]),
  f(5,[['4','Front view of the converging slot, fluffer openings and auxiliary outlets.','outline',end],
    ['5','Plan section through the laterally aimed nozzles.','outline',plan]])),

  US4979729A: record('Film sucker with an air-admission channel',(g,state,pose)=>{
    const machine=state==='machine';
    const detail=!['machine','pair'].includes(state);
    const suction=['suction','section7','section8'].includes(state);
    const alternate=['underside2','section7','section8'].includes(state);
    const z=detail?.40:1.07;
    const head=(x,y)=>ventedSucker(g,x,y,z,detail?.87:.43,alternate);
    if(detail) {
      head(0,0);
      if(state==='contact'||suction) {
        g.box('glass',0,-.31,z-.184,2.65,2.33,.142);
        g.box('support',0,.866,z-.12,2.65,.117,.17);
        archedEdge(g,0,.800,z-(pose.gap ?? (suction?.002:.048)),2.59,2.20,
          pose.arch ?? (suction?.164:0),[0]);
      }
      const air = pose.air ?? (suction ? 1 : 0);
      if(air > .01) jet(g,[0,1.25,z+.029],[0,1.25-.82*air,z+.052],.056);
      return;
    }
    const rise=state==='machine'?.185:.058;
    tray(g,{length:5.28,wall:.65});
    pile(g,{length:4.68,height:.74,part:'glass'});
    archedEdge(g,0,2.31,z-.014,4.52,4.63,rise,[-1.35,1.35]);
    for(const x of [-1.35,1.35]) {
      head(x,1.87);
      g.cylinder('steel',[x,1.755,z+.451],[x,1.755,z+1.04],.087,.052);
    }
    roller(g,'moving',1.88,2.19,.17,4.68);
    g.box('support',0,2.48,.27,5.11,.167,.685);
    for (const x of [-2.30,2.30]) g.box('steel',x,1.65,.992,.183,1.654,.072);
    if(machine) for(const zz of [1.13,1.61]) roller(g,'drive',3.09,zz,.23,4.58);
  },f(1,[['1 cover','Cover perspective of the supply, sucker pair and forward transport.','machine',iso]]),
  f(2,[['1','The two suckers acquire the front margin behind the stop.','machine',iso],
    ['2','One sucker seals near the film edge. The local lip geometry creates the vent.','pair',detail]]),
  f(3,[['3','Plan of the cup, whose axis is above the film edge.','top',plan],
    ['4','Two tapered inserts flank the offset suction mouth. The channel runs between them toward the film edge.','underside',[0,-85,1]],
    ['5A','The lip and film are separate immediately before suction.','contact',end],
    ['5B','The captured film arches locally and admits air at its edge.','suction',end],
    ['6','The alternative cup has a noncircular flattened insert and a relieved point at the lip.','underside2',[0,-85,1]],
    ['7','Section along one plane of the alternative cup and the displaced film.','section7',end],
    ['8','Orthogonal section along the air-entry channel.','section8',side]])),

  EP0512084B1: record('Tilting suction plate on a belt-driven carriage',(g,state)=>{
    if(state==='overview') cassetteCarriage(g,{ y:-.52,tilt:-12 });
    else if(state==='peel') cassetteCarriage(g,{ tilt:-35,held:1 });
    else if(state==='transfer') cassetteCarriage(g,{ y:-1.93,tilt:-22,held:1,trailingLift:1.04 });
    else cassetteCarriage(g);
  },f(10,[['1','Two parallel timing belts drive fixed-length rods connected to the guided carriage. Two runners on each side follow the curved slots.','overview',iso]]),
  f(11,[['2','The electromagnet and slotted actuator set the pivoting cup bar against the film in the open cassette.','contact',side]]),
  f(12,[['3','The return spring tips the cup bar and lifts the film edge, opening a gap above the cassette backing.','peel',side]]),
  f(13,[['4','The carriage follows the guide slots back up and presents the film edge to the transport rollers.','transfer',side]])),

  EP0467203B1: record('Asymmetric cup for curling X-ray film',(g,state)=>{
    if(['cup','bottom','section'].includes(state)) {
      asymmetricCup(g,0,0,.12,1.60,2.4);
      return;
    }
    const position={
      curl:{bend:.18,held:1},
      back:{y:1.01,bend:.18,held:1},
      lift:{y:1.01,z:1.16,bend:.18,held:1,trailingLift:.79},
      transport:{y:3.13,z:1.23,held:1,trailingLift:.96},
      code:{z:1.13,code:true},
    };
    curlingLip(g,position[state]);
  },f(10,[['1','Side elevation of the cup and inlet stem.','cup',side],
    ['2','The annular seal viewed from beneath. The thin arcuate portion faces the edge to be lifted.','bottom',[0,-86,1]],
    ['3','Section through the stem and asymmetric elastomer lip.','section',end]]),
  f(11,[['4','The relaxed suction cups land near the leading margin in the open cassette.','contact',side]]),
  f(12,[['5','Vacuum deforms the thin lip and curls the film edge, admitting air between the sheets.','curl',side]]),
  f(13,[['6','The cup shifts away from the obstruction before lifting higher.','back',side]]),
  f(14,[['7','The captured sheet lifts above the obstruction.','lift',side]]),
  f(15,[['8','The raised film leads into the transport rollers.','transport',side]]),
  f(16,[['9','The belt drives a carriage along two stationary guide shafts. A separate worm drive rocks the shaft that lifts the cups.','mechanism',side]]),
  f(17,[['10','Three pairs of links hold the three cups on the crosswise carrier. Each fitting has its own vacuum passage.','multiple',plan]]),
  f(18,[['11','Two optical sensors face reflective bands on the lift shaft drum and distinguish the upper and lower cup positions.','code',iso],
    ['12','Equal parallel links raise the threaded vacuum block while keeping the cup face level.','linkage',detail]])),

  EP1197450B1: record('Timed air pulse and perforated suction belts',(g,state,pose)=>{
    const pulse=pose.air ?? Number(state==='pulse'||state==='ports');
    const vacuum=pose.vacuum ?? 1;
    const moving=state==='transport';
    tray(g,{y:-1.01,width:5.51,length:5.69,wall:.73});
    const z=pile(g,{y:-.91,length:5.35,height:.67});
    vacuumDeck(g,.67,1.63,{lanes:[-1.31,0,1.31],width:1.04,length:2.3,flow:vacuum,
      corrugate:false,phase:Math.max(0,(pose.lead ?? 4.86)-4.86)});
    g.track('air',[[.65,.67,2.31],[.65,.67,2.53],[1.54,.67,2.53],[2.52,.67,2.53]],.174);
    g.cylinder('glass',[1.69,.67,2.53],[2.14,.67,2.53],.233,.19,20);
    g.around('y',[1.91,.67,2.53],90*vacuum,()=>g.cylinder('moving',
      [1.894,.67,2.53],[1.921,.67,2.53],.18,0,20));

    // The lower passage lifts the sheet, while the angled passage blows into the resulting gap.
    for (const x of [-2.46,2.46]) g.box('support',x,2.14,.61,.151,.93,.704);
    for (const h of [.61,.91,1.251]) g.box('support',0,2.14,h,4.78,.93,.087);
    g.box('support',0,2.57,.698,4.79,.085,.555);
    g.track('support',[[0,2.57,1.333],[0,2.01,1.333],[0,1.73,1.228],[0,1.51,1.169]],4.78,.081);
    g.track('support',[[0,2.04,.982],[0,1.79,1.077],[0,1.62,1.093]],4.78,.083);
    g.track('support',[[0,2.13,.669],[0,1.76,.806],[0,1.62,1.023]],4.78,.067);
    g.cylinder('steel',[2.39,2.14,.829],[2.83,2.14,.829],.139,.091);
    g.cylinder('steel',[2.39,2.14,1.12],[2.83,2.14,1.12],.139,.091);
    g.box('drive',2.92,2.14,.75,.30,.32,.49);
    g.box('air',2.96,2.14,.94,.18,.18,.061+.08*pulse);
    if(pulse>.02) for (const x of [-1.89,-1.23,-.56,.56,1.23,1.89]) {
      jet(g,[x,1.64,1.061],[x,1.64-.6*pulse,1.061+.228*pulse],.057);
      jet(g,[x,1.51,1.201],[x*.86,1.51-.84*pulse,1.201+.07*pulse],.060);
    }
    const raised = pose.sheet ?? (pulse||moving?1.338:z);
    const source=[[-3.58,z],[-1.28,z],[.08,raised],[1.34,raised]];
    if(moving || pose.lead !== undefined) source.push([2.12,1.34],[4.65,1.34]);
    corrugatedSheet(g,pose.lead===undefined?source:sectionOfPath(source,pose.lead,4.85),4.46,
      y=>.105*pulse*Math.max(0,1-Math.abs(y-1.34)/1.20));
    for(const h of [1.11,1.57]) roller(g,'drive',2.97,h,.22,4.78);
    gear(g,2.58,2.97,1.11,.223,.149);
    g.cylinder('moving',[2.62,2.97,1.11],[2.92,2.97,1.11],.148,.084,16);
    if(state==='machine') g.frame('base',0,0,-.22,5.91,8.91,.39,.63);
  },f(7,[['1','Side arrangement of the stack tray and downstream feed.','machine',side]]),
  f(8,[['2','Plan locates the suction belts across the sheet path.','transport',plan]]),
  f(9,[['3','The two outlet passages of the air knife lift the top sheet and blow into the gap below it.','pulse',side]]),
  f(10,[['4','The positive-air and vacuum valves open together. The air knife closes before the clutch starts the three belts.','pulse',detail]]),
  f(11,[['5','End view of the pickup device and its vacuum supply.','transport',end],
    ['6','End view of the separation air outlets and pickup clearance.','ports',end]])),
};
