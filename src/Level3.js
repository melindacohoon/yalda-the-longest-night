import Phaser from 'phaser';
import { poetryDialogue } from './PoetryDialogue.js';
import { playMusic } from './MusicManager.js';
import { enablePause } from './PauseMenu.js';
import { createLoadingScreen } from './LoadingScreen.js';

import {
  mobileInput,
  showMobileControls,
  hideMobileControls,
  consumeMobileJump,
  isTouchDevice
} from './MobileControls.js';

// =====================================
// LEVEL 3 — THE POET'S GIFT
// =====================================

const WORLD_WIDTH = 6800;

// =====================================
// CHARACTER ASSETS
// =====================================

const amirFrames = import.meta.glob(
  './assets/Characters/Amir/amir_walk_*.png',
  { eager: true, query: '?url', import: 'default' }
);

const amirJumpFrames = import.meta.glob(
  './assets/Characters/Amir/amir_jump_*.png',
  { eager: true, query: '?url', import: 'default' }
);

const zahraFrames = import.meta.glob(
  './assets/Characters/walk/*.png',
  { eager: true, query: '?url', import: 'default' }
);

const zahraJumpFrames = import.meta.glob(
  './assets/Characters/jump/*.png',
  { eager: true, query: '?url', import: 'default' }
);

// =====================================
// BACKGROUND ASSETS
// =====================================

import duskSky from './level3background/Dusk Sky.png';
import palaceEntrance from './level3background/Persian Palace Entrance in Snow.png';
import palaceDome from './level3background/Snow-Capped Persian Mosaic Pavilion Dome.png';
import courtyardTile from './level3background/Snow-Dusted Stone Courtyard Tile.png';
import snowGround from './level3background/Snow Ground.png';
import persianArcade from './level3background/Snow-Capped Persian Tile Arcade.png';
import persianFountain from './level3background/Snowy Persian Star Fountain.png';
import grandmaBench from './level3background/Grandma Reading on Bench.png';
import cypressTree from './level3background/Snow-Covered Cypress Tree.png';
import floatingBook from './level3background/Floating Book.png';
import bookshelfLarge from './level3background/Bookshelf - Large.png';
import bookshelfMedium from './level3background/Bookshelf - Medium.png';
import bookshelfSmall from './level3background/Bookshelf - Small.png';
import lavenderPanorama from './level3background/Lavender Sunset Mountain Forest Panorama.png';
import illuminatedBook from './assets/Collectibles/book.png';
import persianScroll from './assets/Collectibles/scroll.png';
import divanHafez from './level3background/Illuminated Divan of Hafez in Snow.png';
import finalGrandmaIdle from './assets/Characters/MamanBozorg/maman_bozorg_idle_02.png';

const letterAssets = import.meta.glob(
  './assets/Collectibles/Ornate Persian * Tile.png',
  { eager: true, query: '?url', import: 'default' }
);

// =====================================
// LEVEL 3 SCENE
// =====================================

export default class Level3 extends Phaser.Scene {

  constructor() {
    super('Level3');
  }

  // =====================================
  // PRELOAD
  // =====================================

  preload() {

    createLoadingScreen(this, "Preparing The Poet's Gift...");

    const images = {
      duskSky,
      palaceEntrance,
      palaceDome,
      courtyardTile,
      snowGround,
      persianArcade,
      persianFountain,
      grandmaBench,
      cypressTree,
      floatingBook,
      bookshelfLarge,
      bookshelfMedium,
      bookshelfSmall,
      lavenderPanorama,
      illuminatedBook,
      persianScroll,
      divanHafez,
      finalGrandmaIdle
    };

    Object.entries(images).forEach(([key, url]) => {
      this.load.image(key, url);
    });

    // PERSIAN LETTER TILES
    const letterNames = [
      'Dal', 'Yeh', 'Vav', 'Alif',
      'Nun', 'He', 'Fe', 'Za'
    ];

    letterNames.forEach(name => {

      const path =
        `./assets/Collectibles/Ornate Persian ${name} Tile.png`;

      if (letterAssets[path]) {
        this.load.image(
          `letter${name}`,
          letterAssets[path]
        );
      } else {
        console.warn('Missing Persian letter asset:', path);
      }

    });

    // CHARACTER FRAME COUNTS
    this.amirFrameCount = Object.keys(amirFrames).length;
    this.amirJumpFrameCount =
      Object.keys(amirJumpFrames).length;

    this.zahraFrameCount = Object.keys(zahraFrames).length;
    this.zahraJumpFrameCount =
      Object.keys(zahraJumpFrames).length;

    // LOAD CHARACTER FRAMES
    const loadFrames = (collection, prefix) => {

      Object.keys(collection)
        .sort((a, b) =>
          a.localeCompare(b, undefined, { numeric: true })
        )
        .forEach((path, index) => {
          this.load.image(
            `${prefix}${index}`,
            collection[path]
          );
        });

    };

    loadFrames(amirFrames, 'amirWalk');
    loadFrames(amirJumpFrames, 'amirJump');
    loadFrames(zahraFrames, 'zahraWalk');
    loadFrames(zahraJumpFrames, 'zahraJump');
  }

  // =====================================
  // CREATE
  // =====================================

