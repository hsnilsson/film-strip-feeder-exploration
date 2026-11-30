import { mechanism as m } from './sequences.js';
import { scanGateMotion } from './kodak-scan-gate.js';

export const motions = {
  US450794A: m('working', [70,26,1.09], [
    [0,'2','Feed from the supply roll',{ radius:.76,position:3.54 },'The spring-loaded plate bears below the supply. The sheet travels over the guide flange.'],
    [2.9,'3','Guide the exposure span',{ radius:.72,position:2.46 },'The sheet moves against the backing area under restraint from the tension assembly.'],
    [5.8,'3','Deliver to the winding belt',{ radius:.68,position:1.19 },'The lower belt takes up the strip. The spring plate follows the change in supply diameter.'],
  ], [0,0,2.35,3.4]),
  US2964995A: m('pressure', [26,29,1.17], [
    [0,'7','Set the aperture reference',{ jaw:1.32 },'The film stack locates against the fixed aperture plate.'],
    [2.6,'8A','Set pressure for the film stack',{ jaw:1.02 },'The adjustable pressure member descends on its guide and compresses the spring.'],
    [4.3,'8','Seat the pressure edges',{ jaw:.883 },'The opposed faces bear on the layers at the selected pressure setting.'],
  ], [0,0,.94,3.1]),
  US4145127A: m('working', [40,26,1.17], [
    [0,'6','Follower clears the claw',{ travel:0,claw:.44,clear:1,cam:0 }],
    [1.65,'12','Enter a perforation',{ clear:0,cam:75 },'The claw reaches through the perforated film margin.'],
    [3.2,'5','Pull one pitch',{ travel:.48,claw:.92,cam:164 },'The engaged claw and film move together.'],
    [4.4,'8','Withdraw the claw',{ clear:1,cam:248 },'With the claw clear, the gate keeps the film in place.'],
    [6.1,'6','Return without moving film',{ claw:.44,cam:360 }],
  ], [0,0,.87,4.0]),
  US5088813A: m('working', [61,28,1.15], [
    [0,'5','Guide the strip into the belt wrap',{ lead:4.51,open:21 }],
    [2.4,'4','Guide the free end at the crown',{ lead:5.21,open:0 },'The fingers approach the loose end beside the scan line. The belt retains the strip at the roll.'],
    [4.3,'3','Support the end across the line',{ lead:6.39 },'The curved guide surfaces continue the roller reference as the end moves through.'],
    [6.0,'5','Continue off the roll',{ lead:8.44,open:21 }],
  ], [0,0,1.7,5.15]),
  US5461492A: m('pre', [30,39,1.10], [
    [0,'8','Advance through preliminary scan',{ film:-1.19,carriage:0,clearance:.29 }],
    [2,'8','Sample the moving strip',{ film:1.08 }],
    [3.8,'4','Reverse to the selected frame',{ film:0 }],
    [4.8,'4','Clamp the strip in the gate',{ clearance:.003 },'The gate clamps the selected frame before translating it as a unit.'],
    [6.8,'6','Translate across the scan line',{ carriage:.68 },'The clamped frame translates relative to the optical system.'],
  ], [0,0,1.32,5.25]),
  EP0935160A1: m('working', [35,44,1.10], [
    [0,'6','Select a guide width',{ platform:0,film:-5.68 },'The platform carries guide sets for two widths. This sequence follows the change to the narrower path.'],
    [3.1,'8','Move the other guides into line',{ platform:-2.39 },'The alternate roller and guide set aligns with the optical station before new film enters.'],
    [5.5,'5','Feed the narrower strip',{ film:-.79 }],
    [7.4,'9','Pass through the reading zone',{ film:2.1 }],
  ], [0,-.36,.87,5.0]),
  US2168688A: m('working', [41,29,1.12], [
    [0,'7','Enter along the gate ribs',{ travel:-1.40,light:0 },'The guide ribs locate the film as it is wound by hand.'],
    [2.4,'6','Index under the sprung platen',{ travel:0 },'The hairpin springs hold the cruciform platen toward the gate through winding and exposure.'],
    [3.7,'5','Expose the stopped frame',{ light:1 },'The highlighted area indicates exposure while the film remains stopped.'],
    [4.9,null,null,{ light:0 }],
    [6.3,'7','Wind onward',{ travel:1.56 }],
  ], [0,0,.72,3.35]),
  US2227987A: m('lamp', [56,31,1.14], [
    [0,'10','Index the negative',{ advance:0,expose:0 },'The yielding sprocket keeps tension against the driven side of the film gate.'],
    [2.4,'11','Stop the frame at the gate',{ advance:.48 }],
    [3.7,'2','Expose in the dwell',{ expose:1 },'The light marks the aperture while the negative is stationary. The paper drive is shown separately in the figure guide.'],
    [4.65,null,null,{ expose:0 }],
    [6.45,'10','Advance to the next dwell',{ advance:1.24 }],
  ], [0,0,1.45,4.5]),
  US6501530B2: m('gate-secondary', [36,40,1.12], [
    [0,'7','Index the film',{ travel:-.94,margin:0,expose:0 },'Leave the main image dark while film is advanced through the conventional gate.'],
    [2.55,'6A','Stop at the aperture',{ travel:0 }],
    [3.7,'12','Illuminate image and margins',{ margin:1,expose:1 },'Secondary optics heat the marked zones outside the projected image. The existing gate bears on the film.'],
    [4.95,null,null,{ margin:0,expose:0 }],
    [6.3,'7','Advance for the next frame',{ travel:1.14 }],
  ], [0,0,1.22,3.62]),
  US432990A: m('released', [83,25,1.17], [
    [0,'4','Detent lifted for winding',{ detent:0,spool:0 }],
    [2.45,'4','Wind to the next exposure',{ spool:80 },'The spool turns with the detent clear of its teeth.'],
    [4.0,'10','Engage the spool tooth',{ detent:-38 },'The detent pivots into the tooth to lock the measured position.'],
    [5.9,'11','Release for the next advance',{ detent:0 }],
  ], [0,0,1.22,3.95]),
  US2357707A: m('working', [67,27,1.13], [
    [0,'3','Approach along separate paths',{ travel:-2.92 },'The outer rollers bring the two films together before the exposure opening.'],
    [2.7,'1','Press the moving film stack',{ travel:0 },'The centre pressure roller presses the layers together at the aperture.'],
    [5.2,'4','Continue through the pad',{ travel:2.92 },'The layers travel together through the exposure area. The reference mark indicates the strip movement.'],
  ], [0,0,.92,4.1]),
  US3237543A: m('working', [46,32,1.15], [
    [0,'1','Place film on the first face',{ clearance:1.02 },'This sequence shows loading one of the two faces. Both faces connect to the same chamber.'],
    [2.9,'1','Seat under vacuum',{ clearance:0 },'The film comes flat against the working face as the vacuum establishes contact.'],
  ], [0,0,1.02,4.55]),
  US3746444A: m('working', [53,36,1.12], [
    [0,'3','Hold the film on the platen',{ position:0 },'Vacuum holds the web below the recording platen.'],
    [2.5,'2','Index the held web',{ position:1.08 },'The film and its supply travel with the platen while successive microimages are recorded. The view shows one axis of the X–Y pattern.'],
    [5.3,'4','Bring the platen home',{ position:0 },'At the home position a separate clamp draws the recorded portion for cutting after suction releases.'],
  ], [0,0,1.2,5.4]),
  US4774553A: m('working', [36,37,1.15], [
    [0,'3','Adjust the guideway for stock width',{ width:1.65,height:.70,stock:2.94 },'The capstan and cable move the side guides together toward the edges of the selected film width.'],
    [2.7,'1','Locate the film',{ width:1.18 },'Set both side guides with clearance for the strip to pass into the gate.'],
    [4.75,'5','Hold the four edges',{ height:.388 },'The clamping members bear on the four edges of the registered opening.'],
  ], [0,0,.76,4.5]),
  US5111241A: m('working', [44,28,1.14], [
    [0,'3','Supply air below the path',{ travel:-.88 },'Air feeds the outlets on both sides of the aperture. Rollers guide the web into the reading area.'],
    [2.6,'2','Ride on the air layer',{ travel:0 },'Flow turns under the web. The pressure differential brings the film close to the platen while the air layer reduces rubbing.'],
    [5.3,'1','Continue past the scan line',{ travel:.88 }],
  ], [0,0,.65,4.2]),
  US4249821A: m('working', [34,44,1.13], [
    [0,'3','Index on the vacuum belts',{ travel:0,exposure:0 },'The perforated belts and the held film move together in one plane.'],
    [2.15,'5','Stop at the exposure position',{ travel:.57 },'The synchronized drive stops the film at the shutter event.'],
    [3.0,'9','Expose the stationary frame',{ exposure:1 },'The highlighted area represents exposure while the film stays flat on the belts.'],
    [4.7,null,null,{ exposure:0 }],
    [6.35,'7','Index to the next frame',{ travel:1.54 }],
  ], [0,0,.92,4.2]),
  US6020952A: m('transmit', [35,29,1.16], [
    [0,'3','Enter the opposed guides',{ travel:-1.12 },'Grooves distribute air on both film-facing surfaces.'],
    [2.9,'2','Pass between the air bearings',{ travel:0 },'The film stays between the two pressure fields as the transport moves it.'],
    [5.6,'1','Leave the scan line',{ travel:1.12 },'Transmitted light crosses the supported film at the aperture between the pairs of plates.'],
  ], [0,0,.83,4.15]),
  US6304315B2: m('working', [52,25,1.09], [
    [0,'2','Advance both films on one shaft',{ phase:0 },'The original and receiving film travel on separate drums sharing the shaft.'],
    [2.6,'3B','Pass the separate image lines',{ phase:38 }],
    [5.8,'4A','Relay the image between films',{ phase:86 },'The optical relay links the two moving lines. Transverse marks make the synchronized travel visible.'],
  ], [0,0,2.27,4.6]),
  US2008982A: m('working', [51,28,1.15], [
    [0,'3','Free for reeling',{ angle:15 },'The winding setting clears the negative frame so the strip can be repositioned.'],
    [2.4,'9','Switch the interlock',{ angle:5 },'The common linkage relates reeling and carrier position.'],
    [4.0,'2','Set the glass gate',{ angle:0 },'The carrier closes at the projection position.'],
  ], [0,0,.65,3.9]),
  US2131926A: m('working', [74,28,1.15], [
    [0,'5','Back off for winding',{ z:.31 }],
    [2.7,'4','Advance the vacuum back',{ z:.708 },'The positioning plate rises to the film reference plane as the drive stops.'],
    [4.25,'6','Hold for exposure',{ z:.708 },'The ports hold the film flat against the plate.'],
    [6.05,'5','Restore winding clearance',{ z:.31 }],
  ], [0,0,1.1,4.7]),
  US3007368A: m('working', [68,21,1.15], [
    [0,'1','Steady web transport',{ travel:0 },'The upstream and downstream loops share the slack when the web is running.'],
    [2.8,'1','Hold a frame on the platen',{ travel:.41 },'The infeed loop stores incoming web while the outfeed loop gives up stored length. The segment over the vacuum platen remains in place.'],
    [5.5,'1','Release and restore slack',{ travel:0 },'The exposed region can advance once released and the loop positions return toward equilibrium.'],
  ], [0,0,1.75,4.6]),
  US3574460A: m('control', [31,35,1.16], [
    [0,'2','Bring both webs around the drum',{ gap:.112,air:0 },'The printing stock rests on the drum. The original passes outside it under the shoe. The opening is enlarged here.'],
    [2.6,'3','Apply gas pressure',{ gap:.003,air:1 },'Flow through the pivot and shoe loads the original towards the stock.'],
    [4.1,'1','Contact at the exposure gap',{ gap:.003,air:1 }],
  ], [0,0,2.12,3.9]),
  GB2138152A: m('working', [19,27,1.14], [
    [0,'6','Lift the flexible cover',{ z:.98 },'The cut film is placed between the flexible cover and the carrier.'],
    [2.85,'4','Seal and evacuate',{ z:.24 },'The margin connects to the vacuum passage. Evacuation draws the flexible cover against the film.'],
    [4.35,'7','Distribute the vacuum',{ z:.24 },'The embossed passages connect the evacuated area to the edge channel.'],
  ], [0,0,.48,5.1]),
  EP0588308B1: m('working', [47,28,1.11], [
    [0,'9','Open for advance',{ angle:-12 }],
    [3,'6','Seat on the curved reference',{ angle:0 },'Both arms bring the laminated contact frame down to the profile of the arcuate guides.'],
    [4.5,'11A','Compliant film contact',{ angle:0 },'The resilient contact runs around the scan window. The optical area stays free.'],
    [6.1,'9','Lift the arms',{ angle:-12 }],
  ], [0,.27,1.31,4.7]),
  US5812245A: m('register', [73,25,1.13], [
    [0,'3','Independent advance',{ z:1.82,pin:.11 }],
    [2.1,'4','Register in the open gap',{ pin:.28 },'The registration pin seats in the film perforation before the upper platen comes down.'],
    [4.0,'2','Bring the film layers together',{ z:.86 }],
    [5.9,'3','Release for independent advance',{ z:1.82,pin:.11 }],
  ], [0,0,1.65,4.95]),
  US7106480B2: m('working', [18,24,1.15], [
    [0,'3-1','Guide bears on the datum',{ media:0 }],
    [2.8,'3-2','Follow a tilted reference',{ media:6 },'The spring biases the optical arm so its guide follows the tilted film holder. The movement illustrates the focus reference, rather than a tilting drive in the scanner.'],
    [5.4,'3-1','Return to the level reference',{ media:0 }],
  ], [0,0,.85,3.65]),
  US813531A: m('open', [62,24,1.17], [
    [0,'drawing','Open frame',{ angle:78, tip:.54 },'Lay the printing paper over the negative. The curved spring shares the lid hinge.'],
    [2,'drawing','Catch the paper',{ angle:32, tip:.331 },'The free spring leg contacts the paper before the lid presses the stack.'],
    [4,'drawing','Press in contact',{ angle:0 },'The lid pad seats against the paper while the spring keeps it from shifting.'],
  ], [0,0,1.65,4.5]),
  US1139079A: m('working', [34,41,1.08], [
    [0,'3','Free curvature',{ travel:-6.7 },'Ahead of the rail entrance the unsupported sheet has its free curvature.'],
    [2.8,'1','Enter the slots',{ travel:-3.2 },'The inclined slot surfaces constrain the film margins as the sheet slides lengthwise.'],
    [5.1,'2','Seat at the stop',{ travel:0 },'The plate supports the central area and the far stop limits travel.'],
  ], [0,-3.1,.22,7.5]),
  US1581999A: m('working', [47,29,1.16], [
    [0,'II','Support raised',{ z:1.37 }],
    [2.5,'IV','Printing contact',{ z:.507 },'The support brings the paper onto the negative at the mask.'],
    [4.8,'II','Lift for access',{ z:1.37 }],
  ], [0,0,.88,4.4]),
  US1829332A: m('working', [30,32,1.18], [
    [0,'1','Transport clearance',{ z:1.31 }],
    [2.4,'4','First pressure at the raised points',{ z:.64 }],
    [3.7,'2','Exposure position',{ z:.638 },'The cam holds the pressure assembly against the resilient rim during exposure.'],
    [5.5,'3','Restore clearance',{ z:1.31 }],
  ], [0,0,1.04,4.1]),
  US2063016A: m('working', [74,23,1.15], [
    [0,'3','Film seated',{ angle:0, height:.495 }],
    [1.8,'2','Clear the film path',{ angle:11, height:.60 }],
    [4,'3','Seat for exposure',{ angle:0, height:.495 }],
  ], [0,0,1.04,4.1]),
  US2248646A: m('working', [68,22,1.17], [
    [0,'VI','Release the edge grips',{ grip:1.80,z:.75,bow:.85,spring:1.52,angle:19 }],
    [2,'VII','Close on the margins',{ grip:1.80,z:.478,bow:.43,spring:1.07,angle:0 },'The gripping members reach the margins while the bowed strips still have rise.'],
    [3.8,'II','Tension the strip',{ grip:1.96,bow:.21,spring:.89 },'Further flattening of the bowed strips drives the opposed grips outward.'],
    [6,'VI','Release',{ grip:1.80,z:.75,bow:.85,spring:1.52,angle:19 }],
  ], [0,0,.92,4.1]),
  US2741154A: m('working', [38,24,1.18], [
    [0,'4','Open for loading',{ angle:54,spring:.42 }],
    [2,'5','Catch the margin',{ angle:20,spring:.311 }],
    [3.8,'3','Close the frame',{ angle:0 },'The frame seats after the resilient hinge establishes contact at the margin.'],
  ], [0,0,1.20,4.45]),
  US3966320A: m('seated', [68,25,1.15], [
    [0,'2','Lifted on suction plate',{ z:2.24 }],
    [2.8,'4','Seat on the gate',{ z:.49 }],
    [4.9,'2','Raise the plate',{ z:2.24 }],
  ], [0,0,1.57,4]),
  US4203658A: m('search', [54,21,1.16], [
    [0,'3','Address the film',{ z:1.30 },'The open gap leaves room for positioning the strip.'],
    [2.6,'4','Establish the glass reference',{ z:.73 },'The upper glass meets the strip over the lower reference plate.'],
    [4.6,'3','Reopen for search',{ z:1.30 }],
  ], [0,0,.92,3.9]),
  US4483612A: m('working', [22,28,1.16], [
    [0,'1','Clear the copy master',{ angle:62 }],
    [2.6,'2','Seat both contact strips',{ angle:0 }],
    [4.7,'1','Release for advance',{ angle:62 }],
  ], [0,0,1.02,4.2]),
  US4761675A: m('working', [25,52,1.14], [
    [0,'1','First orientation',{ angle:0 }],
    [3.3,'4','Turn the mask 90°',{ angle:90 },'The mask and presser turn together about the central support to align with the second feed direction.'],
  ], [0,0,.64,4.5]),
  US2824491A: m('seated', [12,25,1.22], [
    [0,'4','Initial grip',{ angle:18 }],
    [2.6,'2','Lower the toggle pins',{ angle:8 },'Both arms of each half move together. The beveled grip slides beneath the free lip and draws the film outward.'],
    [4.8,'5','Seat and tension',{ angle:0 },'The bevel remains loaded by the flexible lip above the hinge axis. The rough feet hold the film on the base.'],
  ], [0,0,.52,3.85]),
  US4835555A: m('working', [18,24,1.14], [
    [0,'7','Film free for advance',{ travel:.91,pin:.19,edge:1.96,gap:.91 }],
    [1.6,'2A','Register on the pins',{ travel:.27,pin:.44,gap:.29 },'The pins establish a datum while the opposite blade remains above the strip.'],
    [3.2,'8','Blade tip first contact',{ travel:.20,gap:0 }],
    [4.9,'6','Draw against the pins',{ travel:0,edge:2.21 },'The curved blade deflects outward after contact while the pinned edge stays registered.'],
    [6.8,'7','Withdraw to advance',{ travel:.91,pin:.19,edge:1.96,gap:.91 }],
  ], [0,0,1.0,4.2]),
  US5028956A: m('working', [14,17,1.22], [
    [0,'7A','Belt advances the film',{ feed:-.53,bar:.515,x:1.93,z:.86,crest:1.43,arm:.98,stretch:0 }],
    [1.5,null,null,{ feed:0 }],
    [2.8,'7B','Tie bar loads the belt',{ bar:.464,crest:1.38,arm:1.01 },'The near tie bar presses against the belt, which holds that film margin on the platen. The far cylinder is still clear.'],
    [4.05,null,null,{ x:1.99,z:.62,crest:1.34 }],
    [5.25,'7B','Far cylinder loads outward',{ x:2.10,crest:1.30,arm:1.05,stretch:.08 },'After contacting the far margin, the cylinder moves outward. The loaded belt holds the near margin.'],
    [7.0,'7A','Clear for advance',{ bar:.515,x:1.93,z:.86,crest:1.43,arm:.98,stretch:0 }],
  ], [0,0,.81,4.1]),
  US5258807A: m('working', [42,28,1.13], [
    [0,'7','Open the gimbal',{ height:.40,angle:34,side:0,end:0 }],
    [2.5,'8','Settle on four edges',{ angle:0 },'The hinged member brings the four inclined strips onto the film.'],
    [4.0,'10','Load the inclined strips',{ side:.14,end:.10 },'Further deflection drives the opposed strips outward along the film plane.'],
  ], [0,0,1.18,4.2]),
  US5406352A: m('working', [67,21,1.16], [
    [0,'7','Curled end enters',{ side:.97,end:1.11,curl:-.52,free:.27 }],
    [2.15,'8','Long margins contact first',{ side:.43,curl:-.32,free:.68 },'The side members establish contact along the film before the end member descends. The unrestrained end can still curl.'],
    [4,'9','Flatten the ends',{ end:.425,curl:0 },'The end members seat while the side members keep their grip.'],
  ], [0,0,.85,4.0]),
  EP0660170A1: scanGateMotion,
  US5822045A: m('working', [49,29,1.13], [
    [0,'3','Clear the curled ends',{ z:.91,curl:.48 }],
    [2.9,'1','Press the long margins',{ z:.45,curl:0 },'The strips contact the outside margins while the central opening remains clear.'],
  ], [0,0,.85,4.2]),
  US6002469A: m('working', [19,31,1.16], [
    [0,'1','Place the master',{ left:.78,right:.78,reach:0 }],
    [1.7,'1','Seat both margins',{ left:.461,right:.464 },'The pressure members close onto the master before transverse movement.'],
    [3.7,'2','Move the counter-bearing',{ reach:.25 },'The second bearing and its pressed margin travel together. The opposite margin stays fixed.'],
  ], [0,0,.85,4.3]),
  US7210259B2: m('working', [61,24,1.17], [
    [0,'3','Align lid and base',{ z:1.6,bar:1.07,shift:0 }],
    [2.1,'5B','Place the lid before sliding',{ z:.44,bar:.56 }],
    [3.5,'6','Slide into the guide',{ shift:.25,bar:.47 },'The guide engages the ends of the spring-mounted bar and brings it down toward the film.'],
    [5.2,'8','Load the film',{ shift:.69,bar:.427 },'The guided bar reaches the film and the lid completes its stroke.'],
  ], [0,0,.80,4.2]),
  US20240364825A1: m('working', [37,30,1.17], [
    [0,'1','Align film and cap',{ film:1.07,cap:1.96 }],
    [2,'1','Place film at the locating edges',{ film:.182,cap:1.28 },'Lower the negative into the holder over the scanner glass.'],
    [4.4,'3','Seat the flat cap',{ cap:.185 }],
  ], [0,0,.83,4.2]),
};
