/* ================= R5 additions: THE LINK. Sister collectibles (book tab "Sister"), sister doors, sister side quests,
   Gil the axolotl + the ferry (3 shared stages, both games), homes that grow (3 levels) + decor stands. Appended by s10data.py. ================= */
(()=>{const P=WDATA.purrch,C=WDATA.cay,Z=(D,id)=>D.zones.find(z=>z.id===id),PI=Math.PI;
/* ---------- sister collectibles: each game's book gets the OTHER game's made items ---------- */
const sisOf=(src,cat,how)=>src.items.filter(i=>i.made&&i.cat===cat).map(i=>Object.assign({},i,{id:'sis_'+i.id,cat:'sis',made:0,how}));
const PS=sisOf(C,'stuf','Crocheted by your sister. She sends a code.'),CS=sisOf(P,'spin','Printed by your sister. She sends a code.');
P.items.push(...PS);C.items.push(...CS);P.cats.push(['sis','Sister']);C.cats.push(['sis','Sister']);
P.cur='hearts';C.cur='shells';P.homeName='Your pet house';C.homeName='Your shack';
const GIL_P={id:'gil',name:'Gil',role:'Ferry builder (axolotl)',m:{k:'own',a:'axolotl'},acc:[['cap','#3f5f8a']],
 idle:['Hi! I am Gil. Like gills. I have six of them. Show-off.','This is my worried face. It looks just like my happy face. Axolotl problems.','I can grow back a whole leg! I can not grow back my lunch. I ate it.','I am building a ferry. A boat that goes between Purrch and the Cay!','Your sister is helping me on the Cay side. She is super good at making stuff.','Blub. Sorry. Sometimes a blub slips out.','I am pink because I am happy. Also because I am pink.'],
 after:['The ferry floats! Floating is the most important part of a boat.','I visit the Cay on Tuesdays. And Wednesdays. And all the other days.','Charm Island is out there somewhere. The ferry will find it. Blub.']};
const GIL_C={id:'gil',name:'Gil',role:'Ferry captain (axolotl)',m:{k:'own',a:'axolotl'},acc:[['cap','#3f5f8a']],
 idle:['Gil. Ferry captain. Axolotl. In that order, usually.','Everyone asks why I always smile. My face does that. I am actually stressed about rivets.','Technically I am a salamander. Please do not tell the fish. They think I am one of them.','I can regrow a leg. I cannot regrow a deadline.','Your sister is building her half in Purrch. She sends very confident codes.','Ferry rule one: never trust a seagull on deck. Orla taught me that.','Six gills. Zero chill. Kidding. Extremely chill.'],
 after:['She floats. I check every morning. Still floats. Good boat.','Orla flashes the lighthouse at the ferry now. I flash back. We are basically best friends.','Somewhere past the fog there is Charm Island. One day.']};
const FLAG=(n,t)=>({do:'flag',fl:'sis_f'+n,t:'Swap ferry codes with your sister (Sister Link)',nag:['Open Sister Link from the games board. Show her your ferry code, and type in hers. Both ferries need both codes!']});

/* ======================= PURRCH ======================= */
/* home grows: east side of the house */
Z(P,'home').props.push(['hboard',11,8.5,0],
 ['dslot',-6,7.2,'d1',0],['dslot',5.5,7.2,'d2',0],['dslot',13,-3.5,'d3',1],['dslot',13,2.5,'d4',1],['dslot',12.5,11,'d5',2],['dslot',8,13,'d6',2],['dslot',13.5,-12.5,'d7',3],['dslot',22,-3,'d8',3],
 ['ifc','home1',['lant',-9,5.6,19,0,3.2,['#e8c35a','#e8a6b8','#8fd06a','#5fb7c4']]],['ifc','home1',['ctab',17,0,'#3f5f8a']],['ifc','home1',['bench',17.5,-4,PI]],['ifc','home1',['flow',12.5,6,1.2]],['ifc','home1',['plant',13,-7.5,1,1.6]],
 ['ifc','home2',['fence',15.5,8,5.5,0,'#e9e3d6']],['ifc','home2',['fence',15.5,13,5.5,0,'#e9e3d6']],['ifc','home2',['fence',21,8,0,5,'#e9e3d6']],['ifc','home2',['fence',15.5,8,0,1.6,'#e9e3d6']],['ifc','home2',['fence',15.5,11.4,0,1.6,'#e9e3d6']],
 ['ifc','home2',['trough',19,11.8,0]],['ifc','home2',['feeder',17.6,9.3]],['ifc','home2',['hay',19.6,9.4,1]],['ifc','home2',['bhouse',20.4,12.3,'#c8674a']],
 ['ifc','home3',['shop',18,-8.5,6,5,3.4,'#e6dccb','#5a4634','#8fae6a','RESCUE HOUSE','w']],['ifc','home3',['bunt',14.6,-10.8,0,6,3.2]],['ifc','home3',['plant',14.6,-5,1,1.4]]);
P.home=[{name:'Cozy Porch',d:'Lights, a patio table and flowers out front.',ch:1,cost:30,msg:'Lights on the porch! It looks like a real home now.'},
 {name:'Pet Yard',d:'A fenced yard with hay, water and a bird feeder for visiting animals.',ch:2,book:20,cost:60,msg:'The pet yard is ready. Animals love it.'},
 {name:'Rescue House',d:'Your very own rescue house, right next door.',sis:2,book:35,cost:100,msg:'The Rescue House is open! Best rescuer in Purrch.'}];
/* harbor boatyard + Gil + ferry stages */
Z(P,'harbor').props.push(['s',-15.5,-7.2,'GIL\'S BOATYARD'],['f',-18.5,6],['f',-17.4,6.3],['barrel',-20,4.6],
 ['ifc','fy1',['ferry',-15,1,PI/2,1],'fy2'],['ifc','fy2',['ferry',-15,1,PI/2,2],'fy3'],['ifc','fy3',['pier',-21,4.2,-12,0,2.4]],['ifc','fy3',['ferry',-30.5,1,PI/2,3]],
 ['sisdoor',-10.5,10,'sd1']);
P.npcs.push(Object.assign({z:'harbor',p:[-12.5,-3.6]},GIL_P));
P.puz.push({id:'engine',type:'dial',z:'harbor',knobs:[[-18,-4.6],[-18,-3.3],[-18,-2]],cols:['#c8674a','#e0b450','#3f5f8a','#8fae6a'],target:[3,1,0],card:[-19.6,-3.3],cardRot:PI/2,cardT:'ENGINE',lab:'Turn the engine knob',onSolve:'Vrrrm... putt putt putt. The engine purrs. Like a cat. A metal cat.'},
 {id:'fhorn',type:'seq',z:'harbor',pads:[[-9,-1],[-7,1.6],[-9.4,3.6]],cols:['#5f8fa8','#e0b450','#c8674a'],syms:['1','2','3'],order:[0,1,2,2,1],near:6,watch:'Gil plays the ferry horn song... watch!',miss:'HONK. Wrong one. Gil plays it again.'});
P.items.push(
 {id:'fp_plank',cat:'find',name:'Big oak plank',d:'Long, strong and only a little bit chewed.',z:'park',p:[-15,7],m:{s:'paddle',c:'#a07a52'}},
 {id:'fp_wheel',cat:'find',name:'Ship wheel',d:'Spin it! It does not steer anything yet.',z:'main',p:[-16.5,7],m:{s:'compass',c:'#8a6a4a'}},
 {id:'fp_bell',cat:'find',name:'Ferry bell',d:'Ding! Gil says it is the most important part. It is not.',z:'harbor',p:[10,3],m:{s:'bell',c:'#c9a24a'}},
 {id:'fp_l1',cat:'find',name:'Gil\'s red lantern',d:'Glows at night. Floated all the way to your garden.',z:'home',p:[-14,10],when:'night',m:{s:'lantern',c:'#c8674a'}},
 {id:'fp_l2',cat:'find',name:'Gil\'s gold lantern',d:'Found by the pond, glowing like a big firefly.',z:'park',p:[10,-12],when:'night',m:{s:'lantern',c:'#e0b450'}},
 {id:'fp_l3',cat:'find',name:'Gil\'s blue lantern',d:'The tigers were guarding it. Very serious tigers.',z:'sanct',p:[2,-17],when:'night',m:{s:'lantern',c:'#5f8fa8'}},
 {id:'sec_ferry',cat:'sec',name:'Ferry deck',d:'You stood on the PURRCH & CAY. Captain you!',z:'harbor',p:[-30.5,1],spot:1,minY:.45,r:1.8,reveal:'fy3'},
 {id:'stf_gil',cat:'stuf',name:'Captain Gil',d:'Gil made it himself. The hat is a little crooked. So is his.',how:'A gift from Gil when the ferry launches',m:{s:'stuffie',a:'axolotl',c:'#e8a6b8',c2:'#3f5f8a'}},
 {id:'stf_knot',cat:'stuf',name:'Knotty Octopus',d:'Hiding behind the old ship hatch, all tied up in bracelet string.',z:'harbor',p:[-9.7,9],reveal:'sd1',m:{s:'stuffie',a:'octo',c:'#8a6a9a',c2:'#e8a6b8'}},
 {id:'stf_fern',cat:'stuf',name:'Fern Bunny',d:'Lived behind the fairy door. Smells like moss and cookies.',z:'park',p:[-10.4,17.6],reveal:'sd2',m:{s:'stuffie',a:'bunny',c:'#8fae6a',c2:'#efe9df'}},
 {id:'sec_fairy',cat:'sec',name:'The fairy door',d:'A tiny room inside a big rock. Somebody tiny lives here. Shh.',z:'park',p:[-12,16.6],spot:1,r:1.2,reveal:'sd2'},
 {id:'fp_mittens',cat:'pets',name:'Mittens',d:'Rosie\'s kitten. Steals shiny things. Not sorry.',z:'main',p:[-2,10.5],m:{pet:{type:'cat',c:'#2e2a27',c2:'#efe9df',size:.32}},reveal:'mitt'});
Z(P,'park').props.push(['sisdoor',-12,18,'sd2']);
P.sdoor=[{id:'sd1',name:'The old ship hatch',fl:'sd1',style:'wood',rot:PI/2,need:{gift:1},label:'Open with your sister\'s bracelet',lock:'a bracelet from your sister',lockMsg:'The hatch is tied with a fancy knot. Only a friendship bracelet can open it. Ask your sister!',msg:'You tie the bracelet on the handle... the knot lets go!'},
 {id:'sd2',name:'The fairy door',fl:'sd2',style:'rock',col:'#6f8a4a',need:{col:2},label:'Show the door two handmade stuffies',lock:'2 stuffies from your sister',lockMsg:'A tiny sign says: only handmade friends may enter. You need 2 stuffies from your sister.',msg:'The little door creaks open. Something soft is inside!'}];
/* sanctuary cubs den */
Z(P,'sanct').props.push(['den',15,19.5,Math.atan2(-15,-19.5)],['if','s1d',['plushP',14.6,19.4,.12,'cat','#d98a3a','#f2e6c8',1.5]],['if','s1d',['plushP',15.6,19.2,.12,'cat','#d98a3a','#f2e6c8',1.3]]);
P.puz.push({id:'lull',type:'seq',z:'sanct',pads:[[6,18],[9,20.5],[11.5,17.2]],cols:['#8a9ac8','#c9a0d0','#9ad0c0'],syms:['la','lu','lee'],order:[0,1,0,2],near:6,watch:'Bramble hums the cub lullaby... watch!',miss:'Squeak. Wrong note. The cubs giggle. Bramble hums it again.'});
Z(P,'main').props.push(['if','s2d',['bunt',3.5,-5,7,0,3.6]]);
P.quests.push(
 {id:'f1',ch:0,t:'A Boat for Two Islands',giver:'gil',req:['p6'],
  start:['Hi! I am Gil. I build boats. Well. One boat. I am building it right now.','A ferry! It will go between Purrch and the Cay. The Cay is where your sister plays.','Your sister builds the Cay half. You build the Purrch half. First I need a plank, a ship wheel and a bell. The storm took mine.'],
  steps:[{do:'finds',its:['fp_plank','fp_wheel','fp_bell'],t:'Find a plank, a ship wheel and a bell',nag:['The plank is in the park. The wheel rolled down Main Street. The bell is here at the harbor, by the bait shop.']},
   {do:'talk',npc:'gil',t:'Bring them to Gil',say:['A plank! A wheel! A BELL! *happy blub*','Now I need bolts to hold it all together. Strong ones.','Can you print some? Rosie\'s Print Shop or your printer at home.']},
   {do:'make',ev:'print',n:1,at:['home',6.75,-6.2],t:'Print ferry bolts (Print Shop or home)',done:'A bag of shiny ferry bolts!'},
   FLAG(1),
   {do:'use',at:['harbor',-15,4.2,0],label:'Build the frame',t:'Build the ferry frame at Gil\'s boatyard',msg:'Bonk bonk bonk. The frame stands up!'},
   {do:'talk',npc:'gil',t:'Show Gil the frame',say:['It looks like a boat skeleton! A spooky boat. A friendly spooky boat.','Your sister built her frame too. Two frames, two islands. Blub!','Next we need an engine. Come back after you help Captain Wren with the spyglass thief.']}],
  rw:{h:10,fl:'fy1'}},
 {id:'f2',ch:0,t:'Engine Trouble',giver:'gil',req:['f1','p11'],
  start:['Big news. The ferry has an engine now! Bad news. The engine is grumpy.','I wrote the right settings on a card and put it by the engine. Turn the knobs to match.','Then everybody gets pizza. Boat builders run on pizza. Science.'],
  steps:[{do:'dial',puz:'engine',t:'Turn the engine knobs to match Gil\'s card',nag:['The knobs are by the boatyard sign. The card is right next to them.']},
   {do:'make',ev:'pizza',n:1,at:['home',-2,-5],t:'Bake pizza for the boat crew (Big Toasty or home) and serve it',nag:['Dot\'s big oven on Main Street makes the best pizza. Or use yours at home!']},
   FLAG(2),
   {do:'use',at:['harbor',-15,4.2,0],label:'Paint the ferry',t:'Paint the ferry at the boatyard',msg:'Swish swish. Blue on the bottom, red stripe on top. Gorgeous.'},
   {do:'talk',npc:'gil',t:'Tell Gil it\'s painted',say:['She is BEAUTIFUL. Do not tell her. She will get a big head.','Your sister painted hers the same colors. Matching boats!','Last step: lights. Come back when you are ready to launch.']}],
  rw:{h:12,fl:'fy2'}},
 {id:'f3',ch:0,t:'Maiden Voyage',giver:'gil',req:['f2'],
  start:['She is almost ready! She just needs her lights. Boats sail at night sometimes. Lights are VERY important.','Three of my lanterns blew away. They glow, so look at night. One in your garden, one by the pond, one with the big cats.','Then we play the ferry horn song, swap codes with your sister one last time... and LAUNCH!'],
  steps:[{do:'finds',its:['fp_l1','fp_l2','fp_l3'],t:'At night, find Gil\'s three lanterns',nag:['They only glow at night. The Map can make it night. Garden, pond, big cats!']},
   {do:'seq',puz:'fhorn',t:'Play the ferry horn song on the three pads',nag:['Stand near the three pads by the boatyard. Watch Gil, then step in the same order.']},
   FLAG(3),
   {do:'use',at:['harbor',-15,4.2,0],when:'night',label:'Launch the ferry!',t:'At night, launch the ferry',msg:'Whoosh! Down the ramp and SPLASH. She floats!',nag:['Launches happen at night. Lanterns look best in the dark.']},
   {do:'talk',npc:'gil',t:'Celebrate with Gil',say:['She floats! The PURRCH & CAY! I picked the name. You helped.','Over on the Cay, your sister just launched hers too. Same boat, two islands.','One day this ferry will take you both to Charm Island. For now, go stand on the deck! And here. I made you a Captain Gil stuffie. Blub!']}],
  rw:{h:15,fl:'fy3',col:'stf_gil'}},
 {id:'s1',ch:0,t:'The Cubs Can\'t Sleep',giver:'bramble',req:['p9'],
  start:['Two new tiger cubs came in today. Cute? Yes. Sleepy? NO. Not even a little.','Cubs sleep best with something soft to hug. Handmade is best. My paws are too big for knitting.','Your sister makes stuffies on the Cay! Ask her for one. Then we hum the lullaby and tuck them in. At night.'],
  steps:[{do:'flag',fl:'sis_c1',t:'Get a crochet stuffie from your sister (Sister Link)',nag:['Ask your sister to send you a stuffie code. You type it in on Sister Link, on the games board.']},
   {do:'seq',puz:'lull',t:'Hum the cub lullaby on the three stones',nag:['The lullaby stones are by the cub den. Watch me first. La, lu, la, lee.']},
   {do:'use',at:['sanct',13.6,17.4,0],when:'night',label:'Tuck in the cubs',t:'At night, tuck the cubs in at the den',msg:'The cubs hug the stuffie... yawn... zzzzz.',nag:['Wait for night. Then tuck them in at the den, at the back corner.']},
   {do:'talk',npc:'bramble',t:'Tell Bramble the cubs are asleep',say:['They are asleep? Both of them? On the first night?','...I am not crying. My face just looks like this.','Your sister makes very good stuffies. Tell her the cubs said thank you. Well. They said zzz. Same thing.']}],
  rw:{h:10,fl:'s1d'}},
 {id:'s2',ch:0,t:'Rosie\'s Pen Pal',giver:'rosie',req:['p6'],
  start:['Guess what! I want a pen pal on the Cay. Your sister lives there, right? In her game?','Let\'s print something nice to send her. Then maybe she sends us one of her famous bracelets!','Print anything. At my shop or at home. Then come back.'],
  steps:[{do:'make',ev:'print',n:1,at:['home',6.75,-6.2],t:'Print something for your sister (Print Shop or home)',done:'Fresh print. Send it to your sister on Sister Link!'},
   {do:'talk',npc:'rosie',t:'Show Rosie',say:['Ooh, nice! Send it to your sister with a gift code. On Sister Link.','And if she sends a bracelet back, bring it here. I want to see!']},
   {do:'flag',fl:'sis_g1',t:'Get a bracelet from your sister (Sister Link)',nag:['Ask your sister for a bracelet gift code. Type it in on Sister Link.']},
   {do:'talk',npc:'rosie',setfl:'mitt',t:'Show Rosie the bracelet',say:['It is SO pretty. Look at the colors!','...Wait. MITTENS! My kitten just grabbed it and ran off!','She steals shiny things. Follow her paw prints. Quick!']},
   {do:'trail',trail:'mittens',kind:'paw',pts:[['main',4,-7],['main',1,-2],['main',-3,2.5],['main',-2.4,7.4]],t:'Follow Mittens\' paw prints',done:'The paw prints stop by the flower shop...',nag:['Little paw prints! They start right by my shop.']},
   {do:'find',it:'fp_mittens',t:'Catch Mittens'},
   {do:'talk',npc:'rosie',t:'Bring Mittens back to Rosie',say:['Mittens! You naughty, sweet, naughty kitty.','She dropped the bracelet! It\'s fine. I\'m hanging it in my shop window. Flags too!','Best pen pal ever. Tell your sister Rosie says hi!']}],
  rw:{h:10,fl:'s2d'}});

/* ======================= CAY ======================= */
Z(C,'home').props.push(['hboard',5.5,8.5,0],
 ['dslot',-4.5,5.6,'d1',0],['dslot',0.4,5.2,'d2',0],['dslot',12,-3.5,'d3',1],['dslot',12,1.5,'d4',1],['dslot',5,-11.5,'d5',2],['dslot',-2,-11.5,'d6',2],['dslot',-10.5,-13,'d7',3],['dslot',-1,-17.5,'d8',3],
 ['ifc','home1',['lant',-9,6.6,17,0,3.4,['#e8c35a','#e8879a','#5fb7c4','#9a7ae0']]],['ifc','home1',['rug',-1,8.2,4,2.4,'#3f6f8a']],['ifc','home1',['torch',-11,9]],['ifc','home1',['torch',10.5,9]],
 ['ifc','home2',['deck',7.5,-14,0]],['ifc','home2',['umb',2,-14.5,'#e8879a']],['ifc','home2',['lng',2.4,-17,0,'#efe6d6']],['ifc','home2',['fire',-4,-12.5]],
 ['ifc','home3',['shop',-6,-17.5,6,5,3.2,'#efe6d6','#3f5560','#e8879a','MAKER STUDIO','s']],['ifc','home3',['bunt',-9,-14.6,0,6,3]],['ifc','home3',['lant',-12,-12,8,0,3,['#e8c35a','#5fb7c4']]]);
C.home=[{name:'Lantern Porch',d:'Lantern strings, a rug and tiki torches out front.',ch:1,cost:30,msg:'Lanterns up. The shack glows at night now.'},
 {name:'Lookout Deck',d:'A deck out back for sunsets, plus a lounger and a fire pit.',ch:2,book:20,cost:60,msg:'The deck is built. Best sunset seat on the island.'},
 {name:'Maker Studio',d:'Your own studio for kandi and crochet, right next door.',sis:2,book:35,cost:100,msg:'The Maker Studio is open. The island\'s maker has a real workshop.'}];
Z(C,'home').props.push(['s',8,-23.5,'GIL\'S BOATYARD'],['f',17,-13],['barrel',17.5,-15],
 ['ifc','fy1',['ferry',13,-15,0,1],'fy2'],['ifc','fy2',['ferry',13,-15,0,2],'fy3'],['ifc','fy3',['pier',14,-21,0,-12,2.4]],['ifc','fy3',['ferry',17.3,-29.5,0,3]]);
C.npcs.push(Object.assign({z:'home',p:[10,-17.5]},GIL_C));
C.puz.push({id:'engine',type:'dial',z:'home',knobs:[[9.5,-23.3],[9.5,-22],[9.5,-20.7]],cols:['#5fb7c4','#e8879a','#e8c35a','#9a7ae0'],target:[2,0,3],card:[7.9,-22],cardRot:PI/2,cardT:'ENGINE',lab:'Turn the engine knob',onSolve:'The engine coughs, sputters... and hums. Gil pretends he knew it would.'},
 {id:'fhorn',type:'seq',z:'home',pads:[[1.5,-21],[4,-23],[5.5,-20]],cols:['#5f8fa8','#8fae6a','#e0b450'],syms:['low','mid','high'],order:[0,2,1,2,0,1],near:6,watch:'Gil plays the ferry horn call... watch!',miss:'BLAAMP. Off-key. Gil plays it again, slower.'});
C.items.push(
 {id:'fc_wood',cat:'find',name:'Driftwood beam',d:'Sea-smoothed and very straight. Rare for driftwood.',z:'lagoon',p:[17,10.2],m:{s:'paddle',c:'#b0a08a'}},
 {id:'fc_wheel',cat:'find',name:'Ship wheel',d:'Spins smooth. Ziggy tried to keep it.',z:'caves',p:[8,12],m:{s:'compass',c:'#8a6a4a'}},
 {id:'fc_bell',cat:'find',name:'Ferry bell',d:'Brass, slightly dented, very loud.',z:'market',p:[12,-10],m:{s:'bell',c:'#c9a24a'}},
 {id:'fc_l1',cat:'find',name:'Gil\'s teal lantern',d:'Washed up behind the shack, still glowing.',z:'home',p:[-14,-6],when:'night',m:{s:'lantern',c:'#5fb7c4'}},
 {id:'fc_l2',cat:'find',name:'Gil\'s pink lantern',d:'Floating at the lagoon edge after dark.',z:'lagoon',p:[20,-5],when:'night',m:{s:'lantern',c:'#e8879a'}},
 {id:'fc_l3',cat:'find',name:'Gil\'s gold lantern',d:'Orla found it first. Orla pretends she did not.',z:'light',p:[-8,-6],when:'night',m:{s:'lantern',c:'#e8c35a'}},
 {id:'sec_ferry',cat:'sec',name:'Ferry deck',d:'You stood on the PURRCH & CAY, out past the shack.',z:'home',p:[17.3,-29.5],spot:1,minY:.45,r:1.8,reveal:'fy3'},
 {id:'stf_gil',cat:'stuf',name:'Captain Gil',d:'Gil sewed it himself. Badly. Lovingly.',how:'A gift from Gil when the ferry launches',m:{s:'stuffie',a:'axolotl',c:'#e8a6b8',c2:'#3f5f8a'}},
 {id:'spn_skel',cat:'spin',name:'Skeleton Key',d:'Behind the crystal lock. Spins with a creak.',z:'caves',p:[12.4,13.4],reveal:'sd1',m:{s:'spinner',st:'gear',c:'#c9a24a',c2:'#2e2a27'}},
 {id:'spn_clock',cat:'spin',name:'Clockwork',d:'From the keeper\'s cellar. Ticks while it spins.',z:'light',p:[10.2,-13.2],reveal:'sd2',m:{s:'spinner',st:'quad',c:'#5a4634',c2:'#c9a24a'}},
 {id:'sec_cellar',cat:'sec',name:'The keeper\'s cellar',d:'Forty years of Orla\'s logs. Shelves of them. She reads her own diary for fun.',z:'light',p:[10.2,-12],spot:1,r:1.2,reveal:'sd2'});
Z(C,'caves').props.push(['sisdoor',14,13,'sd1']);Z(C,'light').props.push(['sisdoor',11.4,-12,'sd2']);
C.sdoor=[{id:'sd1',name:'The crystal lock',fl:'sd1',style:'rock',col:'#5a6a8a',need:{gift:1},label:'Use your sister\'s print as a key',lock:'a print from your sister',lockMsg:'A lock shaped like nothing on this island. Only a printed piece would fit. Ask your sister for a print.',msg:'The printed piece clicks into the lock. Something turns inside the rock.'},
 {id:'sd2',name:'The keeper\'s cellar',fl:'sd2',style:'wood',rot:-PI/2,col:'#5a4634',need:{col:2},label:'Fit two spinners into the cellar latch',lock:'2 spinners from your sister',lockMsg:'The cellar latch has two little axles. Two spinners would fit. Your sister prints them.',msg:'Both spinners whirl. The latch clacks open.'}];
Z(C,'market').props.push(['if','s1d',['lant',-6,-9,12,0,3.8,['#9a7ae0','#5fb7c4','#e8879a','#e8c35a']]]);
C.quests.push(
 {id:'f1',ch:0,t:'Two Islands, One Boat',giver:'gil',req:['c5'],
  start:['Gil. Ferry captain. Future ferry captain. The ferry is the future part.','I am building a ferry between the Cay and Purrch, where your sister plays. She builds that side. You build this one.','The storm scattered my stuff. Driftwood, my ship wheel, the bell. Find them and we start.'],
  steps:[{do:'finds',its:['fc_wood','fc_wheel','fc_bell'],t:'Find driftwood, a ship wheel and the ferry bell',nag:['Driftwood washed into the lagoon. Ziggy has been sitting on my wheel in the caves. The bell is somewhere in the Night Market.']},
   {do:'talk',npc:'gil',t:'Bring them to Gil',say:['Wood, wheel, bell. Excellent. Very nautical.','Now the anchor line. Rope snaps. Kandi does not. Probably. I have not tested that.','Design me a bracelet strong enough to hold an anchor. Your best one.']},
   {do:'make',ev:'design',n:1,at:['home',-5,-4.3],t:'Design an anchor-line bracelet (market kandi table or home)',done:'That will hold an anchor. Maybe two.'},
   FLAG(1),
   {do:'use',at:['home',15.8,-15,0],label:'Build the frame',t:'Build the ferry frame at Gil\'s boatyard (behind the shack)',msg:'Hammer, hammer, hammer. The frame stands.'},
   {do:'talk',npc:'gil',t:'Show Gil the frame',say:['A frame. A real one. I may need a moment.','Your sister finished hers in Purrch. She says her bolts are better than my nails. She is right.','Next: an engine. Come back after the Glow Show. I need the market quiet.']}],
  rw:{h:10,fl:'fy1'}},
 {id:'f2',ch:0,t:'Engine Trouble',giver:'gil',req:['f1','c10'],
  start:['The engine arrived. It does not like me. It does not like anyone.','My settings card is by the knobs. Match it. The engine respects people who follow instructions.','Then cushions. Passengers will sit on this ferry for minutes at a time. They deserve comfort.'],
  steps:[{do:'dial',puz:'engine',t:'Turn the engine knobs to match Gil\'s card',nag:['Knobs by the boatyard sign, card right beside them.']},
   {do:'make',ev:'crochet',n:1,at:['home',4.6,-4.2],t:'Crochet seat cushions (market Stitch corner or home)',done:'Soft, sturdy, sea-ready.'},
   FLAG(2),
   {do:'use',at:['home',15.8,-15,0],label:'Paint the ferry',t:'Paint the ferry at the boatyard',msg:'Deep blue hull, coral stripe. Gil says it matches your sister\'s. It does.'},
   {do:'talk',npc:'gil',t:'Tell Gil it\'s painted',say:['That is a good-looking boat. I would ride it. I am going to ride it.','Last thing: lights, then launch. Come back when you are ready.']}],
  rw:{h:12,fl:'fy2'}},
 {id:'f3',ch:0,t:'Maiden Voyage',giver:'gil',req:['f2'],
  start:['Lights. A ferry without lights is just a dark rumor.','Three of my lanterns drifted off. Behind the shack, the lagoon and up at the cliff. They only glow at night.','Then the horn call, the last code swap with your sister, and we launch. At night. For drama.'],
  steps:[{do:'finds',its:['fc_l1','fc_l2','fc_l3'],t:'At night, find Gil\'s three lanterns',nag:['Night only. Behind the shack, lagoon edge, the cliff.']},
   {do:'seq',puz:'fhorn',t:'Play the ferry horn call on the three pads',nag:['Pads by the boatyard. Watch, then step.']},
   FLAG(3),
   {do:'use',at:['home',15.8,-15,0],when:'night',label:'Launch the ferry!',t:'At night, launch the ferry',msg:'She slides down the ramp. SPLASH. Out on the dark water, the lanterns light up.'},
   {do:'talk',npc:'gil',t:'Celebrate with Gil',say:['She floats. The PURRCH & CAY. Say it with me. Actually, do not, I want to say it again. The PURRCH & CAY.','Your sister launched hers the same night. Two islands, one boat. Technically two boats. Emotionally one.','Out past the fog is Charm Island. One day you two will sail there together. Until then, the deck is yours. Oh, and I sewed you this. Do not look at the stitches.']}],
  rw:{h:15,fl:'fy3',col:'stf_gil'}},
 {id:'s1',ch:0,t:'Spin Cycle',giver:'vela',req:['c8'],
  start:['Vela again. I have an idea. A lantern that spins. Light dots on every wall in the market.','I need a spinner for the middle. Spinners come from Purrch. Printers, apparently. Your sister has one.','Get a spinner from her. You do the strap, I do the glass.'],
  steps:[{do:'flag',fl:'sis_c1',t:'Get a spinner from your sister (Sister Link)',nag:['Your sister sends spinner codes from Purrch. Type one in on Sister Link.']},
   {do:'make',ev:'design',n:1,at:['home',-5,-4.3],t:'Design a bracelet strap to hang the lantern (kandi table or home)',done:'Strap done. Strong and loud. Very market.'},
   {do:'use',at:['market',0,-7,0],when:'night',label:'Hang the spinning lantern',t:'At night, hang the spinning lantern over the market',msg:'It spins. Light dots swirl over every stall. Somebody cheers.',nag:['After dark. In the middle of the market.']},
   {do:'talk',npc:'vela',t:'Tell Vela',say:['Look at that. Dots everywhere. Nyx is trying to catch them. She will deny it.','Tell your sister her spinner is the star of the market now.']}],
  rw:{h:10,fl:'s1d'}},
 {id:'s2',ch:0,t:'The Flamingo Float',giver:'juno',req:['c5'],
  start:['My pool float has a broken valve. I am a flamingo lifeguard with a flat float. It is embarrassing.','I need a part that fits exactly. Printed parts fit exactly.','Your sister has a printer in Purrch. Ask her for a print. Any print. I will make it fit.'],
  steps:[{do:'flag',fl:'sis_g1',t:'Get a print from your sister (Sister Link)',nag:['Ask your sister for a print gift code. Type it in on Sister Link.']},
   {do:'use',at:['lagoon',11,4.5,0],label:'Fix the float valve',t:'Fix Juno\'s float valve',msg:'Click. Hisss... it holds! Then a wave grabs it.'},
   {do:'trail',trail:'float',kind:'bits',col:'#f0b8c8',pts:[['lagoon',11,5.5],['lagoon',14,8],['lagoon',16.5,11],['lagoon',18,14]],t:'Chase the float before it drifts off',done:'There it is, stuck on the reef rocks.',nag:['Follow the pink bits! Go go go!']},
   {do:'use',at:['lagoon',18,14,0],label:'Grab the float',t:'Grab the float',msg:'Got it! Barely wet. Okay, very wet.'},
   {do:'talk',npc:'juno',t:'Bring Juno her float',say:['My float! Thank you. And thank your sister. That valve fits perfectly.','I will float in silence now. Professionally.']}],
  rw:{h:10,fl:'s2d'}});
})();
