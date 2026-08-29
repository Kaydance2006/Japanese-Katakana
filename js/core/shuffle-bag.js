// A "shuffle bag" of item ids that guarantees every item in the pool is served
// exactly once before any item repeats, and persists its position in
// localStorage so repeats are avoided across separate play sessions too.

function fisherYatesShuffle(array) {
  const arr = array.slice();
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

class ShuffleBag {
  constructor(storageKey, allIds) {
    this.storageKey = storageKey;
    this.allIds = allIds;
    const saved = Storage.getQueue(storageKey);
    if (saved && Array.isArray(saved.queue)) {
      this.queue = saved.queue.filter(id => allIds.includes(id));
      this.lastServed = saved.lastServed || null;
    } else {
      this.queue = [];
      this.lastServed = null;
    }
    this._topUp();
  }

  _topUp() {
    while (this.queue.length < this.allIds.length) {
      let fresh = fisherYatesShuffle(this.allIds);
      // Avoid an obvious back-to-back repeat at the boundary between cycles.
      if (fresh[0] === this.lastServed && fresh.length > 1) {
        [fresh[0], fresh[1]] = [fresh[1], fresh[0]];
      }
      this.queue = this.queue.concat(fresh);
    }
  }

  // Draw `count` unique-until-exhausted ids.
  draw(count) {
    const drawn = [];
    for (let i = 0; i < count; i++) {
      if (this.queue.length === 0) this._topUp();
      const id = this.queue.shift();
      drawn.push(id);
      this.lastServed = id;
      if (this.queue.length < this.allIds.length) this._topUp();
    }
    this._persist();
    return drawn;
  }

  _persist() {
    Storage.setQueue(this.storageKey, { queue: this.queue, lastServed: this.lastServed });
  }
}
