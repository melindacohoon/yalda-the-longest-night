import Phaser from 'phaser';
import TitleScene from './TitleScene.js';
import OpeningCutscene from './OpeningCutscene.js';
import DialogueScene from './DialogueScene.js';
import ClosingCutscene from './ClosingCutscene.js';
import { playMusic } from './MusicManager.js';
import './style.css';
import { initializePauseMenu, enablePause } from './PauseMenu.js';
import { createLoadingScreen } from './LoadingScreen.js';

import {
  mobileInput,
  initializeMobileControls,
  showMobileControls,
  consumeMobileJump,
  isTouchDevice
} from './MobileControls.js';

import persianHouse from './House/Snowy Persian House Facade-1.png';
import pomegranateTree from './House/Snowy Pomegranate Tree Illustration-2.png';
import snowyGround from './House/Snowy Stone Platform Tile.png';
import glowingLantern from './assets/Collectibles/glowing_lantern.png';
import grandmaIdle from './assets/Characters/MamanBozorg/maman_bozorg_idle_00.png';
import grandmaRocking from './assets/level2grandma/maman_bozorg_rocking_chair.png';
import treasureChest from './assets/level2grandma/Persian Winter Treasure Chest.png';
import goldenStar from './assets/Collectibles/golden_star.png';

import Level2 from './Level2.js';
import Level3 from './Level3.js';

// =====================================
// YALDA: THE LONGEST NIGHT
// LEVEL 1 - 50 LANTERN PLATFORMER
// =====================================

// WINTER BACKGROUND ASSETS

const winterLayers = import.meta.glob(
  './backgrounds/WinterValley_Parallax/full_colour/384x216/night/*.png',
  { eager: true, query: '?url', import: 'default' }
);

// Matching time-of-day textures, using the same resolution as night.
const daylightLayers = import.meta.glob(
  './backgrounds/WinterValley_Parallax/full_colour/384x216/{dusk,dawn,day}/*.png',
  { eager: true, query: '?url', import: 'default' }
);
const LIGHT_PHASES = ['dusk', 'dawn', 'day'];

// AURORA ANIMATION

const auroraFrames = import.meta.glob(
  './backgrounds/WinterValley_Parallax/full_colour/384x216/night/aurora_a/*.png',
  { eager: true, query: '?url', import: 'default' }
);

// ZAHRA ANIMATION FRAMES

const walkFrames = import.meta.glob(
  './assets/Characters/walk/*.png',
  { eager: true, query: '?url', import: 'default' }
);

const idleFrames = import.meta.glob(
  './assets/Characters/idle/*.png',
  { eager: true, query: '?url', import: 'default' }
);

const jumpFrames = import.meta.glob(
  './assets/Characters/jump/*.png',
  { eager: true, query: '?url', import: 'default' }
);

// AMIR ANIMATION FRAMES
const amirWalkFrames = import.meta.glob(
  './assets/Characters/Amir/amir_walk_*.png',
  { eager: true, query: '?url', import: 'default' }
);

const amirRunFrames = import.meta.glob(
  './assets/Characters/Amir/amir_run_*.png',
  { eager: true, query: '?url', import: 'default' }
);

const amirJumpFrames = import.meta.glob(
  './assets/Characters/Amir/amir_jump_*.png',
  { eager: true, query: '?url', import: 'default' }
);

// SNOW PLATFORM ASSETS

const platformAssets = import.meta.glob(
  './assets/Platforms/*.png',
  { eager: true, query: '?url', import: 'default' }
);

// =====================================
// GAME SETTINGS
// =====================================

const GAME_WIDTH = 800;
const GAME_HEIGHT = 600;

const WORLD_END = 16000;
const PLAYER_SCREEN_X = 260;

const REQUIRED_LANTERNS = 20;
const REQUIRED_STARS = 20;

const TOTAL_LANTERNS = 25;
const TOTAL_STARS = 25;
const TOTAL_COLLECTIBLES = 50;

// =====================================
// PLATFORM ASSETS
// =====================================

// Medium and large snowy platforms only.
// Small platforms and bridge are excluded.

const PLATFORM_FILES = {
  medium: 'yalda_medium_snow_platform_192x64.png',
  large: 'yalda_large_snow_platform_256x80.png'
};

// =====================================
// PLATFORM LAYOUT
// =====================================

// Smaller top = higher platform.
// Larger top = lower platform.
//
// Platforms are one-way:
// Zahra can jump through them from below
// and land on them while falling.

const PLATFORM_LAYOUT = [

  // SECTION 1: THE SNOWY PATH
  // Gentle introduction

  { x: 950, top: 420, kind: 'large' },
  { x: 1550, top: 405, kind: 'medium' },
  { x: 2150, top: 395, kind: 'large' },

  // SECTION 2: THE FROZEN HILLS
  // First climbing sequence

  { x: 3350, top: 420, kind: 'large' },
  { x: 3650, top: 380, kind: 'medium' },
  { x: 3950, top: 345, kind: 'large' },
  { x: 4550, top: 440, kind: 'medium' },

  // SECTION 3: THE WINTER FOREST
  // Longer climbing sequences

  { x: 6350, top: 420, kind: 'large' },
  { x: 6650, top: 375, kind: 'medium' },
  { x: 6950, top: 330, kind: 'large' },
  { x: 7250, top: 290, kind: 'medium' },
  { x: 7850, top: 425, kind: 'large' },

  // SECTION 4: THE MOONLIT CLIMB
  // Higher platforms

  { x: 9350, top: 420, kind: 'large' },
  { x: 9650, top: 370, kind: 'medium' },
  { x: 9950, top: 325, kind: 'large' },
  { x: 10250, top: 280, kind: 'medium' },
  { x: 10550, top: 245, kind: 'large' },
  { x: 11150, top: 450, kind: 'large' },

  // SECTION 5: THE LONGEST NIGHT
  // Final climbing challenge

  { x: 12350, top: 420, kind: 'large' },
  { x: 12650, top: 375, kind: 'medium' },
  { x: 12950, top: 330, kind: 'large' },
  { x: 13250, top: 285, kind: 'medium' },
  { x: 13550, top: 245, kind: 'large' },
  { x: 13850, top: 205, kind: 'medium' }

];

