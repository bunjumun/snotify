/* What you deliver with (the user's list, 2026-12-27). Each ride changes how it drives and how it pays. No rendering. */

/** drive: changes to Config.car. ends: where along the body, in metres, it can touch things. ram: how hard it shoves cars, and how little it minds. leap: the dash is a jump of this speed.
    fare, tips, clock: multipliers on the fare, on stunts and on the time you get. spill: share of the tip lost in a hard crash. fee: rental, at today's prices, per delivery and per minute.
    cam: distance and height of the camera. */
const PLAIN = { drive: {}, fare: 1, tips: 1, clock: 1, spill: 0.25, fee: null, cam: null };
export const RIDES = [
  { id: 'van', name: 'Lakehorse van', note: 'The band van. Knows every loading dock in town.' },
  { id: 'scooter', name: 'Bird scooter', note: 'Fits anywhere, tips better, spills everything. They charge you by the minute.', drive: { maxSpeed: 29, accel: 34, brake: 50, boostMax: 40, boostImpulse: 9, reverseMax: 5, steer: 3.1, radius: 0.6, ram: 0.35 }, tips: 1.5, spill: 0.6, clock: 1.2, fee: { unlock: 1, minute: 0.39 }, cam: { dist: 7.6, height: 3 } },
  { id: 'pedal', name: 'Pedal bar', note: 'Slow, loud and in everyone\'s way. The bachelorettes tip double.', drive: { maxSpeed: 19, accel: 13, brake: 30, boostMax: 28, boostImpulse: 7, reverseMax: 5, steer: 2, radius: 1.2, ends: [-1.4, 1.4], ram: 1.3 }, tips: 2.2, clock: 1.7, cam: { dist: 11.5, height: 4.8 } },
  { id: 'bus', name: 'COTA bus', note: 'Traffic moves for you. Better fares, and nobody tips a bus.', drive: { maxSpeed: 33, accel: 17, brake: 34, boostMax: 46, boostImpulse: 10, reverseMax: 8, steer: 2, radius: 1.35, ends: [-2.8, 0, 2.8], ram: 3 }, fare: 1.25, tips: 0.6, spill: 0.08, clock: 1.3, cam: { dist: 14, height: 5.6 } },
  { id: 'horse', name: 'Horse', note: 'The dash is a jump. It clears a car. Nobody asks who is driving.', drive: { maxSpeed: 31, accel: 26, boostMax: 38, boostImpulse: 5, reverseMax: 4, steer: 2.9, radius: 0.8, ends: [-0.5, 0.5], ram: 0.5, leap: 9.8 }, tips: 1.4, clock: 1.2, cam: { dist: 9, height: 3.6 } },
].map((r) => ({ ...PLAIN, ...r }));
export const rideOf = (id) => RIDES.find((r) => r.id === id) || RIDES[0];
/** Rental for an order that took this many seconds. */
export const feeFor = (ride, seconds) => (ride.fee ? ride.fee.unlock + ride.fee.minute * seconds / 60 : 0);
