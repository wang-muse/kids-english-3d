/**
 * YOURCRAFT - Inventory Management
 * 36 slot player inventory with one slot per item, stacking up to 9999
 */

import { BLOCKS } from '../utils/config.js?v=44';

export const MAX_STACK = 9999;
export class Inventory {
  constructor() {
    this.slots = new Array(36).fill(null);
    this.initDefaultItems();
  }

  initDefaultItems() {
    // 采集模式开局空背包，靠挖方块收集
  }

  normalize() { if (!Array.isArray(this.slots)) this.slots = new Array(36).fill(null); while (this.slots.length < 36) this.slots.push(null); const totals = new Map(); const first = new Map(); this.slots.forEach((s, i) => { if (s && s.id && s.count > 0) { totals.set(s.id, (totals.get(s.id) || 0) + s.count); if (!first.has(s.id)) first.set(s.id, i); } }); this.slots = this.slots.map((s, i) => (s && s.id && s.count > 0 && first.get(s.id) === i) ? { id: s.id, count: Math.min(MAX_STACK, totals.get(s.id)) } : null); for (const [id, total] of totals) { let left = total - MAX_STACK; while (left > 0) { let idx = this.slots.findIndex(s => !s); if (idx < 0) { this.slots.push(null); idx = this.slots.length - 1; } const put = Math.min(MAX_STACK, left); this.slots[idx] = { id, count: put }; left -= put; } } return this.slots; } countItem(itemId) { this.normalize(); return this.slots.reduce((sum, s) => sum + (s && s.id === itemId ? s.count : 0), 0); } normalize() { if (!Array.isArray(this.slots)) this.slots = new Array(36).fill(null); while (this.slots.length < 36) this.slots.push(null); const totals = new Map(); const first = new Map(); this.slots.forEach((s, i) => { if (s && s.id && s.count > 0) { totals.set(s.id, (totals.get(s.id) || 0) + s.count); if (!first.has(s.id)) first.set(s.id, i); } }); this.slots = this.slots.map((s, i) => (s && s.id && s.count > 0 && first.get(s.id) === i) ? { id: s.id, count: Math.min(MAX_STACK, totals.get(s.id)) } : null); for (const [id, total] of totals) { let left = total - MAX_STACK; while (left > 0) { let idx = this.slots.findIndex(s => !s); if (idx < 0) { this.slots.push(null); idx = this.slots.length - 1; } const put = Math.min(MAX_STACK, left); this.slots[idx] = { id, count: put }; left -= put; } } return this.slots; } countItem(itemId) { this.normalize(); return this.slots.reduce((sum, s) => sum + (s && s.id === itemId ? s.count : 0), 0); } normalize() { if (!Array.isArray(this.slots)) this.slots = new Array(36).fill(null); while (this.slots.length < 36) this.slots.push(null); const totals = new Map(); const first = new Map(); this.slots.forEach((s, i) => { if (s && s.id && s.count > 0) { totals.set(s.id, (totals.get(s.id) || 0) + s.count); if (!first.has(s.id)) first.set(s.id, i); } }); this.slots = this.slots.map((s, i) => (s && s.id && s.count > 0 && first.get(s.id) === i) ? { id: s.id, count: Math.min(MAX_STACK, totals.get(s.id)) } : null); for (const [id, total] of totals) { let left = total - MAX_STACK; while (left > 0) { let idx = this.slots.findIndex(s => !s); if (idx < 0) { this.slots.push(null); idx = this.slots.length - 1; } const put = Math.min(MAX_STACK, left); this.slots[idx] = { id, count: put }; left -= put; } } return this.slots; } countItem(itemId) { this.normalize(); return this.slots.reduce((sum, s) => sum + (s && s.id === itemId ? s.count : 0), 0); } normalize() { if (!Array.isArray(this.slots)) this.slots = new Array(36).fill(null); while (this.slots.length < 36) this.slots.push(null); const totals = new Map(); const first = new Map(); this.slots.forEach((s, i) => { if (s && s.id && s.count > 0) { totals.set(s.id, (totals.get(s.id) || 0) + s.count); if (!first.has(s.id)) first.set(s.id, i); } }); this.slots = this.slots.map((s, i) => (s && s.id && s.count > 0 && first.get(s.id) === i) ? { id: s.id, count: Math.min(MAX_STACK, totals.get(s.id)) } : null); for (const [id, total] of totals) { let left = total - MAX_STACK; while (left > 0) { let idx = this.slots.findIndex(s => !s); if (idx < 0) { this.slots.push(null); idx = this.slots.length - 1; } const put = Math.min(MAX_STACK, left); this.slots[idx] = { id, count: put }; left -= put; } } return this.slots; } countItem(itemId) { this.normalize(); return this.slots.reduce((sum, s) => sum + (s && s.id === itemId ? s.count : 0), 0); } addItem(itemId, count = 1) { this.normalize(); this.normalize(); this.normalize(); this.normalize();
    if (!itemId) return 0;
    for (let i = 0; i < this.slots.length; i++) {
      const slot = this.slots[i];
      if (slot && slot.id === itemId && slot.count < MAX_STACK) {
        const addable = Math.min(count, MAX_STACK - slot.count);
        slot.count += addable;
        count -= addable;
        if (count <= 0) return 0;
      }
    }
    for (let i = 0; i < this.slots.length; i++) {
      if (!this.slots[i]) {
        const addable = Math.min(count, MAX_STACK);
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
