import type { BrandDNA, CompiledBrandPackage, CompiledMark } from './types';
import { compileColorSystem } from './systems/color';
import { compileTypographySystem } from './systems/typography';
import { compileMotionSystem } from './systems/motion';
import { compileBrandAssets } from './systems/assets';

/**
 * Compile a complete, unified Brand Package from BrandDNA + chosen CompiledMark.
 * Every downstream artifact (Color/APCA, Typography, Motion, Assets, Guidelines, Code)
 * compiles deterministically from the exact same Brand DNA.
 */
export function compileBrandPackage(dna: BrandDNA, mark: CompiledMark): CompiledBrandPackage {
  const color = compileColorSystem(dna);
  const typography = compileTypographySystem(dna);
  const motion = compileMotionSystem(dna);
  const assets = compileBrandAssets(dna, mark, color, typography);

  return {
    dna,
    mark,
    color,
    typography,
    motion,
    assets,
    compiledAt: new Date().toISOString(),
  };
}