// =====================================
// LANTERN POSITIONS
// =====================================

// 50 lanterns spaced across the level.
// Elevated lanterns correspond to
// platforms at the same world X value.

const LANTERN_POSITIONS = [];

for (let i = 0; i < TOTAL_COLLECTIBLES; i++) {

  const x = 350 + i * 300;

  const platform = PLATFORM_LAYOUT.find(
    p => p.x === x
  );

  if (platform) {

    LANTERN_POSITIONS.push({
      x,
      y: platform.top - 95,
      elevated: true
    });

  } else {

    LANTERN_POSITIONS.push({
      x,
      y: 445,
      elevated: false
    });

  }
}

// =====================================
// MAIN GAME SCENE
// =====================================

class YaldaScene extends Phaser.Scene {

  constructor() {
    super('YaldaScene');
  }

  // =====================================
  // PRELOAD
  // =====================================

  preload() {

    createLoadingScreen(this, 'Preparing The Longest Night...');

    this.load.image('persian-house', persianHouse);
    this.load.image('pomegranate-tree', pomegranateTree);
    this.load.image('winter-snowy-ground', snowyGround);
    this.load.image('glowing-lantern', glowingLantern);
    this.load.image('golden-star', goldenStar);
    this.load.image('mamanbozorg-idle-0', grandmaIdle);
    this.load.image('mamanbozorg-rocking', grandmaRocking);
    this.load.image('winter-treasure-chest', treasureChest);

    // LANTERN

    this.load.image(
      'lantern',
      new URL(
        './assets/Collectibles/lantern.png',
        import.meta.url
      ).href
    );

    // CHARACTER ANIMATIONS

    const loadFrames = (files, prefix) => {

      Object.keys(files)
        .sort((a, b) =>
          a.localeCompare(
            b,
            undefined,
            { numeric: true }
          )
        )
        .forEach((path, index) => {

          this.load.image(
            `${prefix}-${index}`,
            files[path]
          );

        });
    };

    loadFrames(walkFrames, 'zahra-walk');
    loadFrames(idleFrames, 'zahra-idle');
    loadFrames(jumpFrames, 'zahra-jump');

    // LOAD AMIR
Object.entries(amirWalkFrames)
  .sort(([a], [b]) => a.localeCompare(b))
  .forEach(([path, url], index) => {
    this.load.image(`amir-walk-${index}`, url);
  });

Object.entries(amirRunFrames)
  .sort(([a], [b]) => a.localeCompare(b))
  .forEach(([path, url], index) => {
    this.load.image(`amir-run-${index}`, url);
  });

Object.entries(amirJumpFrames)
  .sort(([a], [b]) => a.localeCompare(b))
  .forEach(([path, url], index) => {
    this.load.image(`amir-jump-${index}`, url);
  });

    // AURORA

    this.auroraKeys = Object.keys(auroraFrames)
      .sort((a, b) =>
        a.localeCompare(
          b,
          undefined,
          { numeric: true }
        )
      );

    this.auroraKeys.forEach((path, index) => {

      this.load.image(
        `aurora-${index}`,
        auroraFrames[path]
      );

    });

    // WINTER LANDSCAPE

    const winterFiles = [
      '0_sky_small_moon.png',
      '1_clouds.png',
      '2_mountains.png',
      '3_far_hills.png',
      '4_hills.png',
      '5_trees.png',
      '6_ground.png',
      '7_snow_far_fine.png',
      '2_mountains_soft.png'
    ];

    winterFiles.forEach((filename, index) => {

      const path = Object.keys(winterLayers).find(
        p => p.endsWith('/' + filename)
      );

      if (path) {

        this.load.image(
          `winter-${index}`,
          winterLayers[path]
        );

      } else {

        console.warn(
          'Missing winter image:',
          filename
        );

      }
    });

    // Load matching daytime versions of each background layer.
    LIGHT_PHASES.forEach(phase => {
      winterFiles.forEach((filename, index) => {
        if (index === 7) return; // Keep the existing animated snowfall.
        const name = index === 0 ? '0_sky.png' : filename;
        const path = Object.keys(daylightLayers).find(
          p => p.endsWith(`/${phase}/${name}`)
        );
        if (path) this.load.image(`winter-${phase}-${index}`, daylightLayers[path]);
        else console.warn('Missing lighting texture:', phase, name);
      });
    });

    // PLATFORM IMAGES

    Object.entries(PLATFORM_FILES).forEach(
      ([kind, filename]) => {

        const path = Object.keys(platformAssets).find(
          p => p.endsWith('/' + filename)
        );

        if (path) {

        this.load.image(
            `winter-platform-${kind}`,
            platformAssets[path]
        );

        } else {

          console.warn(
            'Missing platform:',
            filename
          );

        }
      }
    );
  }

