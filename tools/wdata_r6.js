/* ================= R6 additions: Chapter 3 + finale (both games), night secrets, the mystery slot (sealed door, Chapter 4 "???").
   Appended by s11data.py. Purrch: "Storm Night". Cay: "The Lost Light". ================= */
(()=>{const P=WDATA.purrch,C=WDATA.cay,Z=(D,id)=>D.zones.find(z=>z.id===id),PI=Math.PI;

/* ======================= PURRCH: STORM NIGHT ======================= */
P.chapters=[{n:1,t:'New in Town'},{n:2,t:'Wild Hearts'},{n:3,t:'Storm Night'},{n:4,t:'??? (coming soon)',mystery:true}];
P.mys={line:"The door is ice cold. Something taps back from the other side... tap tap. Not yet."};
P.finale={z:'harbor',stage:[-1,10],arc:[PI*.72,PI*1.28],rad:6.5,carc:[PI*.8,PI*1.2],crad:3.4,crowdCat:'pets',crowdName:'Pets rescued',
 cols:['#ffd27a','#e8879a','#8fd06a','#7fc4ff','#ffffff','#c8a2ff'],title:'Harbor Lantern Night',sub:'Every animal you saved came to the party',
 thanks:'The storm is over and Purrch is safe. Every pet you rescued came to the harbor to say thank you. You are the best animal rescuer this town has ever had.',
 next:'Chapter 4 is a mystery. There is a sealed door somewhere in the Harbor... and something is tapping on the other side.'};
Z(P,'harbor').props.push(['mysdoor',14,15,0],
 ['if','fin3',['lant',-8,13,14,0,3.4,['#ffd27a','#e8879a','#8fd06a','#7fc4ff']]],['if','fin3',['lant',-8,6.5,14,0,3.2,['#ffd27a','#c8a2ff','#ffd27a','#8fd06a']]],
 ['if','fin3',['torch',-8,10]],['if','fin3',['torch',4.6,10]],['if','fin3',['bunt',-7,15,12,0,3]],['if','fin3',['ctab',-6,3,'#3f5f8a']],['if','fin3',['ctab',5,3,'#c8674a']],
 ['ifc','storm',['log',-6,-1,.6],'fin3'],['ifc','storm',['barrel',14,-4.5]],['ifc','storm',['log',-17,4,2.1],'fin3']);
Z(P,'main').props.push(['ifc','storm',['log',8,4,1.2],'lights'],['ifc','storm',['log',-15,-14,.3],'fin3']);
Z(P,'park').props.push(['ifc','storm',['log',-14,11,1.4]]);
P.npcs.find(n=>n.id==='wren').after=P.npcs.find(n=>n.id==='wren').after.concat(['That storm? I named it Gary. Like the wave. Gary is in trouble.']);
P.items.push(
 {id:'rope1',cat:'find',name:'Storm rope',d:'Thick, salty and very strong.',z:'harbor',p:[0,-10],m:{s:'rope',c:'#c9b48a'}},
 {id:'rope2',cat:'find',name:'Storm rope (blue)',d:'Wren says blue ropes are luckier.',z:'harbor',p:[14,-2],m:{s:'rope',c:'#5f8fa8'}},
 {id:'rope3',cat:'find',name:'Storm rope (red)',d:'Found under a net. Smells like fish.',z:'harbor',p:[-19,-3],m:{s:'rope',c:'#c8674a'}},
 {id:'ash',cat:'pets',name:'Ash',d:'A grey kitten. Hid from the thunder in a flower pot.',z:'main',p:[19,0],m:{pet:{type:'cat',c:'#7d7a78',c2:'#cfcac2',size:.32}}},
 {id:'pip',cat:'pets',name:'Pip',d:'A tiny orange kitten. Only peeks out of the log when it rains.',z:'park',p:[-12.4,12.2],when:'rain',m:{pet:{type:'cat',c:'#d58a3e',c2:'#f4e3c8',stripes:'#a85f22',size:.3}}},
 {id:'tofu',cat:'pets',name:'Tofu',d:'A white kitten. Was hiding by YOUR house the whole time.',z:'home',p:[-9,9.5],reveal:'tofubait',m:{pet:{type:'cat',c:'#f2eee8',c2:'#ffffff',size:.32}}},
 {id:'pumpcard',cat:'find',name:'Pump card',d:'Bramble wrote the pump setting on it. Then dug a hole. Then lost it.',z:'sanct',p:[-19.5,-12],m:{s:'card',c:'#d6e3ea'}},
 {id:'pounce',cat:'pets',name:'Pounce',d:'A lion cub. Ran off to find his mom during the storm.',z:'sanct',p:[6,-20.5],when:'night',m:{pet:{type:'bigcat',c:'#cfa25c',c2:'#ecdcc0',size:.4}}},
 {id:'bulb1',cat:'find',name:'Big bulb',d:'For the town lights. Found by the boats.',z:'harbor',p:[-6,16],m:{s:'glass',c:'#ffe7a0'}},
 {id:'bulb2',cat:'find',name:'Rainy bulb',d:'Washed into the park. Only shows up in the rain.',z:'park',p:[8,16],when:'rain',m:{s:'glass',c:'#ffe7a0'}},
 {id:'bulb3',cat:'find',name:'Sleepy bulb',d:'Frost was using it as a pillow.',z:'sanct',p:[-2,20],m:{s:'glass',c:'#ffe7a0'}},
 /* night secrets */
 {id:'sec_stars',cat:'sec',name:'Star bench',d:'Lie on the bench at night and count the stars. You got to 112.',z:'home',p:[4.2,-12.4],spot:1,when:'night',r:1.2},
 {id:'sec_bread',cat:'sec',name:'Midnight bread',d:'The bakery leaves one warm roll by the door at midnight. For night owls.',z:'main',p:[-6.4,5],spot:1,when:'night',r:1.2},
 {id:'sec_glow',cat:'sec',name:'Glowworm log',d:'At night the old log glows green. Tiny worms, big light.',z:'sanct',p:[-10,18],spot:1,when:'night',r:1.4},
 {id:'sec_lhn',cat:'sec',name:'Lighthouse at night',d:'From the top at night you can see the lanterns on the Cay. Wave!',z:'harbor',p:[10,10],spot:1,when:'night',minY:7.5,r:3},
 {id:'glowworm',cat:'crit',name:'Glowworm',d:'A tiny green light. Only on the old log at night.',z:'sanct',p:[-11,17.2],y:.5,when:'night',m:{s:'firefly',c:'#9fe07a'}}
);
P.puz.push(
 {id:'pump',type:'dial',z:'sanct',knobs:[[-15,-18],[-15,-16.4],[-15,-14.8]],cols:['#5f8fa8','#e0b450','#c8674a','#8fae6a'],target:[3,0,2],card:[-18,-13],cardRot:PI/2,cardT:'PUMP',cardFl:'gotpump',lab:'Turn the knob',onSolve:'Glug glug glug! The water drains out of the den.'},
 {id:'lamps',type:'seq',z:'main',pads:[[-2.2,4.5],[2.2,6.5],[-2.2,8.5],[2.2,10.5]],cols:['#ffd27a','#7fc4ff','#e8879a','#8fd06a'],syms:['1','2','3','4'],order:[0,2,1,3,1],near:7,when:'night',watch:'The street lights blink a pattern... watch!',miss:'Fzzt! Wrong light. Watch again.'}
);
P.quests.push(
 {id:'p12',ch:3,t:'Storm Warning',giver:'wren',req:['p10','p11'],
  start:['Hoo! HOO! Sailor! Look at those clouds. Big, dark, grumpy clouds.','A storm is coming tonight. A BIG one. I named it Gary.','The boats will blow away! Grab three storm ropes from the docks, then tie the boats down. Quick!'],
  steps:[{do:'finds',its:['rope1','rope2','rope3'],t:'Grab 3 storm ropes around the Harbor',nag:['One by my office. One by the boats. One under the nets, way over by the wall. Hoo!']},
   {do:'use',at:['harbor',17.5,0],label:'Tie down the boats',t:'Tie the boats down by the dock',msg:'Knot, knot, KNOT! The boats are tied tight.',nag:['The boats are on the east side. Tie them tight. Gary is coming!']},
   {do:'talk',npc:'wren',setfl:'storm',t:'Tell Captain Wren the boats are safe',say:['Good knots! The boats are safe.','*BOOM* ...Oh no. That thunder. Did you hear that?','The animals in town got scared and ran off! They are hiding everywhere. Purrch needs its rescuer. That is YOU.']}],
  rw:{h:6,fl:'p12d'}},
 {id:'p13',ch:3,t:'Three Scared Kittens',giver:'rosie',req:['p12'],
  start:['Ta... ta-da? No. No ta-da today.','The thunder scared the Toy Box kittens. Ash, Pip and Tofu. They all ran away!','Ash likes flower pots. Pip loves logs, but only comes out in the rain. Tofu is shy. Tofu loves treats.'],
  steps:[{do:'find',it:'ash',t:'Find Ash on Main Street (look by the flower pots)',nag:['Ash LOVES flower pots. Check the pots on the east side of the street.']},
   {do:'find',it:'pip',t:'In the rain, find Pip in a log at Pond Park',nag:['Pip hides in a log at the park. She only peeks out when it rains. The Map can wait for rain.']},
   {do:'talk',npc:'dot',t:'Ask Dot for a treat to coax out Tofu',say:['A treat for Tofu? That fluffball is my best customer.','Tofu was seen running toward YOUR house. Put a treat by your front garden.','Then wait. Shy kittens need a minute. Like my oven.']},
   {do:'use',at:['home',-8,8],label:'Set out a treat',setfl:'tofubait',t:'Set a treat out by your front garden',msg:'You set out the treat. A little white nose pokes out...'},
   {do:'find',it:'tofu',t:'Rescue Tofu!'},
   {do:'make',ev:'print',n:1,at:['home',6.75,-6.2],t:'Print the kittens a cozy bed',done:'A cozy bed for three!',nag:['Three scared kittens need one big bed. Print anything. They will sleep on it.']},
   {do:'use',at:['main',6.6,14],label:'Put the bed in the Toy Box',t:'Bring the bed to the Toy Box door',msg:'The kittens pile into the bed. Purr purr purr.'},
   {do:'talk',npc:'rosie',t:'Tell Rosie the kittens are safe',say:['All three! In one bed! I am going to cry. Happy cry.','TA-DA! That was a real one. A big one.','You know who else is scared? Bramble says the big cats are not doing well. Go check.']}],
  rw:{h:7,fl:'p13d'}},
 {id:'p14',ch:3,t:'The Flooded Den',giver:'bramble',req:['p12'],
  start:['Hmph. Bad news, kid. The rain flooded the cub den. Water everywhere.','I need the pump on. The setting is on my pump card. I dropped it. Near the pump. I think.','And Pounce, Leo\'s little brother, ran off in the storm. One thing at a time.'],
  steps:[{do:'find',it:'pumpcard',setfl:'gotpump',t:'Find Bramble\'s pump card in the Sanctuary',nag:['West side. By the fence. I dig holes over there. Things fall in.']},
   {do:'dial',puz:'pump',t:'Set the 3 pump knobs to match the card',nag:['The pump knobs are on the north side. Match the colors. Top knob first.']},
   {do:'talk',npc:'leo',t:'Ask Leo where Pounce went',say:['Rawr... Pounce is my little brother. He is very brave. And very lost.','He hates thunder. He ran toward the north rocks.','He only comes out at night when it is quiet. Look for his little paw prints.']},
   {do:'trail',trail:'pounce',kind:'paw',col:'#8a6a48',pts:[['sanct',-12,-20],['sanct',-5,-21.5],['sanct',1,-21],['sanct',4.5,-20.5]],t:'Follow the muddy paw prints north',done:'The prints stop by the rocks. Listen... a tiny rawr.',nag:['Start by the pump. Muddy prints. Little ones.']},
   {do:'find',it:'pounce',t:'At night, find Pounce by the north rocks',nag:['Pounce only comes out at night. The Map can wait for night.']},
   {do:'talk',npc:'bramble',t:'Bring Pounce home to Bramble',say:['Pounce. You silly, soggy cub.','The den is dry. The cub is home. And you did it in a STORM.','...I would give you a medal. But all I have is beans. Here. Beans.']}],
  rw:{h:7,fl:'p14d'}},
 {id:'p15',ch:3,t:'Lights Out',giver:'gus',req:['p13'],
  start:['*ding* ...*ding*? Nope. Even my bell is scared.','The storm blew out ALL the street lights. Main Street is pitch black.','The town needs three big bulbs. They blew all over Purrch. Find them, then fix the fuse box at Town Hall.'],
  steps:[{do:'finds',its:['bulb1','bulb2','bulb3'],t:'Find 3 big bulbs around town',nag:['One by the boats at the Harbor. One at the park, only in the rain. One at the Sanctuary. Frost had it. Do not ask.']},
   {do:'use',at:['main',3.5,-14.5],label:'Fix the fuse box',t:'Put the bulbs in the fuse box at Town Hall',msg:'Click, click, click. The fuse box hums.',nag:['The fuse box is by the Town Hall steps. Right side.']},
   {do:'seq',puz:'lamps',setfl:'lights',t:'At night, reset the street lights in the right order',nag:['Wait for night. Stand in the street. The lights blink a pattern. Step on them the same way.']},
   {do:'talk',npc:'dot',t:'Show Dot the lights are back',say:['LIGHTS! I can see my pizzas again!','Everybody worked so hard tonight. You know what that means.','PIZZA. For the helpers. Big Toasty is warmed up. Make one!']},
   {do:'make',ev:'pizza',n:1,door:'cafe',at:['main',-5.6,-12.6],t:'Make a pizza for the storm helpers',done:'Hot, cheesy, and well earned.',nag:['Big Toasty is right here. Or use your cafe at home. Either works!']},
   {do:'talk',npc:'gus',t:'Bring Gus a slice',say:['*DING DING DING* My bell is back! It was just hungry.','The lights are on. The kittens are safe. Pounce is home.','Captain Wren wants to see you at the Harbor. I think... a party? I heard the word party. And snacks.']}],
  rw:{h:7,fl:'p15d'}},
 {id:'p16',ch:3,t:'Harbor Lantern Night',giver:'wren',req:['p14','p15'],
  start:['Hoo! The storm is over! Gary has left the building.','Every animal you saved tonight wants to say thank you. So... we throw a party. A HARBOR party.','Invite Bramble and Mo. Print some lanterns. Then come back at night and light the big lantern on the dock.'],
  steps:[{do:'talk',npc:'bramble',t:'Invite Bramble to the party',say:['A party? Hmph. I do not do parties.','...Will there be beans?','Fine. I will come. For the cubs. Not because I like parties. I like parties.']},
   {do:'talk',npc:'mo',t:'Invite Mo to the party',say:['Shh... a party? At night?','The night birds will come too. I will bring my binoculars. And snacks for the birds.','Shh... I am very excited. This is my excited face.']},
   {do:'make',ev:'print',n:1,at:['home',6.75,-6.2],t:'Print lanterns for the party',done:'Lanterns! The harbor is going to glow.',nag:['Lanterns! Print anything. Wren will hang them up.']},
   {do:'use',fin:1,at:['harbor',-1,8.5],when:'night',setfl:'fin3',label:'Light the big lantern',t:'At night, light the big lantern on the dock',msg:'The big lantern lights up... and then the sky does too!',nag:['Come back at night. Stand by the dock between the old ship and the lighthouse. Light it up!']},
   {do:'talk',npc:'wren',t:'Talk to Captain Wren',say:['Hoo... look at them all. Every pet you rescued. Right here.','You saved this town, sailor. In a storm. At night. With a 3D printer.','Rest up. The sea is quiet... but that sealed door on the rocks? It was not there before the storm. Hoo.']}],
  rw:{h:12,fl:'ch3'}}
);

/* ======================= CAY: THE LOST LIGHT ======================= */
C.chapters=[{n:1,t:'The New Maker'},{n:2,t:'Lights Below'},{n:3,t:'The Lost Light'},{n:4,t:'??? (coming soon)',mystery:true}];
C.mys={line:"There's a door in the rock that wasn't here yesterday. It hums. The crystal in the middle flickers like it's thinking. Not yet."};
C.finale={z:'market',stage:[0,8.5],arc:[PI*.66,PI*1.34],rad:8,carc:[PI*.82,PI*1.18],crad:5,crowdCat:'stuf',crowdName:'Stuffies made',
 cols:['#7fe0d0','#ff8fc8','#ffd27a','#9f8cff','#ffffff','#5fd0ff'],title:'The Festival of Lights',sub:'The lighthouse is back, and the whole Cay showed up',
 thanks:'You found all three pieces, rebuilt the lens with your own hands and brought the light back. The whole island is dancing because of you. The Cay\'s maker, for real.',
 next:'Chapter 4 is a mystery. A humming door just showed up on the cliff... and the crystal in it is flickering.'};
Z(C,'light').props.push(['mysdoor',-20,0,PI/2]);
Z(C,'market').props.push(['if','fin3',['lant',-12,2,24,0,4,['#7fe0d0','#ff8fc8','#ffd27a','#9f8cff']]],['if','fin3',['lant',-12,-1,24,0,3.8,['#ff8fc8','#ffd27a','#7fe0d0','#9f8cff']]],
 ['if','fin3',['torch',-11,8.5]],['if','fin3',['torch',11,8.5]],['if','fin3',['torch',-10,-2]],['if','fin3',['torch',10,-2]]);
C.items.push(
 {id:'ls1',cat:'find',name:'Lens piece (cliff)',d:'Thick glass that bends light. One of three.',z:'light',p:[-14,-12],m:{s:'crystal',c:'#cfeaf2'}},
 {id:'ls2',cat:'find',name:'Lens piece (caves)',d:'The crabs had it. Of course the crabs had it.',z:'caves',p:[8,12],reveal:'hoard',m:{s:'crystal',c:'#cfeaf2'}},
 {id:'ls3',cat:'find',name:'Lens piece (wreck)',d:'Stuck in the old wreck\'s hull. Took some work.',z:'light',p:[-6,12],reveal:'compass',m:{s:'crystal',c:'#cfeaf2'}},
 {id:'logpage',cat:'find',name:'Captain\'s log page',d:'Only washes up in the rain. It has a compass drawing on it.',z:'lagoon',p:[-14,10],when:'rain',m:{s:'page',c:'#e9dfc4'}},
 {id:'spk1',cat:'find',name:'Speaker horn',d:'Part of Nyx\'s big speaker. Blew all the way to the beach.',z:'home',p:[15,15.5],m:{s:'conch',c:'#d9c0a8'}},
 {id:'spk2',cat:'find',name:'Speaker cone',d:'Floated into the lagoon. Still bumps a little.',z:'lagoon',p:[6,12],m:{s:'echo',c:'#b9a6d6'}},
 {id:'spk3',cat:'find',name:'Glow knob',d:'The last speaker part. Only glows (and only shows) at night.',z:'market',p:[-14,-10],when:'night',m:{s:'charm',c:'#7fe0d0'}},
 /* night secrets */
 {id:'sec_bio',cat:'sec',name:'Glowing shoreline',d:'At night the waves glow blue on your beach. Tiny sea sparkles.',z:'home',p:[0,20],spot:1,when:'night',r:2},
 {id:'sec_ball',cat:'sec',name:'Jelly ballroom',d:'At night the jellies drift in slow circles. Like a dance.',z:'lagoon',p:[2,10],spot:1,when:'night',r:1.6},
 {id:'sec_cstars',cat:'sec',name:'Star ceiling',d:'The glow moss makes the cave roof look like a night sky.',z:'caves',p:[-10,6],spot:1,when:'night',r:1.5},
 {id:'sec_stash',cat:'sec',name:'Nyx\'s secret stash',d:'Behind the booth: old records, a snack, and a note that says DO NOT TOUCH. You didn\'t. Mostly.',z:'market',p:[-14,16],spot:1,when:'night',r:1.3},
 {id:'seasparkle',cat:'sea',name:'Sea sparkle',d:'Tiny glowing plankton. They light up when the water moves.',z:'home',p:[3,21],y:.2,when:'night',m:{s:'jelly',c:'#5fd0ff'}}
);
C.puz.push(
 {id:'tide',type:'seq',z:'caves',pads:[[-6,4],[-2,7.4],[2,4],[-2,1.5]],cols:['#7fe0d0','#9f8cff','#ffd27a','#ff8fc8'],syms:['1','2','3','4'],order:[1,3,0,2,3,1],near:7,when:'night',watch:'The glow pools pulse in a pattern... watch them.',miss:'The pools go dark. Watch again.'},
 {id:'compass',type:'dial',z:'light',knobs:[[-4.5,15],[-4.5,16.6],[-4.5,18.2]],cols:['#5f8fa8','#e0b450','#c8674a','#efe9df'],target:[2,3,1],card:[-2.6,13.4],cardRot:-PI/2,cardT:'N  E  S  W',cardFl:'gotlog',lab:'Turn the ring',onSolve:'Clunk. The old hull shifts... something glints inside.'},
 {id:'beat',type:'seq',z:'market',pads:[[-4,3],[-1.4,4.4],[1.4,4.4],[4,3]],cols:['#ff8fc8','#7fe0d0','#ffd27a','#9f8cff'],syms:['1','2','3','4'],order:[0,3,1,2,0,3],near:7,when:'night',watch:'Nyx drops the beat on the floor pads... watch.',miss:'Record scratch! Nyx runs it back.'}
);
C.quests.push(
 {id:'c11',ch:3,t:'The Dark Tower',giver:'orla',req:['c8','c9','c10'],
  start:['You see it too, don\'t you? The light is OUT. Seventy years, it never went out.','Somebody took the lens. The big glass that makes the beam. Gone in one night.','And the Festival of Lights is soon. No light, no festival. Keel was up there last night. Start with him.'],
  steps:[{do:'talk',npc:'keel',t:'Ask Keel what he saw',say:['I saw it fall, I swear it\'s true! A flash of glass, a gust that blew!','A gull with a grudge came swooping in, and dropped the lens with a nasty grin.','It hit the rocks and broke apart! Follow the sparkles, that\'s where to start!']},
   {do:'trail',trail:'lens',kind:'bits',col:'#cfeaf2',pts:[['light',1,1],['light',-4,-4],['light',-9,-8],['light',-13,-11]],t:'Follow the glass sparkles down the cliff',done:'The sparkles stop at the rocks. There\'s a piece right here.',nag:['Start by the lighthouse door. Glass sparkles. Watch your step.']},
   {do:'find',it:'ls1',t:'Pick up the lens piece'},
   {do:'talk',npc:'orla',t:'Bring the piece to Orla',say:['One piece. Only one. The lens broke in three.','The tide around here goes two ways. Into the sea caves... or down to the old wreck under the cliff.','Ziggy knows the caves. Marlo knows the wreck. Better than anyone.']}],
  rw:{h:6,fl:'c11d'}},
 {id:'c12',ch:3,t:'Crab Hoard',giver:'ziggy',req:['c11'],
  start:['A shiny glass piece? Ohhh. Ohhhh no.','The cave crabs found it. Crabs hoard shiny things. It\'s kind of our whole deal.','Their hoard only opens at night, when the glow pools pulse. Copy the pattern and they\'ll let you in. Probably.'],
  steps:[{do:'seq',puz:'tide',setfl:'hoard',t:'At night, copy the glow pool pattern in the caves',nag:['Night only. The four glow pools by the tide pools. Watch the order, then step.']},
   {do:'find',it:'ls2',t:'Grab the lens piece from the crab hoard',nag:['The hoard is on the east side of the caves. Take ONLY the glass. Leave the bottle caps. They\'re very proud of those.']},
   {do:'talk',npc:'ziggy',t:'Thank Ziggy',say:['You got it! And the crabs didn\'t even pinch you. They like you.','Two down. Marlo has the last one figured out, I bet.','If anyone asks, I was never part of a hoard. Never.']}],
  rw:{h:6,fl:'c12d'}},
 {id:'c13',ch:3,t:'Under the Hull',giver:'marlo',req:['c11'],
  start:['Mmm. The wreck under the cliff. I knew her captain. Long time ago.','The last piece is wedged inside. The hull only opens with the old compass rings.','The setting was in the captain\'s log. One page washes up in the lagoon, but only when it rains. Patience. I have plenty.'],
  steps:[{do:'find',it:'logpage',setfl:'gotlog',t:'In the rain, find the log page in the lagoon',nag:['Rain brings it in. West end of the lagoon. Take your time. I always do.']},
   {do:'dial',puz:'compass',setfl:'compass',t:'Turn the compass rings by the wreck to match the page',nag:['The rings are on the posts beside the wreck. Top ring first.']},
   {do:'find',it:'ls3',t:'Pull the lens piece out of the hull'},
   {do:'talk',npc:'marlo',t:'Bring it back to Marlo',say:['There she is. All three. Mmm.','Now the hard part. Glass doesn\'t glue itself. It needs a maker.','Lucky for this island, it has one.']}],
  rw:{h:6,fl:'c13d'}},
 {id:'c14',ch:3,t:'Festival Prep',giver:'nyx',req:['c12','c13'],
  start:['Okay, so. The festival is happening. Light or no light. I refuse to cancel.','Problem one: the gull wrecked my big speaker. Three parts, all over the island.','Problem two: I need a brand new beat. Help me find the parts, then help me test it. At night. Obviously.'],
  steps:[{do:'finds',its:['spk1','spk2','spk3'],t:'Find the 3 speaker parts',nag:['The horn blew to your beach. The cone floated into the lagoon. The glow knob is here in the market, but it only shows at night.']},
   {do:'make',ev:'order',n:1,at:['home',4,6.2],t:'Finish a kandi order for the festival crowd',done:'Order done. The festival crowd is going to look AMAZING.',nag:['People need kandi for the festival. Do one order at your stand.']},
   {do:'seq',puz:'beat',setfl:'beat',t:'At night, play the new beat on the dance floor pads',nag:['Night time. The four pads in front of my booth. Watch, then copy.']},
   {do:'talk',npc:'nyx',t:'Tell Nyx the beat works',say:['THAT. That\'s the one. That\'s the festival beat.','Speaker\'s fixed, crowd\'s dressed, beat\'s ready.','All we need now is the light. Go see Orla. Make it happen, maker.']}],
  rw:{h:6,fl:'c14d'}},
 {id:'c15',ch:3,t:'The Lost Light',giver:'orla',req:['c14'],
  start:['Three pieces. One maker. Let\'s bring my light home.','Beads hold glass better than glue. Bead a frame for the lens. Then crochet a soft wrap so it doesn\'t crack on the stairs.','Then climb up at night and set it in place. And then... well. Then we have a festival.'],
  steps:[{do:'make',ev:'design',n:1,at:['home',-5,-4.3],t:'Design a bead frame for the lens',done:'A beaded frame. Strong and pretty. Like you planned it.',nag:['Design any bracelet. It becomes the frame. You know how this works.']},
   {do:'make',ev:'crochet',n:1,at:['home',4.6,-4.2],t:'Crochet a soft wrap for the lens',done:'Wrapped up safe. Ready for the stairs.',nag:['Any stuffie works as the wrap. Soft is the point.']},
   {do:'use',at:['light',5.4,7.4,7.6],when:'night',setfl:'lens',label:'Set the new lens',t:'At night, climb the lighthouse and set the lens',msg:'The lens clicks in. The beam swings out over the sea!',nag:['Night. Top of the lighthouse. All the way up.']},
   {do:'use',fin:1,at:['market',0,6],when:'night',setfl:'fin3',label:'Start the festival',t:'At night, start the Festival of Lights at the Night Market',msg:'Nyx drops the beat... and the sky lights up!',nag:['Get to the Night Market while it\'s still night. Stand in front of the booth. Start it!']},
   {do:'talk',npc:'sol',t:'Find Sol at the festival',say:['Okay, I\'m officially speechless. Which I never am. Ask anyone.','You found it, fixed it, and threw the best party this island has ever seen.','Hey... did you see the new door on the cliff? The one that hums? Yeah. Me neither. Definitely not looking into it.']}],
  rw:{h:12,fl:'ch3'}}
);
})();
