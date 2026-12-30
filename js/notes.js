/* notes.js: what the Patch notes window on the main menu shows, newest update first.
   To add one, put a new block at the top: id (any new text; it lights the New tag), title, date, and short lines a player understands. */
const NOTES=[
{id:'2026-12-30-arsenal',title:'Monkey Bombs and wonder weapons',date:'December 30, 2026',items:[
  'Monkey Bombs from the mystery box: throw one with T (D-pad down) and zombies chase it until it blows up.',
  'Two new mystery box guns: the Storm Coil chains lightning, the Gale Cannon blasts crowds away.',
  'Upgraded guns get a new name, new colors and their own effect.',
  'In Zombies you now carry two guns. A third one replaces the gun in your hand.']},
{id:'2026-12-30-powerlights',title:'Power brings the lights back',date:'December 30, 2026',items:[
  'Indoor lamps are out until someone throws the power switch, so you need your flashlight.',
  'Once the power is on, the lamps flicker to life and the rooms stay dimly lit.']},
{id:'2026-12-30-power',title:'Turn on the power',date:'December 30, 2026',items:[
  'Perk machines and the upgrade bench stay off until you find the power switch.',
  'The switch is in the Basement (Warehouse), the Parking Garage (Mall) and the Boiler Room (School).',
  'In co-op, going down costs you your perks.']},
{id:'2026-12-30-boomer',title:'Boomers',date:'December 30, 2026',items:[
  'Bloaters now swell and blow up when they get close, and leave poison gas behind. Shoot them early to avoid the gas.']},
{id:'2026-12-30-newzombies',title:'New zombies and dogs',date:'December 30, 2026',items:[
  'Fifteen new zombie looks in a sharper anime style, from punks and guards to a huge mega and a bony crawler.',
  'The dogs are redrawn too: spiky manes, torn sides, and legs that bend as they run.']},
{id:'2026-12-30-stages',title:'Zombies change as you go',date:'December 30, 2026',items:[
  'Four stages: rounds 1-4, 5-9, 10-14 and 15 on. A banner tells you when a new one starts.',
  'Early zombies are slow and stumble when shot. Later they lunge, shrug off body shots, and come in weaving packs.',
  'Watch for a few stronger ones the round before each change.']},
{id:'2026-12-30-character',title:'Make your own character',date:'December 30, 2026',items:[
  'Customize character on the main menu: gender, build, height, skin, 20 hairstyles, faces, clothes, hats and gear.',
  'Teammates see your character online, and your own hands and sleeves match it.']},
{id:'2026-12-30-survivors',title:'New teammate looks',date:'December 30, 2026',items:[
  'Your teammates are now an officer, a builder, a student and an athlete, drawn in the game\'s anime style.']},
{id:'2026-12-30-fixes',title:'Bug fixes',date:'December 30, 2026',items:[
  'Zombies no longer get stuck behind see-through racks and rails.',
  'School: zombies no longer get stuck at the empty pool, which has wider steps and handrails now.',
  'A zombie that falls out of the map comes back at a window, so rounds can finish.',
  'Level rewards now show up when you start a game from the menu.',
  'Controller: B goes back in menus.']},
{id:'2026-12-29-lobby',title:'Match lobby',date:'December 29, 2026',items:[
  'Online matches now wait in a lobby. The host starts once at least two players are in.']},
{id:'2026-12-29-school',title:'New map: Mayhem High',date:'December 29, 2026',items:[
  'A high school on three levels, the biggest map so far. Pick it on the map screen in any mode.',
  'Classrooms, labs, a library, a cafeteria, an auditorium and a two-floor gym around an open courtyard.',
  'The pool is empty, and a hole in its deep end leads to the basement.',
  'To escape, fix the radio in the front offices and get to the roof.']},
{id:'2026-12-29-menus',title:'New online menus',date:'December 29, 2026',items:[
  'Host a match is now one button: pick the game mode, then the map.',
  'Join a match opens a list of open servers with a Refresh button.']},
{id:'2026-12-29-kinds',title:'Three new zombies',date:'December 29, 2026',items:[
  'Slow walkers: they never hurry, but take more hits. From round 1.',
  'Crawlers: they drag themselves along the floor and over window sills, so aim low. They cannot climb crates. From round 3.',
  'Sprinters: fast from the first step. From round 5.']},
{id:'2026-12-30-steady',title:'Steadier outlines',date:'December 30, 2026',items:[
  'The ink outlines no longer wiggle, so zombies are easier to read while things move.']},
{id:'2026-12-29-players',title:'Who is connected',date:'December 29, 2026',items:[
  'The Open matches box now says how many players are connected, to help track down matches that do not show up.']},
{id:'2026-12-29-sprint',title:'Sprinting with style',date:'December 29, 2026',items:[
  'Every weapon now drops low and tucks in close when you sprint, each in its own way.',
  'Shooting still works right away: the gun snaps back up the moment you fire.']},
{id:'2026-12-29-knife',title:'Knife',date:'December 29, 2026',items:[
  'Melee is now a knife: your left hand stabs, the blade sticks in the target, then you pull it back out.',
  'You step in close as you stab, and it hits the one target in front of you.',
  'Teammates see you stab too.']},
{id:'2026-12-29-hostpause',title:'Pausing together',date:'December 29, 2026',items:[
  'Online: when the host pauses, the match pauses for everyone and carries on when the host resumes.']},
{id:'2026-12-29l',title:'No shells in zombie windows',date:'December 29, 2026',items:[
  'Grenade launcher shells now explode at the windows zombies climb through instead of flying in.']},
{id:'2026-12-29k',title:'Zapper blast',date:'December 29, 2026',items:[
  'Zapper shots go off with a deeper, heavier blast.']},
{id:'2026-12-29-hands',title:'Hands that fit',date:'December 29, 2026',items:[
  'Your hands now wrap around the real shape of every gun, with a finger on the trigger, and no longer pass through it.',
  'Reloading looks cleaner too: hands grip each magazine, shell, slide and bolt.']},
{id:'2026-12-29j',title:'Big zombies at the window',date:'December 29, 2026',items:[
  'Mega zombies and bloaters grab both sides of the window, duck and pull themselves through one leg at a time.',
  'Mayhem Mall: you can walk under the escalator. Zombies can follow you there.',
  'Mayhem Mall: the cinema seats face the screen.',
  'Mayhem Mall: nothing covers the ways down to the parking garage any more.']},
{id:'2026-12-29i',title:'No grenades in zombie windows',date:'December 29, 2026',items:[
  'Grenades now bounce off the windows zombies climb through, even when the boards are gone. The path shows the bounce.']},
{id:'2026-12-29h',title:'Zapper and barriers',date:'December 29, 2026',items:[
  'Zapper shots explode and kill any zombie they hit directly, big ones included. They stop at the first one they hit. The boss takes heavy damage instead.',
  'You can\'t shoot while nailing a board. Boards go up one at a time: hold the button to keep going, let go to get your gun back.']},
{id:'2026-12-29g',title:'Grenades and online play',date:'December 29, 2026',items:[
  'Hold the grenade button to see where the grenade will fly, bounce and explode. Let go to throw.',
  'Buying ammo for any gun also fills your grenades.',
  'The menu now tells you when you are not connected to multiplayer and what to do about it.',
  'If you lose the connection during a match, you return to the menu.']},
{id:'2026-12-29f',title:'Guns in your hands',date:'December 29, 2026',items:[
  'Every gun has its own reload, muzzle flash and kick.',
  'Guns are put away and drawn when you switch.',
  'Damage fits each gun better: rifles hit harder than pistols, and SMGs trade power for speed.',
  'Zombies get tougher in later rounds, and mega zombies take more shots.']},
{id:'2026-12-29e',title:'Nowhere is safe',date:'December 29, 2026',items:[
  'Zombies climb crates, tables and shelves to reach you, each type in its own way.',
  'A health bar appears when you are hurt and leaves once you have healed.',
  'New setting: FOV scale when aiming, under Settings, Visuals.']},
{id:'2026-12-29d',title:'A hand-drawn world',date:'December 29, 2026',items:[
  'New ink and paper art style for both maps, the zombies and all menus.',
  'New zombie models that move more loosely.',
  'Bigger, better explosions.',
  'The game draws much less at once, so it should run smoother.']},
{id:'2026-12-29c',title:'Sound overhaul',date:'December 29, 2026',items:[
  'New gun, zombie and footstep sounds, and new music that follows the action.',
  'Walls and floors now muffle sounds behind them.',
  'You hammer the boards back up when you repair a window.']},
{id:'2026-12-29b',title:'More guns, more ways to play',date:'December 29, 2026',items:[
  'Seven more guns: Magnum, LMG, Zapper, Burst Rifle, Sniper Rifle, Double Barrel and Grenade Launcher.',
  'Your guns now show beside the ammo count. Hold X for the weapon wheel, or tap it for your last gun.',
  'Team deathmatch: two teams, first to 30 kills.',
  'Find three radio parts, fix the radio and hold out to escape.',
  'New main menu and map screen, plus controller and touch controls.']}
];