  // =====================================
  // CREATE
  // =====================================

create() {

    enablePause(this);
  
    playMusic(this, 'winterMusic', 0.35);
    showMobileControls(this);

    this.input.keyboard.enabled = true;
    this.input.keyboard.resetKeys();

    this.cameras.main.setBackgroundColor('#18223e');

    // =====================================
    // WORLD SETTINGS
    // =====================================

    this.scrollX = 0;
    this.scrollSpeed = 4.5;

    // Existing ground position is kept.
    // This represents Zahra's sprite
    // center when she is on the ground.

this.groundY = 536;

    // SNOWY STONE GROUND — OPENING
this.openingGround = this.add.image(
    320,
    523,
    'winter-snowy-ground'
);

this.openingGround.setOrigin(0.5, 0);
this.openingGround.setDisplaySize(640, 110);
this.openingGround.setDepth(2);

    // OPENING HOUSE AND TREE
this.house = this.add.image(180, 603, 'persian-house');
this.house.setOrigin(0.5, 1);
this.house.setDisplaySize(500, 440);
this.house.setDepth(3);

// MAMAN BOZORG — OPENING ROCKING CHAIR
this.openingGrandma = this.add.image(130, 610, 'mamanbozorg-rocking');
this.openingGrandma.setOrigin(0.5, 1);
this.openingGrandma.setScale(170 / this.openingGrandma.height);
this.openingGrandma.setFlipX(true);
this.openingGrandma.setDepth(5);

// ENDING HOUSE AND TREE
this.endHouse = this.add.image(
  15700,
  this.groundY + 115,
  'persian-house'
);
this.endHouse.setOrigin(0.5, 1);
this.endHouse.setDisplaySize(420, 370);
this.endHouse.setFlipX(true);
this.endHouse.setDepth(3);

this.endTree = this.add.image(
  15980,
  this.groundY + 115,
  'pomegranate-tree'
);
this.endTree.setOrigin(0.5, 1);
this.endTree.setDisplaySize(200, 260);
this.endTree.setDepth(3);

// MAMAN BOZORG - ENDING STOOP
this.endGrandma = this.add.sprite(
  15700,
  this.groundY - 5,
  'mamanbozorg-idle-0'
);

this.endGrandma.setDisplaySize(105, 150);
this.endGrandma.setFlipX(true);
this.endGrandma.setDepth(5);

// ENDING SNOWY WALKWAY
this.endGround = this.add.image(
    15550,
    510,
    'winter-snowy-ground'
);

this.endGround.setOrigin(0.5, 0);
this.endGround.setDisplaySize(640, 110);
this.endGround.setDepth(4);

    // =====================================
    // ENDING TREASURE CHEST AND SPARKLES
    // =====================================

  this.treasureWorldX = 15385;

  this.treasureReward = this.add.container(
    this.treasureWorldX, 615
  )
    .setDepth(8)
    .setScale(1.8)
    .setVisible(false);

    // GOLDEN GLOW
    const outerGlow = this.add.circle(
      0, -95, 115, 0xffc533, 0.12
    ).setBlendMode(Phaser.BlendModes.ADD);

    const innerGlow = this.add.circle(
      0, -95, 75, 0xffdf65, 0.22
    ).setBlendMode(Phaser.BlendModes.ADD);

    this.treasureReward.add([outerGlow, innerGlow]);

    // TREASURE CHEST
    const chest = this.add.image(
      0, 0, 'winter-treasure-chest'
    ).setOrigin(0.5, 1);

    chest.setScale(110 / chest.width);
    this.treasureReward.add(chest);

    // PULSATING GOLDEN LIGHT
    this.tweens.add({
      targets: [outerGlow, innerGlow],
      alpha: 0.65,
      duration: 1200,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });

    // BRIGHT FLOATING SPARKLES
    for (let i = 0; i < 32; i++) {

      const sparkle = this.add.star(
        Phaser.Math.Between(-110, 110),
        Phaser.Math.Between(-95, -25),
        4,
        3,
        Phaser.Math.Between(7, 14),
        0xfff4b0
      )
      .setAlpha(0)
      .setBlendMode(Phaser.BlendModes.ADD);

      this.treasureReward.add(sparkle);

      this.tweens.add({
        targets: sparkle,
        y: sparkle.y - Phaser.Math.Between(15, 45),
        alpha: 1,
        scaleX: 0.85,
        scaleY: 0.85,
        duration: Phaser.Math.Between(650, 1400),
        delay: i * 85,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut'
      });
    }
    // =====================================
    // SKY AND MOON
    // =====================================

    this.sky = this.add.image(
      400,
      300,
      'winter-0'
    );

this.sky.setDisplaySize(1067, 600);    
this.sky.setDepth(-100);

    // =====================================
    // AURORA
    // =====================================

    const auroraY = 290;
    const auroraOpacity = 0.50;

    if (this.auroraKeys.length > 0) {

      this.aurora = this.add.sprite(
        400,
        auroraY,
        'aurora-0'
      );

      this.aurora.setDisplaySize(900, 450);
      this.aurora.setAlpha(auroraOpacity);
      this.aurora.setDepth(-95);

      if (this.auroraKeys.length > 1) {

        this.anims.create({
          key: 'aurora-glow',
          frames: this.auroraKeys.map(
            (_, index) => ({
              key: `aurora-${index}`
            })
          ),
          frameRate: 8,
          repeat: -1
        });

        this.aurora.play('aurora-glow');

      }
    }

    // =====================================
    // CLOUDS
    // =====================================

    this.clouds = this.add.image(
      400,
      260,
      'winter-1'
    );

    this.clouds.setScale(0.65);
    this.clouds.setDepth(-90);

    // =====================================
    // LANDSCAPE HELPER
    // =====================================

    const createLandscape = (
      texture,
      scale,
      y,
      depth,
      originY = 1
    ) => {

      const source = this.textures
        .get(texture)
        .getSourceImage();

      const tileWidth = source.width * scale;

      const container = this.add.container(0, 0);
      container.setDepth(depth);

      const count =
        Math.ceil(GAME_WIDTH / tileWidth) + 3;

      for (let i = 0; i < count; i++) {

        const image = this.add.image(
          i * tileWidth,
          y,
          texture
        );

        image.setOrigin(0, originY);
        image.setScale(scale);

        container.add(image);
      }

      return container;
    };

    // =====================================
    // WINTER PARALLAX
    // =====================================

    this.softMountains = createLandscape(
      'winter-8', 1.4, 340, -85, 0.5
    );

    this.mountains = createLandscape(
      'winter-2', 1.4, 400, -80, 0.5
    );

    this.extraHills = createLandscape(
      'winter-3', 1.4, 490, -75
    );

    this.farHills = createLandscape(
      'winter-3', 1.4, 525, -70
    );

    this.nearHills = createLandscape(
      'winter-4', 1.4, 585, -60
    );

    this.trees = createLandscape(
      'winter-5', 1.8, 600, -40
    );

    this.ground = createLandscape(
      'winter-6', 1.4, 600, -30
    );

    // =====================================
    // ANIMATED SNOWFALL
    // =====================================

    this.snow = this.add.tileSprite(
      400,
      300,
      800,
      600,
      'winter-7'
    );

    this.snow.setDepth(0);
    this.snow.setAlpha(0.85);

    // =====================================
    // CHARACTER ANIMATIONS
    // =====================================

    const makeAnimation = (
      key,
      files,
      prefix,
      frameRate,
      repeat
    ) => {

      const frames = Object.keys(files)
        .sort((a, b) =>
          a.localeCompare(
            b,
            undefined,
            { numeric: true }
          )
        )
        .map((_, index) => ({
          key: `${prefix}-${index}`
        }));

      if (frames.length > 0) {

        this.anims.create({
          key,
          frames,
          frameRate,
          repeat
        });

      }
    };

    makeAnimation(
      'zahra-walk',
      walkFrames,
      'zahra-walk',
      16,
      -1
    );

    makeAnimation(
      'zahra-idle',
      idleFrames,
      'zahra-idle',
      8,
      -1
    );

    makeAnimation(
      'zahra-jump',
      jumpFrames,
      'zahra-jump',
      12,
      0
    );

    makeAnimation(
      'amir-jump',
      amirJumpFrames,
      'amir-jump',
      12,
      0
    );

    // =====================================
    // ZAHRA
    // =====================================

    this.player = this.add.sprite(
      PLAYER_SCREEN_X,
      this.groundY,
      'zahra-idle-0'
    );

    this.characterHeight = 120;

    this.player.setScale(
        this.characterHeight / this.player.height
    );
    this.player.setDepth(10);
    this.player.play('zahra-idle');

    // AMIR — ZAHRA'S LITTLE BROTHER
this.amirFollowDistance = 85;

this.amirWorldX = PLAYER_SCREEN_X - this.amirFollowDistance;

this.amir = this.add.sprite(
    this.amirWorldX,
    this.groundY,
    'amir-walk-0'
);

this.amir.setDepth(9);
this.amir.setScale(
    this.characterHeight / this.amir.height
);

this.amirSpeed = 4.5;
this.amirFrame = 0;
this.amirAnimationTimer = 0;
this.amirWasJumping = false;

    // =====================================
    // PLAYER PHYSICS
    // =====================================

    this.jumpVelocity = 0;

    this.gravity = 0.65;
    this.jumpStrength = -15.5;

    this.isJumping = false;
    this.onPlatform = null;

    // Forgiving jump grace period.

    this.coyoteFrames = 0;

    // =====================================
    // CORRECTED FEET COLLISION
    // =====================================

    // The previous code sometimes used
    // Zahra's center as her feet.
    //
    // Now her feet use a consistent
    // offset below the sprite center.
    //
    // Set padding to 0 initially.
    // Increase only if the PNG has
    // transparent space below her shoes.

    // ZAHRA FEET ALIGNMENT
    this.feetPadding = 32;

    this.feetOffset =
      this.player.displayHeight / 2 -
      this.feetPadding;

    // AMIR FEET ALIGNMENT
    this.amirFeetPadding = 32;

    this.amirFeetOffset =
      this.amir.displayHeight / 2 -
      this.amirFeetPadding;

    // Keep collision position stable
    // even when animation frames change.

    // =====================================
    // KEYBOARD CONTROLS
    // =====================================

    this.cursors =
      this.input.keyboard.createCursorKeys();

      this.wasd = this.input.keyboard.addKeys({
        left: 'A',
        right: 'D',
        up: 'W'
      });

    this.spacebar = this.input.keyboard.addKey(
      Phaser.Input.Keyboard.KeyCodes.SPACE
    );

    // =====================================
    // CREATE SNOW PLATFORMS
    // =====================================

    this.platforms = [];

    PLATFORM_LAYOUT.forEach(spec => {

      const key = `winter-platform-${spec.kind}`;

      if (!this.textures.exists(key)) {
        return;
      }

      const sprite = this.add.image(
        spec.x,
        spec.top,
        key
      );

      // Top-center anchor.
      // spec.top represents the snowy
      // surface that Zahra lands on.

      sprite.setOrigin(0.5, 0);
      sprite.setDepth(4);

      const halfWidth =
        sprite.displayWidth / 2;

      this.platforms.push({
        ...spec,
        sprite,
        left: spec.x - halfWidth + 5,
        right: spec.x + halfWidth - 5
      });

    });

    // =====================================
    // GAME TITLE
    // =====================================

    
      this.add.text(
      20,
      18,
      'The Longest Night',
        {
    fontFamily: 'Georgia, serif',
    fontSize: '30px',
    fontStyle: 'bold',
    color: '#ffe3a0',
    stroke: '#40200f',
    strokeThickness: 4,
    shadow: {
      offsetX: 0,
      offsetY: 0,
      color: '#ffba45',
      blur: 12,
      fill: true
    }
  }
).setDepth(30);


// =====================================
// ELEGANT INTRODUCTION CONTROLS
// =====================================

const tutorialText = this.add.text(
    400,
    190,
    isTouchDevice()
        ? 'Use arrows to move\nTap JUMP to jump\nCollect lanterns and stars!'
        : '←  →   Move\nSPACE   Jump\nCollect lanterns and stars!',
    {
        fontFamily: 'Georgia, serif',
        fontSize: '26px',
        fontStyle: 'bold',
        color: '#ffe5a0',
        align: 'center',
        stroke: '#211332',
        strokeThickness: 5,
        lineSpacing: 12
    }
);

tutorialText.setOrigin(0.5);
tutorialText.setDepth(50);
tutorialText.setAlpha(0);

// Fade in, hold, then slowly disappear
this.tweens.add({
    targets: tutorialText,
    alpha: 1,
    duration: 900,
    ease: 'Sine.easeInOut',
    onComplete: () => {
        this.time.delayedCall(5100, () => {
            this.tweens.add({
                targets: tutorialText,
                alpha: 0,
                duration: 2000,
                ease: 'Sine.easeInOut',
                onComplete: () => tutorialText.destroy()
            });
        });
    }
});

        // =====================================
    // LANTERN AND STAR COUNTERS
    // =====================================

    this.lanternCount = 0;
    this.starCount = 0;

    this.totalLanterns = TOTAL_LANTERNS;
    this.totalStars = TOTAL_STARS;

    const counterStyle = {
      fontSize: '20px',
      fontFamily: 'Georgia, serif',
      fontStyle: 'bold',
      color: '#ffdf80',
      stroke: '#000000',
      strokeThickness: 4,
      backgroundColor: 'rgba(10, 20, 45, 0.35)',
      padding: {
        x: 8,
        y: 6
      }
    };

    // LANTERN COUNTER — TOP RIGHT

    this.lanternIcon = this.add.image(
      690,
      35,
      'glowing-lantern'
    );

    this.lanternIcon.setDisplaySize(28, 42);
    this.lanternIcon.setDepth(30);

    this.lanternText = this.add.text(
      780,
      18,
      '0/25',
      counterStyle
    );

    this.lanternText.setOrigin(1, 0);
    this.lanternText.setDepth(30);

    // STAR COUNTER — BELOW LANTERN

    this.starIcon = this.add.image(
      690,
      78,
      'golden-star'
    );

    this.starIcon.setDisplaySize(34, 34);
    this.starIcon.setDepth(30);

    this.starText = this.add.text(
      780,
      61,
      '0/25',
      counterStyle
    );

    this.starText.setOrigin(1, 0);
    this.starText.setDepth(30);

    // =====================================
    // CREATE 25 LANTERNS AND 25 STARS
    // =====================================

    this.lanterns = [];

    LANTERN_POSITIONS.forEach(
      (position, index) => {

        const isStar = index % 2 !== 0;

        const sprite = this.add.image(
          position.x,
          position.y,
          isStar ? 'golden-star' : 'glowing-lantern'
        );

        if (isStar) {

          sprite.setDisplaySize(65, 65);

          this.tweens.add({
            targets: sprite,
            alpha: {
              from: 0.75,
              to: 1
            },
            duration: 850,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut',
            delay: index * 75
          });

        } else {

          sprite.setDisplaySize(60, 90);

        }

        sprite.setDepth(5);

        this.lanterns.push({
          sprite,
          type: isStar ? 'star' : 'lantern',
          worldX: position.x,
          worldY: position.y,
          elevated: position.elevated,
          collected: false,
          floatOffset: index * 0.8
        });

      }
    );

  
    // =====================================
    // SECTION LABELS
    // =====================================

    this.sections = [
      {
        x: 0,
        name: 'The Snowy Path'
      },
      {
        x: 3000,
        name: 'The Frozen Hills'
      },
      {
        x: 6000,
        name: 'The Winter Forest'
      },
      {
        x: 9000,
        name: 'The Moonlit Climb'
      },
      {
        x: 12000,
        name: 'The Longest Night'
      }
    ];

    this.currentSection = -1;

    this.sectionText = this.add.text(
      400,
      85,
      '',
      {
        fontSize: '20px',
        fontFamily: 'Georgia, serif',
        color: '#e4eaff',
        stroke: '#101a35',
        strokeThickness: 3
      }
    );

    this.sectionText.setOrigin(0.5);
    this.sectionText.setDepth(30);
    this.sectionText.setVisible(false);

    // =====================================
    // LEVEL COMPLETION MESSAGE
    // =====================================

    this.levelFinished = false;

    this.finishText = this.add.text(
      400,
      210,
      '',
      {
        fontSize: '27px',
        fontFamily: 'Georgia, serif',
        color: '#ffdf80',
        align: 'center',
        stroke: '#101a35',
        strokeThickness: 5,
        backgroundColor: 'rgba(10,20,45,0.88)',
        padding: {
          x: 25,
          y: 20
        }
      }
    );

    this.finishText.setOrigin(0.5);
    this.finishText.setDepth(50);
    this.finishText.setVisible(false);

    // =====================================
    // PARALLAX SPEEDS
    // =====================================

    this.parallaxLayers = [
      { layer: this.softMountains, speed: 0.07 },
      { layer: this.mountains, speed: 0.10 },
      { layer: this.extraHills, speed: 0.15 },
      { layer: this.farHills, speed: 0.20 },
      { layer: this.nearHills, speed: 0.35 },
      { layer: this.trees, speed: 0.65 },
      { layer: this.ground, speed: 1.00 }
    ];

    // =====================================
    // RECORD TILE SPACING
    // =====================================

    this.parallaxLayers.forEach(item => {

      item.images = [...item.layer.list]
        .sort((a, b) => a.x - b.x);

      item.tileWidth =
        item.images.length > 1
          ? item.images[1].x - item.images[0].x
          : item.images[0].displayWidth;

      item.images.forEach((image, index) => {
        image.tileIndex = index;
      });

    });

    // TIME OF DAY: each original layer keeps its exact position and size.
    this.lightProgress = 0;
    this.lightingLayers = [];
    const registerLighting = (image, parent = null) => {
      const index = Number(image.texture.key.split('-').pop());
      const variants = LIGHT_PHASES.map(phase => {
        const key = `winter-${phase}-${index}`;
        if (!this.textures.exists(key)) return null;
        const overlay = this.add.image(image.x, image.y, key)
          .setOrigin(image.originX, image.originY)
          .setDisplaySize(image.displayWidth, image.displayHeight)
          .setAlpha(0);
        if (parent) parent.add(overlay);
        else overlay.setDepth(image.depth);
        return overlay;
      });
      this.lightingLayers.push({ image, variants });
    };
    registerLighting(this.sky);
    registerLighting(this.clouds);
    this.parallaxLayers.forEach(item => {
      item.images.forEach(image => registerLighting(image, item.layer));
    });

  }

