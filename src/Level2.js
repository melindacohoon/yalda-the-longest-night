import Phaser from 'phaser';
import { playMusic } from './MusicManager.js';
import { createLoadingScreen } from './LoadingScreen.js';
import { enablePause } from './PauseMenu.js';

import {
  mobileInput,
  showMobileControls,
  hideMobileControls,
  consumeMobileJump,
  isTouchDevice
} from './MobileControls.js';

// LEVEL 2 — THE YALDA GARDEN

const gardenAssets = import.meta.glob(
  './level2background/*.png',
  { eager: true, query: '?url', import: 'default' }
);

const collectibleAssets = import.meta.glob(
  './assets/Collectibles/*.png',
  { eager: true, query: '?url', import: 'default' }
);

const characterAssets = import.meta.glob(
  './assets/Characters/**/*.png',
  { eager: true, query: '?url', import: 'default' }
);

// =====================================
// ASSET HELPERS
// =====================================

function findAsset(collection, predicate, label) {
  const path = Object.keys(collection).find(predicate);

  if (!path) {
    throw new Error(`Missing asset: ${label}`);
  }

  return collection[path];
}

function gardenAsset(filenameStart) {
  return findAsset(
    gardenAssets,
    path => path.split('/').pop().startsWith(filenameStart),
    filenameStart
  );
}

function characterAsset(folder, filename) {
  return findAsset(
    characterAssets,
    path => path.endsWith(`/Characters/${folder}/${filename}`),
    `${folder}/${filename}`
  );
}

function collectibleAsset(filenameStart) {
  return findAsset(
    collectibleAssets,
    path => path.split('/').pop().startsWith(filenameStart),
    filenameStart
  );
}

// =====================================
// LEVEL 2 SCENE
// =====================================

class Level2 extends Phaser.Scene {
  constructor() {
    super('Level2');
  }

  // =====================================
  // PRELOAD
  // =====================================

  preload() {
    createLoadingScreen(this, 'Preparing The Yalda Garden...');
    // COLLECTIBLES
    this.load.image(
      'collect-pomegranate',
      collectibleAsset('pomegranate-half')
    );

    this.load.image(
      'collect-watermelon',
      collectibleAsset('painted-watermelon-wedge')
    );

    this.load.image(
      'collect-ajil',
      collectibleAsset('almonds-small-pile')
    );

    // PLATFORMS
    this.load.image(
      'platform-large',
      gardenAsset('Persian Tile Platform_Large.png')
    );

    this.load.image(
      'platform-medium',
      gardenAsset('Persian Tile Platform_Medium.png')
    );

    this.load.image(
      'platform-small',
      gardenAsset('Persian Tile Platform_Small.png')
    );

    // GARDEN SCENERY
    this.load.image(
      'garden-sky',
      gardenAsset('Painterly Blue Sky')
    );

    this.load.image(
      'garden-mountains',
      gardenAsset('Layered Snowy Mountain Range')
    );

    this.load.image(
      'garden-wall',
      gardenAsset('Snowy Garden Wall with Evergreens')
    );

    this.load.image(
      'garden-bush',
      gardenAsset('Snow-Capped Berry Bush')
    );

    this.load.image(
      'garden-pavilion',
      gardenAsset('Snow-Capped Persian Pavilion.png')
    );

    this.load.image(
      'garden-snow',
      gardenAsset('Painterly Snowy Ground with Red Berries.png')
    );

    this.load.image(
      'garden-walkway',
      gardenAsset('Snow-Capped Mossy Cobblestone Platform.png')
    );

    // ORIGINAL GRANDMA AT THE BEGINNING
    this.load.image(
      'maman-bozorg-takht',
      new URL(
        './assets/level2grandma/maman_bozorg_takht.png',
        import.meta.url
      ).href
    );

    // ENDING GRANDMA AND THREE BASKETS
    this.load.image(
      'grandma-ending',
      characterAsset(
        'MamanBozorg',
        'maman_bozorg_idle_03_gameplay.png'
      )
    );

    this.load.image(
      'yalda-baskets',
      gardenAsset('Snowy Persian-Style Baskets Trio.png')
    );

    // AMIR AND ZAHRA WALKING
    for (let i = 0; i < 8; i++) {
      const number = String(i).padStart(2, '0');

      this.load.image(
        `amir-walk-${i}`,
        characterAsset('Amir', `amir_walk_${number}.png`)
      );

      this.load.image(
        `zahra-walk-${i}`,
        characterAsset('walk', `zahra_walk_${number}.png`)
      );
    }

    // ZAHRA IDLE
    for (let i = 0; i < 4; i++) {
      const number = String(i).padStart(2, '0');

      this.load.image(
        `zahra-idle-${i}`,
        characterAsset('idle', `zahra_idle_${number}.png`)
      );
    }

    // AMIR IDLE
    this.load.image(
      'amir-idle',
      characterAsset('Amir', 'amir_walk_00.png')
    );

    // AMIR JUMP
    for (let i = 0; i < 8; i++) {
      const number = String(i).padStart(2, '0');

      this.load.image(
        `amir-jump-${i}`,
        characterAsset('Amir', `amir_jump_${number}.png`)
      );
    }

    // ZAHRA JUMP
    for (let i = 0; i < 4; i++) {
      const number = String(i).padStart(2, '0');

      this.load.image(
        `zahra-jump-${i}`,
        characterAsset('jump', `zahra_jump_${number}.png`)
      );
    }
  }

