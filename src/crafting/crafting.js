/**
 * YOURCRAFT - Crafting Evaluator
 * Evaluates 2x2 and 3x3 item grids against recipe matrices
 */

import { BLOCKS, ITEMS } from '../utils/config.js?v=28';

export const RECIPES = [
  { input: [[BLOCKS.OAK_LOG]], output: { id: BLOCKS.WOOD_PLANKS, count: 4 } },
  { input: [[BLOCKS.WOOD_PLANKS], [BLOCKS.WOOD_PLANKS]], output: { id: ITEMS.STICK, count: 4 } },
  { input: [[BLOCKS.WOOD_PLANKS, BLOCKS.WOOD_PLANKS], [BLOCKS.WOOD_PLANKS, BLOCKS.WOOD_PLANKS]], output: { id: BLOCKS.CRAFTING_TABLE, count: 1 } },
  { input: [[ITEMS.COAL], [BLOCKS.WOOD_PLANKS]], output: { id: BLOCKS.TORCH, count: 4 } },
  { input: [[BLOCKS.COBBLESTONE, BLOCKS.COBBLESTONE, BLOCKS.COBBLESTONE], [BLOCKS.COBBLESTONE, null, BLOCKS.COBBLESTONE], [BLOCKS.COBBLESTONE, BLOCKS.COBBLESTONE, BLOCKS.COBBLESTONE]], output: { id: BLOCKS.FURNACE, count: 1 } },
  { input: [[BLOCKS.WOOD_PLANKS, BLOCKS.WOOD_PLANKS, BLOCKS.WOOD_PLANKS], [null, ITEMS.STICK, null], [null, ITEMS.STICK, null]], output: { id: ITEMS.WOOD_PICKAXE, count: 1 } },
  { input: [[BLOCKS.COBBLESTONE, BLOCKS.COBBLESTONE, BLOCKS.COBBLESTONE], [null, ITEMS.STICK, null], [null, ITEMS.STICK, null]], output: { id: ITEMS.STONE_PICKAXE, count: 1 } },
  { input: [[ITEMS.IRON_INGOT, ITEMS.IRON_INGOT, ITEMS.IRON_INGOT], [null, ITEMS.STICK, null], [null, ITEMS.STICK, null]], output: { id: ITEMS.IRON_PICKAXE, count: 1 } },
  { input: [[ITEMS.GOLD_INGOT, ITEMS.GOLD_INGOT, ITEMS.GOLD_INGOT], [null, ITEMS.STICK, null], [null, ITEMS.STICK, null]], output: { id: ITEMS.GOLD_PICKAXE, count: 1 } },
  { input: [[ITEMS.DIAMOND, ITEMS.DIAMOND, ITEMS.DIAMOND], [null, ITEMS.STICK, null], [null, ITEMS.STICK, null]], output: { id: ITEMS.DIAMOND_PICKAXE, count: 1 } },
  { input: [[BLOCKS.COBBLESTONE, BLOCKS.COBBLESTONE], [BLOCKS.COBBLESTONE, ITEMS.STICK], [null, ITEMS.STICK]], output: { id: ITEMS.STONE_AXE, count: 1 } },
  { input: [[ITEMS.IRON_INGOT, ITEMS.IRON_INGOT], [ITEMS.IRON_INGOT, ITEMS.STICK], [null, ITEMS.STICK]], output: { id: ITEMS.IRON_AXE, count: 1 } },
];

export class CraftingSystem {
  static checkRecipe(grid) {
    for (const recipe of RECIPES) {
      if (this.matchesRecipe(grid, recipe.input)) {
        return recipe.output;
      }
    }
    return null;
  }

  static matchesRecipe(grid, recipeInput) {
    const gridRows = grid.length;
    const gridCols = grid[0].length;
    const recipeRows = recipeInput.length;
    const recipeCols = recipeInput[0].length;

    if (recipeRows > gridRows || recipeCols > gridCols) return false;

    let minR = gridRows, maxR = -1, minC = gridCols, maxC = -1;
    for (let r = 0; r < gridRows; r++) {
      for (let c = 0; c < gridCols; c++) {
        if (grid[r][c] !== null) {
          if (r < minR) minR = r;
          if (r > maxR) maxR = r;
          if (c < minC) minC = c;
          if (c > maxC) maxC = c;
        }
      }
    }

    if (maxR === -1) return false;

    if ((maxR - minR + 1) !== recipeRows || (maxC - minC + 1) !== recipeCols) return false;

    for (let r = 0; r < recipeRows; r++) {
      for (let c = 0; c < recipeCols; c++) {
        const gridVal = grid[minR + r][minC + c];
        const recipeVal = recipeInput[r][c];
        if (recipeVal === null && gridVal !== null) return false;
        if (recipeVal !== null && gridVal !== recipeVal) return false;
      }
    }

    return true;
  }
}