  // =====================================
  // UPDATE
  // =====================================

  update() {

    // =====================================
    // SNOW ANIMATION
    // =====================================

    this.snow.tilePositionY -= 0.5;
    this.snow.tilePositionX += 0.15;

    // =====================================
    // MOVEMENT INPUT
    // =====================================

    let direction = 0;

    if (
      this.cursors.left.isDown ||
      this.wasd.left.isDown ||
      mobileInput.left
    ) {
      direction = -1;

    } else if (
      this.cursors.right.isDown ||
      this.wasd.right.isDown ||
      mobileInput.right
    ) {
      direction = 1;
    }

    const moving = direction !== 0;

    if (moving) {
      this.player.setFlipX(direction < 0);
    }

    // =====================================
    // WORLD SCROLLING
    // =====================================

    this.scrollX = Phaser.Math.Clamp(
      this.scrollX + direction * this.scrollSpeed,
      0,
      WORLD_END - GAME_WIDTH
    );

    const playerWorldX =
      PLAYER_SCREEN_X + this.scrollX;

    // =====================================
    // PARALLAX SCROLLING
    // =====================================

    this.parallaxLayers.forEach(item => {

      const width = item.tileWidth;
      const count = item.images.length;

      const offset =
        (
          (this.scrollX * item.speed) % width
          + width
        ) % width;

      const shift = Math.floor(
        this.scrollX * item.speed / width
      );

      item.images.forEach(image => {

        const index =
          (
            (image.tileIndex - shift) % count
            + count
          ) % count;

        image.x = index * width - offset;

      });

    });

    // Gradually bring back the light as the player explores.
    // Furthest progress is retained when returning for missed collectibles.
    const progress = Phaser.Math.Clamp(this.scrollX / (WORLD_END - GAME_WIDTH), 0, 1);
    this.lightProgress = Math.max(this.lightProgress, progress);
    const phase = Phaser.Math.Clamp((this.lightProgress - 0.25) * 4, 0, 3);
    const lower = Math.floor(phase);
    const mix = Phaser.Math.SmoothStep(phase - lower, 0, 1);
    this.lightingLayers.forEach(({ image, variants }) => {
      const layers = [image, ...variants];
      // Missing variants fall back to the previous available texture.
      const resolve = index => {
        while (index > 0 && !layers[index]) index--;
        return layers[index];
      };
      const from = resolve(lower);
      const to = resolve(Math.min(lower + 1, 3));
      layers.forEach(layer => {
        if (!layer) return;
        layer.setPosition(image.x, image.y);
        let alpha = 0;
        if (layer === from) alpha = from === to || image === this.sky ? 1 : 1 - mix;
        if (layer === to && from !== to) alpha = mix;
        layer.setAlpha(alpha);
      });
    });
    if (this.aurora) this.aurora.setAlpha(0.5 * (1 - Math.min(phase, 1)));

    // =====================================
    // PLATFORM SCROLLING
    // =====================================

    this.platforms.forEach(platform => {

      platform.sprite.x =
        platform.x - this.scrollX;

    });

    // =====================================
    // WALKING OFF A PLATFORM
    // =====================================

    if (this.onPlatform) {

      const outside =
        playerWorldX < this.onPlatform.left ||
        playerWorldX > this.onPlatform.right;

      if (outside) {

        this.onPlatform = null;
        this.isJumping = true;
        this.jumpVelocity = 0;
        this.coyoteFrames = 6;

      }
    }

    // =====================================
    // JUMP INPUT
    // =====================================

    const canJump =
      !this.isJumping ||
      this.coyoteFrames > 0;
      const mobileJumpPressed = consumeMobileJump();

  if (
      (
        Phaser.Input.Keyboard.JustDown(this.spacebar) ||
        Phaser.Input.Keyboard.JustDown(this.wasd.up) ||
        Phaser.Input.Keyboard.JustDown(this.cursors.up) ||
        mobileJumpPressed      ) &&
      canJump
    ) {

      this.isJumping = true;
      this.onPlatform = null;

      this.jumpVelocity = this.jumpStrength;
      this.coyoteFrames = 0;

      this.player.play('zahra-jump');

    }

    if (this.coyoteFrames > 0) {
      this.coyoteFrames--;
    }

    // =====================================
    // CORRECTED JUMP PHYSICS
    // =====================================

    if (this.isJumping) {

      // Track Zahra's feet before
      // applying vertical movement.

      const previousFeet =
        this.player.y + this.feetOffset;

      // Apply vertical velocity.

      this.player.y += this.jumpVelocity;

      // Apply gravity.

      this.jumpVelocity += this.gravity;

      // Track her feet after movement.

      const currentFeet =
        this.player.y + this.feetOffset;

      // =====================================
      // LAND ON PLATFORM
      // =====================================

      // Platforms are solid only while
      // Zahra is falling downward.
      //
      // She can jump upward through them.
      //
      // Landing occurs when her feet
      // cross the snowy platform surface.

      
      if (this.jumpVelocity >= 0) {

        const landing = this.platforms.find(platform => {

          const horizontalOverlap =
            playerWorldX >= platform.left &&
            playerWorldX <= platform.right;

          const closeToSurface =
            currentFeet >= platform.top &&
            previousFeet <= platform.top + 15;

          return horizontalOverlap && closeToSurface;

        });

        if (landing) {

          this.player.y =
            landing.top - this.feetOffset;

          this.jumpVelocity = 0;
          this.isJumping = false;
          this.onPlatform = landing;
          this.coyoteFrames = 0;

        }
      }


      // =====================================
      // MAIN GROUND COLLISION
      // =====================================

      // Keep the original ground center
      // position to preserve how Zahra
      // appears on the winter landscape.

      if (
        this.isJumping &&
        this.player.y >= this.groundY
      ) {

        this.player.y = this.groundY;

        this.jumpVelocity = 0;
        this.isJumping = false;

        this.onPlatform = null;

      }
    }

    // =====================================
    // KEEP ZAHRA ON PLATFORM
    // =====================================

    // Use the same feet offset as the
    // landing calculation.
    //
    // This prevents Zahra from sinking
    // into the platform after landing.

    if (
      this.onPlatform &&
      !this.isJumping
    ) {

      this.player.y =
        this.onPlatform.top -
        this.feetOffset;

    }

    // =====================================
    // CHARACTER ANIMATIONS
    // =====================================

    if (!this.isJumping) {

      if (moving) {

        this.player.anims.play(
          'zahra-walk',
          true
        );

      } else {

        this.player.anims.play(
          'zahra-idle',
          true
        );

      }

    } else {

      if (
        this.player.anims.currentAnim?.key !==
        'zahra-jump'
      ) {

        this.player.play('zahra-jump');

      }
    }

    this.player.x = PLAYER_SCREEN_X;

    // =====================================
    // LANTERN SCROLLING
    // =====================================

    this.lanterns.forEach(lantern => {

      if (lantern.collected) return;

      lantern.sprite.x =
        lantern.worldX - this.scrollX;

      lantern.sprite.y =
        lantern.worldY +
        Math.sin(
          this.time.now * 0.003 +
          lantern.floatOffset
        ) * 6;

      // =====================================
      // FORGIVING LANTERN COLLECTION
      // =====================================

      // Lanterns are collected when
      // they are near Zahra's upper body
      // and head.
      //
      // Children should not need to
      // make repeated precision jumps
      // while standing on platforms.

      const horizontalDistance = Math.abs(
        this.player.x - lantern.sprite.x
      );

      const verticalDistance = Math.abs(
        (this.player.y - 55) -
        lantern.sprite.y
      );

      const canCollect =
        horizontalDistance < 60 &&
        verticalDistance < 80;

      if (canCollect) {

      lantern.collected = true;

      this.sound.play('collectSfx', { volume: 0.25 });

      this.tweens.killTweensOf(lantern.sprite);

// Create a soft golden glow around the collected lantern
const glow = this.add.circle(
  lantern.sprite.x,
  lantern.sprite.y,
  18,
  0xffe6a0,
  0.65
);

glow.setDepth(20);
glow.setBlendMode(Phaser.BlendModes.ADD);

// Fade out the lantern without enlarging it
this.tweens.add({
  targets: lantern.sprite,
  alpha: 0,
  duration: 350,
  onComplete: () => {
    lantern.sprite.destroy();
  }
});

// Gently expand and fade the glow
this.tweens.add({
  targets: glow,
  scale: 2.5,
  alpha: 0,
  duration: 500,
  ease: 'Sine.easeOut',
  onComplete: () => {
    glow.destroy();
  }
});

if (lantern.type === 'star') {

  this.starCount++;

  this.starText.setText(
    `${this.starCount}/${TOTAL_STARS}`
  );

} else {

  this.lanternCount++;

  this.lanternText.setText(
    `${this.lanternCount}/${TOTAL_LANTERNS}`
  );

}

      }

    });

    // =====================================
    // SECTION PROGRESSION
    // =====================================

    let sectionIndex = 0;

    this.sections.forEach((section, index) => {

      if (playerWorldX >= section.x) {
        sectionIndex = index;
      }

    });

    if (sectionIndex !== this.currentSection) {

      this.currentSection = sectionIndex;

      this.sectionText.setText(
        this.sections[sectionIndex].name
      );

      this.sectionText.setAlpha(1);

      this.tweens.killTweensOf(
        this.sectionText
      );

      this.tweens.add({
        targets: this.sectionText,
        alpha: 0,
        delay: 1800,
        duration: 1200
      });

    }

        // =====================================
    // LEVEL COMPLETION
    // =====================================

    if (
      !this.levelFinished &&
      playerWorldX >= 15300
    ) {

      this.levelFinished = true;

      const enoughLanterns =
        this.lanternCount >= REQUIRED_LANTERNS;

      const enoughStars =
        this.starCount >= REQUIRED_STARS;

    if (enoughLanterns && enoughStars) {

        this.sound.play('rewardSfx', { volume: 0.40 });

        this.treasureReward.setVisible(true);

    const perfect =
        this.lanternCount === TOTAL_LANTERNS &&
        this.starCount === TOTAL_STARS;

    this.finishText.setText(
        perfect
            ? 'All Lanterns and Stars Collected!\nYou Brought Back the Light!'
            : 'You Brought Back the Light!'
    );

      // Prevent movement during the ending
      this.input.keyboard.enabled = false;
      this.input.keyboard.resetKeys();

      mobileInput.left = false;
      mobileInput.right = false;
      mobileInput.jump = false;

      document.body.classList.remove('mobile-gameplay');

    // Allow the player to enjoy the treasure and sparkles
    this.time.delayedCall(4000, () => {

        this.cameras.main.fadeOut(1000, 0, 0, 0);

        this.cameras.main.once(
            'camerafadeoutcomplete',
            () => {
                this.scene.start('ClosingCutscene');
            }
        );

    });

} else {

        this.finishText.setText(
          `Lanterns: ${this.lanternCount}/25\n` +
          `Stars: ${this.starCount}/25\n` +
          'Collect at least 20 of each.\n' +
          'Go back and find more!'
        );

      }

      this.finishText.setVisible(true);

    }

    // =====================================
    // HIDE COMPLETION MESSAGE
    // =====================================

    // Allow players to return and
    // collect missed lanterns.

    if (
      this.levelFinished &&
      playerWorldX < 15100
    ) {

      this.levelFinished = false;
      this.finishText.setVisible(false);
      this.treasureReward.setVisible(false);

    }

    // AMIR FOLLOWS ZAHRA
if (this.amir && this.player) {

  const zahraWorldX = PLAYER_SCREEN_X + this.scrollX;
  const targetX = zahraWorldX - this.amirFollowDistance;
  const distance = targetX - this.amirWorldX;

  const moving = Math.abs(distance) > 4;

  if (moving) {

    const speed = Math.abs(distance) > 100
      ? 9
      : this.amirSpeed;

    this.amirWorldX += Phaser.Math.Clamp(
      distance,
      -speed,
      speed
    );

    this.amir.setFlipX(distance < 0);

  }

  // JUMPING ANIMATION
  if (this.isJumping) {

    if (!this.amirWasJumping) {
      this.amir.play('amir-jump');
    }

    this.amirWasJumping = true;

  } else {

    if (this.amirWasJumping) {
      this.amir.stop();
      this.amirWasJumping = false;
    }

    if (moving) {

      this.amirAnimationTimer++;

      if (this.amirAnimationTimer >= 7) {

        this.amirAnimationTimer = 0;
        this.amirFrame = (this.amirFrame + 1) % 8;

        this.amir.setTexture(
          `amir-walk-${this.amirFrame}`
        );

      }

    } else {

      this.amir.setTexture('amir-walk-0');

    }

  }

  // HORIZONTAL POSITION
  this.amir.x = this.amirWorldX - this.scrollX;

  // VERTICAL POSITION
  const zahraFeet =
    this.player.y + this.feetOffset;

  this.amir.y =
    zahraFeet - this.amirFeetOffset;

}
// SCROLL HOUSE AND TREE WITH THE LEVEL
this.house.x = 180 - this.scrollX;
this.openingGrandma.x = 130 - this.scrollX;

this.endHouse.x = 15580 - this.scrollX;
this.endTree.x = 15860 - this.scrollX;
this.endGround.x = 15580 - this.scrollX;
this.endGrandma.x = 15470 - this.scrollX;
this.treasureReward.x = this.treasureWorldX - this.scrollX;

// SCROLL SNOWY GROUND
this.openingGround.x = 250 - this.scrollX;

  }


}

