/**
 * YOURCRAFT - Inventory Management
 * 36 slot player inventory with stacking up to 64
 */

import { BLOCKS } from '../utils/config.js?v=35';

export class Inventory {
  constructor() {
    this.slots = new Array(36).fill(null);
    this.initDefaultItems();
  }

  initDefaultItems() {
    // 采集模式开局空背包，靠挖方块收集
  }

  addItem(itemId, count = 1) {
    if (!itemId) return 0;
    for (let i = 0; i < 36; i++) {
      const slot = this.slots[i];
      if (slot && slot.id === itemId && slot.count < 64) {
        const addable = Math.min(count, 64 - slot.count);
        slot.count += addable;
        count -= addable;
        if (count <= 0) return 0;
      }
    }
    for (let i = 0; i < 36; i++) {
      if (!this.slots[i]) {
        const addable = Math.min(count, 64);
        this.slots[i] = { id: itemId, count: addable };
        count -= addable;
        if (count <= 0) return 0;
      }
    }
    return count;
  }

  removeItem(slotIndex, count = 1) {
    const slot = this.slots[slotIndex];
    if (!slot) return false;
    slot.count -= count;
    if (slot.count <= 0) {
      this.slots[slotIndex] = null;
    }
    return true;
  }

  getSlot(slotIndex) {
    return this.slots[slotIndex] || null;
  }
}
