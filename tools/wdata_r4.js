/* ================= R4 additions: Zone 5 dressed (Purrch Harbor / Cay Lighthouse Cliff), Otis (seal) + Orla (pelican) side stories,
   in-world making stations, stuffies + spinners collections (both games). Appended to wdata.js by s9data.py. ================= */
(()=>{const P=WDATA.purrch,C=WDATA.cay,Z=(D,id)=>D.zones.find(z=>z.id===id),Q=(D,id)=>D.quests.find(q=>q.id===id);
const PI=Math.PI;
/* ---------- PURRCH: The Harbor ---------- */
Z(P,'harbor').sub='Boats, sea birds, puffins and the old ship';
Z(P,'harbor').props=[['dock',4,24,4,14],['lh',10,10],['wr',-13,10],
 ['shop',-6,-10,7,5,3.4,'#c9c2b4','#3f5560','#3f5f8a','HARBOR OFFICE','s'],['shop',12.5,-10,6,4.6,3.2,'#d9cfbf','#5a4634','#c8674a','BAIT & TACKLE','s'],
 ['boat',8.2,25.5,.08,'#c8674a'],['boat',-.6,31,-.18,'#3f5f8a'],['boat',8.6,33.5,.25,'#e9e3d6'],
 ['boll',2.3,22.4],['boll',5.7,22.4],['boll',2.3,30],['boll',5.7,30],['traps',.2,19.6],['nets',-4,-3.2,0],['barrel',-1.2,17.2],['barrel',-.4,16.4],
 ['barrel',-10.6,6.6],['barrel',-9.9,5.9],['chest',-12,9.4,.5],
 ['gull',18,-2],['birds',20.6,1.6,'gull',3,3.4,.6],['birds',-19,-6,'gull',2,1,.6],['birds',19.4,-.2,'gull',1,2.4,.3],
 ['w',-6,16,2.4,'#4f8a9a'],['anem',-6,16,2],['flagp',-8,-4],['if','flags',['flags',-8,-4,['#3f5f8a','#c8674a','#e0b450']]],
 ['if','h2d',['birds',20.6,1.2,'puffin',4,3.4,.7]],['if','h1d',['bunt',2.3,22.4,3.4,0,1.6]],
 ['path',0,-14,0,8],['path',2,-2,4,14],['bench',-2.6,-4.6,PI/2],['bench',14.8,4,-PI/2],['plant',12.5,-6.6,2.6,.8],
 ['l',8,-2],['l',-4,2],['l',6.2,21.4],['l',1.8,35],['r',-18,-6,1.6,1],['r',20,-10,1.3,.8],['r',-20,14,1.4,.9],['s',0,-15,'THE HARBOR']];
P.npcs.push({id:'otis',name:'Otis',role:'Boat fixer',z:'harbor',p:[6.6,19.4],m:{k:'own',a:'seal'},acc:[['cap','#c8674a'],['scarf','#3f5f8a']],
 idle:['Arf! Water you doing here? Get it? WATER.','I fix boats. Mostly I fix one boat. The Soggy Biscuit.','I can balance a ball on my nose. I can not balance my lunch on my nose. I tried.','Seals clap when we are happy. *clap clap* See? Happy.','Never trust a seagull. Wren says that a lot. Like, a LOT.','My favorite food is fish. My second favorite food is also fish.','Sometimes I sing to the boats. The boats do not sing back. Rude.'],
 after:['The Not-So-Soggy Biscuit! Best boat in Purrch. Only boat in Purrch. Still best.','The puffins say hi. Well, they say mrrr. Same thing.','A cat captain. I think about it every day. Arf.']});
P.puz.push({id:'bells',type:'seq',z:'harbor',pads:[[-2,5.4],[1.2,8],[-2.6,10.4]],cols:['#5f8fa8','#e0b450','#c8674a'],syms:['1','2','3'],order:[0,2,1,1,2],near:6,watch:'Otis rings the buoy bells... watch the order!',miss:'Clonk. Wrong bell. Otis rings it again!'},
 {id:'flags',type:'dial',z:'harbor',knobs:[[-6.2,-5],[-6.2,-3.8],[-6.2,-2.6]],cols:['#c8674a','#e0b450','#3f5f8a','#efe9df'],target:[2,0,1],card:[-6.2,-6.5],cardRot:PI/2,cardT:'FLAGS',cardFl:'gotbottle',lab:'Turn the flag knob',onSolve:'Up go the flags! Blue, red, yellow. Out at the old ship, something creaks.'});
P.items.push(
 {id:'rope',cat:'find',name:'Otis\'s rope',d:'Strong enough to tie a boat. Or a very big present.',z:'harbor',p:[19.4,-.4],y:2.42,m:{s:'rope',c:'#b9a27a'}},
 {id:'cork',cat:'find',name:'Big cork',d:'Bobs. Floats. Smells a little like the sea.',z:'harbor',p:[-4.2,14.2],m:{s:'cork',c:'#c9a46a'}},
 {id:'paddle',cat:'find',name:'Otis\'s paddle',d:'Otis says it is lucky. It got lost. So, half lucky.',z:'harbor',p:[-14.6,8.8],y:.32,m:{s:'paddle',c:'#a07a52'}},
 {id:'puffin1',cat:'pets',name:'Pip the puffin chick',d:'Climbs everything. Scared of nothing. Except his mom.',z:'harbor',p:[20.4,1.8],y:3.42,m:{s:'puffin'},reveal:'bellsong'},
 {id:'puffin2',cat:'pets',name:'Pop the puffin chick',d:'Found hiding in a lobster trap. The lobsters were not home.',z:'harbor',p:[-.9,21.2],m:{s:'puffin'},reveal:'bellsong'},
 {id:'puffin3',cat:'pets',name:'Pom the puffin chick',d:'Only comes out at night. Likes the lighthouse glow.',z:'harbor',p:[6.6,14.6],when:'night',m:{s:'puffin'},reveal:'bellsong'},
 {id:'msgbottle',cat:'find',name:'Message in a bottle',d:'Washed up in the rain. The note inside has a flag card.',z:'harbor',p:[15,16],when:'rain',m:{s:'bottle',c:'#7fb0a0'}},
 {id:'sec_gull',cat:'sec',name:'Gull Rock top',d:'You climbed where only gulls go. The gulls are not happy.',z:'harbor',p:[20.8,1.1],spot:1,minY:3.2,r:1.1},
 {id:'sec_moon',cat:'sec',name:'Moon dock',d:'The end of the dock at night. The whole sea is silver.',z:'harbor',p:[4,34.6],spot:1,minY:.2,r:1.3,when:'night'},
 {id:'sec_tide',cat:'sec',name:'Rain on the tide pool',d:'Rain drops make the anemones dance.',z:'harbor',p:[-6,16],spot:1,r:2.6,when:'rain'});
P.quests.push(
 {id:'h1',ch:0,t:'The Soggy Biscuit',giver:'otis',req:['p5'],
  start:['Arf! Hi! I am Otis. I fix boats.','That is my boat. The Soggy Biscuit. She has a hole. Boats are NOT supposed to have holes.','The storm blew my fix-it stuff all over the harbor. My rope, my cork and my paddle. Can you find them? Arf!'],
  steps:[{do:'finds',its:['rope','cork','paddle'],t:'Find Otis\'s rope, cork and paddle',nag:['The rope blew up onto Gull Rock. Climb it! The cork rolled to the tide pool. The paddle floated into the old ship.']},
   {do:'talk',npc:'otis',t:'Bring Otis his stuff',say:['My stuff! ALL of it! *clap clap clap*','Okay. The hole. A cork is too small. I need a patch. A strong one.','Rosie\'s Print Shop can print a patch. So can your printer at home. Go go go!']},
   {do:'make',ev:'print',n:1,at:['home',6.75,-6.2],t:'Print a boat patch (Print Shop on Main Street, or at home)',done:'One boat patch, fresh off the printer!',nag:['A patch! From a printer! Rosie\'s shop is on Main Street.']},
   {do:'use',at:['harbor',5.7,25.4,.3],label:'Patch the boat',t:'Patch the hole in the Soggy Biscuit (end of the dock)',msg:'Patch on. Cork in. Rope tied. She floats!'},
   {do:'talk',npc:'otis',t:'Tell Otis the boat is fixed',say:['She floats! She FLOATS! Arf arf arf!','I am painting a new name on her. The Not-So-Soggy Biscuit.','Oh! I found this under the seat. A little seal stuffie. It looks like me. Handsome. You keep it!']}],
  rw:{h:6,fl:'h1d',col:'stf_otis'}},
 {id:'h2',ch:0,t:'The Puffin Parade',giver:'otis',req:['h1'],
  start:['Arf. Bad news. Three puffin chicks went on an adventure.','Their mom is very worried. She is the one yelling. Very loudly.','The chicks come home when they hear the bell song. Ring my three buoy bells in the right order! Watch first.'],
  steps:[{do:'seq',puz:'bells',setfl:'bellsong',t:'Play the bell song on the three buoy bells',nag:['Stand by the three bells on the sand. Watch, then step on them in the same order.']},
   {do:'finds',its:['puffin1','puffin2','puffin3'],t:'Rescue the three puffin chicks',nag:['One loves high places. One is hiding near my traps. One only comes out at night, by the lighthouse.']},
   {do:'talk',npc:'otis',t:'Tell Otis the chicks are safe',say:['All three chicks! Mom stopped yelling!','...Now she is happy-yelling. Still loud. Good loud.','You are the best animal rescuer in Purrch. Everybody says so. Well. I say so. Arf!']}],
  rw:{h:8,fl:'h2d'}},
 {id:'h3',ch:0,t:'Message in a Bottle',giver:'otis',req:['h2','p11'],
  start:['Arf! Wren told me a secret. When it rains, old bottles wash up on the beach.','Old bottles have old messages. Pirate messages! Probably not pirate. MAYBE pirate.','Next time it rains, look on the beach. The Map can help you wait for rain!'],
  steps:[{do:'find',it:'msgbottle',setfl:'gotbottle',t:'In the rain, find a bottle on the beach',nag:['Bottles wash up in the rain. On the sand, past the lighthouse.']},
   {do:'talk',npc:'wren',t:'Show Captain Wren the bottle',say:['Hoo! A message! It says... raise the flags.','The flag colors are on this card. I put it by the flagpole. Turn the knobs to match. Old sailor trick.','When the flags are right, the old ship answers. At night. Hoo hoo!']},
   {do:'dial',puz:'flags',t:'Turn the flagpole knobs to match the card',nag:['The card is next to the flagpole, by the Harbor Office. Hoo!']},
   {do:'use',at:['harbor',-12,10.6,0],when:'night',label:'Open the old chest',t:'At night, open the chest in the old ship',msg:'Creeeak... the chest opens!'},
   {do:'talk',npc:'otis',t:'Tell Otis what was in the chest',say:['A treasure chest! What was in it?','...Seashells. And a tiny captain hat. For a CAT.','Wren says the old ship had a cat captain. A cat captain! Best treasure ever. Here, the hat came with a little cat stuffie. Yours!']}],
  rw:{h:10,fl:'h3d',col:'stf_capt'}});
/* making in town */
Z(P,'main').props.push(['stn',7.2,-3.4,-PI/2,'print'],['stn',-7,-10.2,PI/2,'pizza','p3:2']);
Q(P,'p3').steps.find(s=>s.do==='make').t='Bake a pizza in Big Toasty (or at home) and serve a customer';
Q(P,'p7').steps.find(s=>s.do==='make').t='Print Stripe a brand-new toy (Print Shop or home)';
Q(P,'p10').steps.find(s=>s.do==='make').t='Print Leo a crown (Print Shop or home)';
Z(P,'home').props.push(['shelfC',-5.6,-17,PI/2]);

/* ---------- CAY: Lighthouse Cliff ---------- */
Z(C,'light').sub='The old light, the keeper and the wreck of the Marigold';
Z(C,'light').props=[['lh',4,6],['lag',-15.5,13.5,7],['wr',-14,12],['coral',-19,9,1],['coral',-10.5,17.5,.9],['coral',-18.5,17,1.1],['buoy',-9,6,0,14],
 ['c',16,16,6,4],['c',20,4,4,3],['c',19,-6,3.4,2.2],['r',-18,-8,1.8,1.2],['r',-6,20,1.4,.9],
 ['shop',14.5,-11,6,5,3.2,'#ece6da','#3f5560','#3f5f8a','KEEPER\'S COTTAGE','w'],['bunt',11,-14.8,0,7.6,2.6],['plant',11,-6.4,1,1.6],
 ['scope',12.4,1.4,-.6],['bench',13.6,4,-PI/2],['horn',.2,18.6,0],['fence',22.5,-16,0,14,'#d9d2c4'],['fence',22.5,-2,-2,10,'#d9d2c4'],
 ['path',-2,-16,0,8],['path',-1,-7,2.5,6],['path',4,-1,8,-6],['barrel',-10,7.4],['chest',-12.4,10.2,.5],
 ['if','k1d',['boat',-21,-2,.6,'#e9e3d6']],['if','k3d',['lant',-8,20.5,18,-2,3.2,['#e8c35a','#e8879a','#5fb7c4','#9a7ae0']]],['if','k3d',['lant',12,9,8,8,3,['#e8c35a','#e8879a']]],
 ['p',-8,-14,1],['p',10,-16,.9],['p',-20,-14,1],['l',-2,-8],['l',8,-6],['s',-4,-16,'LIGHTHOUSE CLIFF']];
C.npcs.push({id:'orla',name:'Orla',role:'Old lighthouse keeper',z:'light',p:[9.4,-9.2],m:{k:'own',a:'pelican'},acc:[['scarf','#3f5f8a'],['glasses']],
 idle:['Forty years I kept that light. Mostly it kept itself. Do not tell anyone.','I once caught a fish this big. *spreads wings all the way* ...Smaller. Still big.','Keel talks in rhymes. I talk in facts. Between us we are one decent poet.','Fog is just a cloud that got lazy.','Every ship that passes goes in my log. Today: one gull. Rude gull.','My pouch holds three fish, two letters and a spoon I cannot explain.','You young ones and your bracelets. ...Fine. They are nice. Do not tell anyone I said that.'],
 after:['The ferry flashes at me every night now. Show-off.','Forty years with that lock and no key. Life is funny like that.','Seventy is a good age for a bird. My knees disagree.']});
C.puz.push({id:'horn',type:'seq',z:'light',pads:[[-3.4,12],[0,14.4],[3.4,15.8]],cols:['#5f8fa8','#8fae6a','#e0b450'],syms:['low','mid','high'],order:[0,0,2,1,2,0],near:6,watch:'The horn pipes play the keeper\'s call... watch!',miss:'BRRRMP. Wrong pipe. The call plays again.'},
 {id:'lockbox',type:'dial',z:'light',knobs:[[9.6,-14.4],[9.6,-13.4],[9.6,-12.4]],cols:['#c9a24a','#5f8fa8','#c8674a','#efe9df'],target:[1,3,0],card:[8.2,-16],cardRot:PI/2,cardT:'ANCHOR PAGE',cardFl:'gotlog',lab:'Turn the lock ring',onSolve:'Clunk. Forty years of rust lets go. The lockbox opens.'});
C.items.push(
 {id:'brasskey',cat:'find',name:'The Marigold\'s key',d:'Green with age. Still turns. Barely.',z:'light',p:[-12.6,8.6],y:.32,m:{s:'key',c:'#c9a24a'},reveal:'bubbles'},
 {id:'keepercharm',cat:'charm',name:'Keeper charm',d:'Orla wore it for forty years. A tiny brass lighthouse.',z:'light',p:[10.8,-8.4],y:.1,m:{s:'charm',c:'#c9a24a'},reveal:'k1d'},
 {id:'sec_point',cat:'sec',name:'The Point',d:'Top of the big cliff rock. You can see the whole island.',z:'light',p:[16,16],spot:1,minY:3.8,r:1.6},
 {id:'sec_deck',cat:'sec',name:'Marigold\'s deck',d:'You stood on a ship that sank before Orla was born.',z:'light',p:[-14,12],spot:1,minY:.25,r:1.6},
 {id:'sec_fog',cat:'sec',name:'Rain at the telescope',d:'Rain on the sea. The telescope sees nothing. Perfect.',z:'light',p:[12.4,2.6],spot:1,r:1.6,when:'rain'});
C.quests.push(
 {id:'k1',ch:0,t:'Fog on the Water',giver:'orla',req:['c5'],
  start:['So you are the maker. Orla. Retired keeper. Forty years on that light.','Fog is rolling in, and the fog horn is stuck. Ships cannot hear us out there.','The horn has three pipes. Low, middle, high. Play the keeper\'s call. Watch first. My wings are too old for pipe work.'],
  steps:[{do:'seq',puz:'horn',setfl:'horn',t:'Play the keeper\'s call on the three horn pipes',nag:['The pipes are by the horn, past the lighthouse. Watch the order, then step.']},
   {do:'use',at:['light',3,4.6,8],when:'night',label:'Flash the signal',t:'At night, climb the lighthouse and flash back to the ferry',msg:'Flash. Flash-flash. Out at sea, a light flashes back!',nag:['Wait for night. The Map can do that. Then climb up and flash the lamp.']},
   {do:'talk',npc:'orla',t:'Tell Orla the ferry answered',say:['I saw. The ferry answered. First time in years.','The ferry captain owes me a fish. A big one. This big. *wings out* ...Fine. Smaller.','You have a keeper\'s eye, maker. My old keeper charm is on the porch. It was always too small for my neck.']}],
  rw:{h:8,fl:'k1d'}},
 {id:'k2',ch:0,t:'The Wreck of the Marigold',giver:'orla',req:['k1'],
  start:['That wreck below the cliff? The Marigold. She sank before I was born. Before my mother was born. Old.','Legend says her captain hid treasure. Most of it is legend. Some of it is box. The box is in my cottage. Locked. No key. Forty years.','Lately there are bubbles off the point. Something down there still breathes. Probably a crab. Go see.'],
  steps:[{do:'trail',trail:'bubbles',kind:'bits',col:'#bfe8f0',pts:[['light',-3,9],['light',-6.5,12.5],['light',-10,11.5],['light',-12.4,9]],setfl:'bubbles',t:'Follow the bubbles toward the wreck',done:'The bubbles come from under the hull...',nag:['Bubbles. Start near the horn. Follow them down.']},
   {do:'find',it:'brasskey',t:'Find what is making the bubbles'},
   {do:'talk',npc:'orla',setfl:'gotlog',t:'Bring the key to Orla',say:['A key. THE key. Hmph. Forty years.','There is a dial on the lock too. Three rings. The code is in my old log. The page with the anchor.','I tore it out and set it by the lockbox on my porch. Do not tell my log.']},
   {do:'dial',puz:'lockbox',t:'Turn the lockbox rings to match the anchor page',nag:['The lockbox is on my porch. The page is right next to it.']},
   {do:'talk',npc:'orla',t:'See what was in the box',say:['It opened. Huh.','Gold? No. Jewels? No. ...A little brass spinner. The captain was a fidget. Like you.','Keep it. The island will hide the rest, I bet. Islands do that.']}],
  rw:{h:10,fl:'k2d',col:'spn_marigold'}},
 {id:'k3',ch:0,t:'Seventy Candles',giver:'keel',req:['k2'],
  start:['Psst. Maker. Orla turns seventy tomorrow. She says birthdays are for chicks.','She also says that about breakfast. She eats breakfast. Every day.','Let us throw her a quiet one. A bracelet, something warm from your hook, and the cliff lit up at night. She will hate it. She will love it.'],
  steps:[{do:'make',ev:'design',n:1,at:['home',-5,-4.3],t:'Design Orla a bracelet (market kandi table or home)',done:'A bracelet for a grumpy bird. Perfect.',nag:['Bracelet first. Blue like the sea, gold like the lamp. Your call though.']},
   {do:'make',ev:'crochet',n:1,at:['home',4.6,-4.2],t:'Crochet Orla something warm (market Stitch corner or home)',done:'Soft and warm. She will pretend she does not like it.'},
   {do:'use',at:['light',-1,19.6,0],when:'night',label:'Light the cliff lanterns',t:'At night, light the lanterns along the cliff',msg:'One by one, lanterns glow all along the cliff.',setfl:'cliffl'},
   {do:'talk',npc:'orla',t:'Bring Orla her presents',say:['...Who did this.','*long pause* It is very bright. It is very... nice.','Seventy years and nobody ever lit the cliff for me. Thank you, maker. Now go away before I get sentimental.']}],
  rw:{h:12,fl:'k3d'}});
Z(C,'market').props.push(['stn',-8,-1.8,0,'kandi'],['stn',-4.6,9.8,PI,'stitch']);
Q(C,'c8').steps.find(s=>s.do==='make'&&s.ev==='design').t='Design a bracelet for Vela\'s lantern crew (market kandi table or home)';
Q(C,'c9').steps.find(s=>s.do==='make').t='Crochet something to keep Keel\'s book safe (market Stitch corner or home)';
Z(C,'home').props.push(['shelfC',-6.4,9.2,PI/2]);

/* ---------- collections: stuffies + spinners, both games ---------- */
const stf=(id,name,a,c,c2,d,x)=>Object.assign({id:'stf_'+id,cat:'stuf',name,d,m:{s:'stuffie',a,c,c2}},x||{}),
      spn=(id,name,st,c,c2,d,x)=>Object.assign({id:'spn_'+id,cat:'spin',name,d,m:{s:'spinner',st,c,c2}},x||{});
const MADE_P={made:1,how:'Print one at the Print Shop or at home'},MADE_C={made:1,how:'Crochet one in a Stitch Studio'};
P.cats.push(['stuf','Stuffies'],['spin','Spinners']);C.cats.push(['stuf','Stuffies'],['spin','Spinners']);
P.items.push(
 stf('biscuit','Biscuit Bear','bear','#b98a5a','#e3c9a4','Squishy. Smells faintly of toast.',{z:'home',p:[5.4,-12.2]}),
 stf('clover','Clover Bunny','bunny','#e9e3d6','#e8a6b8','Hides in the garden. Loves carrots she can not eat.',{z:'home',p:[-20.6,-19.8]}),
 stf('pepper','Pepperoni Pup','pup','#c8674a','#efe6d6','Found under the cafe tables. Of course.',{z:'main',p:[-8,-4.6]}),
 stf('splash','Splash Frog','frog','#6f9a4a','#c9d88a','Fell in the fountain. Twice.',{z:'main',p:[2.8,-6.4]}),
 stf('lily','Lily Duck','duck','#e7c75a','#f2e6b8','Waits at the end of the pond dock.',{z:'park',p:[4,1.2],y:.38}),
 stf('hoot','Hoot','owl','#8a6a4a','#d9c49a','Up on the bird blind roof. Watching. Always watching.',{z:'park',p:[-1.2,-18.5],y:2.2}),
 stf('puddle','Puddle Axolotl','axolotl','#e8a6b8','#d9607a','Only comes out in the rain. Smiles a lot.',{z:'park',p:[-9.6,11.6],when:'rain'}),
 stf('tiny','Tiny Tiger','cat','#d98a3a','#f2e6c8','Left by the keeper hut. Bramble says it is not his.',{z:'sanct',p:[-13.6,13.6]}),
 stf('peak','Peak Leopard','cat','#dcd8d0','#9a958c','On the lookout deck. Frost approves.',{z:'sanct',p:[17.6,2.2],y:2.45}),
 stf('puffy','Puffy Penguin','penguin','#2a2826','#efe9df','At the very end of the dock. Waiting for a boat.',{z:'harbor',p:[3.2,34.6],y:.3}),
 stf('otis','Little Otis','seal','#7d776e','#b5ab9c','A gift from Otis. It is very handsome. He said so.',{how:'A gift from Otis at the Harbor'}),
 stf('capt','Captain Whiskers','cat','#2e2a27','#efe6d6','The old ship\'s cat captain. Came with a tiny hat.',{how:'Found in the old ship\'s chest'}),
 spn('classic','Classic Tri','tri','#c8674a','#c9ccd0','The first spinner. Still the best.',MADE_P),spn('paw','Paw Spinner','tri','#e8a6b8','#2e2a27','Three toe beans. Spins forever.',MADE_P),
 spn('star','Star Spinner','star','#e0b450','#c9ccd0','Five points. Very fancy.',MADE_P),spn('gear','Gear Spinner','gear','#5f6a72','#e0b450','Clicky. Rosie\'s favorite.',MADE_P),
 spn('glow','Glow Spinner','glow','#8fd06a','#2e2a27','Glows a little. Shh, bedtime.',MADE_P),spn('wave','Wave Wing','wing','#5f8fa8','#efe9df','Swoopy wings. Whoosh.',MADE_P),
 spn('duo','Double Duo','duo','#8a6a9a','#c9ccd0','Two arms. Super fast.',MADE_P),spn('quad','Quad Spinner','quad','#3f5f8a','#e0b450','Four arms. Wobbles a little.',MADE_P),
 spn('mint','Mint Tri','tri','#8fcfb8','#efe9df','Cool and smooth.',MADE_P),spn('lava','Lava Star','star','#d9563e','#2e2a27','Hot hot hot. (Not really.)',MADE_P),
 spn('cloud','Cloud Wing','wing','#dfe6ea','#8a9aa4','Spins like a puffy cloud.',MADE_P),spn('rocket','Rocket Gear','gear','#c8674a','#efe9df','Fastest in Purrch. Probably.',MADE_P));
C.items.push(
 stf('turtle','Sea Turtle','turtle','#7aa88a','#8a6a48','Slow stitches, strong shell.',MADE_C),stf('octo','Octo','octo','#b56fa0','#d9a0c8','Eight arms, zero chill.',MADE_C),
 stf('jelly','Moon Jelly','jelly','#cfe0f0','#a8c8e8','Soft and a little see-through. In spirit.',MADE_C),stf('whale','Blue Whale','whale','#4f6f9a','#c9d6e0','Biggest stuffie, gentlest stuffie.',MADE_C),
 stf('crab','Pinchy','crab','#d9563e','#f0b45a','Ziggy approved. Ziggy is jealous.',MADE_C),stf('axo','Axolotl','axolotl','#e8a6b8','#d9607a','Smiles in every light.',MADE_C),
 stf('seal','Harbor Seal','seal','#8d877c','#c9bfae','Whiskers took forever.',MADE_C),stf('bear','Beach Bear','bear','#c9a46a','#efe2c4','Sand in the stuffing. Worth it.',MADE_C),
 stf('bunny','Coco Bunny','bunny','#8a6a4a','#efe2c4','Ears double-stitched.',MADE_C),stf('cat','Night Cat','cat','#2a2826','#5f8fa8','Nyx says it looks nothing like her. It does.',MADE_C),
 stf('dino','Reef Dino','dino','#5fae8a','#e0b450','Not a sea creature. Does not care.',MADE_C),stf('frog','Lily Frog','frog','#6f9a4a','#c9d88a','Ribbit, but in yarn.',MADE_C),
 spn('sun','Sunburst','tri','#f0b45a','#c9ccd0','Found baking on a lounger.',{z:'home',p:[13.4,17.6],y:.4}),
 spn('drift','Driftwood','quad','#a08262','#e9e3d6','Washed up behind the shack.',{z:'home',p:[-3,-21.2]}),
 spn('lagoon','Lagoon Glass','wing','#5fb7c4','#e9e3d6','Sea-glass blue. Juno spotted it first.',{z:'lagoon',p:[12.4,-1]}),
 spn('guard','Lifeguard','duo','#c8574a','#efe9df','Left on the tower. Whose is it? Yours now.',{z:'lagoon',p:[11.2,-3.1],y:2.45}),
 spn('amethyst','Amethyst Star','star','#9a7ae0','#efe9df','Wedged in the crystal peak.',{z:'caves',p:[-16,-6.2],y:4.25}),
 spn('moss','Glowmoss Gear','glow','#3fd0b0','#1d1b1f','Only shows up when the moss glows.',{z:'caves',p:[-2.4,-12.6],when:'night'}),
 spn('rain','Rainpool','wing','#8ab0c8','#c9ccd0','Rain fills the pool, and up it floats.',{z:'caves',p:[-11,6.8],when:'rain'}),
 spn('bass','Bassline','gear','#1d1b1f','#e8879a','Found on the stage roof. Spins on the beat.',{z:'market',p:[.8,14.4],y:3.62}),
 spn('lantern','Lantern Glow','glow','#e8c35a','#2e2a27','Lantern alley, after dark.',{z:'market',p:[-13,11.2],when:'night'}),
 spn('kandi','Kandi Kid','tri','#e8879a','#5fb7c4','Traded for one bracelet. Fair.',{z:'market',p:[6.4,11.4]}),
 spn('beacon','Beacon','star','#efe9df','#c9a24a','Up on the lighthouse deck. Catches the lamp light.',{z:'light',p:[2.6,4.4],y:8.12}),
 spn('marigold','Marigold Brass','gear','#c9a24a','#5a4634','From the Marigold\'s lockbox. Very old. Very spinny.',{how:'From Orla\'s lockbox'}));
})();
