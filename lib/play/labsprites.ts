// Pixel sprites available to Game Lab games by name (reuses the Duel Arena art).
import { BAT, BOMB, CRYSTAL, DRAGON, GEM, GOLEM, MUSHROOM, NINJA, ONI, RUBY, SENSEI, SLIME, TREANT, WOLF } from "@/components/play/sprites";
import type { LabSprite } from "./labengine";

export const SPRITE_TABLE: Record<string, LabSprite> = {
  ninja: NINJA, slime: SLIME, wolf: WOLF, golem: GOLEM, oni: ONI, bat: BAT, treant: TREANT, mushroom: MUSHROOM,
  crystal: CRYSTAL, dragon: DRAGON, sensei: SENSEI, gem: GEM, ruby: RUBY, bomb: BOMB,
};
