/* notes.js: what the Patch notes window on the main menu shows, newest first.
   Write for players, not developers: a few short lines saying what they get. No technical details or internal names.
   To add one, put a new block at the top with a new id (it lights the New tag), or fold a line into today's block and change its id.
   EVERY entry needs at: (date and time). Players see which ones are missing it.
   Give it at:'YYYY-MM-DDTHH:MMZ' (UTC, when it goes live; `date -u +%Y-%m-%dT%H:%MZ`); players see it in their own time zone. */
const NOTES=[
{id:'2027-01-01-wallbuy',title:'No more buying through walls',date:'January 1, 2027',at:'2027-01-02T00:42Z',items:[
  'Guns, machines and other things to use no longer offer themselves from the other side of a wall.',
  'The escape pod on the Space Shuttle has proper round windows.']},
{id:'2027-01-01-biscuit',title:'Find Mr Biscuit',date:'January 1, 2027',at:'2027-01-01T22:17Z',items:[
  'The cat on the MISSING poster is hiding out on every map. Follow his meows.',
  'He bolts when you get close. Buy treats from the cat treat machine to win him over, and watch your fingers.',
  'Once he trusts you he follows you around and brings a free power-up every few rounds.']},
{id:'2027-01-01-shuttle2',title:'New map: Space Shuttle',date:'January 1, 2027',at:'2027-01-01T21:58Z',items:[
  'A new map in orbit: nine rooms on three levels, with a flight deck, living quarters, a cargo bay and an engine room.',
  'Gravity is low in the cargo bay. Jump higher, float down from the balcony, and watch what happens to the zombies you drop.',
  'Blow the airlock doors to throw the zombies inside out into space.',
  'Fuel the escape pod, find the captain\'s note for the launch code, hold out, and get away. The note moves every match.',
  'Fixed a few corners on the new map where zombies could not reach you.']},
{id:'2027-01-01-aimfix',title:'Controller headshots and tablet fix',date:'January 1, 2027',at:'2027-01-01T21:20Z',items:[
  'Controller aim assist no longer moves the spot that counts as a headshot. Shots at the head you see now count.',
  'The tablet map can no longer be opened while you are knocked down.']},
{id:'2027-01-01-getup',title:'Back on your feet',date:'January 1, 2027',at:'2027-01-01T20:15Z',items:[
  'Players and zombies now get up properly after being knocked down: they sit up, push off the floor and stand.',
  'The team map is now a tablet you hold in your hands.']},
{id:'2027-01-01-benchboom',title:'Benchmark tests explosions',date:'January 1, 2027',at:'2027-01-01T19:54Z',items:[
  'The benchmark has a fifth part: explosions going off around the full horde and teammates. A run now takes a bit over a minute.']},
{id:'2027-01-01-announcer',title:'An announcer arrives',date:'January 1, 2027',at:'2027-01-01T19:53Z',items:[
  'An old school speaker calls out the thunder hounds and every power-up you grab.',
  'Hound rounds have a new stormy opening.']},
{id:'2027-01-01-rewards',title:'Level rewards',date:'January 1, 2027',at:'2027-01-01T19:45Z',items:[
  'Fixed: players who joined someone else\'s match got none of their level rewards.',
  'From level 7 you start Zombies with the Magnum in your hand. The Pistol is your second gun.',
  'Each Zombies match now starts by saying which rewards your level gives you.']},
{id:'2027-01-01-pistolgrip',title:'A proper pistol grip',date:'January 1, 2027',at:'2027-01-01T19:37Z',items:[
  'The Pistol, Magnum and Zapper are now held with a real two-handed grip, from the hip and while aiming.',
  'The Pistol and Magnum kick up and settle with every shot, and you can see the trigger finger pull.']},
{id:'2027-01-01-roundstart',title:'Smoother round starts',date:'January 1, 2027',at:'2027-01-01T19:13Z',items:[
  'Fixed: the game could drop frames when the first zombies of each round came in.',
  'Anti-aliasing now goes off by itself if the game can\'t keep up, instead of causing a stop.']},
{id:'2027-01-01-benchfix',title:'Benchmark and full screen fixes',date:'January 1, 2027',at:'2027-01-01T15:53Z',items:[
  'Fixed: after a benchmark the picture could freeze or go black until you reloaded.',
  'Escape during the benchmark now opens the pause menu, and paused time is not counted.',
  'The game no longer goes full screen by itself. You can switch it on in Settings.']},
{id:'2027-01-01-leap',title:'Megas leap further',date:'January 1, 2027',at:'2027-01-01T14:52Z',items:[
  'The mega zombie now leaps at you from almost twice as far, up to 18 meters. Further leaps go higher and take a little longer, so watch for the red circle.']},
{id:'2027-01-01-mega',title:'The new mega zombie',date:'January 1, 2027',at:'2027-01-01T14:38Z',items:[
  'Mega zombies look new: horns, spikes, one huge arm and a glowing core in the chest.',
  'They roar first, then charge or leap at you and slam the ground. Get out of the red circle, or jump as they land.',
  'Each hit hurts more, but they have less health. Shoot the glowing core to bring them down fastest.']},
{id:'2027-01-01-moves',title:'New moves, new mess, new radio',date:'January 1, 2027',at:'2027-01-01T05:04Z',items:[
  'Teammates walk, run, sidestep and back up with real footsteps. They crouch on a bent knee, tuck their legs when they jump and sink when they land.',
  'New things lie around on every map: notes, newspapers, crushed cans, cups, bottles, snack bags and trash bags.',
  'The escape radio has a new model. Parts you find now show up on it.']},
{id:'2027-01-01-map',title:'A map for everyone',date:'December 31, 2026',at:'2027-01-01T04:53Z',items:[
  'In Zombies, everyone now carries a map: swap past your last gun. It shows your teammates, up or down, for 30 seconds of battery each round.',
  'The Student\'s map also shows the mystery box, power switch, perk machines, wall guns, ammo, upgrade bench and radio parts.',
  'The map screen and your weapons no longer flash over each other.']},
{id:'2027-01-01-ramp',title:'A gentler start',date:'December 31, 2026',at:'2027-01-01T04:55Z',items:[
  'Fewer zombies in the early rounds. Round 1 has 6 instead of 9, and it is back to full numbers by round 10.',
  'Big zombies show up far less often. Runners, crawlers and other special zombies take their place.',
  'Buying either courtyard door at school opens both sides into the hallways.']},
{id:'2026-12-31-directional-sound',title:'Hear what is behind you',date:'December 31, 2026',at:'2027-01-01T04:50Z',items:[
  'Sounds behind you are now muffled, so you can tell front from back.',
  'Zombie footsteps are louder and carry further.']},
{id:'2027-01-01-login',title:'Log in and benchmark',date:'December 31, 2026',at:'2027-01-01T04:17Z',items:[
  'The game now opens on a log in screen: your player name and code, or Play as guest. (Not on the claude.ai copy.)',
  'New in Settings, Visuals: Benchmark. It plays the same scene for about a minute, then shows how fast your device ran each part.']},
{id:'2027-01-01-drops',title:'Fewer big frame drops',date:'December 31, 2026',at:'2027-01-01T04:18Z',items:[
  'On a computer, Very High now stays Very High. Lowering it by itself in the middle of a round could freeze the game for a moment.',
  'The FPS counter now also shows which graphics card your browser is using.']},
{id:'2027-01-01-phones2',title:'New graphics choices',date:'December 31, 2026',at:'2027-01-01T04:12Z',items:[
  'New in Settings, Visuals: Anti-aliasing smooths jagged edges. It is off until you switch it on, and Very High always has it.',
  'Very High graphics and motion blur can now be switched on in Settings on phones too. If a phone can\'t keep up, Very High steps down to High by itself.',
  'Standing close to a wall no longer makes your gun sink into it.']},
{id:'2027-01-01-knock',title:'The Foreman hits harder',date:'December 31, 2026',at:'2027-01-01T04:08Z',items:[
  'A hit from the Foreman\'s pole now throws you flat on your back. You get a moment of safety to get clear.',
  'The Sniper Rifle drops a big zombie with one headshot. The Foreman is as tough as before.',
  'Buying a door now opens every door between those two areas.']},
{id:'2027-01-01-box',title:'The mystery box is back early',date:'December 31, 2026',at:'2027-01-01T01:51Z',items:[
  'The mystery box now shows up from round 3. It no longer needs the power.',
  'It sits behind a locked door until you have opened them all, so look for its purple beam.',
  'It now costs $1500 ($1200 from level 15), or $750 during a Box Sale.']},
{id:'2026-12-31-vending',title:'Perk vending machines',date:'December 31, 2026',at:'2027-01-01T01:44Z',items:[
  'Perks now come from vending machines, each in its own color with its own badge. They light up when the power is on.',
  'The ammo crate and the mystery box have new models.',
  'A glowing gun now floats out of the mystery box instead of a flat card.',
  'In the Warehouse, the ammo crate moved clear of the container.']},
{id:'2027-01-01-wallguns',title:'Guns on the wall',date:'January 1, 2027',at:'2027-01-01T01:36Z',items:[
  'Wall buys now show the real gun on the board.',
  'In the school, three boards moved off the windows.']},
{id:'2026-12-31-smoother-sound',title:'Smoother sound',date:'December 31, 2026',at:'2027-01-01T01:33Z',items:[
  'Less chance of sound breaking up on a busy computer.',
  'Music no longer skips when a frame is slow.']},
{id:'2027-01-01-spitsmoke',title:'Smoking spit',date:'January 1, 2027',at:'2027-01-01T01:28Z',items:[
  'Spitters now cough up a puff of green smoke when they fire, and their spit leaves smoke where it lands.']},
{id:'2026-12-31-nohitch',title:'Fewer sudden stutters',date:'December 31, 2026',at:'2027-01-01T01:27Z',items:[
  'Zombies, guns and effects are now made ready before the round starts, so the game no longer pauses the first time one shows up.',
  'Three corners where zombies could not reach you are closed.',
  'The headband looks right on the Afro.']},
{id:'2027-01-01-fpscorner',title:'Move the frame rate counter',date:'January 1, 2027',at:'2027-01-01T00:51Z',items:[
  'Put the frame rate counter in any corner: Settings, Visuals, Counter position.']},
{id:'2026-12-31-motionblur',title:'Motion blur and a better beard',date:'December 31, 2026',at:'2027-01-01T00:39Z',items:[
  'The view blurs a little when you turn fast. Your gun stays sharp.',
  'Settings, Visuals has a Motion blur slider, from 0% (off) to 100%. It works on High and Very High.',
  'The full beard is redone.']},
{id:'2027-01-01-fps',title:'Frame rate counter',date:'January 1, 2027',at:'2027-01-01T00:35Z',items:[
  'Turn on Frame rate counter under Settings, Visuals to see how smoothly the game runs and which graphics quality is in use.']},
{id:'2026-12-31-smoother',title:'Smoother on every map',date:'December 31, 2026',at:'2027-01-01T00:28Z',items:[
  'Same picture, less work for your computer, most of all at the School.',
  'PCs with two graphics chips are now asked to use the faster one.']},
{id:'2027-01-01-zombieblock',title:'Zombies stand their ground',date:'January 1, 2027',at:'2027-01-01T00:06Z',items:[
  'Walking into a zombie no longer shoves it around. It blocks you.',
  'Jump to get over crawlers.',
  'Boxed in? Keep pushing for a moment and you will squeeze through.']},
{id:'2026-12-31-hair',title:'New hairstyles and a gas mask',date:'December 31, 2026',at:'2027-01-01T00:02Z',items:[
  'Sixteen hairstyles redone, from crop to braids. Curls is now a short afro.',
  'New gas mask in the Gear tab. It takes your gear colour.',
  'Hair sits better under hats, helmets and hoods.']},
{id:'2026-12-31-dressroom',title:'Dressing room',date:'December 31, 2026',at:'2026-12-31T23:42Z',items:[
  'Customize character now uses the soda machine room from the main menu, on every map.']},
{id:'2026-12-31-seats',title:'New seats, tables and street lamps',date:'December 31, 2026',at:'2026-12-31T23:26Z',items:[
  'Real seats in the cinema and the school auditorium.',
  'New food court and canteen tables, drinks machines, clothes racks, shop dummies and street lamps.',
  'Fixed a spot in the food court where zombies could get stuck behind a barrel.']},
{id:'2026-12-31-phone-sound',title:'Sound on phones',date:'December 31, 2026',at:'2026-12-31T23:14Z',items:[
  'Sound now plays on iPhones even with silent mode on.',
  'Sound comes back after you lock your phone or switch apps.']},
{id:'2026-12-31-trees',title:'New trees, trucks and cars',date:'December 31, 2026',at:'2026-12-31T23:05Z',items:[
  'Leafy trees, palms, hedges and flower planters, plus a new mall fountain.',
  'New containers, trucks, dumpsters, parked cars and a forklift.',
  'New shop counters with tills and food. The popcorn stand is back upstairs in the cinema.']},
{id:'2026-12-31-furniture',title:'New furniture on the maps',date:'December 31, 2026',at:'2026-12-31T20:41Z',items:[
  'Lockers, school desks, teachers\' desks and bookshelves full of books at Mayhem High.',
  'New benches, bins and pallets at the mall.']},
{id:'2026-12-31-props',title:'New crates, barrels and shelves',date:'December 31, 2026',at:'2026-12-31T20:27Z',items:[
  'Crates, barrels, warehouse shelves and cardboard boxes are rebuilt with real planks, rims, beams and tape.',
  'They block bullets and explode just like before.']},
{id:'2026-12-31-hands',title:'Better grip on every gun',date:'December 31, 2026',at:'2026-12-31T20:12Z',items:[
  'Aiming the Shotgun or Double Barrel now shows a hand around the stock instead of a big black glove.',
  'You can see your front hand when aiming the Burst Rifle.',
  'Teammates close their front hand around the gun.']},
{id:'2026-12-31-guns',title:'New gun models',date:'December 31, 2026',at:'2026-12-31T19:32Z',items:[
  'Eleven guns are rebuilt in much more detail, shaped after real ones: working slides, bolts, cylinders, sights and stocks.',
  'You see them in your own hands and on your teammates. Damage, ammo and aiming are the same.',
  'On Very High they are drawn even sharper.']},
{id:'2026-12-31-textures',title:'Sharper textures for PC',date:'December 31, 2026',at:'2026-12-31T16:33Z',items:[
  'On Very High, floors, walls, signs, posters, zombies and teammates are drawn much sharper.',
  'Phones and the other graphics levels look and download the same as before.']},
{id:'2026-12-31-schoolcorners',title:'No more school safe spots',date:'December 31, 2026',at:'2026-12-31T16:26Z',items:[
  'The auditorium stage now reaches both walls, and two gaps under the stairs are closed.']},
{id:'2026-12-31-veryhigh',title:'Very High graphics for PC',date:'December 31, 2026',at:'2026-12-31T16:03Z',items:[
  'New Very High choice under Settings, Graphics quality, for strong PCs: a sharper picture with smoother lines.',
  'Lamps cast real shadows, and zombies and teammates keep their full detail far away.',
  'More sparks, rubble and blood, bullet holes that stay longer, and papers and rubble on the floors.',
  'If your PC cannot keep up, it steps down to High by itself.']},
{id:'2026-12-31-necks',title:'Cleaner characters',date:'December 31, 2026',at:'2026-12-31T15:44Z',items:[
  'Necks, jaws and ears look right from every side, on every character.',
  'Shirts have proper round necklines and collars, and long hair tucks into hoods.',
  'The round dark patches under players and zombies are gone.']},
{id:'2026-12-31-menushot',title:'A new main menu',date:'December 31, 2026',at:'2026-12-31T15:40Z',items:[
  'The main menu is now a quiet, gloomy shot: your survivor beside a soda machine under a failing light.']},
{id:'2026-12-31-wardrobe',title:'Dress your survivor',date:'December 31, 2026',at:'2026-12-31T14:58Z',items:[
  'Every Customize character option now works on the new characters: body, hair, face, clothes, gear and colours.',
  'Jackets and pants are separate clothes. Pick from 14 tops and 7 bottoms, and mix them any way you like.',
  'Your saved look is back, on the new character.']},
{id:'2026-12-31-shotfix',title:'Shooting fix and safer maps',date:'December 31, 2026',at:'2026-12-31T14:16Z',items:[
  'Fixed: shooting a zombie hurt you instead of the zombie.',
  'No more safe corners: zombies can now reach you in them, and over barrels.',
  'Fixed a hole in the floor of the Warehouse yard doorway.',
  'Thunder hounds flash again for players who join a match.',
  'Tidied the school lobby signs, Room 204 and a Warehouse deathmatch spawn.']},
{id:'2026-12-31-onlynew',title:'Only the new characters',date:'December 31, 2026',at:'2026-12-31T14:02Z',items:[
  'The old character and zombie models are gone, on the main menu and in every match.',
  'Pick the red or white jacket survivor for now. Hair, clothes and colours for the new characters are being made next, and your saved look is kept.']},
{id:'2026-12-31-newzombies',title:'New zombies and a bigger Foreman',date:'December 31, 2026',at:'2026-12-31T12:48Z',items:[
  'Every zombie has been rebuilt with new faces, hair, torn clothes and wounds.',
  'The Foreman is now a giant who swings his pole like a baseball bat. Stay out of reach!',
  'Teammates a few steps away are lighter to draw, so busy co-op rounds should run smoother.']},
{id:'2026-12-31-jumpshadow',title:'Shadows stay on the floor',date:'December 31, 2026',at:'2026-12-31T04:42Z',items:[
  'When a teammate jumps or a zombie dives, their shadow now stays on the ground below them.']},
{id:'2026-12-31-teamfixes',title:'Spectating, downed teammates and windows',date:'December 31, 2026',at:'2026-12-31T04:37Z',items:[
  'Bled out in co-op? Watch your teammates until the next round. Click or tap to switch.',
  'Downed players now lie on the ground and reach for help.',
  'Zombies step through windows. Only the runners still dive.',
  'The Foreman\u2019s pole now leaves you on 1 health in one hit.',
  'Fixed a floating tile in the gym and a see-through ceiling in the school restrooms.']},
{id:'2026-12-31-phonehud',title:'A clearer view on phones',date:'December 31, 2026',at:'2026-12-31T04:35Z',items:[
  'Messages, timers and the Foreman\u2019s health bar are smaller and no longer pile on top of each other.',
  'Your health bar moved to the top left, and the quest text takes less room.']},
{id:'2026-12-31-aimassist',title:'Controller aim assist',date:'December 31, 2026',at:'2026-12-31T04:27Z',items:[
  'With a controller, your aim slows on a zombie, follows it a little and nudges onto it when you aim.',
  'Turn it off or change how strong it is under Settings, Controls.']},
{id:'2026-12-31-heroes',title:'Two new characters',date:'December 31, 2026',at:'2026-12-31T04:11Z',items:[
  'Meet two brand new, more detailed characters, one male and one female. Find them in Customize character, under Start from.',
  'They hold every gun with real grips and a finger on the trigger, and guns are now the right size for them.',
  'Officer, Builder, Student and Athlete each get their own gear on them. Characters you made before are kept.']},
{id:'2026-12-31-mobile',title:'Better on phones',date:'December 31, 2026',at:'2026-12-31T03:59Z',items:[
  'With a controller, the left stick now works in every menu, and you can change sliders and lists with it.',
  'The phone screen no longer zooms or slides around, and buttons stay clear of the edges.',
  'Rounds go full screen where the browser allows it, and you can turn that off under Settings. On iPhone, add the game to your Home Screen instead.']},
{id:'2026-12-30-cleanlook',title:'A cleaner look',date:'December 30, 2026',at:'2026-12-30T20:14Z',items:[
  'Soft shadows under zombies, teammates, crates and barrels.',
  'Thinner outlines, and no more pencil strokes on walls and floors.']},
{id:'2026-12-30-welcome',title:'Welcome!',date:'December 30, 2026',at:'2026-12-30T19:23Z',items:[
  'The home screen greets you by name. On the GitHub version it also shows how many other players are online.',
  'Set your name under Player code, or in Customize character where there is no Player code button.']},
{id:'2026-12-30-leftmenu',title:'Clearer home screen',date:'December 30, 2026',at:'2026-12-30T19:16Z',items:[
  'Customize character is now a button with the other menu buttons, and the right side of the screen is clear.',
  'Every patch note now shows its time.']},
{id:'2026-12-30-classpick',title:'Pick your class with your character',date:'December 30, 2026',at:'2026-12-30T19:08Z',items:[
  'Class is now chosen in Customize character, and you can see its gear on your character.',
  'Each saved character remembers its own class.']},
{id:'2026-12-30-shortcode',title:'Pick your own code',date:'December 30, 2026',at:'2026-12-30T19:07Z',items:[
  'Choose a player code of 4 to 6 digits and log in with your name and code. Change your name under Player code.']},
{id:'2026-12-30-active',title:'Who\u2019s on?',date:'December 30, 2026',at:'2026-12-30T19:00Z',items:[
  'The home screen now shows how many players are active. This is on the GitHub version of the game.']},
{id:'2026-12-30-classlooks',title:'Dressed for the job',date:'December 30, 2026',at:'2026-12-30T18:55Z',items:[
  'Each class now has its own gear: the Officer wears a sling, the Student a backpack, the Builder a safety vest, and the Athlete a headband and wristbands.',
  'You can see the spare guns your teammates are carrying.']},
{id:'2026-12-30-code',title:'Take it with you',date:'December 30, 2026',at:'2026-12-30T18:55Z',items:[
  'Press Player code on the main menu to get a code that brings your name, level and characters to any device. It works on the GitHub version of the game.']},
{id:'2026-12-30-map',title:'The Student\u2019s map',date:'December 30, 2026',at:'2026-12-30T19:28Z',items:[
  'Students carry a map: press 3 or scroll past your guns. It shows the mystery box, the power switch and a radio part, with 30 seconds of battery each round.']},
{id:'2026-12-30-barrels',title:'Knife the barrels',date:'December 30, 2026',at:'2026-12-30T19:14Z',items:[
  'Knifing a red barrel now sets it off. Mind the blast: you are standing right next to it.']},
{id:'2026-12-30-reward',title:'A reward for escaping',date:'December 30, 2026',at:'2026-12-30T19:14Z',items:[
  'Hold out at the radio and one player picks a second class\u2019s bonuses and loses their own downside. In a team, you vote on who.']},
{id:'2026-12-30-classes',title:'Pick a class',date:'December 30, 2026',at:'2026-12-30T18:45Z',items:[
  'Officer, Student, Builder or Athlete on the main menu, each with its own strengths and one weakness.',
  'Officers carry three guns. Athletes jump twice as high, slide further and get a burst of speed from sprinting when it is ready.']},
{id:'2026-12-30-saved',title:'Keep your characters',date:'December 30, 2026',at:'2026-12-30T18:41Z',items:[
  'Save up to six characters under Customize character and switch between them.']},
{id:'2026-12-30-cracks',title:'Cracks, not blotches',date:'December 30, 2026',at:'2026-12-30T18:29Z',items:[
  'Explosions now crack the floor and nearby walls instead of leaving round patches.']},
{id:'2026-12-30-chase2',title:'Run!',date:'December 30, 2026',at:'2026-12-30T18:20Z',items:[
  'The home screen now shows your own character running from zombies on your last picked map.',
  'Your runner now moves much more smoothly, and the run no longer blinks dark when it starts over.']},
{id:'2026-12-30-grenade',title:'Grenade touch-up',date:'December 30, 2026',at:'2026-12-30T18:19Z',items:[
  'Grenades are smaller and a darker green.']},
{id:'2026-12-30-menus',title:'Tidier menus',date:'December 30, 2026',at:'2026-12-30T18:02Z',items:[
  'The pause menu is now one neat list.',
  'The character screen runs smoother.',
  'Patch notes show when each update arrived.']},
{id:'2026-12-30-touch5',title:'Simpler phone controls',date:'December 30, 2026',at:'2026-12-30T18:58Z',items:[
  'Tap the right side of the screen for one shot, drag to aim. Tap twice and hold to keep firing.',
  'Fewer buttons. Drag from any of them to look around. Hold jump to duck; a Monkey button shows when you have one.',
  'Tap the ammo box to swap guns, or hold it for the wheel. Stab with the knife button.',
  'Fixed the picture only filling part of the screen after turning your phone.']},
{id:'2026-12-30-gameplay',title:'Power up',date:'December 30, 2026',at:'2026-12-30T18:01Z',items:[
  'Headshots now have to actually hit the head.',
  'Switch automatic and burst guns to single fire with B, and your flashlight with Z (or Use on a phone when there is nothing else to use).',
  'Turning on the power costs $2500.',
  'The mystery box shows up once the power is on and moves every round.']},
{id:'2026-12-30-mouse',title:'Mouse stays put',date:'December 30, 2026',at:'2026-12-30T17:30Z',items:[
  'If the mouse cursor ever shows over the game, click once to grab it and aim normally again.']},
{id:'2026-12-30-phone',title:'Your buttons, your way',date:'December 30, 2026',at:'2026-12-30T15:44Z',items:[
  'Playing on a phone held sideways now fits the screen.',
  'Controller buttons can now be changed under Settings.']},
{id:'2026-12-30-outfits4',title:'Make it yours',date:'December 30, 2026',at:'2026-12-30T15:30Z',items:[
  'Radio quest: the radio needs power, the antenna is upstairs, the battery drains if you go down with it, and the circuit board is locked in a cage.',
  'Zombies attack the radio while you hold out. Win for a free self-revive, then escape or keep playing.',
  'An on-screen task now points you to the power switch.',
  'Brand new anime-style characters, from hairstyles to boots.',
  'No more flash of the old art while loading, and the map pictures show the new look.',
  'Chair and bench backs are solid now. Walk up onto low seats.',
  'Create your own from the main menu. Friends see it online, and saved characters carry over.',
  'Switching between man and woman changes the hair and clothes too. New: blouse, cropped jacket, skirt and leggings.',
  'Bug fixes, including zombies walking through walls or getting stuck.']},
{id:'2026-12-30-weapons',title:'New toys',date:'December 30, 2026',at:'2026-12-30T14:37Z',items:[
  'Monkey Bombs: throw one with T (D-pad down) and watch the zombies chase it.',
  'Two new wonder weapons in the mystery box: the Storm Coil and the Gale Cannon.',
  'Upgraded guns get new names, looks, sounds and powers.',
  'You can carry two guns in Zombies, so choose wisely.',
  'Buying a gun or opening the box takes two presses. No more accidents!']},
{id:'2026-12-30-survive',title:'Power and new dangers',date:'December 30, 2026',at:'2026-12-30T14:20Z',items:[
  'Find the power switch to light up the rooms and turn on perks and upgrades. It\'s in the Basement, Parking Garage or Boiler Room.',
  'Go down in co-op and you lose your perks.',
  'Zombies get nastier at rounds 5, 10 and 15.',
  'Bloaters now explode into poison gas. Shoot them early!',
  'Fresh looks for the zombies and dogs.']},
{id:'2026-12-29-world',title:'A bigger world',date:'December 29, 2026',at:'2026-12-30T03:31Z',items:[
  'New map: Mayhem High, with an escape through the roof.',
  'A hand-drawn art style, new sounds and music, and bigger explosions.',
  'New crawlers, sprinters and slow walkers. Zombies also climb after you now.']},
{id:'2026-12-29-combat',title:'Better combat',date:'December 29, 2026',at:'2026-12-30T03:10Z',items:[
  'Seven more guns, a knife, and new reload and sprint animations.',
  'Hold the grenade button to see where it will land.',
  'Hold X for the weapon wheel.']},
{id:'2026-12-29-play',title:'Play together',date:'December 29, 2026',at:'2026-12-30T02:38Z',items:[
  'Team deathmatch, match lobbies and easier menus for hosting and joining.',
  'When the host pauses, everyone pauses.',
  'Controller and touch controls.']}
];