  // =====================================
  // CREATE
  // =====================================

  create() {
    enablePause(this);

    showMobileControls(this);
    playMusic(this, 'gardenMusic', 0.35);
    
    const gardenWidth = 6500;
    const gameHeight = 600;

    this.gardenWidth = gardenWidth;
    this.characterHeight = 120;
    this.characterFeetY = 560;
    this.walkwayTop = 495;

    this.cameras.main.setBackgroundColor('#c9e9fa');

    // IMAGE HELPER
    const addScaled = (
      x,
      y,
      texture,
      width,
      depth,
      scrollFactor = 1
    ) => {
      const image = this.add.image(x, y, texture);

      image.setScale(width / image.width);
      image.setDepth(depth);
      image.setScrollFactor(scrollFactor);

      return image;
    };

    // =====================================
    // 1 — SKY
    // =====================================

    const sky = this.add.image(400, 300, 'garden-sky');

    const skySource = this.textures
      .get('garden-sky')
      .getSourceImage();

    sky.setScale(
      Math.max(
        800 / skySource.width,
        600 / skySource.height
      )
    );

    sky.setScrollFactor(0);
    sky.setDepth(-100);

    // =====================================
    // 2 — BLENDED MOUNTAINS
    // =====================================

    const mountainWidth = 900;
    const mountainOverlap = 180;
    const mountainStep = mountainWidth - mountainOverlap;

    const mountainSource = this.textures
      .get('garden-mountains')
      .getSourceImage();

    const mountainCanvas = document.createElement('canvas');

    mountainCanvas.width = mountainSource.width;
    mountainCanvas.height = mountainSource.height;

    const ctx = mountainCanvas.getContext('2d');

    ctx.drawImage(mountainSource, 0, 0);
    ctx.globalCompositeOperation = 'destination-in';

    const fade = ctx.createLinearGradient(
      0,
      0,
      mountainCanvas.width,
      0
    );

    fade.addColorStop(0, 'rgba(255,255,255,0)');
    fade.addColorStop(0.18, 'rgba(255,255,255,1)');
    fade.addColorStop(0.82, 'rgba(255,255,255,1)');
    fade.addColorStop(1, 'rgba(255,255,255,0)');

    ctx.fillStyle = fade;

    ctx.fillRect(
      0,
      0,
      mountainCanvas.width,
      mountainCanvas.height
    );

    ctx.globalCompositeOperation = 'source-over';

    if (this.textures.exists('garden-mountains-blended')) {
      this.textures.remove('garden-mountains-blended');
    }

    this.textures.addCanvas(
      'garden-mountains-blended',
      mountainCanvas
    );

    for (
      let x = -mountainOverlap;
      x < gardenWidth + mountainWidth;
      x += mountainStep
    ) {
      addScaled(
        x + mountainWidth / 2,
        310,
        'garden-mountains-blended',
        mountainWidth,
        -90,
        0.15
      );
    }

    // =====================================
    // 3 — SNOWY GROUND
    // =====================================

    const snowTileWidth = 750;

    for (
      let x = 0;
      x < gardenWidth;
      x += snowTileWidth
    ) {
      const snow = this.add.image(
        x,
        280,
        'garden-snow'
      );

      snow.setOrigin(0, 0);
      snow.setDisplaySize(snowTileWidth, 320);
      snow.setDepth(-79);
    }

    // =====================================
    // 4 — GARDEN WALL
    // =====================================

    const wallWidth = 800;

    for (
      let x = 0;
      x < gardenWidth + wallWidth;
      x += wallWidth
    ) {
      addScaled(
        x + wallWidth / 2,
        340,
        'garden-wall',
        wallWidth,
        -80,
        0.75
      );
    }

    // =====================================
    // 5 — BEGINNING PAVILION AND GRANDMA
    // =====================================

    addScaled(
      650,
      370,
      'garden-pavilion',
      520,
      -70
    );

    const openingGrandma = addScaled(
      280,
      445,
      'maman-bozorg-takht',
      250,
      -55
    );

    openingGrandma.texture.setFilter(
      Phaser.Textures.FilterMode.LINEAR
    );

    openingGrandma.setOrigin(0.5, 1);
    openingGrandma.setPosition(280, 555);

    // =====================================
    // 6 — JUMPING PLATFORMS
    // =====================================

    const platforms = [
      { x: 890, y: 455, texture: 'platform-small', width: 220 },
      { x: 1130, y: 350, texture: 'platform-medium', width: 210 },
      { x: 1370, y: 315, texture: 'platform-large', width: 250 },

      { x: 1600, y: 420, texture: 'platform-small', width: 220 },
      { x: 1840, y: 370, texture: 'platform-medium', width: 210 },
      { x: 2080, y: 320, texture: 'platform-large', width: 250 },
      { x: 2310, y: 410, texture: 'platform-small', width: 220 },

      { x: 2550, y: 360, texture: 'platform-medium', width: 210 },
      { x: 2790, y: 310, texture: 'platform-large', width: 250 },
      { x: 3020, y: 425, texture: 'platform-small', width: 220 },
      { x: 3260, y: 375, texture: 'platform-medium', width: 210 },

      { x: 3500, y: 325, texture: 'platform-large', width: 250 },
      { x: 3730, y: 415, texture: 'platform-small', width: 220 },
      { x: 3970, y: 365, texture: 'platform-medium', width: 210 },
      { x: 4210, y: 315, texture: 'platform-large', width: 250 },

      { x: 4430, y: 425, texture: 'platform-small', width: 220 },
      { x: 4670, y: 375, texture: 'platform-medium', width: 210 },
      { x: 4910, y: 325, texture: 'platform-large', width: 250 },
      { x: 5150, y: 390, texture: 'platform-medium', width: 210 }
    ];

    this.landingPlatforms = platforms.map(p => {
      const image = addScaled(
        p.x,
        p.y,
        p.texture,
        p.width,
        5
      );

      image.setOrigin(0.5, 0.5);

      const edgeInset =
        p.texture === 'platform-small' ? 45 : 15;

      return {
        left: p.x - p.width / 2 + edgeInset,
        right: p.x + p.width / 2 - edgeInset,
      top:
        image.getBounds().top +
        image.displayHeight *
        (p.texture === 'platform-medium' ? 0.30 : 0.40)
      };
    });

    // =====================================
    // 7 — COBBLESTONE TEXTURE
    // =====================================

    const source = this.textures
      .get('garden-walkway')
      .getSourceImage();

    const cropWidth = Math.floor(source.width * 0.5);
    const cropX = Math.floor((source.width - cropWidth) / 2);

    const walkwayCanvas = document.createElement('canvas');

    walkwayCanvas.width = cropWidth;
    walkwayCanvas.height = source.height;

    const context = walkwayCanvas.getContext('2d');

    context.drawImage(
      source,
      cropX,
      0,
      cropWidth,
      source.height,
      0,
      0,
      cropWidth,
      source.height
    );

    if (this.textures.exists('garden-walkway-seamless')) {
      this.textures.remove('garden-walkway-seamless');
    }

    this.textures.addCanvas(
      'garden-walkway-seamless',
      walkwayCanvas
    );

    // =====================================
    // 8 — COBBLESTONE WALKWAY
    // =====================================

    const walkwayWidth = 200;

    for (
      let x = 0;
      x < gardenWidth;
      x += walkwayWidth
    ) {
      const walkway = this.add.image(
        x,
        this.walkwayTop,
        'garden-walkway-seamless'
      );

      walkway.setOrigin(0, 0);
      walkway.setDisplaySize(walkwayWidth, 105);
      walkway.setDepth(-10);
    }

    // =====================================
    // 9 — SMALL FOREGROUND BUSHES
    // =====================================

    const foregroundBushes = [
      { x: 200, width: 32 },
      { x: 600, width: 38 },
      { x: 1000, width: 30 },
      { x: 1400, width: 36 },
      { x: 1800, width: 32 },
      { x: 2200, width: 40 },
      { x: 2600, width: 34 }
    ];

    foregroundBushes.forEach(bush => {
      const image = addScaled(
        bush.x,
        555,
        'garden-bush',
        bush.width,
        -9
      );

      image.setOrigin(0.5, 1);
    });

    // =====================================
    // 10 — YALDA COLLECTIBLES
    // =====================================

    const collectibleTypes = [
      ...Array(20).fill('pomegranate'),
      ...Array(15).fill('watermelon'),
      ...Array(15).fill('ajil')
    ];

    const pickupLocations = [];

    // 30 GROUND COLLECTIBLES
    for (let i = 0; i < 30; i++) {
      pickupLocations.push({
        x: 480 + i * 165,
        y: this.characterFeetY - 42
      });
    }

    // 20 PLATFORM COLLECTIBLES
    this.landingPlatforms.forEach((platform, index) => {
      const x = (platform.left + platform.right) / 2;

      pickupLocations.push({
        x,
        y: platform.top - 43
      });

      if (index === 0) {
        pickupLocations.push({
          x,
          y: platform.top - 100
        });
      }
    });

    this.collectibles = pickupLocations.map(
      (location, index) => {
        const type = collectibleTypes[index];

        const sprite = this.add.image(
          location.x,
          location.y,
          `collect-${type}`
        );

        sprite.setDisplaySize(58, 58);
        sprite.setDepth(7);

        return {
          sprite,
          type,
          collected: false
        };
      }
    );

    this.collectedCount = 0;

    this.collectibleCounts = {
      pomegranate: 0,
      watermelon: 0,
      ajil: 0
    };

    // =====================================
    // 11 — LEVEL TITLE
    // =====================================

    this.add.text(
      20,
      18,
      'The Yalda Garden',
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
    )
      .setScrollFactor(0)
      .setDepth(100);

    // =====================================
    // 12 — INTRODUCTION CONTROLS
    // =====================================

    const tutorialText = this.add.text(
        400,
        190,
        isTouchDevice()
            ? 'Use arrows to move\nTap JUMP to jump\nCollect pomegranates, watermelon, and ajil!'
            : '←  →   Move\nSPACE   Jump\nCollect pomegranates, watermelon, and ajil!',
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
    tutorialText.setScrollFactor(0);
    tutorialText.setDepth(101);
    tutorialText.setAlpha(0);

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
    // 13 — COLLECTIBLE COUNTERS
    // STACKED TOP RIGHT
    // =====================================

    const hudItems = [
      {
        type: 'pomegranate',
        texture: 'collect-pomegranate',
        y: 35,
        total: 20
      },
      {
        type: 'watermelon',
        texture: 'collect-watermelon',
        y: 78,
        total: 15
      },
      {
        type: 'ajil',
        texture: 'collect-ajil',
        y: 121,
        total: 15
      }
    ];

    const hudStyle = {
      fontFamily: 'Georgia, serif',
      fontSize: '17px',
      fontStyle: 'bold',
      color: '#ffdf80',
      stroke: '#000000',
      strokeThickness: 4,
      backgroundColor: 'rgba(10, 20, 45, 0.35)',
      padding: { x: 5, y: 7 },
      fixedWidth: 65,
      align: 'center'
    };

    this.collectibleHudCounts = {};

    hudItems.forEach(item => {

      this.add.image(695, item.y, item.texture)
        .setDisplaySize(38, 38)
        .setScrollFactor(0)
        .setDepth(1001);

      const counter = this.add.text(
        720,
        item.y - 17,
        `0/${item.total}`,
        hudStyle
      )
        .setScrollFactor(0)
        .setDepth(1000);

      this.collectibleHudCounts[item.type] = counter;

    });

    // =====================================
    // 14 — ENDING GRANDMA AND BASKETS
    // =====================================

    this.endingBaskets = this.add.image(
      6070,
      this.characterFeetY,
      'yalda-baskets'
    );

    this.endingBaskets.setOrigin(0.5, 1);
    this.endingBaskets.setDisplaySize(280, 100);
    this.endingBaskets.setDepth(8);

    this.endingGrandma = this.add.image(
      6300,
      this.characterFeetY,
      'grandma-ending'
    );

    this.endingGrandma.setOrigin(0.5, 1);
    this.endingGrandma.setDisplaySize(100, 150);

    // FACE LEFT TOWARD THE CHILDREN
    this.endingGrandma.setFlipX(true);
    this.endingGrandma.setDepth(9);

    // COMPLETION MESSAGE
    this.endingText = this.add.text(
      400,
      250,
      'All 50 items collected!',
      {
        fontFamily: 'Georgia, serif',
        fontSize: '32px',
        fontStyle: 'bold',
        color: '#ffe3a0',
        stroke: '#40200f',
        strokeThickness: 5,
        backgroundColor: 'rgba(10, 20, 45, 0.85)',
        padding: {
          x: 25,
          y: 18
        },
        shadow: {
          offsetX: 0,
          offsetY: 0,
          color: '#ffba45',
          blur: 12,
          fill: true
        }
      }
    );

    this.endingText.setOrigin(0.5);
    this.endingText.setScrollFactor(0);
    this.endingText.setDepth(200);
    this.endingText.setVisible(false);
    this.endingText.setAlpha(0);

    this.endingTriggered = false;


    // Reminder if the children reach Grandma too early
    this.missingItemsText = this.add.text(
      400,
      250,
      'Collect at least 40 items to finish the level.\nGo back and collect more.',
      {
        fontFamily: 'Georgia, serif',
        fontSize: '24px',
        fontStyle: 'bold',
        color: '#ffe3a0',
        align: 'center',
        stroke: '#40200f',
        strokeThickness: 5,
        backgroundColor: 'rgba(10, 20, 45, 0.85)',
        padding: { x: 20, y: 15 }
      }
    );

    this.missingItemsText.setOrigin(0.5);
    this.missingItemsText.setScrollFactor(0);
    this.missingItemsText.setDepth(200);
    this.missingItemsText.setVisible(false);

    this.missingItemsWarningShown = false;


    // =====================================
    // 15 — CHARACTER ANIMATIONS
    // =====================================

    const createAnimation = (
      key,
      prefix,
      count,
      frameRate,
      repeat
    ) => {
      if (this.anims.exists(key)) return;

      this.anims.create({
        key,
        frames: Array.from(
          { length: count },
          (_, i) => ({ key: `${prefix}-${i}` })
        ),
        frameRate,
        repeat
      });
    };

    createAnimation(
      'level2-amir-walk',
      'amir-walk',
      8,
      10,
      -1
    );

    createAnimation(
      'level2-zahra-walk',
      'zahra-walk',
      8,
      10,
      -1
    );

    createAnimation(
      'level2-zahra-idle',
      'zahra-idle',
      4,
      5,
      -1
    );

    createAnimation(
      'level2-amir-jump',
      'amir-jump',
      8,
      12,
      0
    );

    createAnimation(
      'level2-zahra-jump',
      'zahra-jump',
      4,
      6,
      0
    );

    // =====================================
    // 16 — AMIR
    // =====================================

    this.amir = this.add.sprite(
      160,
      this.characterFeetY,
      'amir-idle'
    );

    this.amir.setOrigin(0.5, 1);
    this.scaleCharacter(this.amir, this.characterHeight);
    this.amir.setDepth(10);

    // =====================================
    // 17 — ZAHRA
    // =====================================

    this.zahra = this.add.sprite(
      90,
      this.characterFeetY,
      'zahra-idle-0'
    );

    this.zahra.setOrigin(0.5, 1);
    this.scaleCharacter(this.zahra, this.characterHeight);
    this.zahra.setDepth(9);

    this.amir.on('animationupdate', () => {
      this.scaleCharacter(
        this.amir,
        this.characterHeight
      );
    });

    this.zahra.on('animationupdate', () => {
      this.scaleCharacter(
        this.zahra,
        this.characterHeight
      );
    });

    // =====================================
    // 18 — CAMERA
    // =====================================

    this.cameras.main.setBounds(
      0,
      0,
      gardenWidth,
      gameHeight
    );

    this.cameras.main.startFollow(
      this.amir,
      true,
      0.1,
      0.1
    );

    this.cameras.main.setFollowOffset(-120, 0);

    // =====================================
    // 19 — CONTROLS
    // =====================================

    this.cursors =
      this.input.keyboard.createCursorKeys();

      this.wasd = this.input.keyboard.addKeys({
        left: 'A',
        right: 'D',
        up: 'W'
      });

    this.jumpKey = this.input.keyboard.addKey(
      Phaser.Input.Keyboard.KeyCodes.SPACE
    );

    this.amirSpeed = 180;
    this.zahraSpeed = 210;
    this.followDistance = 80;

    // =====================================
    // 20 — JUMP PHYSICS
    // =====================================

    this.jumpVelocity = -580;
    this.jumpGravity = 1000;

    this.characterPhysics = {
      amir: {
        velocityY: 0,
        grounded: true,
        supportY: this.characterFeetY,
        jumping: false
      },
      zahra: {
        velocityY: 0,
        grounded: true,
        supportY: this.characterFeetY,
        jumping: false
      }
    };

    this.zahraJumpDelay = -1;
  }

  // =====================================
  // UPDATE COLLECTIBLE COUNTERS
  // =====================================

  refreshCollectibleHud() {
    const counts = this.collectibleCounts;

    this.collectibleHudCounts.pomegranate.setText(
      `${counts.pomegranate}/20`
    );

    this.collectibleHudCounts.watermelon.setText(
      `${counts.watermelon}/15`
    );

    this.collectibleHudCounts.ajil.setText(
      `${counts.ajil}/15`
    );
  }

  // =====================================
  // COLLECTIBLE PICKUP AND SPARKLES
  // =====================================

  checkCollectibles() {
    const playerCenterY =
      this.amir.y - this.characterHeight / 2;

    for (const item of this.collectibles) {
      if (item.collected) continue;

      const closeHorizontally =
        Math.abs(this.amir.x - item.sprite.x) < 44;

      const closeVertically =
        Math.abs(playerCenterY - item.sprite.y) < 65;

      if (!closeHorizontally || !closeVertically) {
        continue;
      }

      item.collected = true;
      this.sound.play('collectSfx', { volume: 0.25 });

      const sprite = item.sprite;
      const x = sprite.x;
      const y = sprite.y;

      this.collectibleCounts[item.type]++;
      this.collectedCount++;
      this.refreshCollectibleHud();

      const sparkleColors = [
        0xffd76a,
        0xfff0b3,
        0xffffff,
        0xffb347
      ];

      for (let i = 0; i < 10; i++) {
        const angle = (Math.PI * 2 * i) / 10;
        const distance = Phaser.Math.Between(30, 65);

        const sparkle = this.add.circle(
          x,
          y,
          Phaser.Math.Between(2, 5),
          sparkleColors[i % sparkleColors.length]
        );

        sparkle.setDepth(20);

        this.tweens.add({
          targets: sparkle,
          x: x + Math.cos(angle) * distance,
          y: y + Math.sin(angle) * distance - 15,
          alpha: 0,
          scale: 0,
          duration: 550,
          ease: 'Cubic.easeOut',
          onComplete: () => sparkle.destroy()
        });
      }

      this.tweens.add({
        targets: sprite,
        y: y - 30,
        scaleX: sprite.scaleX * 1.35,
        scaleY: sprite.scaleY * 1.35,
        alpha: 0,
        duration: 400,
        ease: 'Cubic.easeOut',
        onComplete: () => sprite.destroy()
      });
    }
  }

  // =====================================
  // LEVEL 2 ENDING
  // =====================================

  
  checkLevelEnding() {
    if (this.endingTriggered) return;

    const reachedGrandma = this.amir.x >= 5850;

   const enoughCollected =
  this.collectedCount >= 40;

    // Show reminder when approaching Grandma
    if (reachedGrandma && !enoughCollected) {
      if (!this.missingItemsWarningShown) {
        this.missingItemsWarningShown = true;

        this.missingItemsText.setVisible(true);
        this.missingItemsText.setAlpha(1);

        this.time.delayedCall(4000, () => {
          this.missingItemsText.setVisible(false);
        });
      }

      return;
    }

    // Allow reminder to appear again on a later visit
    if (!reachedGrandma) {
      this.missingItemsWarningShown = false;
      return;
    }

    // All 50 collected and Grandma reached
    this.endingTriggered = true;
    hideMobileControls(this);
    this.sound.play('rewardSfx', { volume: 0.40 });

    // Position the children before the reward baskets
    this.amir.setPosition(5850, this.characterFeetY);
    this.zahra.setPosition(5770, this.characterFeetY);

    // Both children face Grandma
    this.amir.setFlipX(false);
    this.zahra.setFlipX(false);

    // Switch to idle animations
    this.amir.stop();
    this.amir.setTexture('amir-idle');
    this.scaleCharacter(this.amir, this.characterHeight);

    this.zahra.play('level2-zahra-idle', true);

    this.endingText.setText(
      this.collectedCount === 50
        ? 'All 50 items collected!'
        : 'The Yalda Garden is complete!'
    );

    this.endingText.setVisible(true);
    this.endingText.setAlpha(0);
    this.endingText.setScale(0.9);

    this.tweens.add({
      targets: this.endingText,
      alpha: 1,
      scale: 1,
      duration: 800,
      ease: 'Back.easeOut'
    });

        // Transition to the garden dialogue
    this.time.delayedCall(2500, () => {
      this.cameras.main.fadeOut(700);

      this.cameras.main.once(
        'camerafadeoutcomplete',
        () => {
          this.scene.start('DialogueScene', {
            nextScene: 'Level3'
          });
        }
      );
    });

    // Celebration sparkles
    const colors = [
      0xffd76a,
      0xfff0b3,
      0xffffff,
      0xffb347
    ];

    for (let i = 0; i < 30; i++) {
      const x = Phaser.Math.Between(5940, 6200);
      const y = Phaser.Math.Between(425, 500);

      const sparkle = this.add.circle(
        x,
        y,
        Phaser.Math.Between(2, 5),
        colors[i % colors.length]
      );

      sparkle.setDepth(30);

      this.tweens.add({
        targets: sparkle,
        x: x + Phaser.Math.Between(-45, 45),
        y: y - Phaser.Math.Between(55, 120),
        alpha: 0,
        scale: 0,
        duration: Phaser.Math.Between(900, 1600),
        delay: Phaser.Math.Between(0, 350),
        ease: 'Sine.easeOut',
        onComplete: () => sparkle.destroy()
      });
    }
  }


  // =====================================
  // KEEP CHARACTER HEIGHT CONSISTENT
  // =====================================

  scaleCharacter(sprite, height) {
    sprite.setScale(height / sprite.height);
  }

  // =====================================
  // CHECK PLATFORM SUPPORT
  // =====================================

  getSupportingPlatform(sprite) {
    const feetY = sprite.y;

    return this.landingPlatforms.find(p =>
      sprite.x >= p.left &&
      sprite.x <= p.right &&
      Math.abs(feetY - p.top) <= 3
    );
  }

  // =====================================
  // START JUMP
  // =====================================

  startJump(who) {
    const physics = this.characterPhysics[who];

    if (!physics.grounded) {
      return false;
    }

    physics.grounded = false;
    physics.jumping = true;
    physics.velocityY = this.jumpVelocity;

    this[who].play(
      `level2-${who}-jump`,
      true
    );

    return true;
  }

  // =====================================
  // PLATFORM AND GRAVITY PHYSICS
  // =====================================

  updateCharacterPhysics(who, dt) {
    const sprite = this[who];
    const physics = this.characterPhysics[who];
    const groundY = this.characterFeetY;

    if (physics.grounded) {
      const onPlatform =
        this.getSupportingPlatform(sprite);

      const onGround =
        Math.abs(sprite.y - groundY) <= 3;

      if (onPlatform) {
        physics.supportY = onPlatform.top;
        sprite.y = onPlatform.top;
      } else if (onGround) {
        physics.supportY = groundY;
        sprite.y = groundY;
      } else {
        physics.grounded = false;
        physics.jumping = false;
        physics.velocityY = 0;
      }
    }

    if (!physics.grounded) {
      const previousFeetY = sprite.y;

      physics.velocityY +=
        this.jumpGravity * dt;

      const nextFeetY =
        previousFeetY + physics.velocityY * dt;

      if (physics.velocityY >= 0) {
        const possibleLandings =
          this.landingPlatforms
            .filter(p =>
              sprite.x >= p.left &&
              sprite.x <= p.right &&
              previousFeetY <= p.top &&
              nextFeetY >= p.top
            )
            .sort((a, b) => a.top - b.top);

        if (possibleLandings.length > 0) {
          const landing = possibleLandings[0];

          sprite.y = landing.top;
          physics.velocityY = 0;
          physics.grounded = true;
          physics.jumping = false;
          physics.supportY = landing.top;

          return;
        }

        if (
          previousFeetY <= groundY &&
          nextFeetY >= groundY
        ) {
          sprite.y = groundY;
          physics.velocityY = 0;
          physics.grounded = true;
          physics.jumping = false;
          physics.supportY = groundY;

          return;
        }
      }

      sprite.y = nextFeetY;
    }
  }

  // =====================================
  // CHARACTER ANIMATION HELPER
  // =====================================

  updateCharacterAnimation(who, moving) {
    const sprite = this[who];
    const physics = this.characterPhysics[who];

    if (!physics.grounded) {
      return;
    }

    if (moving) {
      const key = `level2-${who}-walk`;

      if (
        sprite.anims.currentAnim?.key !== key ||
        !sprite.anims.isPlaying
      ) {
        sprite.play(key);
      }
    } else if (who === 'zahra') {
      if (
        sprite.anims.currentAnim?.key !==
          'level2-zahra-idle' ||
        !sprite.anims.isPlaying
      ) {
        sprite.play('level2-zahra-idle');
      }
    } else {
      if (sprite.anims.isPlaying) {
        sprite.stop();
      }

      if (sprite.texture.key !== 'amir-idle') {
        sprite.setTexture('amir-idle');
      }
    }

    this.scaleCharacter(
      sprite,
      this.characterHeight
    );
  }

  // =====================================
  // UPDATE
  // =====================================

update(time, delta) {
    if (this.endingTriggered) return;

    const dt = Math.min(delta / 1000, 0.05);

    // 1 — HORIZONTAL INPUT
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

    // 2 — MOVE AMIR
    if (direction !== 0) {
      this.amir.x = Phaser.Math.Clamp(
        this.amir.x + direction * this.amirSpeed * dt,
        40,
        this.gardenWidth - 40
      );

      this.amir.setFlipX(direction < 0);
    }

    // 3 — ZAHRA FOLLOWS AMIR
    const distance =
      this.amir.x - this.zahra.x;

    let zahraMoving = false;

    if (
      Math.abs(distance) > this.followDistance
    ) {
      const zahraDirection = Math.sign(distance);

      const movement = Math.min(
        Math.abs(distance) - this.followDistance,
        this.zahraSpeed * dt
      );

      this.zahra.x +=
        zahraDirection * movement;

      this.zahra.setFlipX(
        zahraDirection < 0
      );

      zahraMoving = true;
    }

    // 4 — AMIR JUMPS
    const mobileJumpPressed = consumeMobileJump();

    if (
      Phaser.Input.Keyboard.JustDown(this.jumpKey) ||
      Phaser.Input.Keyboard.JustDown(this.wasd.up) ||
      Phaser.Input.Keyboard.JustDown(this.cursors.up) ||
      mobileJumpPressed
    ) {
        const jumped = this.startJump('amir');

        if (jumped) {
          this.zahraJumpDelay = 180;
        }
      }
    // 5 — DELAYED ZAHRA JUMP
    if (this.zahraJumpDelay >= 0) {
      this.zahraJumpDelay -= delta;

      if (this.zahraJumpDelay <= 0) {
        this.zahraJumpDelay = -1;
        this.startJump('zahra');
      }
    }

    // 6 — PHYSICS
    this.updateCharacterPhysics('amir', dt);
    this.updateCharacterPhysics('zahra', dt);

    // 7 — COLLECTIBLES AND ENDING
    this.checkCollectibles();
    this.checkLevelEnding();

    if (this.endingTriggered) return;

    // 8 — ANIMATIONS
    this.updateCharacterAnimation(
      'amir',
      direction !== 0
    );

    this.updateCharacterAnimation(
      'zahra',
      zahraMoving
    );
  }
}

export default Level2;
