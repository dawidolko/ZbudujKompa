/* build3dEn: English texts of the 3D assembly page, with the same keys as the Polish file. */
import type { build3dPl } from './pl';

export const build3dEn: typeof build3dPl = {
  title: 'Build a PC in 3D',
  lead: 'See where every part goes, which way round it fits and how you can tell it is seated. Then put the whole computer together yourself.',
  metaExtra: 'Fifteen animated steps, a practice mode and an exploded view.',
  metaCta: ['Build it step by step.', 'Turn it, zoom in and check.'],
  titleHints: ['PC assembly step by step', 'PC assembly simulator'],

  modes: 'Mode',
  mode: { guide: 'Assemble', practice: 'Practise', free: 'Look around' },

  stage: {
    label: (step) => `3D scene: ${step}. What it shows is described in the text of the step.`,
    practiceLabel: '3D scene: parts and places to practise with. The lists below offer the same.',
    freeLabel: '3D scene: the finished computer. You can also pick parts from the list below.',
    loading: 'Loading the 3D scene…',
    fallbackTitle: 'Version without 3D',
    fallback:
      'Your browser did not start WebGL, so you see drawings instead of the scene. The steps, the texts and the practice mode work the same.',
    hintTouch: 'Swipe sideways to turn. Two fingers zoom.',
    hintMouse: 'Drag to turn. Ctrl and the mouse wheel zoom.',
  },

  view: {
    group: 'Camera',
    left: 'Turn left',
    right: 'Turn right',
    up: 'Look from higher up',
    down: 'Look from lower down',
    in: 'Zoom in',
    out: 'Zoom out',
    reset: 'Reset the view',
    full: 'Full screen',
    leaveFull: 'Leave full screen',
  },

  play: {
    back: 'Back',
    next: 'Next',
    play: 'Show the move',
    again: 'Show it again',
    pause: 'Pause',
    scrub: 'Movement of the part: drag to see it slowly',
    auto: 'Play everything',
    autoStop: 'Stop playing',
    restart: 'Start over',
    steps: 'Assembly steps',
    stepOf: (current, total) => `Step ${current} of ${total}`,
    jump: (index, title) => `Step ${index}: ${title}`,
    finished: 'That was the last step. Now try it yourself in practice mode.',
    toPractice: 'Go to practice',
  },

  facts: {
    where: 'Where',
    how: 'Which way round',
    done: 'How you know it is in',
    mistake: 'Common mistake',
    guide: 'Full description in the guide',
    sources: 'Source',
  },

  practice: {
    title: 'Put it together yourself',
    lead: 'Pick a part, then the place it goes into. The order counts too.',
    parts: '1. Part',
    places: '2. Place',
    pickPart: 'Pick a part first.',
    pickPlace: (part) => `${part}: choose its place in the list or in the scene.`,
    right: (part) => `Right. ${part}: in its place.`,
    wrongPlace: 'Not here',
    tooEarly: 'Not yet',
    correct: 'Right',
    placed: 'fitted',
    progress: (done, total) => `${done} of ${total} parts`,
    mistakes: (count) => `Mistakes: ${count}`,
    hint: 'Suggest the next part',
    hintText: (part) => `Now it is time for: ${part}.`,
    finishedTitle: 'Computer assembled',
    finished: (firstTry, total) =>
      `Right at the first try: ${firstTry} of ${total}. Before the real build, look again at the steps you got wrong.`,
    finishedClean: 'Everything right at the first try. You can pick up the screwdriver.',
    best: (best, total, runs) =>
      `Your best result: ${best} of ${total}. Finished runs: ${runs}. It is stored in this browser only.`,
    again: 'Start again',
  },

  free: {
    title: 'Look at the finished computer',
    lead: 'Turn it, zoom in and click the parts. Each has a short description and a link to its guide.',
    explode: 'Take it apart',
    collapse: 'Put it back together',
    parts: 'Parts',
    none: 'Pick a part from the list or click it in the scene.',
  },

  settings: {
    title: 'Scene settings',
    board: 'Board size',
    socket: 'Socket',
    sockets: {
      AM5: 'AM5 (AMD)',
      AM4: 'AM4 (AMD, pins)',
      LGA: 'LGA1700 / 1851 (Intel)',
    },
    socketShort: {
      AM5: 'AM5',
      AM4: 'AM4',
      LGA: 'Intel LGA',
    },
    cooling: 'Cooling',
    radiator: 'Radiator',
    air: 'Air, tower cooler',
    aio: 'AiO liquid',
    load: 'Load my build',
    loaded:
      'Loaded the board size, the socket, the cooling and the card length from the configurator.',
    nothing: 'There is no saved build on this device.',
    configurator: 'Open the configurator',
    note: 'The scene shows a typical tower case. The power supply shroud is cut away so that you can see inside. Your parts may look different, but the places and the order are the same.',
  },

  text: {
    title: 'All steps as text',
    lead: 'The same instructions to read or print: an ATX board and an air cooler.',
    show: 'Show in 3D',
  },
};
