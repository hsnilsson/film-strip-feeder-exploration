import { f, record, roller, shaft, end, side, iso, plan, detail, tray, cup, gear, belt, jet } from './shared.js';
import { gravityRegistration, registeredFilm, registeredLift } from './registered-lift.js';
import { heelBend } from './heel-pickup.js';

const phases = {
  home:{tilt:82,lift:.76},
  contact:{tilt:82},
  engaged:{},
  pre:{tilt:26,filmTilt:26},
  pump:{tilt:42,filmTilt:42},
  bend:{tilt:90,filmTilt:90},
  lift:{tilt:67,lift:1.04,filmTilt:67,filmLift:1.04,leveling:.67},
  handoff:{lift:1.18,filmLift:1.18,leveling:1,gap:0},
  gap:{lift:1.18,filmLift:1.18,leveling:1},
};

function heelPickup(g,state,oscillating=false) {
  const full=state.endsWith('-full');
  const phase=state.replace('-full','');
  heelBend(g,{...phases[phase],full,oscillating,system:phase==='system'});
}

const cycle = (start, rows) => rows.map((row,i)=>f(start+i,[row]));

export const models = {
  WO2004079448A1: record('Cartridge pickup with heel, sliding cups and film wrap',(g,state)=>heelPickup(g,state),
    f(1,[['drawing cover','Cover illustration of the pickup and the spring-supported heel.','engaged',side]]),
    ...cycle(17,[
      ['1','Location of the film supply in the laser imager.','system',end],
      ['2','A gear motor pays out the cable around the idler and tensioner. The spring-loaded heel pivots down to the cartridge.','home',iso],
      ['3','Each of the two carriages carries two cups and slides on two spring-loaded pins fixed to the cup pivot shaft.','contact',[-148,42,1]],
      ['4','Home position. The pickup and heel stand clear of the film supply.','home',side],
      ['5','Heel contact establishes the top of the stack.','contact',side],
      ['6','The cups are engaged at the leading edge with the heel still on the stock.','engaged',side],
      ['7','Before the pumping stroke, the cup carriers begin to move relative to the heel.','pre',side],
      ['8','Maximum bend. The cups lift the leading margin while the heel restrains the remainder.','bend',side],
      ['9','Isometric view across the bent edge, cup carriers and receiver.','bend',detail],
      ['10','The heel lifts and the pivot rollers meet the angled shelves, which turn the held sheet toward the nip.','lift',side],
      ['11','Back at home, the roller pair receives the selected film.','handoff',side],
      ['12','Cup engagement at the higher stock level of a full cartridge.','engaged-full',side],
      ['13','The gap at the roller allows the leading margin to enter before contact.','gap-full',side],
      ['14','Maximum bend above a full rather than partly used cartridge.','bend-full',side],
      ['15','Home position with a full cartridge.','home-full',side],
    ])),

  WO2007019045A1: record('Oscillating film pickup with a heel reference',(g,state)=>heelPickup(g,state,true),
    f(1,[['1 cover','Cover block diagram places the film supply at the start of the imaging transport.','system',iso]]),
    ...cycle(24,[
      ['1','System diagram. This view locates the film supply and its controlled motor at the transport inlet.','system',end],
      ['2','The controlled gear motor draws the cable through the tensioned idler. Motor reversals rock the pickup while the heel stays on the cartridge.','home',iso],
      ['3','Two spring-mounted carriers slide on four pins as their four cups wrap the sheet about the heel.','contact',[-144,41,1]],
      ['4','Home before engaging a sheet.','home',side],
      ['5','The heel establishes the position of the film surface at contact.','contact',side],
      ['6','The cups seal against the selected edge.','engaged',side],
      ['7','The pump position begins bending the film. The claimed method can drive oscillation about the held edge.','pump',side],
      ['8','A maximum-bend posture in the separation cycle. The view shows geometry, without simulating a vibration frequency.','bend',side],
      ['9','An oblique view shows the lateral cup spacing and deformation.','bend',detail],
      ['10','After separation, the assembly lifts the sheet.','lift',side],
      ['11','The transport nip accepts the lifted film before the cups release.','handoff',side],
    ])),

  US7950654B2: record('Registered batch film lift and perforation handoff',(g,state,pose)=>{
    if (pose.backing !== undefined) return registeredLift(g, pose);
    if(state==='working') return registeredLift(g,{lift:2.126,backing:0});
    if(state==='receiver-detail') return registeredLift(g,{lift:2.126,backing:0,release:.22,detail:true});
    if(state==='tray') return registeredLift(g,{single:true});
    if(state.startsWith('gravity')||state.startsWith('station')) return gravityRegistration(g,state);
    const clamp=state.startsWith('clamp');
    const mating=state.startsWith('mating');
    const rotate=state.startsWith('rotate');
    const flatten=state.startsWith('flatten');
    const beltReceiver=state.startsWith('belt');
    const postless=['sensors','beltFull','multi'].includes(state);
    const deck=3.21;
    const pickup=['pickup','tray','contact'].includes(state);
    const matingPath=(z,y,part='film')=>registeredFilm(g,y,z,part);
    const upperRail=deck-.11;
    const teeth=(y,z,r,x)=>gear(g,x,y,z,r,.20,'moving');
    if(flatten) {
      const up=state==='flatten-open'?.42:.06;
      g.frame('support',0,0,.16,3.16,7.10,.18,.20);
      registeredFilm(g,0,.36);
      for(const x of [-1.38,1.38]) for(const y of [-2.7,-1.38,0,1.38,2.7]) {
        shaft(g,x,y,.31,.09,.61);
        g.box('moving',x*.90,y,.36+up,.45,.17,.12);
      }
      return;
    }
    if(state==='mating-pair'||state==='mating-double') {
      const z=1.70,y=.42,r=.433;
      const offset=state==='mating-double'?.24:.12;
      registeredFilm(g,0,z);
      for (const x of [-1.06,1.06]) teeth(y,z+r,r,x);
      for (const d of [-offset,offset]) {
        roller(g,'drive',y+d,z-.142,.132,.24,-1.06);
        g.sweep('moving',[-1.60,y+d,z-.45],[-1.06,y+d,z-.142],.102,.089);
      }
      shaft(g,1.06,y-.42,.22,.059,1.42);
      roller(g,'steel',y,z+.43,.085,3.06);
      return;
    }
    if(mating || clamp) {
      const n=state.endsWith('closed')||state.endsWith('feed'), r=.43, z=1.05;
      g.frame('base',0,0,0,4.37,5.97,.29,.48);
      matingPath(z,0);
      for(const x of [-.99,.99]) {
        if(!state.includes('smooth')) teeth(.50,z-r,r,x);
        else roller(g,'support',.50,z-r,r,.36,x);
        roller(g,'drive',.50,z+r+(n?0:.39),r,.31,x);
        shaft(g,x,-1.23,.25,.068,1.02);
      }
      if(clamp){
        for(const x of [-1.12,1.12]) {
          g.box('support',x,1.26,.77,.25,2.07,.21);
          const endX=Math.sign(x)*(n?1.06:1.39), zPin=n?1.035:1.19;
          for(const y of [-.42,1.68]) {
            g.track('moving',[[x*1.38,y+.41,.887],[x*1.21,y+.18,zPin+.098],[endX,y,zPin+.111]],.133,.102);
            g.cylinder('steel',[endX,y,zPin+.05],[endX,y,zPin+.22],.053,0,14);
          }
          g.sweep('support',[x*1.37,-.61,1.16],[x*1.37,2.11,1.16],.156,.128);
        }
      } else if(!n){
        g.box('moving',0,-.67,1.17,2.82,.95,.17);
        for(const x of [-.69,.69]) cup(g,x,-.67,z,.30);
      }
      return;
    }
    const trayZ=.23, trayY=-.39;
    const dz=pickup? .89:deck;
    tray(g,{y:trayY,width:3.51,length:6.88,wall:.72});
    if(state==='multi') tray(g,{x:3.54,y:trayY,width:3.51,length:6.88,wall:.82});
    for(let i=0;i<8;i++) registeredFilm(g,trayY,.277+i*.073,'glass');
    if(!postless) {
      for(const x of state==='slotted'?[-1.06]:[-1.06,1.06])
        shaft(g,x,trayY+2.10,trayZ,.062,upperRail-trayZ);
    }
    if(rotate) {
      const angle=state==='rotate-up'?-76:state==='rotate-half'?-28:0;
      g.around('y',[0,0,dz],angle,()=>{
        matingPath(dz,-.21);
        for(const x of [-.66,.66]) cup(g,x,.12,dz,.29);
      });
    } else {
      matingPath(dz,pickup?-.39:.34);
      for(const x of [-.66,.66]) cup(g,x,-.48,dz,.29);
    }
    g.box('moving',0,-.44,dz+.50,1.87,1.33,.24);
    g.cylinder('steel',[0,-.42,dz+.71],[0,-.42,deck+1.0],.15);
    g.box('support',0,-.42,deck+.84,.81,.89,.29);
    if(state==='sensors') {
      for(const x of [-1.14,1.14]){
        g.box('dark',x,1.58,deck+.24,.32,.56,.32);
        g.sweep('light',[x,1.57,deck+.24],[x,1.57,deck],.057);
      }
    }
    if(state==='multi') jet(g,[2.50,1.39,.62],[1.01,1.39,.78],.14);
    if(beltReceiver || state==='beltFull') {
      const positions=state==='beltFull'?[0]:[-.98,.98];
      for(const x of positions) belt(g,{x,from:1.49,to:3.47,z:deck+.32,radius:.30,width:state==='beltFull'?2.51:.45});
    } else {
      for(const x of [-.98,.98]) {
        teeth(2.92,deck-.39,.39,x);
        roller(g,'drive',2.92,deck+.48,.43,.27,x);
      }
    }
    if(state==='edge-grab') {
      for(const x of [-1.38,1.38]) g.sweep('moving',[x,2.62,deck],[x*.73,2.62,deck],.15);
    }
  },f(1,[['1A cover','Cover illustration of the registered lift from tray to receiver.','working',iso]]),
  f(2,[['1A','The vacuum head lifts the film along two posts that pass through its perforations ahead of the drive sprockets.','working',iso]]),
  f(3,[['1B','Lower lever-mounted rollers press the perforations onto the drive teeth. Four converging guide rails touch only the margins.','receiver-detail',[50,32,1.13,[0,2.01,2.95,2.49]]]]),
  f(4,[['1C','The guide pairs constrain the strip at its edges through the scan position.','receiver-detail',end],
    ['2','A timing belt lifts the vacuum carriage between the registered stack and the transport plane.','working',side],
    ['3','The alternate tray uses one post and side walls to locate the stack without rotation.','tray',plan]]),
  f(5,[['4A','Two backing rollers under one margin mate the perforations with the sprockets. The post opposite sets lateral alignment.','mating-pair',end],
    ['4B','The alternate carrier puts two lower rollers further apart beneath the toothed roller.','mating-double',end],
    ['4C','Side section of the two lower contacts and rotating drive teeth.','mating-double',side]]),
  f(6,[['5A','View from below as the alternative receiver takes the film margin.','edge-grab',[0,-85,1]],
    ['5B','Side view of the suction lift and the alternative receiver.','edge-grab',side],
    ['5C','Plan of the alternate supply tray.','slotted',plan]]),
  f(7,[['6A','First belt receiver, viewed across the film.','belt-lanes',end],
    ['6B','Belt receiver and vacuum pickup in section.','belt-lanes',side],
    ['6C','Tray plan for this embodiment.','tray',plan]]),
  f(8,[['7A','Second belt receiver, pictured at the film margins.','beltFull',end],
    ['7B','The counterpressure belt advances the held film.','beltFull',side],
    ['7C','Plan of the supply for the full-width belt receiver.','tray',plan]]),
  f(9,[['8A','Optical sensors register the film without using posts.','sensors',side]]),
  f(10,[['8B','The spaced supports and hold-downs of the flattening mechanism.','flatten-open',iso],
    ['8C','The same supports brought down around the film.','flatten-closed',iso]]),
  f(11,[['9','A pivoting suction arm presents the film at the tapered opening of the gravity-registration bay.','gravity-enter',iso]]),
  f(12,[['10A','A light source and sensor at the bay mouth establish that the film has entered before the cup releases.','gravity-enter',side],
    ['10B','The film rests on the platform. The side guides move inward to hold it for scanning.','gravity-seat',side],
    ['10C','The platform slides away after scanning and the film drops out.','gravity-release',side]]),
  f(13,[['11A','The descending vacuum head holds the spring-loaded shutter clear of the wall opening.','gravity-door-enter',side],
    ['11B','After the head retracts, the spring raises the shutter to close the opening for scanning.','gravity-door-seat',side],
    ['11C','The bottom platform retracts to release the scanned film.','gravity-door-release',side]]),
  f(14,[['12A','The sheet descends toward the movable registration platform.','station-enter',side],
    ['12B','The side guides locate the strip on the platform so the sensor can register a perforation.','station-seat',side],
    ['12C','The pressure rollers mate the sprocket teeth to the perforations for vertical repositioning.','station-roller-closed',side]]),
  f(15,[['13A','The alternative roller approach before mating.','station-roller-open',side],
    ['13B','The registered sheet advances into the pressure roller.','station-roller-closed',side],
    ['13C','The carrier can then feed the sheet through the contacting pair.','station-roller-feed',side]]),
  f(16,[['14A','An alternative uses a smooth opposed contact.','mating-smooth-open',side],
    ['14B','Smooth rollers form a nip with the film supported.','mating-smooth-closed',side],
    ['14C','The sheet continues through the closed nip.','mating-smooth-feed',side]]),
  f(17,[['15A','The vacuum head aligns with the film before contact.','rotate-start',iso],
    ['15B','Head orientation changes while it holds the film.','rotate-half',iso],
    ['15C','The head and captured film move up toward the receiver.','rotate-up',iso]]),
  f(18,[['16A','Sheet and roller mating assembly shown clear of one another.','mating-open',iso],
    ['16B','Partially engaged sheet at the roller pair.','mating-open',side],
    ['16C','The mating assembly grips the sheet for handoff.','mating-closed',side]]),
  f(19,[['17','Batch loading system with an additional film supply.','multi',iso]]),
  f(20,[['18A','The engagement arms begin clear of the film.','clamp-open',iso],
    ['18B','The side arms move toward the perforated margins.','clamp-open',side],
    ['18C','The engagement arms move the film after the pin seats.','clamp-closed',iso]]),
  f(21,[['18D','Partial cutaway at the pin and one film perforation.','clamp-closed',detail]]),
  f(22,[['19A','The end assembly and its pivoting engagement members.','clamp-feed',iso],
    ['19B','Front elevation through the two edge contacts.','clamp-feed',end]])),
};
