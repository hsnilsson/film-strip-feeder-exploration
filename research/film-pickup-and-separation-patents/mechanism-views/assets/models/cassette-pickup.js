import { asymmetricCup } from './cup-lip.js';
import { belt, cup, gear, roller, tray } from './shared.js';
import { feedSheet } from './sheet-path.js';

const radians = (degrees) => degrees * Math.PI / 180;
const mix = (a, b, t) => a + (b - a) * t;

const guidePoints=[[-3.23,2.01],[-1.88,2.01],[-1.43,1.93],[-.90,1.64],[-.24,1.25],[.44,.935]];

export function cassetteCarriage(g, { y=.44, tilt=0, held=0, release=0, feed=0, trailingLift=0 }={}) {
  const glass = .265;
  const nipY = -3.03;
  const nipZ = 1.73;
  const width = 4.37;
  const length = 4.44;
  tray(g, { y: 1.62, width: 5.15, length: 4.82, wall: .21, back: false });
  g.box('support', 0, 3.94, .24, 4.84, .17, .16);
  g.box('glass', 0, 1.72, .24, 4.53, 4.50, .024);
  const at=Math.max(1,guidePoints.findIndex(([p])=>p>=y));
  const [a,b]=guidePoints.slice(at-1,at+1);
  const z=mix(a[1],b[1],(y-a[0])/(b[0]-a[0]));
  const linkY=y-Math.sqrt(1.79**2-(2.53-z)**2);
  for (const x of [-2.58, 2.58]) {
    for(const d of [0,-.55]) for(const h of [-.163,.163]) {
      g.track('support',guidePoints.map(([p,q])=>[x,p+d,q+h+(d?-.05:0)]),.162,.104);
    }
    g.sweep('support',[x,-3.78,1.68],[x,-3.78,2.78],.23,.19);
    g.sweep('support',[x,.53,.73],[x,.53,2.78],.23,.19);
    belt(g,{x,from:-4.053,to:.68,z:2.68,radius:.15,width:.137});
    g.box('moving',x,linkY,2.46,.273,.221,.092);
    g.sweep('moving',[x,linkY,2.53],[x,y,z],.085,.102);
    for(const [yy,zz] of [[y,z],[y-.55,z-.05]]) roller(g,'steel',yy,zz,.108,.277,x);
    g.sweep('moving',[x,y,z],[x,y-.55,z-.05],.137,.134);
  }
  roller(g,'steel',y,z,.114,5.27);
  roller(g,'steel',y-.55,z-.05,.082,5.27);
  g.frame('support',0,y-.27,z-.075,5.11,.79,.147,.175,.149);
  g.around('x', [0,y,z + release], tilt, () => {
    const zz=z+release;
    g.box('moving',0,y-.50,zz-.243,4.52,.46,.112);
    roller(g,'steel',y-.32,zz-.224,.068,4.64);
    for(const x of [-2.12,2.12]) {
      g.track('moving',[[x,y+.10,zz],[x,y-.13,zz-.088],[x,y-.32,zz-.205]],.176,.126);
      roller(g,'steel',y-.32,zz-.224,.091,.189,x);
    }
    for(const x of [-1.67,-.56,.56,1.67]) cup(g,x,y-.55,zz-.67,.251);
    g.track('air',[[-1.82,y-.49,zz-.276],[1.84,y-.49,zz-.276],[2.12,y-.40,zz-.098]],.073);
  });

  const angle = radians(tilt);
  const c = Math.cos(angle), s = Math.sin(angle);
  const rimY = y - .55 * c + .67 * s;
  const rimZ = z - .55 * s - .67 * c;
  for(const x of [-1.36,1.36]) {
    const tip=[x,y-.16*c+.38*s,z+release-.16*s-.38*c];
    g.sweep('moving',[x,y+.24,z+.16],tip,.091,.083);
    g.cylinder('steel',[x,y+.31,z+.211],tip,.049);
    g.spring('spring',[x,y+.26,z+.171],tip,.092,.032,5);
    g.frame('support',x,y+.061,z+.072,.27,.546,.082,.060,.076);
    g.box('drive',x,y+.32,z+.159,.271,.27,.240);
    g.box('dark',x-.28,y+.025,z+.06,.164,.174,.149);
  }

  const head = [mix(-.47, rimY - .36 * c, held), mix(glass, rimZ - .36 * s, held)];
  const rear = glass + trailingLift;
  const route = [
    head, [mix(-.11, rimY, held), mix(glass,rimZ,held)],
    [mix(.19, rimY + .30*c, held), mix(glass,rimZ+.30*s,held)],
    [mix(.78, rimY + .86, held), mix(glass, Math.max(rear, rimZ - .29), held)],
    [mix(1.40, rimY + 1.42, held), mix(glass, Math.max(rear, rimZ - .51), held)],
    [mix(2.20, rimY + 2.20, held), rear], [7.7, rear],
  ];
  if (feed > 0) route.unshift([head[0] - feed, head[1]]);
  feedSheet(g, route, width, length);
  for (const sign of [-1, 1]) roller(g, 'drive', nipY, nipZ + sign * .27, .266, 4.64);
}

