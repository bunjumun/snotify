/* The page with the box's four save slots, opened from the pause screen to save and from the title to load. */
import { summary } from './save.js';

const $ = (id) => document.getElementById(id), NAME = 'guber-eats-v2.name';

export class BoxPanel {
  /** saves: BoxSaves. onLoad(run): a saved run was picked. */
  constructor(saves, onLoad) {
    Object.assign(this, { saves, onLoad, run: null, sure: 0, busy: false }); this.name = $('boxName'); try { this.name.value = localStorage.getItem(NAME) || ''; } catch { /* no storage: type it each time */ }
    this.name.addEventListener('keydown', (e) => { if (e.code !== 'Escape') e.stopPropagation(); }); // typing a P must not unpause
    $('boxBack').addEventListener('click', () => this.close());
  }
  get open() { return 'box' in document.body.dataset; }
  /** run: what to save, or null to load. */
  async show(run = null) {
    this.run = run; this.sure = 0; document.body.dataset.box = run ? 'save' : 'load'; $('boxTitle').textContent = run ? 'Save to the radio box' : 'Load from the radio box'; $('boxWho').hidden = !run; $('boxSlots').replaceChildren();
    this.say('Asking the box'); this.busy = true; try { this.slots = await this.saves.list(); this.help(); this.draw(); } catch (e) { this.fail(e); } this.busy = false;
  }
  close() { delete document.body.dataset.box; }
  say(t) { $('boxNote').textContent = t; }
  help() { this.say(this.run ? 'Anyone on the box\'s network can load or replace these.' : this.slots.some((s) => s.run) ? 'This takes the place of the run on this device.' : 'Nothing saved here yet. Pause during a run to save it.'); }
  fail(e) { console.warn('Radio box', e); this.say(`That did not work: ${e.message}. Try again.`); }
  draw() {
    $('boxSlots').replaceChildren(...this.slots.map((s) => { const b = document.createElement('button'); b.type = 'button'; b.disabled = !this.run && !s.run; b.textContent = this.sure === s.slot ? `Replace ${s.name}'s run? Press again` : s.run ? `${s.slot}. ${s.name}: ${summary(s.run)}` : `${s.slot}. Empty`; b.addEventListener('click', () => this.pick(s)); return b; }));
  }
  async pick(s) {
    if (this.busy) return; if (!this.run) { this.close(); this.onLoad(s.run); return; } if (s.run && this.sure !== s.slot) { this.sure = s.slot; this.draw(); return; }
    this.busy = true; this.sure = 0; this.say('Saving'); try { localStorage.setItem(NAME, this.name.value); } catch { /* fine */ }
    try { const back = await this.saves.write(s.slot, this.name.value, this.run); this.slots = this.slots.map((o) => (o.slot === s.slot ? back : o)); this.say(`Saved in slot ${s.slot}. Load it from the title screen on any device on this network.`); } catch (e) { this.fail(e); } this.draw(); this.busy = false;
  }
}
