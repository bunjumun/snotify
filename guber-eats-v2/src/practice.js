/* The practice space is gone, so the band runs its songs in the van. Everybody aboard and the wheels turning: a song gets learned. A hard knock and they start that song over. No rendering.
   Song names, jokes and money are PLACEHOLDERS for the user to change. each is what one learned song adds at the door, in today's money. A saved drive keeps the songs, not the one they were in the middle of. */
export const REHEARSE = { time: 40, moving: 5, each: 12 };
export const SONGS = {
  1990: [
    { name: 'Sublet', line: 'It is one chord. The drummer wants to know which one' },
    { name: 'Eleven Dollar Door', line: 'The bassist learned it off a cassette that runs slow. So now it is a slow song' },
    { name: 'Security Deposit', line: 'The practice space cost forty dollars a month and had a couch. You will talk about that couch for years' }],
  2000: [
    { name: 'Friends Of The Band', line: 'Everybody sang the quiet part. There is no quiet part' },
    { name: 'Loft Living', line: 'It is about your old practice space. It is a loft now' },
    { name: 'Burned CD', line: 'It skips in the same place live. You worked on that' }],
  2010: [
    { name: 'Coming Soon', line: 'Named after the sign on your old practice space. So is the next one' },
    { name: 'Exposure', line: 'The one they pay you in' },
    { name: 'Mason Jar', line: 'The singer added a banjo part. Nobody in the van has a banjo' }],
  2020: [
    { name: 'By The Hour', line: 'Practice rooms rent by the hour now. The van is by the gallon' },
    { name: 'Two Drink Minimum', line: 'You have all played it. None of you have had the second drink' },
    { name: 'Thirty Seconds Long', line: 'It is for the phone. The bridge is in another video' }],
};
export const FLUBS = ['The drummer hit the brakes first', 'Everybody stopped except the guitarist', 'The snare is in the front seat now', 'That was not the bridge. You nearly hit the bridge'];
export class Practice {
  constructor(rng = Math.random, known = 0) { this.rng = rng; this.reset(); this.known = known; }
  reset() { this.known = 0; this.t = 0; }
  /** ready: is the whole band in the van? Returns {song, left} when they have learned one, or null. */
  update(dt, speed, decade, ready) {
    const song = (SONGS[decade] || [])[this.known]; if (!song || !ready || Math.abs(speed) < REHEARSE.moving) return null;
    this.t += dt; if (this.t < REHEARSE.time) return null; this.t = 0; this.known += 1; return { song, left: SONGS[decade].length - this.known };
  }
  /** A hard knock: the song they were on starts over. Returns a line when they had got somewhere with it. */
  knock() { const far = this.t > REHEARSE.time / 4; this.t = 0; return far ? FLUBS[Math.floor(this.rng() * FLUBS.length)] : null; }
  /** The gig: {n, money} for the songs they know. The next decade needs new ones. */
  play(wage) { const n = this.known; this.reset(); return { n, money: n * REHEARSE.each * wage }; }
}