export function curlingLip(g,{ y=1.57,z=.27,bend=0,held=0,trailingLift=0,release=0,feed=0,code=false }={}) {
  const floor = .27;
  const nipY = 3.60;
  const nipZ = 1.23;
  tray(g, { y: -.50, width: 5.12, length: 5.54, wall: .37 });
  g.box('glass',0,-.55,.24,4.68,5,.029);
  g.box('support',0,2.21,.24,4.84,.18,.38);
  g.box('support',0,2.85,1.06,4.67,.60,.10);

  const barZ=z+release+.663, anchorZ=1.52;
  const reach=Math.sqrt(1.075**2-(barZ-anchorZ)**2);
  const carriage=y-reach;
  for (const x of [-2.58,2.58]) {
    g.cylinder('steel',[x,-1.92,.17],[x,3.35,.17],.086);
    g.box('support',x,-1.92,-.069,.26,.27,.249);
  }
  for (const yy of [-.29,.29]) g.box('moving',2.58,carriage+yy,.055,.283,.24,.264);
  for (const h of [.006,.326]) roller(g,'steel',carriage,h,.086,.297,-2.58);
  belt(g,{x:2.86,from:-1.84,to:3.34,z:.001,radius:.122,width:.125});
  g.box('drive',2.98,3.35,-.18,.524,.456,.396);
  g.box('moving',2.75,carriage,.112,.393,.327,.122);
  g.box('moving',0,carriage,.211,5.15,.297,.127);
  for(const x of [-2.58,2.58]) g.box('support',x,carriage,.338,.221,.28,1.19);
  roller(g,'steel',carriage,anchorZ,.092,5.24);
  roller(g,'steel',carriage,anchorZ+.341,.101,5.24);
  g.box('support',0,carriage,anchorZ,.13,.17,.434);
  for (const x of [-1.48,0,1.48]) {
    asymmetricCup(g,x,y,z+release,.365,.81,bend);
    g.box('support',x,y,barZ,.36,.33,.41);
    for (const h of [0,.341]) {
      g.sweep('moving',[x,carriage,anchorZ+h],[x,y,barZ+h],.167,.135);
      roller(g,'steel',y,barZ+h,.067,.25,x);
    }
    g.track('air',[[x,y,barZ+.386],[x,y-.09,barZ+.544],[x,carriage+.19,anchorZ+.64],
      [x,carriage-.085,anchorZ+.39]],.063);
  }
  gear(g,2.32,carriage,anchorZ+.341,.205,.157);
  g.box('drive',2.41,carriage+.28,anchorZ+.446,.36,.43,.365);
  const drumR=code?.44:.235, drumX=2.24, drumZ=anchorZ+.341;
  roller(g,'dark',carriage,drumZ,drumR,.43,drumX);
  const phase=-Math.asin((barZ-anchorZ)/1.075)*180/Math.PI;
  for (const [x,angle] of [[drumX-.106,32],[drumX+.106,62]])
    g.ribbon('steel',g.arc([x,carriage,drumZ],drumR+.009,angle+phase,angle+phase+106,20),.209);
  for (const x of [drumX-.106,drumX+.106]) {
    g.box('dark',x,carriage,drumZ+drumR+.10,.126,.177,.211);
    g.sweep('light',[x,carriage,drumZ+drumR+.100],[x,carriage,drumZ+drumR+.012],.044);
  }
  const frontZ = mix(floor, z + bend, held);
  const frontY = mix(2.02, y + .45, held);
  const route = [
    [frontY + feed, frontZ],
    [mix(1.87, y + .32, held), mix(floor, z + .83 * bend, held)],
    [mix(1.56, y, held), mix(floor,z,held)],
    [mix(1.16, y - .40, held), mix(floor,z,held)],
    [y-.91, mix(floor, Math.max(floor + trailingLift, z - .36), held)],
    [y-1.60, floor + trailingLift], [-8,floor + trailingLift],
  ];
  if (feed > 0) route.splice(1, 0, [frontY, frontZ]);
  feedSheet(g, route, 4.43, 4.96);
  for (const sign of [-1, 1]) roller(g,'drive',nipY,nipZ+sign*.257,.253,4.79);
}
