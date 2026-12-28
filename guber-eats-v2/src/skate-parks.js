/* The rooms you can skate, and where their doors are. Both are real places; the insides are invented. No rendering.
   Metres, middle of the room at 0,0. quarters: ramps along a wall (n = -z, s = +z, w = -x, e = +x), from..to along it. kickers rise toward `dir`.
   boxes can be ridden on and grinded along the top edges. rails: [x0, z0, x1, z1, height, name]. */

const box = (kind, x, z, w, d, h, name) => ({ kind, x, z, w, d, h, name });
export const PARKS = [
  {
    id: 'dude', name: 'Dude Locker', at: [352, -5847], word: 'DUDE', w: 40, d: 24, high: 7, start: [-16, 1.15, Math.PI / 2], look: { wall: '#8a93a3', floor: '#a39c90', trim: '#c8452f', light: '#ffe2b8' },
    enter: 'Their directions say you cannot get here from Hudson. You got here from Hudson.',
    quarters: [{ side: 'w', from: -9, to: 9 }, { side: 'e', from: -9, to: 9 }, { side: 'n', from: -7, to: 7 }],
    kickers: [{ x: -7.5, z: 1.15, dir: Math.PI / 2, w: 2.2, len: 3, h: 1 }, { x: 7.5, z: -1.15, dir: -Math.PI / 2, w: 2.2, len: 3, h: 1 }],
    boxes: [box('riser', 0, 0, 7, 4.5, 0.55, 'Drum Riser'), box('amps', -11, 7.6, 7, 1.1, 0.8, 'Amp Stack'), box('couch', 12, 7.4, 4.6, 1.5, 0.6, 'Practice Couch'), box('cases', 11, -6.4, 5, 1, 0.7, 'Road Cases')],
    rails: [[-14, -6.5, -6, -6.5, 0.75, 'PA Cable Run'], [-4, 5.2, 6, 5.2, 0.7, 'Load-In Rail']],
    letters: [[-12.5, 1, 4], [12.5, 1, -2.5], [0, 1.7, -2], [-10, 1.7, -6.5]], tape: [0, 3.1, -10.6],
    goals: { grind: 'Amp Stack', tape: 'the lost demo tape', low: ['Local opener', 6000], high: ['Headliner', 20000] },
    lines: ['Somebody is still tuning', 'The keypad code is still the same one', 'Four bands, one drum kit', 'The drummer will be here in five minutes'],
  },
  {
    id: 'half', name: 'Half Baked Brew', at: [-265, -1750], word: 'BREW', w: 34, d: 22, high: 5.5, start: [12.8, 1.2, -Math.PI / 2], look: { wall: '#b5644a', floor: '#b27a4c', trim: '#2f6b58', light: '#ffcf8f' },
    enter: 'Ten dollar cover. You said you were with the band.',
    quarters: [{ side: 'e', from: -8, to: 8 }, { side: 's', from: -15, to: -5 }, { side: 'n', from: 3, to: 13 }],
    kickers: [{ x: -3, z: -2.6, dir: Math.PI, w: 3, len: 2.6, h: 0.9 }, { x: 5.4, z: 1.2, dir: -Math.PI / 2, w: 3, len: 2.8, h: 0.9 }],
    boxes: [box('bar', -6, -7.6, 14, 1.2, 1.05, 'Long Bar'), box('stage', -13.8, 0, 5, 7, 0.5, 'Stage'), box('pinball', 11, 6.6, 4.8, 1.4, 0.9, 'Pinball Row'), box('table', 0.6, 1.2, 4.4, 1.1, 0.75, 'Communal Table'), box('kegs', 6, -4.6, 3.6, 1, 0.75, 'Keg Line')],
    rails: [[-9.5, 4.4, -1.5, 4.4, 0.65, 'Merch Table Rail'], [3, 6, 8, 6, 0.65, 'Coat Rack']],
    letters: [[-13.5, 1.5, 0], [0.6, 1.8, 1.2], [12.5, 1, 0], [-5.5, 1.6, 4.4]], tape: [-6, 2.2, -7.6],
    goals: { grind: 'Long Bar', tape: 'the secret recipe', low: ['Local opener', 6000], high: ['Headliner', 20000] },
    lines: ['Your tab is still open from last time', 'The pinball machine tilted by itself', 'The IPA has notes of IPA', 'Trivia night has been postponed'],
  },
];