  create() {

    enablePause(this);
    
    playMusic(this, 'hafezMusic', 0.30);
    showMobileControls(this);

    const { width, height } = this.scale;

    this.levelCompleted = false;
    this.endingWarningShown = false;

    this.cameras.main.setBounds(
      0,
      -350,
      WORLD_WIDTH,
      height + 350
    );

    // =====================================
    // 1 — DUSK SKY
    // =====================================

    const sky = this.add.image(
      width / 2,
      height / 2,
      'duskSky'
    );

    sky.setDisplaySize(width, height * 1.2);
    sky.y = height / 2 - height * 0.08;
    sky.setDepth(-100);
    sky.setScrollFactor(0);

    // =====================================
    // 2 — LAVENDER MOUNTAIN PANORAMA
    // =====================================

    const panoramaTexture = this.textures
      .get('lavenderPanorama')
      .getSourceImage();

    const panoramaWidth = width * 1.65;

    const panoramaHeight = panoramaWidth * (
      panoramaTexture.height / panoramaTexture.width
    );

    const panoramaBottom = height * 1.02;
    const panoramaOverlap = 45;
    const panoramaStep = panoramaWidth - panoramaOverlap;

    for (
      let x = -panoramaWidth;
      x < WORLD_WIDTH + panoramaWidth;
      x += panoramaStep
    ) {

      const panorama = this.add.image(
        x,
        panoramaBottom,
        'lavenderPanorama'
      );

      panorama.setOrigin(0, 1);

      panorama.setDisplaySize(
        panoramaWidth,
        panoramaHeight
      );

      panorama.setDepth(-90);
      panorama.setScrollFactor(0.12);

      const index = Math.round(
        (x + panoramaWidth) / panoramaStep
      );

      panorama.setFlipX(index % 2 === 1);
    }

    // =====================================
    // 3 — PERSIAN PALACE
    // =====================================

    const palace = this.add.image(
      width / 2,
      height * 0.82,
      'palaceEntrance'
    );

    const palaceScale =
      (width * 0.65) / palace.width;

    palace.setScale(palaceScale);
    palace.setOrigin(0.5, 1);

    palace.setPosition(
      width / 2,
      height * 0.82
    );

    palace.setDepth(-80);
    palace.setScrollFactor(1);

    // =====================================
    // 4 — PALACE DOME
    // =====================================

    const dome = this.add.image(
      width / 2,
      height * 0.43,
      'palaceDome'
    );

    const domeScale =
      (width * 0.40) / dome.width;

    dome.setScale(domeScale);
    dome.setOrigin(0.5, 1);

    dome.setPosition(
      width / 2,
      height * 0.48
    );

    dome.setDepth(-85);
    dome.setScrollFactor(1);

    // =====================================
    // 5 — COURTYARD FLOOR
    // =====================================

    const floorTop = height * 0.74;
    const floorHeight = height - floorTop;

    const courtyard = this.add.image(
      0,
      floorTop,
      'courtyardTile'
    );

    courtyard.setOrigin(0, 0);

    courtyard.setDisplaySize(
      width,
      floorHeight
    );

    courtyard.setDepth(-70);

    // =====================================
    // 6 — SNOW GROUND
    // =====================================

    for (
      let x = 0;
      x < WORLD_WIDTH;
      x += width
    ) {

      const snow = this.add.image(
        x,
        height,
        'snowGround'
      );

      snow.setOrigin(0, 1);

      snow.setDisplaySize(
        width,
        height * 0.65
      );

      snow.setDepth(-75);

      const tileIndex = Math.floor(x / width);

      snow.setFlipX(tileIndex % 2 === 1);
    }

    // =====================================
    // 7 — PERSIAN TILE ARCADES
    // =====================================

    const arcadeWidth = width * 0.65;

    const arcadeTexture = this.textures
      .get('persianArcade')
      .getSourceImage();

    const arcadeHeight = arcadeWidth * (
      arcadeTexture.height / arcadeTexture.width
    );

    const overlap = 2;

    for (
      let x = 0;
      x < WORLD_WIDTH + arcadeWidth;
      x += arcadeWidth - overlap
    ) {

      const arcade = this.add.image(
        x,
        height * 0.78,
        'persianArcade'
      );

      arcade.setOrigin(0, 1);

      arcade.setDisplaySize(
        arcadeWidth,
        arcadeHeight
      );

      arcade.setDepth(-83);
      arcade.setScrollFactor(1);
    }

    // =====================================
    // 8 — PERSIAN STAR FOUNTAIN
    // =====================================

    const fountain = this.add.image(
      width * 0.72,
      height * 0.93,
      'persianFountain'
    );

    const fountainScale =
      (width * 0.27) / fountain.width;

    fountain.setScale(fountainScale);
    fountain.setOrigin(0.5, 1);
    fountain.setDepth(-60);
    fountain.setScrollFactor(1);

    // =====================================
    // 9 — CYPRESS TREES
    // =====================================

    const arcadeSpacing = arcadeWidth - overlap;

    for (
      let x = arcadeSpacing * 2;
      x < WORLD_WIDTH;
      x += arcadeSpacing
    ) {

      const tree = this.add.image(
        x,
        height * 0.82,
        'cypressTree'
      );

      tree.setOrigin(0.5, 1);
      tree.setScale(0.22);
      tree.setDepth(-72);
      tree.setScrollFactor(1);
    }

    const palaceGapTree = this.add.image(
      width * 0.02,
      height * 0.82,
      'cypressTree'
    );

    palaceGapTree.setOrigin(0.5, 1);
    palaceGapTree.setScale(0.22);
    palaceGapTree.setDepth(-79);
    palaceGapTree.setScrollFactor(1);

    // =====================================
    // 10 — GRANDMA READING ON BENCH
    // =====================================

    const grandma = this.add.image(
      width * 0.18,
      height * 0.83,
      'grandmaBench'
    );

    grandma.setDisplaySize(230, 155);
    grandma.setDepth(20);
    grandma.setScrollFactor(1);

    // =====================================
    // FINAL DIVAN OF HAFEZ AND GRANDMA
    // =====================================

    const finalBookX = 6450;
    const finalBookY = height * 0.96;

    // OUTER GOLDEN GLOW
    this.divanGlow = this.add.circle(
      finalBookX,
      finalBookY - 115,
      145,
      0xFFD700,
      0.25
    )
      .setDepth(17)
      .setAlpha(0);

    // INNER GOLDEN GLOW
    this.divanInnerGlow = this.add.circle(
      finalBookX,
      finalBookY - 115,
      105,
      0xFFF3A0,
      0.35
    )
      .setDepth(18)
      .setAlpha(0);

    // FINAL DIVAN OF HAFEZ
    this.finalDivan = this.add.image(
      finalBookX,
      finalBookY,
      'divanHafez'
    )
      .setOrigin(0.5, 1)
      .setDisplaySize(540, 360)
      .setScrollFactor(1)
      .setDepth(24);

    // GRANDMA FACING ZAHRA AND AMIR
    this.finalGrandma = this.add.image(
      6710,
      height * 0.98,
      'finalGrandmaIdle'
    )
      .setOrigin(0.5, 1)
      .setDisplaySize(140, 253)
      .setFlipX(true)
      .setScrollFactor(1)
      .setDepth(26);

    // =====================================
    // 11 — FLOATING BOOKS AND BOOKSHELVES
    // =====================================

    this.bookPlatforms = [];

    const platformLayout = [

      // FIRST FOUR FLOATING BOOKS
      { x: 750, y: 505, key: 'floatingBook', w: 280, h: 140 },
      { x: 1015, y: 485, key: 'floatingBook', w: 280, h: 140 },
      { x: 1280, y: 450, key: 'floatingBook', w: 280, h: 140 },
      { x: 1545, y: 425, key: 'floatingBook', w: 280, h: 140 },

      // LARGE AND MEDIUM BOOKSHELVES
      { x: 1850, y: 600, key: 'bookshelfLarge', w: 420, h: 310 },
      { x: 2150, y: 575, key: 'bookshelfMedium', w: 320, h: 235 },

      // MIDDLE PLATFORMS
      { x: 2530, y: 620, key: 'bookshelfSmall', w: 260, h: 190 },
      { x: 2780, y: 555, key: 'floatingBook', w: 280, h: 140 },
      { x: 3030, y: 620, key: 'bookshelfSmall', w: 260, h: 190 },
      { x: 3280, y: 555, key: 'floatingBook', w: 280, h: 140 },
      { x: 3530, y: 620, key: 'bookshelfSmall', w: 260, h: 190 },
      { x: 3770, y: 575, key: 'bookshelfMedium', w: 320, h: 235 },

      // FINAL NINE PERSIAN LETTER PLATFORMS
      { x: 4030, y: 550, key: 'floatingBook', w: 280, h: 140 },
      { x: 4280, y: 525, key: 'floatingBook', w: 280, h: 140 },
      { x: 4530, y: 500, key: 'floatingBook', w: 280, h: 140 },
      { x: 4780, y: 475, key: 'floatingBook', w: 280, h: 140 },
      { x: 5030, y: 450, key: 'floatingBook', w: 280, h: 140 },
      { x: 5280, y: 425, key: 'floatingBook', w: 280, h: 140 },
      { x: 5530, y: 400, key: 'floatingBook', w: 280, h: 140 },
      { x: 5780, y: 375, key: 'floatingBook', w: 280, h: 140 },
      { x: 6030, y: 350, key: 'floatingBook', w: 280, h: 140 }

    ];

    platformLayout.forEach(p => {

      const platform = this.add.image(
        p.x,
        p.y,
        p.key
      );

      const platformWidth =
        p.key === 'floatingBook' ? 280 : p.w;

      const platformHeight =
        p.key === 'floatingBook' ? 140 : p.h;

      platform.setDisplaySize(
        platformWidth,
        platformHeight
      );

      platform.setOrigin(0.5, 1);
      platform.setDepth(10);

      const isBook = p.key === 'floatingBook';

      this.bookPlatforms.push({

        x: p.x,

        left: p.x - platformWidth *
          (isBook ? 0.38 : 0.40),

        right: p.x + platformWidth *
          (isBook ? 0.38 : 0.40),

        top: isBook
          ? p.y - platformHeight * 0.65
          : p.key === 'bookshelfLarge'
            ? p.y - platformHeight * 0.82
            : p.key === 'bookshelfMedium'
              ? p.y - platformHeight * 0.75
              : p.y - platformHeight * 0.65

      });

    });

    // =====================================
    // 12 — BOOKS AND SCROLLS
    // =====================================

      this.collectibles = [];
      this.collectedCount = 0;
      this.bookCount = 0;
      this.scrollCount = 0;
      this.letterCount = 0;

    const collectiblePositions = [

      // FIRST FOUR FLOATING BOOKS
      [750, 325],
      [1015, 305],
      [1280, 270],
      [1545, 245],

      // SNOW BETWEEN FIRST PLATFORMS
      [875, 490],
      [1370, 490],

      // BOOKSHELVES
      [1850, 240],
      [2150, 335],

      // SNOW AROUND BOOKSHELVES
      [1720, height * 0.85 - 20],
      [2350, height * 0.85 - 20],

      // MIDDLE PLATFORMS
      [5900, 490],
      [2780, 345],
      [5900, 490],
      [3280, 345],
      [3530, 380],
      [3770, 335],

      // SNOW THROUGH MIDDLE
      [2670, height * 0.85 - 20],
      [3420, height * 0.85 - 20],

      // SNOW UNDER DIVAN HAFEZ PLATFORMS
      [4170, height * 0.85 - 20],
      [4580, height * 0.85 - 20],
      [5120, height * 0.85 - 20],
      [5660, height * 0.85 - 20],
      [6210, height * 0.85 - 20],
      [6100, height * 0.85 - 20]

    ];

    this.totalRegularCollectibles =
      collectiblePositions.length;

    this.totalBooks = Math.ceil(
      collectiblePositions.length / 2
    );

    this.totalScrolls = Math.floor(
      collectiblePositions.length / 2
    );

    collectiblePositions.forEach(([x, y], index) => {

      const key = index % 2 === 0
        ? 'illuminatedBook'
        : 'persianScroll';

      const collectible = this.add.image(x, y, key);

      collectible.setDisplaySize(80, 80);
      collectible.setDepth(20);

      // GOLDEN OUTER GLOW
      const outerGlow = this.add.circle(
        x, y, 49, 0xFFD700, 0.25
      );

      outerGlow.setDepth(18);

      // WHITE INNER GLOW
      const glow = this.add.circle(
        x, y, 36, 0xFFFFFF, 0.45
      );

      glow.setDepth(19);

      // BRIGHT GOLDEN RING
      const ring = this.add.circle(
        x, y, 44, 0xFFF3A0, 0
      );

      ring.setStrokeStyle(3, 0xFFF5B0, 0.85);
      ring.setDepth(19);

      // TWINKLING STAR
      const sparkle = this.add.star(
        x + 25,
        y - 28,
        4,
        2,
        8,
        0xFFFFFF,
        1
      );

      sparkle.setDepth(22);

      // FLOAT ALL PARTS TOGETHER
      this.tweens.add({
        targets: [
          collectible,
          glow,
          outerGlow,
          ring,
          sparkle
        ],
        y: '-=9',
        duration: 1100,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut'
      });

      // PULSING LIGHT
      this.tweens.add({
        targets: [outerGlow, glow, ring],
        alpha: { from: 0.65, to: 1 },
        scale: { from: 0.9, to: 1.12 },
        duration: 850,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut'
      });

      // TWINKLING STAR
      this.tweens.add({
        targets: sparkle,
        alpha: { from: 0.2, to: 1 },
        angle: 180,
        duration: 1100,
        yoyo: true,
        repeat: -1
      });

      this.collectibles.push({
        sprite: collectible,
        glow,
        outerGlow,
        ring,
        sparkle,
        type: key,
        collected: false
      });

    });

    // =====================================
    // 13 — NINE REQUIRED PERSIAN LETTERS
    // دیوان حافظ
    // =====================================

    this.letterCollectibles = [];

    const letterLayout = [
      { x: 4030, y: 375, key: 'letterDal' },
      { x: 4280, y: 350, key: 'letterYeh' },
      { x: 4530, y: 325, key: 'letterVav' },
      { x: 4780, y: 300, key: 'letterAlif' },
      { x: 5030, y: 275, key: 'letterNun' },
      { x: 5280, y: 250, key: 'letterHe' },
      { x: 5530, y: 225, key: 'letterAlif' },
      { x: 5780, y: 200, key: 'letterFe' },
      { x: 6030, y: 175, key: 'letterZa' }
    ];

    letterLayout.forEach(({ x, y, key }) => {

      if (!this.textures.exists(key)) {
        console.warn('Missing letter texture:', key);
        return;
      }

      const tile = this.add.image(x, y, key);

      tile.setDisplaySize(78, 78);
      tile.setDepth(21);

      this.tweens.add({
        targets: tile,
        y: y - 8,
        duration: 1250,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut'
      });

      this.letterCollectibles.push({
        sprite: tile,
        key,
        collected: false
      });

    });

    // =====================================
    // 14 — LEVEL TITLE
    // SAME STYLE AS LEVEL 2
    // =====================================

    this.add.text(
      20,
      18,
      "The Poet's Gift",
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
      .setDepth(1000);

        // =====================================
        // 15 — COLLECTIBLE COUNTERS
        // STACKED TOP RIGHT
        // =====================================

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

        // BOOK ICON
        this.add.image(
          width - 105,
          35,
          'illuminatedBook'
        )
          .setDisplaySize(38, 38)
          .setScrollFactor(0)
          .setDepth(1001);

        // BOOK COUNTER
        this.bookText = this.add.text(
          width - 80,
          18,
          `0/${this.totalBooks}`,
          hudStyle
        )
          .setScrollFactor(0)
          .setDepth(1000);

        // SCROLL ICON
        this.add.image(
          width - 105,
          78,
          'persianScroll'
        )
          .setDisplaySize(38, 38)
          .setScrollFactor(0)
          .setDepth(1001);

        // SCROLL COUNTER
        this.scrollText = this.add.text(
          width - 80,
          61,
          `0/${this.totalScrolls}`,
          hudStyle
        )
          .setScrollFactor(0)
          .setDepth(1000);

        // PERSIAN LETTER ICON
        this.add.image(
          width - 105,
          121,
          'letterDal'
        )
          .setDisplaySize(38, 38)
          .setScrollFactor(0)
          .setDepth(1001);

        // PERSIAN LETTER COUNTER
        this.letterText = this.add.text(
          width - 80,
          104,
          '0/9',
          hudStyle
        )
          .setScrollFactor(0)
          .setDepth(1000);

    // =====================================
    // INTRODUCTION CONTROLS
    // =====================================

      const tutorialText = this.add.text(
          width / 2,
          190,
          isTouchDevice()
              ? 'Use arrows to move\nTap JUMP to jump\n\nCollect books, scrolls, and Persian letters!'
              : '←  →   Move\nSPACE   Jump\n\nCollect books, scrolls, and Persian letters!',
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
    tutorialText.setDepth(1002);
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
    // 16 — ENDING MESSAGES
    // =====================================

    const messageStyle = {
      fontFamily: 'Georgia, serif',
      fontSize: '25px',
      fontStyle: 'bold',
      color: '#ffe3a0',
      align: 'center',
      stroke: '#40200f',
      strokeThickness: 5,
      backgroundColor: 'rgba(10, 20, 45, 0.85)',
      padding: {
        x: 20,
        y: 15
      },
      shadow: {
        offsetX: 0,
        offsetY: 0,
        color: '#ffba45',
        blur: 12,
        fill: true
      }
    };

    this.missingLettersText = this.add.text(
      width / 2,
      height / 2,
      'Collect all nine Persian letters\nbefore completing the level!',
      messageStyle
    );

    this.missingLettersText.setOrigin(0.5);
    this.missingLettersText.setScrollFactor(0);
    this.missingLettersText.setDepth(2000);
    this.missingLettersText.setVisible(false);

    this.endingText = this.add.text(
      width / 2,
      height * 0.25,
      'You collected all nine Persian letters!\nYou unlocked Divan-e Hafez!\nدیوان حافظ',
      {
        ...messageStyle,
        fontSize: '25px',
        lineSpacing: 8
      }
    );

    this.endingText.setOrigin(0.5);
    this.endingText.setScrollFactor(0);
    this.endingText.setDepth(2000);
    this.endingText.setVisible(false);

    // =====================================
    // 17 — CHARACTER ANIMATIONS
    // =====================================

    const createAnimation = (
      key,
      prefix,
      count,
      frameRate,
      repeat
    ) => {

      if (count === 0 || this.anims.exists(key)) {
        return;
      }

      this.anims.create({
        key,
        frames: Array.from(
          { length: count },
          (_, i) => ({
            key: `${prefix}${i}`
          })
        ),
        frameRate,
        repeat
      });

    };

    createAnimation(
      'zahraWalkLevel3',
      'zahraWalk',
      this.zahraFrameCount,
      10,
      -1
    );

    createAnimation(
      'amirWalkLevel3',
      'amirWalk',
      this.amirFrameCount,
      10,
      -1
    );

    createAnimation(
      'zahraJumpLevel3',
      'zahraJump',
      this.zahraJumpFrameCount,
      10,
      -1
    );

    createAnimation(
      'amirJumpLevel3',
      'amirJump',
      this.amirJumpFrameCount,
      10,
      -1
    );

    // =====================================
    // 18 — ZAHRA
    // =====================================

    this.zahra = this.add.sprite(
      width * 0.48,
      height * 0.85,
      'zahraWalk0'
    );

    this.characterHeight = 120;

      this.zahra.setScale(
        this.characterHeight / this.zahra.height
      );
    this.zahra.setDepth(30);

    this.cameras.main.startFollow(
      this.zahra,
      false,
      0.08,
      0.06
    );

    // =====================================
    // 19 — AMIR
    // =====================================

    this.amir = this.add.sprite(
      width * 0.42,
      height * 0.85,
      'amirWalk0'
    );

    this.amir.setScale(
      this.characterHeight / this.amir.height
    );    
    this.amir.setDepth(29);

    // =====================================
    // 20 — MOVEMENT CONTROLS
    // =====================================

    this.cursors =
      this.input.keyboard.createCursorKeys();

    this.wasd = this.input.keyboard.addKeys({
      up: 'W',
      down: 'S',
      left: 'A',
      right: 'D'
    });

    this.moveSpeed = 180;

    // =====================================
    // 21 — JUMP SETTINGS
    // =====================================

    this.spacebar = this.input.keyboard.addKey(
      Phaser.Input.Keyboard.KeyCodes.SPACE
    );

    this.groundY = height * 0.85;

    this.jumpVelocity = 0;
    this.jumpStrength = -15.5;
    this.gravity = 0.65;
    this.isJumping = false;

    console.log('Level 3 created successfully');
  }

  // =====================================
  // GOLD AND WHITE SPARKLE BURST
  // =====================================

  createBookSparkles(x, y) {

    for (let i = 0; i < 12; i++) {

      const angle = (Math.PI * 2 * i) / 12;
      const distance = Phaser.Math.Between(35, 75);

      const particle = this.add.star(
        x,
        y,
        4,
        2,
        Phaser.Math.Between(4, 8),
        i % 3 === 0 ? 0xFFFFFF : 0xFFD700,
        1
      );

      particle.setDepth(50);

      this.tweens.add({
        targets: particle,
        x: x + Math.cos(angle) * distance,
        y: y + Math.sin(angle) * distance,
        alpha: 0,
        scale: 0,
        duration: 450,
        ease: 'Cubic.easeOut',
        onComplete: () => particle.destroy()
      });
    }

    const flash = this.add.circle(
      x,
      y,
      25,
      0xFFFFFF,
      0.9
    );

    flash.setDepth(49);

    this.tweens.add({
      targets: flash,
      scale: 2,
      alpha: 0,
      duration: 300,
      onComplete: () => flash.destroy()
    });
  }

  // =====================================
  // TURQUOISE AND GOLD LETTER SPARKLES
  // =====================================

  createLetterSparkles(x, y) {

    for (let i = 0; i < 16; i++) {

      const angle = (Math.PI * 2 * i) / 16;
      const distance = Phaser.Math.Between(45, 95);

      const particle = this.add.star(
        x,
        y,
        4,
        2,
        Phaser.Math.Between(5, 9),
        i % 2 === 0 ? 0x40E0D0 : 0xFFD700,
        1
      );

      particle.setDepth(60);

      this.tweens.add({
        targets: particle,
        x: x + Math.cos(angle) * distance,
        y: y + Math.sin(angle) * distance,
        alpha: 0,
        scale: 0,
        duration: 600,
        ease: 'Cubic.easeOut',
        onComplete: () => particle.destroy()
      });
    }

    const flash = this.add.circle(
      x,
      y,
      30,
      0xFFD700,
      0.8
    );

    flash.setDepth(59);

    this.tweens.add({
      targets: flash,
      scale: 2.5,
      alpha: 0,
      duration: 450,
      onComplete: () => flash.destroy()
    });
  }

  // =====================================
  // CHECK BOOKS AND SCROLLS
  // =====================================

  checkRegularCollectibles() {

    this.collectibles.forEach(item => {

      if (item.collected) return;

      const distance = Phaser.Math.Distance.Between(
        this.zahra.x,
        this.zahra.y,
        item.sprite.x,
        item.sprite.y
      );

      if (distance >= 65) return;


      item.collected = true;
      this.collectedCount++;

      this.sound.play('collectSfx', { volume: 0.25 });

      if (item.type === 'illuminatedBook') {
        this.bookCount++;
      } else if (item.type === 'persianScroll') {
        this.scrollCount++;
      }

      const x = item.sprite.x;
      const y = item.sprite.y;

      const parts = [
        item.sprite,
        item.glow,
        item.outerGlow,
        item.ring,
        item.sparkle
      ];

      parts.forEach(part => {
        this.tweens.killTweensOf(part);
      });

      this.createBookSparkles(x, y);

      parts.forEach(part => part.destroy());

      this.bookText.setText(
        `${this.bookCount}/${this.totalBooks}`
      );

      this.scrollText.setText(
        `${this.scrollCount}/${this.totalScrolls}`
      );

    });
  }

  // =====================================
  // CHECK REQUIRED PERSIAN LETTERS
  // =====================================

  checkPersianLetters() {

    this.letterCollectibles.forEach(item => {

      if (item.collected) return;

      const distance = Phaser.Math.Distance.Between(
        this.zahra.x,
        this.zahra.y,
        item.sprite.x,
        item.sprite.y
      );

      if (distance >= 65) return;

      item.collected = true;
      this.letterCount++;

      this.sound.play('letterSfx', { volume: 0.30 });

      const x = item.sprite.x;
      const y = item.sprite.y;

      this.tweens.killTweensOf(item.sprite);
      item.sprite.destroy();

      this.createLetterSparkles(x, y);

      this.letterText.setText(
       `${this.letterCount}/9`
        );

    });
  }

  // =====================================
  // LEVEL 3 ENDING
  // ALL NINE LETTERS REQUIRED
  // =====================================

  checkLevelEnding() {

    if (this.levelCompleted) return;

    // End of playable world
    const reachedEnd = this.zahra.x >= 6300;
    if (!reachedEnd) {
      this.endingWarningShown = false;
      return;
    }

    // Require all nine letters
    const allLettersCollected =
      this.letterCount === 9;

    if (!allLettersCollected) {

      if (!this.endingWarningShown) {

        this.endingWarningShown = true;

        this.missingLettersText.setText(
          `Collect all nine Persian letters!\n${this.letterCount}/9 collected.\nGo back and find the missing letters.`
        );

        this.missingLettersText.setVisible(true);

    this.time.delayedCall(4000, () => {
  if (this.missingLettersText.active) {
    this.missingLettersText.setVisible(false);
  }
});

      }

      return;
    }

    // =====================================
    // LEVEL COMPLETED
    // =====================================

    this.levelCompleted = true;
    hideMobileControls(this);

    this.sound.play('rewardSfx', { volume: 0.40 });

    this.missingLettersText.setVisible(false);

    // DISPLAY COMPLETION MESSAGE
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

    // AWAKEN THE DIVAN OF HAFEZ

    this.tweens.add({
      targets: this.divanGlow,
      alpha: { from: 0.25, to: 0.65 },
      scale: { from: 0.95, to: 1.18 },
      duration: 1500,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });

    this.tweens.add({
      targets: this.divanInnerGlow,
      alpha: { from: 0.35, to: 0.75 },
      scale: { from: 0.95, to: 1.10 },
      duration: 1100,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });

        // CONTINUOUS MAGICAL SPARKLES
    this.time.addEvent({
      delay: 90,
      loop: true,
      callback: () => {

        const colors = [
          0xFFD700,
          0xFFFFFF,
          0xFFF3A0,
          0xFFDF80
        ];

        for (let i = 0; i < 3; i++) {

          const x = this.finalDivan.x +
            Phaser.Math.Between(-170, 170);

          const y = this.finalDivan.y -
            Phaser.Math.Between(150, 300);

          const star = this.add.star(
            x,
            y,
            4,
            3,
            Phaser.Math.Between(6, 14),
            Phaser.Utils.Array.GetRandom(colors),
            1
          );

          star.setDepth(28);
          star.setStrokeStyle(1, 0xFFFFFF, 0.8);

          this.tweens.add({
            targets: star,
            x: x + Phaser.Math.Between(-40, 40),
            y: y - Phaser.Math.Between(50, 120),
            alpha: 0,
            scale: 0.2,
            angle: Phaser.Math.Between(-180, 180),
            duration: Phaser.Math.Between(900, 1800),
            ease: 'Sine.easeOut',
            onComplete: () => star.destroy()
          });

        }
      }
    });

    // CELEBRATION SPARKLES
    const colors = [
      0xFFD700,
      0x40E0D0,
      0xFFFFFF,
      0xFFF3A0
    ];

    for (let i = 0; i < 30; i++) {

      const x = Phaser.Math.Between(
        this.zahra.x - 100,
        this.zahra.x + 100
      );

      const y = Phaser.Math.Between(180, 420);

      const sparkle = this.add.star(
        x,
        y,
        4,
        2,
        Phaser.Math.Between(4, 9),
        colors[i % colors.length],
        1
      );

      sparkle.setDepth(100);

      this.tweens.add({
        targets: sparkle,
        x: x + Phaser.Math.Between(-60, 60),
        y: y - Phaser.Math.Between(50, 120),
        alpha: 0,
        scale: 0,
        duration: Phaser.Math.Between(900, 1600),
        ease: 'Sine.easeOut',
        onComplete: () => sparkle.destroy()
      });
    }

     console.log(
      'Level 3 complete: all nine Persian letters collected!'
    );

    // TRANSITION TO THE POETRY CUTSCENE
    this.time.delayedCall(3000, () => {

      this.cameras.main.fadeOut(700);

      this.cameras.main.once(
        'camerafadeoutcomplete',
        () => {

          this.scene.start('DialogueScene', {
            dialogue: poetryDialogue,
            dialogueType: 'poetry',
            nextScene: 'YaldaScene'
          });

        }
      );

    });

  }

  // =====================================
  // UPDATE
  // =====================================

  update(time, delta) {

    if (!this.zahra || !this.amir) return;

    // =====================================
    // 1 — COLLECTIBLES
    // =====================================

    this.checkRegularCollectibles();
    this.checkPersianLetters();

    // =====================================
    // 2 — ZAHRA MOVEMENT
    // =====================================

    let vx = 0;
    let vy = 0;

    if (
        this.cursors.left.isDown ||
        this.wasd.left.isDown ||
        mobileInput.left
      ) {
        vx = -1;
      }

      if (
        this.cursors.right.isDown ||
        this.wasd.right.isDown ||
        mobileInput.right
      ) {
        vx = 1;
      }

    if (
      this.cursors.up.isDown ||
      this.wasd.up.isDown
    ) {
      vy = -1;
    }

    if (
      this.cursors.down.isDown ||
      this.wasd.down.isDown
    ) {
      vy = 1;
    }

    const length = Math.hypot(vx, vy) || 1;
    const seconds = Math.min(delta / 1000, 0.05);

    this.zahra.x +=
      (vx / length) * this.moveSpeed * seconds;

    // =====================================
    // 3 — JUMPING AND PLATFORM COLLISION
    // =====================================

    const frameScale = Math.min(
      delta / (1000 / 60),
      3
    );

    const snowGroundY =
      this.scale.height * 0.85;

    const halfHeight =
      this.zahra.displayHeight / 2;

    const supportingPlatform =
      this.bookPlatforms.find(platform => {

        const platformY =
          platform.top - halfHeight;

        return (
          this.zahra.x >= platform.left &&
          this.zahra.x <= platform.right &&
          Math.abs(
            this.zahra.y - platformY
          ) < 6
        );

      });

    // KEEP ZAHRA ON PLATFORM
    if (!this.isJumping && supportingPlatform) {

      this.zahra.y =
        supportingPlatform.top - halfHeight;

    }

    // START JUMP
    const mobileJumpPressed = consumeMobileJump();

    if (
      (
        Phaser.Input.Keyboard.JustDown(this.spacebar) ||
        Phaser.Input.Keyboard.JustDown(this.cursors.up) ||
        Phaser.Input.Keyboard.JustDown(this.wasd.up) ||
        mobileJumpPressed
      ) &&
      !this.isJumping
    ) {

      this.isJumping = true;
      this.jumpVelocity = this.jumpStrength;

    }

    // FALL WHEN WALKING OFF PLATFORM
    if (
      !this.isJumping &&
      !supportingPlatform &&
      this.zahra.y < snowGroundY - 5
    ) {

      this.isJumping = true;
      this.jumpVelocity = 0;

    }

    // APPLY GRAVITY
    if (this.isJumping) {

      const previousFeet =
        this.zahra.y + halfHeight;

      this.zahra.y +=
        this.jumpVelocity * frameScale;

      this.jumpVelocity +=
        this.gravity * frameScale;

      const currentFeet =
        this.zahra.y + halfHeight;

      if (this.jumpVelocity >= 0) {

        let landedPlatform = null;

        for (const platform of this.bookPlatforms) {

          const withinPlatform =
            this.zahra.x >= platform.left &&
            this.zahra.x <= platform.right;

          const crossedTop =
            previousFeet <= platform.top &&
            currentFeet >= platform.top;

          if (withinPlatform && crossedTop) {

            if (
              !landedPlatform ||
              platform.top < landedPlatform.top
            ) {
              landedPlatform = platform;
            }

          }

        }

        if (landedPlatform) {

          this.zahra.y =
            landedPlatform.top - halfHeight;

          this.jumpVelocity = 0;
          this.isJumping = false;

        } else if (
          this.zahra.y >= snowGroundY
        ) {

          this.zahra.y = snowGroundY;

          this.jumpVelocity = 0;
          this.isJumping = false;

        }

      }

    }

    this.groundY = snowGroundY;

    // =====================================
    // 4 — KEEP ZAHRA INSIDE WORLD
    // =====================================

    this.zahra.x = Phaser.Math.Clamp(
      this.zahra.x,
      this.zahra.displayWidth / 2,
      WORLD_WIDTH - this.zahra.displayWidth / 2
    );

    this.zahra.y = Phaser.Math.Clamp(
      this.zahra.y,
      -200,
      this.scale.height
    );

    // =====================================
    // 5 — ZAHRA ANIMATIONS
    // =====================================

    if (this.isJumping) {

      if (this.anims.exists('zahraJumpLevel3')) {
        this.zahra.play(
          'zahraJumpLevel3',
          true
        );
      }

    } else if (vx !== 0 || vy !== 0) {

      this.zahra.play(
        'zahraWalkLevel3',
        true
      );

    } else {

      this.zahra.stop();
      this.zahra.setTexture('zahraWalk0');

    }

    // FACING DIRECTION
    if (vx < 0) {
      this.zahra.setFlipX(true);
    }

    if (vx > 0) {
      this.zahra.setFlipX(false);
    }

    // =====================================
    // 6 — AMIR FOLLOWS ZAHRA
    // =====================================

    const targetX =
      this.zahra.x +
      (this.zahra.flipX ? 80 : -80);

    const targetY = this.groundY + 5;

    const jumpOffset =
      this.zahra.y - this.groundY;

    const horizontalDistance = Math.abs(
      targetX - this.amir.x
    );

    if (horizontalDistance > 5) {

      const followAmount =
        1 - Math.exp(-6.0 * seconds);

      this.amir.x = Phaser.Math.Linear(
        this.amir.x,
        targetX,
        followAmount
      );

    }

    // AMIR RISES AND LANDS WITH ZAHRA
    this.amir.y = targetY + jumpOffset;

    // =====================================
    // 7 — AMIR ANIMATIONS
    // =====================================

    if (this.isJumping) {

      if (this.anims.exists('amirJumpLevel3')) {

        this.amir.play(
          'amirJumpLevel3',
          true
        );

      } else {

        this.amir.play(
          'amirWalkLevel3',
          true
        );

      }

    } else if (horizontalDistance > 5) {

      this.amir.play(
        'amirWalkLevel3',
        true
      );

    } else {

      this.amir.stop();
      this.amir.setTexture('amirWalk0');

    }

    // AMIR FACES ZAHRA
    if (this.zahra.x < this.amir.x - 5) {

      this.amir.setFlipX(true);

    } else if (
      this.zahra.x > this.amir.x + 5
    ) {

      this.amir.setFlipX(false);

    }

    // Maintain consistent character proportions
    this.zahra.setScale(
      this.characterHeight / this.zahra.height
    );

    this.amir.setScale(
      this.characterHeight / this.amir.height
    );
    // =====================================
    // 8 — CHECK LEVEL COMPLETION
    // =====================================

    this.checkLevelEnding();
  }
}