// =====================================
// START PHASER
// =====================================

const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'app',

  pixelArt: false,
  antialias: true,
  roundPixels: false,

  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.NO_CENTER,
    width: GAME_WIDTH,
    height: GAME_HEIGHT
  },
scene: [
    TitleScene,
    OpeningCutscene,
    Level2,
    DialogueScene,
    Level3,
    YaldaScene,
    ClosingCutscene
],
});

// =====================================
// GLOBAL GAME CONTROLS
// =====================================

const muteButton = document.getElementById('mute-button');
const fullscreenButton = document.getElementById('fullscreen-button');

// =====================================
// SOUND ON / OFF
// =====================================

let isMuted = false;

muteButton.addEventListener('click', () => {

  isMuted = !isMuted;

  game.sound.mute = isMuted;

  muteButton.textContent = isMuted
    ? '🔇 Sound Off'
    : '🔊 Sound On';

  muteButton.setAttribute('aria-pressed', String(isMuted));

  muteButton.setAttribute(
    'aria-label',
    isMuted ? 'Unmute sound' : 'Mute sound'
  );

  muteButton.blur();

});

// =====================================
// FULLSCREEN ON / OFF
// =====================================

fullscreenButton.addEventListener('click', async () => {

  try {

    if (!document.fullscreenElement) {

      await document.body.requestFullscreen();

    } else {

      await document.exitFullscreen();

    }

  } catch (error) {

    console.warn('Fullscreen unavailable:', error);

  }

  fullscreenButton.blur();

});

// UPDATE FULLSCREEN BUTTON

document.addEventListener('fullscreenchange', () => {

  const isFullscreen = Boolean(document.fullscreenElement);

  fullscreenButton.textContent = isFullscreen
    ? '⛶ Exit Fullscreen'
    : '⛶ Fullscreen';

  fullscreenButton.setAttribute(
    'aria-label',
    isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'
  );

  game.scale.refresh();

});

// =====================================
// INITIALIZE MOBILE CONTROLS
// =====================================

initializeMobileControls();
initializePauseMenu(game);