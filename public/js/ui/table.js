// 고궁의 3D 다과상을 간식 화면과 같은 방식으로 다룬다
import { FOOD } from './foods.js';
import { RUSH, twice } from './bites.js';

export class Table {
  constructor(stage) { this.stage = stage; this.f = null; this.k = null; this.n = { dasik: 7, tea: 4 }; this.busy = false; }
  get left() { return this.f ? this.n[this.f.table] : 0; }
  async serve(k) {
    const f = FOOD[k], d = this.stage.dagwa, open = !!this.f; this.f = f; this.k = k; if (open) { if (!this.n[f.table]) { this.n[f.table] = f.bites; d?.refill(f.table); } return true; }
    this.busy = true; this.n = { dasik: FOOD.dasik.bites, tea: FOOD.omija.bites }; const ok = await this.stage.tea(true); this.busy = false; return ok;
  }
  async eat(auto = false) {
    const f = this.f, d = this.stage.dagwa; if (d) d.beat = this.beat; if (!f) return false; const quick = auto ? this.next : twice(this); if (this.busy) { if (quick && !this.fast && d) { this.fast = true; d.rush = RUSH; } else { this.more = 1; this.next = quick; } return false; } if (!this.left) return false; this.more = 0; this.next = false; this.busy = true; this.fast = auto && quick; if (d) d.rush = this.fast ? RUSH : 1; const t = f.table, left = --this.n[t];
    const ok = t === 'tea' ? await d.sip(left / f.bites, (e) => (e === 'sip' ? this.onBite?.(f, left) : this.onSet?.())) : await d.bite((e) => (e === 'stab' ? 0 : e ? this.onNib?.(f) : this.onBite?.(f, left)));
    if (!ok && this.f === f) { this.n[t] = left; } this.busy = false; const q = this.fast; this.fast = false; if (d) d.rush = 1; if (this.more && ok && this.f === f && this.left) { this.more = 0; setTimeout(() => this.f === f && this.eat(true), q ? 80 : 900); } return ok;
  }
  async away() { if (!this.f) return; this.f = null; this.k = null; this.busy = false; await this.stage.tea(false); }
  hide() { this.f = null; this.k = null; this.busy = false; this.stage.dagwa?.hide(); }
}
