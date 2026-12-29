/** The seven stages of the house drawing. `weeks` is [first, last]; stage 0 is before work starts. */
export type Stage = {
  id: string;
  short: string;
  title: string;
  weeks: [number, number] | null;
  body: string[];
  decide: string;
  living: string;
};

export const stages: Stage[] = [
  {
    id: 'as-it-stands',
    short: 'Now',
    title: 'The house as it stands',
    weeks: null,
    body: [
      'A two-storey Victorian terrace, cut from street to garden. The kitchen is in a lean-to with single-skin walls and a slate roof you can hear the rain on.',
      'Your neighbour needs written notice of the party wall work between two months and a year before it starts. They have 14 days to agree in writing. Silence starts a dispute; it does not mean yes.',
    ],
    decide:
      'How far out to go. For a terraced house, permitted development normally stops 3 m beyond the original rear wall. Go further and the council has to be involved.',
    living: 'Normal life. Start emptying the kitchen cupboards.',
  },
  {
    id: 'strip-out',
    short: 'Strip out',
    title: 'The lean-to comes down',
    weeks: [1, 1],
    body: [
      'On a mid-terrace the rubble usually leaves through the hallway, so floors are boarded and doors are sheeted first. A stud wall with polythene closes off the back room.',
      'A skip on the road needs a permit from the council. A skip on your own land does not.',
    ],
    decide:
      'Where the temporary kitchen goes. A fridge, a kettle and a microwave in the front room will do, as long as there is a sink somewhere you can bear to wash up in.',
    living: 'You can stay. Expect dust, however good the sheeting is.',
  },
  {
    id: 'foundations',
    short: 'Foundations',
    title: 'Down before up',
    weeks: [2, 3],
    body: [
      'The trench goes down until the ground will carry the wall. In London clay with a big tree nearby, that can be a lot deeper than the drawing says.',
      'Building control looks into the open trench before any concrete is poured. Once it passes, the trench is filled and the slab goes in.',
    ],
    decide:
      'Nothing, if the drain is where everyone thought. If it is not, you will be asked to approve the cost of moving or protecting it. Within 3 m of a public sewer, Thames Water has to agree before work starts.',
    living: 'You can stay. The back door is out of use from here on.',
  },
  {
    id: 'walls-and-steel',
    short: 'Steel',
    title: 'The wall gives way to a beam',
    weeks: [4, 6],
    body: [
      'Blockwork goes up on the new footings. Short beams called needles are pushed through the old rear wall, and props under them take the weight of everything above.',
      'Then the wall below comes out and the steel goes in. The gap above it is packed tight before any prop is touched.',
    ],
    decide:
      'The width of the opening, and you will have settled that weeks ago. Steel is cut to size, so changing your mind now means buying it twice.',
    living: 'The loudest fortnight of the job. Be out in the daytime when the wall is cut.',
  },
  {
    id: 'roof-and-glazing',
    short: 'Roof',
    title: 'Roof on, rain out',
    weeks: [7, 8],
    body: [
      'Joists, deck, insulation, waterproofing, then the rooflight and the doors. Once the shell is watertight, the weather stops setting the programme.',
      'The opening is boarded up if the doors are late. They are often the longest order on the job.',
    ],
    decide:
      'Doors and rooflight, but not this week. Order them while the foundations are going in, or the job will sit and wait for glass.',
    living: 'You can stay. It gets quieter and a good deal warmer.',
  },
  {
    id: 'first-fix',
    short: 'First fix',
    title: 'Pipes and cables, while the walls are open',
    weeks: [9, 10],
    body: [
      'First fix is everything that will be buried: water, waste, cables, extractor duct, and the underfloor heating pipe before the screed covers it.',
      'It is also the last cheap moment to add a socket. After plaster, the same socket means cutting a finished wall.',
    ],
    decide:
      'Every socket, switch and tap. Walk the room with the electrician and mark them on the wall in pencil.',
    living: 'You can stay. Water and power will be off for part of some days, with warning.',
  },
  {
    id: 'finish',
    short: 'Finish',
    title: 'Plaster, kitchen, snagging',
    weeks: [11, 14],
    body: [
      'Plaster and screed have to dry before paint and flooring go on, and nobody can hurry that by much. Then second fix, kitchen, decoration.',
      'Snagging is a slow walk round the room with a list: the door that catches, the missed bit of paint, the tap that wobbles.',
    ],
    decide:
      'When to release the last payment. Wait until the snags are done and you are holding the building control completion certificate.',
    living: 'You get a kitchen back, and the front room stops smelling of toast.',
  },
];

export const totalWeeks = 14;
export const weeksLabel = (s: Stage) =>
  !s.weeks ? 'Before week 1' : s.weeks[0] === s.weeks[1] ? `Week ${s.weeks[0]}` : `Weeks ${s.weeks[0]} to ${s.weeks[1]}`;
