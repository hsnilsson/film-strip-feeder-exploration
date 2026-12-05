import { figures as f, record, sheet, roller, shaft, perforatedStrip, iso, plan, end, side, detail } from './geometry.js';
import { arcClamp } from './arc-clamp.js';

export const models = {
  US5461492A: record('Dual-gate scanner with movable light integrator', (g,state,pose) => {
    const slideOnly=state==='slide-part';
    const slide=state.startsWith('slide');
    const shift=pose.carriage ?? (slide ? 4.77 : 0);
    const opening=pose.integrator ?? (state==='turn'?49:0);
    const film=pose.film ?? 0;
    const clearance=pose.clearance ?? (state==='working'?.02:.28);
    const slideX=shift-4.77;
    if (!slideOnly) {
      g.frame('base',-.77,0,0,13.50,6.03,.22,.33);
      g.frame('steel',shift+.34,0,.50,12.97,4.73,.19,.31,.43);
      g.frame('support',shift,0,.68,4.69,3.75,.164,1.55,.65);
      for (const x of [-1.57,1.57]) {
        g.cylinder('moving',[shift+x,-1.92,.59],[shift+x,1.93,.59],.244);
        g.cylinder('steel',[shift+x,-1.92,.97],[shift+x,1.93,.97],.123);
        for (const y of [-1.43,1.43]) {
          g.cylinder('dark',[shift+x,y-.17,.97],[shift+x,y+.17,.97],.129);
          g.box('support',shift+x,y*1.41,.63,.36,.33,.52);
        }
      }
      const strip = [[shift-4.71+film,0,.835],[shift-2.37,0,.835],
        [shift+2.10,0,.835],[shift+2.75,0,.98],[shift+3.03,0,1.36],
        [shift+3.67,0,1.54],[Math.max(shift+3.72,shift+4.8+film),0,1.43]];
      if (state==='withdraw') strip[0]=[shift-5.31,0,1.42];
      g.ribbon('film',strip,3.02,[0,1,0]);
      for (let x=shift-2.30+film%1.35;x<shift+2.10;x+=1.35)
        g.frame('film',x,0,.839,1.19,2.77,.008,.040);
      for (const y of [-1.38,1.38]) g.box('moving',shift,y,.844+clearance,2.45,.218,.14);
      for (const x of [-.79,.79]) g.box('moving',shift+x,0,.843+clearance,.174,2.66,.14);
      for (const x of [-2.26,2.26]) for(const y of [-1.43,1.43]) {
        g.box('dark',shift+x,y,.861,.19,.212,.382);
        g.box('light',shift+x,y,1.19,.114,.166,.054);
      }
      for (const y of [-1.79,1.79]) g.track('support',[[shift+2.29,y,.69],[shift+2.89,y,1.18],
        [shift+3.36,y,1.61],[shift+5.23,y,1.66],[shift+5.57,y,.94]],.24,.151);
      g.box('support',shift+4.08,0,.44,3.31,3.66,.17);
      if (state==='feed' || state==='pre' || state==='withdraw') {
        for(const x of [-4.02,-3.40]) for(const z of [.621,1.07])
          g.cylinder('steel',[x,-1.92,z],[x,1.92,z],.234);
      }
    }
    g.frame('moving',slideOnly?0:slideX,0,.56,3.06,3.34,.26,.56);
    g.frame('paper',slideOnly?0:slideX,0,.826,2.82,2.94,.075,.53,.45);
    sheet(g,'film',slideOnly?0:slideX,0,.859,1.78,2.05);
    for (const y of [-1.46,1.46]) {
      const x=slideOnly?0:slideX;
      g.track('spring',[[x-.98,y,1.009],[x-.55,y,.938],[x+.54,y,.937],[x+.99,y,1.009]],.132,.044);
      g.cylinder('steel',[x-.84,y,.755],[x+.87,y,.755],.063);
    }
    if (!slideOnly) {
      for (const y of [-2.44,2.44]) {
        g.cylinder('steel',[-7.26,y,.44],[7.20,y,.44],.106);
        for (const x of [-2.78,2.43]) g.cylinder('support',[shift+x-.28,y,.44],[shift+x+.28,y,.44],.184,.109);
      }
      g.cylinder('drive',[0,-2.50,2.57],[0,2.50,2.57],.471,.375);
      g.cylinder('steel',[0,-2.61,2.57],[0,-2.36,2.57],.317,.205);
      g.around('y',[0,0,2.57],opening,()=>{
        g.box('support',0,0,1.28,.419,3.57,1.24);
        g.box('glass',0,0,1.188,.141,3.31,.11);
        g.sweep('moving',[0,-2.14,2.57],[.44,-2.14,2.83],.136);
        if(opening<2) g.box('light',0,0,.854,.063,2.68,.016);
      });
      g.cylinder('drive',[.47,-2.78,2.69],[.47,-2.50,2.69],.238);
      g.box('support',.47,-2.83,2.36,.74,.34,.47);
      g.cylinder('glass',[0,0,-.52],[0,0,-.343],.436);
      g.box('steel',0,0,-1.14,2.49,.24,.13);
    }
  },f(2,[['1','System block diagram for film routing and scanner control. The scene shows the two gate paths.','feed',plan]]),
  f(3,[['2','Scanner control and carriage diagram. The scene locates the translating carriage.','slide',plan]]),
  f(4,[['3','The housing has distinct slide and filmstrip paths.','feed',side]]),
  f(5,[['4','Filmstrip gate frame and carriage guides.','working']]),
  f(6,[['5','Insertion rollers ahead of the filmstrip clamp.','feed']]),
  f(7,[['6','The light integrator sits over the common scanning area.','working',iso]]),
  f(8,[['7','The next strip is introduced into the filmstrip gate.','feed',side]]),
  f(9,[['8','Moving film passes the preliminary scan position.','pre',side]]),
  f(10,[['9','A strip is withdrawn from the gate after scanning.','withdraw',side]]),
  f(11,[['10','The integrator pivots about its fixed input port to clear the translating gate frame.','turn',side]]),
  f(12,[['11','The carriage has brought the slide gate beneath the integrator, which returns to its scanning position.','slide',end]]),
  f(13,[['12','Front perspective of the slide gate and supporting frame.','slide-part',iso],['13','Rear perspective shows the same cassette contact from the other side.','slide-part',[-147,40,1]]]),
  f(14,[['14','Top plan view of the slide gate.','slide-part',plan],['15','Bottom plan view of the slide gate.','slide-part',[0,-86,1]],['16','Front elevation comparing the film reference and the holder.','slide-part',end]])),
  EP0588308B1: record('Arcuate scanner gate with a conforming clamp',arcClamp,
  f(11,[['1','Film transport, curved gate and scanner assembly in perspective.','machine']]),
  f(12,[['2','The front elevation shows the film path at the clamp.','machine',plan]]),
  f(13,[['3','The clamp linkage on the rear side of the support.','rear',[-147,46,1]]]),
  f(14,[['4','Rear elevation showing the linkage relative to the machine plate.','rear',[0,-75,1]]]),
  f(15,[['5','The curved reference has a constant radius about the spherical pivot at the apex.','gate',iso]]),
  f(16,[['6','The solenoid rocks the linked arms and raises the resilient pad against the underside of the gate.','working',iso]]),
  f(17,[['7','Bottom plan of the clamp and its two supporting arms.','working',[0,-86,1]]]),
  f(18,[['8','Exploded clamp stack, arms, spring plate and contact frame.','exploded']]),
  f(19,[['9','Return springs drop the pad away from the film for advance.','open',iso]]),
  f(20,[['10','Bottom view shows the frame at the end of the two arms.','working',[-146,-49,1]],['11','Clamp frame isolated from the actuator assembly.','flexure',detail]]),
  f(21,[['11A','Plan of the compliant, rectangular film contact.','laminate',plan],['11B','Section through the contact frame in one direction.','laminate',end],['11C','Orthogonal section of the compliant frame.','laminate',side],['11D','The flexure plate provides support around the open scan area.','flexure',plan]]),
  f(22,[['12','Side view of both arms and the drive.','machine',side]]),
  f(23,[['13','The resilient clamp pad bears against the notched film without a laminated paper margin.','strip',iso],['14','An additional pad bears against the paper laminated to the perforated edge.','strip-paper',iso]]),
  f(24,[['15','Alternative yoke actuation of the scanner clamp.','yoke-drive',iso]]),
  f(25,[['16','Bottom plan of the yoke version.','yoke',[0,-86,1]]]),
  f(26,[['17','Exploded view of the alternate actuator and contact stack.','yoke-exploded',iso]]),
  f(27,[['18','The underside of the yoke and contact frame.','yoke',[-147,-40,1]]]),
  f(28,[['19','The yoke and the contact frame with the solenoid mounting block removed.','yoke',[-145,43,1]]]),
  f(29,[['20','Solenoid, pivot and the released contact frame in profile.','yoke-drive',side]])),
  US5812245A: record('Asynchronous motion-picture contact printer', (g,state,pose) => {
    if (state==='control-disc' || state==='position-disc') {
      g.cylinder('support',[0,0,0],[0,0,.153],1.90,.27,48);
      g.cylinder('support',[0,0,0],[0,0,.153],2.42,2.11,48);
      for(let i=0;i<48;i++) {
        const phi=i*7.5;
        if(i%3!==0) g.around('z',[0,0,0],phi,()=>g.box('steel',2.01,0,0,.22,.266,.153));
        if(state==='position-disc' && i%4!==0)
          g.around('z',[0,0,0],phi,()=>g.box('moving',2.51,0,0,.23,.294,.153));
      }
      g.box('base',2.82,-.97,.01,.68,.39,.66);
      g.box('support',2.26,-.97,.326,1.29,.29,.145);
      g.box('light',2.12,-.97,.231,.128,.120,.086);
      g.box('drive',2.12,-.97,-.153,.14,.133,.137);
      return;
    }
    const opening=pose.open ?? (['open','register'].includes(state)?12:0);
    const register=pose.pin ?? Number(state==='register');
    const vacuum=pose.vacuum ?? .4;
    g.frame('base',0,0,0,7.53,8.55,.29,.50);
    const drive=(g,upper,z,movement)=>{
      for (const y of [-1.56,1.56]) {
        roller(g,'steel',y,z+(upper?.26:-.26),.218,4.24);
        for(const x of [-1.83,1.83]) roller(g,'dark',y,z+(upper?.26:-.26),.238,.22,x);
      }
      g.frame('support',0,0,z+(upper?.034:-.30),5.03,3.09,.255,.73,.60);
      for(const x of [-1.72,1.72]) {
        g.box('steel',x,0,z+(upper?.013:-.119),.45,3.04,.111);
        for (const y of [-1.31,-.92,-.46,0,.46,.92,1.31])
          shaft(g,x,y,z+(upper?.018:-.026),.041,.025,vacuum>.6?'air':'dark');
        const pinZ=upper?z+.192-.164*register:z-.179+.147*register;
        for(const y of [-.47,.47]) {
          shaft(g,x,y,pinZ,.057,.118,'moving');
          g.box('drive',x,y,z+(upper?.22:-.377),.27,.25,.145);
        }
      }
      perforatedStrip(g,{width:3.85,length:4.48,center:movement,pitch:.47,edge:1.72,
        holeWidth:.147,holeLength:.158,elevation:()=>z});
      g.track('dark',[[2.19,0,z+(upper?.19:-.20)],[2.61,.50,z+(upper?.19:-.20)],[2.95,.67,z+.04]],.101);
      roller(g,'film',-3.30,z+(upper?.85:-.50),.786,3.85);
      roller(g,'film',3.31,z+(upper?.85:-.50),.749,3.85);
      for (const y of [-3.30,3.31]) roller(g,'steel',y,z+(upper?.85:-.50),.105,4.91);
      g.ribbon('film',[[0,-3.29,z+.19],[0,-2.24+movement,z]],3.85);
      g.ribbon('film',[[0,2.24+movement,z],[0,3.31,z+.19]],3.85);
    };
    drive(g,false,.838,pose.original??0);
    const pivot=[0,3.69,1.19];
    g.around('x',pivot,-opening,()=>{
      drive(g,true,.860,pose.duplicate??0);
      g.box('moving',2.65,.42,1.29,.37,6.99,.23);
      g.box('moving',-2.65,.42,1.29,.37,6.99,.23);
      g.sweep('steel',[-2.65,3.69,1.29],[2.65,3.69,1.29],.152);
    });
    roller(g,'steel',3.69,1.19,.114,5.90);
    for (const x of [-2.74,2.74]) {
      g.box('support',x,3.69,.29,.37,.53,.88);
      g.spring('spring',[x,3.70,.52],[x,3.24,1.35],.121,.030,5);
    }
    const phase=opening*Math.PI/12;
    roller(g,'drive',-2.74+.13*Math.cos(phase),.83+.14*Math.sin(phase),.45,.31,2.81);
    roller(g,'steel',-2.74,.83,.088,.83,2.82);
    if(pose.light>.01) g.box('light',0,0,.866,3.07,1.41,.016);
    if (state==='control') {
      g.box('dark',3.46,.16,.40,1.27,1.83,.50);
      g.track('air',[[3.46,.16,.80],[3.46,1.69,.80],[3.30,2.37,1.49]],.11);
    }
  },f(3,[['1','The separately indexed transports meet at the contact-printing gate.','working',side]]),
  f(4,[['2','The two vacuum platens bring the original and duplicate film faces together for contact printing.','working',[0,-72,1]]]),
  f(5,[['3','The duplicate side pivots open on arm 94. Low vacuum keeps the two films on their respective platens while they advance.','open',side]]),
  f(6,[['4','Pin registration in the separated arrangement.','register',plan]]),
  f(7,[['5','Elevation through the registering portion of the gate.','register',end]]),
  f(8,[['6','Light passes through the control-disk apertures to the photocell. The disk turns with the feed shaft.','control-disc',plan],
    ['7','The position disk also has peripheral vanes and gaps to give a separate optical signal.','position-disc',plan]]),
  f(9,[['8','Controller and drive flow chart. The model shows the controller relative to the transport it synchronises.','control',iso]])),
  US5822045A: record('Film gate with long outside-margin strips', (g,state,pose) => {
    const z=pose.z ?? (state==='open'?.91:.437);
    const stretch=pose.stretch ?? (state==='open'?0:.152);
    const yOffset=pose.scan ?? 0;
    for (const x of [-2.49,2.49]) {
      g.box('base',x,yOffset,0,1.52,7.89,.420);
      g.box('support',x,yOffset,.42,.386,7.89,.146);
    }
    // Undercut lead-ins rise to the aperture end margins. The side margins stay at the datum.
    for (const s of [-1,1]) {
      const ys=Array.from({length:15},(_,i) => 1.55+(4.0-1.55)*i/14);
      for (let i=1;i<ys.length;i++) {
        const [u,v]=ys.slice(i-1,i+1);
        const h=y=>.42-.27*Math.min(1,Math.max(0,(y-1.68)/1.93))**2;
        const section=[[yOffset+s*u,0],[yOffset+s*v,0],[yOffset+s*v,h(v)],[yOffset+s*u,h(u)]];
        g.solid('base',section.map(([y,z])=>[-1.73,y,z]),section.map(([y,z])=>[1.73,y,z]),false);
      }
    }
    if (state==='channel') return;
    const a=pose.curl ?? (state==='open'?.48:0);
    const contact=2.00+stretch;
    const yPositions=Array.from({length:21},(_,i)=>4.06*(i/10-1));
    const profile=(x,y)=>.426+a*Math.max(0,1-(x/2.01)**2)*(Math.abs(y)/4.06)**4;
    const width=4.44+stretch;
    for (let i=1;i<yPositions.length;i++) for(let j=1;j<=12;j++) {
      const x0=width*((j-1)/12-.5), x1=width*(j/12-.5);
      const [y0,y1]=yPositions.slice(i-1,i+1);
      const p=(x,y)=>[x,y+yOffset,profile(x,y)];
      g.face('film',[p(x0,y0),p(x1,y0),p(x1,y1),p(x0,y1)],false);
    }
    for (const x of [-contact,contact]) {
      const y1=yOffset-2.57, y2=yOffset+2.57;
      g.box('moving',x,yOffset,z+.137,.288,5.41,.148);
      g.cylinder('dark',[x,y1,z+.087],[x,y2,z+.087],.093);
      for(const y of [y1,y2]) g.box('steel',x,y,z+.236,.29,.357,.122);
    }
    for (const y of [yOffset-2.57,yOffset+2.57]) {
      const linkZ=z+.62-.66*stretch;
      g.track('spring',[[-contact,y,z+.271],[-.61,y,linkZ-.064],[0,y,linkZ],
        [.61,y,linkZ-.064],[contact,y,z+.271]],.219,.071);
      for (const h of [0,.28]) {
        g.track('steel',[[-4.07,y,1.28+h],[-3.14,y,1.27+h],[-.96,y,linkZ+h+.012],
          [0,y,linkZ+h]],.221,.056);
        g.cylinder('steel',[0,y,linkZ-.04+h],[0,y,linkZ+.21+h],.161);
      }
      g.box('support',-4.03,y,.88,.47,.59,.79);
    }
    for (const z of [1.14,1.42]) g.sweep('steel',[-2.65,yOffset-2.57,z],[-2.65,yOffset+2.57,z],.17,.056);
    if (state==='scanner') {
      g.box('dark',0,0,2.56,4.39,3.14,1.00);
      shaft(g,0,0,1.56,.68,1.01,'glass');
      for (const x of [-.98,.98]) g.sweep('light',[x,0,.44],[x*.47,0,1.55],.08);
    }
    if(pose.scan!==undefined) g.box('light',0,0,.441,3.35,.037,.021);
  },f(2,[['1','The two long O-ring contact strips are carried by paired H-shaped leaf flexures.','working']]),
  f(3,[['2','The strips extend beyond the ends of the scanner aperture.','working',plan]]),
  f(4,[['3','The parallel flexures hold the retracted strips at equal height above both edge margins.','open',end],
    ['4A','Further pressure bends the cross flexures and drives both O-ring strips outward after they grip the film.','working',end]]),
  f(5,[['4B','Undercut centre portions rise to the aperture end margins. Both outer guides run the length of the channel.','channel',iso]]),
  f(6,[['5','The optics look through the film and the central opening.','scanner',side]]),
  f(7,[['6','The scanner retains the film gate beside the optical unit.','scanner',iso]])),
  EP0935160A1: record('Gretag format-changing transport and scanner', (g,state,pose) => {
    const narrow = state==='formatB' || state==='driveB';
    const shift=pose.platform ?? (narrow?-4.12:0);
    const path=state.startsWith('path') || state==='machine' || state==='bypass';
    g.frame('base',0,0,0,11.67,7.66,.26,.45);
    for (const [lane,width] of [[0,3.54],[4.12,2.41]]) {
      const x=shift+lane;
      g.frame('moving',x,0,.53,width+.72,5.67,.262,.36,2.72);
      for (const s of [-1,1]) g.box('steel',x+s*(width/2+.088),0,.794,.176,5.59,.131);
      for (const y of [-1.76,1.76]) roller(g,'drive',y,1.014,.205,width-.17,x);
      g.box('support',x,.255,.303,width+.31,.522,.214);
      g.cylinder('glass',[x,.23,.29],[x,.23,.401],.33);
      g.around('x',[x,0,.479],45,()=>g.box('glass',x,0,.479,width-.31,.19,.042));
      if(pose.film!==undefined && lane===4.12 && pose.film>-4.60)
        sheet(g,'film',0,pose.film,.808,width-.038,4.31);
    }
    for (const y of [-1.76,1.76]) {
      g.cylinder('steel',[shift-2.04,y,1.014],[shift+5.88,y,1.014],.095);
      roller(g,'steel',y,1.014,.144,.27,shift+5.95);
      g.box('support',shift+5.47,y,.701,.37,.39,.33);
    }
    for (const y of [-2.78,2.78]) {
      g.cylinder('steel',[-6.50,y,.364],[6.79,y,.364],.103);
      for(const x of [shift-1.82,shift+5.46]) g.cylinder('support',[x-.24,y,.364],[x+.24,y,.364],.172,.108);
    }
    const phase=-shift*.92;
    for (let x=-6.36;x<6.45;x+=.151) {
      const a=phase+x*17;
      g.sweep('steel',[x,2.78+.115*Math.cos(a),.364+.115*Math.sin(a)],
        [x+.11,2.78+.115*Math.cos(a+1.8),.364+.115*Math.sin(a+1.8)],.049);
    }
    g.cylinder('drive',[6.15,2.78,.364],[6.99,2.78,.364],.309);
    const belt=[...g.arc([shift+5.95,1.76,1.014],.157,90,-90,12),
      ...g.arc([shift+5.95,-1.76,1.014],.157,-90,-270,12)];
    g.ribbon('dark',[...belt,belt[0]],.20);
    g.cylinder('drive',[shift+5.73,-1.76,1.014],[shift+6.32,-1.76,1.014],.259);
    g.box('support',0,0,1.45,3.84,.49,.332);
    g.box('light',0,0,1.278,3.53,.125,.178);
    g.around('x',[0,0,.235],45,()=>g.box('glass',0,0,.216,3.26,.22,.059));
    g.box('drive',0,1.25,.214,2.79,.138,.239);
    g.box('light',0,0,.812,3.10,.051,.035);
    if(path) {
      const bypass=state==='bypass';
      const manual=state==='path4';
      const outgoing=[[0,1.88,.808],[0,2.77,.826],[0,3.35,1.05],[0,4.04,1.62]];
      for (const y of [-4.47,-3.55,3.33,4.07]) {
        roller(g,'steel',y,.63,.183,3.78);
        roller(g,'moving',y,.995,.18,3.78);
      }
      if(bypass) g.ribbon('paper',[[0,-5.24,.82],[0,-4.40,1.21],[0,-3.55,1.63],
        [0,2.99,1.64],[0,4.09,1.74]],3.50);
      else g.ribbon('film',[[0,manual?-5.75:-5.28,manual?.31:1.09],
        [0,-4.11,.81],...outgoing],3.50);
      const angle=bypass?37:0;
      g.around('x',[0,-3.83,.72],angle,()=>g.sweep('moving',[-1.96,-3.62,.76],[1.96,-3.62,.76],.104));
      if(state==='path2') g.box('paper',0,-4.90,1.102,3.54,1.0,.030);
      if(state==='machine') g.box('base',0,4.20,-.77,8.05,1.60,.79);
    } else if(pose.film===undefined) {
      sheet(g,'film',0,0,.808,narrow?2.36:3.50,5.67);
    }
  },f(7,[['1','Position of the transport and optical modules in the copying unit.','machine'],['2','Roller path and film guide arrangement.','path2',side]]),
  f(8,[['3','A second transport-path condition at the scanning station.','path3',side]]),
  f(9,[['4','The transport directs the stock through the region of the scanner.','path4',side]]),
  f(10,[['5','The bypass routes a film still attached to its leader card to the catch tray without entering the scanner.','bypass',side]]),
  f(11,[['6','The movable plate carries two parallel channels, four rollers on shared shafts and a toothed synchronising belt.','working']]),
  f(12,[['7','Plan shows the exchange platform between the paired drive ends.','formatB',plan]]),
  f(13,[['8','A fixed motor turns the transverse screw. The opposite edge slides along the guide rod.','working',end]]),
  f(14,[['9','Each channel carries its own imaging lens. The selected lens aligns with the fixed illuminator, mirror and sensor.','driveB',side]]),
  f(15,[['10','The film scanner is housed in an integrated minilab.','machine']]),
  f(16,[['11','Film routing within the minilab system.','machine',side]])),
  US6002469A: record('Copy master tensioner with rolling counter-bearing', (g,state,pose) => {
    const closed=state==='working';
    const disp=pose.reach ?? (closed?.25:0);
    const left=pose.left ?? (closed?.461:.78), right=pose.right ?? (closed?.464:.78);
    const rollX=2.01, rollZ=.297, radius=.158;
    g.frame('base',0,0,0,7.71,7.01,.42,1.74,1.03);
    sheet(g,'film',disp/2,0,.457,4.63+disp,7.19);
    g.box('steel',-2.06,0,.422,.54,4.65,.029);
    for(const y of [-1.13,1.13]) g.box('moving',-2.06,y,left,.54,1.53,.152);
    const crown=[rollX+disp,0,right];
    g.box('moving',crown[0],0,crown[2],.54,4.91,.191);
    g.cylinder('support',[rollX,-2.48,rollZ],[rollX,2.48,rollZ],radius);
    g.cylinder('steel',[rollX,-2.96,rollZ],[rollX,2.96,rollZ],.073);
    g.around('y',[rollX,0,rollZ],disp/radius*180/Math.PI,()=>{
      for(const y of [-2.39,2.39]) g.box('steel',rollX,y,rollZ+.155,.026,.217,.015);
    });
    for (const y of [-2.68,2.68]) {
      g.box('support',rollX,y,.21,.36,.33,.238);
      for(const s of [-1,1]) shaft(g,s*3.48,y,.42,.112,1.05);
      g.track('spring',[[3.50,y*.66,.53],[3.09,y*.66,.75],[2.79,y*.66,.56],
        [2.26+disp,y*.66,right+.148]],.173,.061);
      g.track('spring',[[-3.55,y*.66,.52],[-3.19,y*.66,.54],[-2.27,y*.66,left+.144]],.182,.058);
    }
    for (const [x,z] of [[-2.94,left],[2.99+disp,right]]) {
      const mount=x>0?2.99:x;
      g.box('support',mount,0,1.48,.93,2.03,.158);
      g.box('moving',x,0,z+.189,.93,1.64,.173);
      g.cylinder('drive',[x,0,z+.347],[mount,0,1.48],.31);
      g.spring('spring',[x,0,z+.367],[mount,0,1.43],.329,.039,6);
    }
  },f(2,[['1','The two sides are placed over the copying aperture.','open',iso]]),
  f(3,[['2','The Z-shaped leaf segments let the loaded rail move sideways. The counter-bearing turns on a fixed axle as the rail pulls the film.','working',iso]]),
  f(4,[['3','Opposite the continuous rail, two clamping legs anchor the first margin. The membrane cylinders load the two spring joints.','working',plan]])),
};
