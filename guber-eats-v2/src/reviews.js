/* The write-up, some deliveries after the gig: what somebody printed about the show. No rendering.
   The outlets are kinds of outlet, never real ones, and nobody real is quoted. PLACEHOLDERS for the user to change.
   good: 20 people or more. fine: 6 or more. empty: fewer. */
export const WAIT = 75; /* seconds after the gig */
export const REVIEWS = {
  1990: { from: 'The weekly wrote you up', good: '“They have a sound.” You cut it out. The back of it is a mattress ad', fine: 'They ran a photo. It is of the bass player’s elbow', empty: 'They listed the show, one week late' },
  2000: { from: 'A blog wrote you up', good: 'Four stars out of a number they did not give. One comment, and it is your mom', fine: 'They liked your first demo better. You do not have a first demo', empty: 'The review says it was intimate' },
  2010: { from: 'Somebody posted about you', good: 'Three hundred likes. You asked the landlord if he takes those', fine: 'They tagged a different band. That band said thanks', empty: 'It is a photo of a drink. You are the blur' },
  2020: { from: 'You are in a video', good: 'Forty thousand views. It is nine seconds long and the drummer falls off the stool', fine: 'The app put another song over yours', empty: 'The summary says a local duo. There are four of you' },
};
export class Reviews {
  constructor() { this.left = 0; this.next = null; }
  /** The gig is over: people is how many came. */
  file(decade, people) { const r = REVIEWS[decade]; if (!r) return; this.next = { title: r.from, line: people >= 20 ? r.good : people >= 6 ? r.fine : r.empty, good: people >= 20 }; this.left = WAIT; }
  /** Returns the write-up when it comes out, or null. */
  update(dt) { if (!this.next) return null; this.left -= dt; if (this.left > 0) return null; const out = this.next; this.next = null; return out; }
}
