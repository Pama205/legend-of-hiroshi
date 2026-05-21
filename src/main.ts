import Phaser from 'phaser';
import { GAME_CONFIG } from '@config/game.config';

// Base scenes
import { BootScene } from '@scenes/base/BootScene';
import { PreloadScene } from '@scenes/base/PreloadScene';
import { MainMenuScene } from '@scenes/base/MainMenuScene';
import { HUDScene } from '@scenes/base/HUDScene';

// Level scenes
import { VillageScene } from '@scenes/levels/VillageScene';

// Cinematic scenes
import { CinematicScene } from '@scenes/cinematic/CinematicScene';
import { ReencuentroScene } from '@scenes/cinematic/ReencuentroScene';

// ─────────────────────────────────────────────
// Legend of Hiroshi — entry point
// All remaining level scenes are stubs and will
// be added here as they are implemented.
// ─────────────────────────────────────────────

const config: Phaser.Types.Core.GameConfig = {
  ...GAME_CONFIG,
  type: Phaser.AUTO,
  parent: 'game-container',
  scene: [
    BootScene,
    PreloadScene,
    MainMenuScene,
    HUDScene,
    // Levels
    VillageScene,
    // Cinematics
    CinematicScene,
    ReencuentroScene,
  ],
};

new Phaser.Game(config);
