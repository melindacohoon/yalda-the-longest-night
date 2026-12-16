import Phaser from 'phaser';
import { playMusic } from './MusicManager.js';
import { createLoadingScreen } from './LoadingScreen.js';

// =====================================
// OPENING SCENE ARTWORK
// =====================================

import opening1 from './assets/Cutscenes/Opening Scene 1.png';
import opening2 from './assets/Cutscenes/Opening Scene 2.png';
import opening3 from './assets/Cutscenes/Opening Scene 3.png';
import opening4 from './assets/Cutscenes/Opening Scene 4.png';
import opening5 from './assets/Cutscenes/Opening Scene 5.png';
import opening6 from './assets/Cutscenes/Opening Scene 6.png';

// =====================================
// SCENE COUNTERS
// =====================================

import counter1 from './assets/SceneCounter/Scene1.png';
import counter2 from './assets/SceneCounter/Scene2.png';
import counter3 from './assets/SceneCounter/Scene3.png';
import counter4 from './assets/SceneCounter/Scene4.png';
import counter5 from './assets/SceneCounter/Scene5.png';
import counter6 from './assets/SceneCounter/Scene6.png';

// =====================================
// DIALOGUE PANELS
// =====================================

import labelNext from './assets/Labels/label_next button only.png';
import labelBoth from './assets/Labels/label_back and next.png';

// =====================================
// OPENING STORY
// =====================================

const SLIDES = [
  {
    image: opening1,
    counter: counter1,
    speaker: 'Maman Bozorg',
    text: 'Come, Zahra and Amir! Tonight is Shab-e Yalda, the longest night of the year.'
  },
  {
    image: opening2,
    counter: counter2,
    speaker: 'Zahra',
    text: 'Grandma, why is tonight so special?'
  },
  {
    image: opening3,
    counter: counter3,
    speaker: 'Maman Bozorg',
    text: 'On Yalda, we gather with loved ones, share stories, and welcome the return of longer days.'
  },
  {
    image: opening4,
    counter: counter4,
    speaker: 'Maman Bozorg',
    text: 'We share special treats—juicy pomegranates, sweet watermelon, and ajil (mixed nuts)—to celebrate together.'
  },
  {
    image: opening5,
    counter: counter5,
    speaker: 'Maman Bozorg',
    text: 'There’s still work to do to prepare for Yalda. Would you like to help me?'
  },
  {
    image: opening6,
    counter: counter6,
    speaker: 'Amir',
    text: 'Of course, Grandma! Zahra and I will help you get everything ready for Yalda. Let’s go!'
  }
];

// =====================================
// OPENING CUTSCENE
// =====================================

export default class OpeningCutscene extends Phaser.Scene {

  constructor() {
    super('OpeningCutscene');
  }

  preload() {
    
  createLoadingScreen(this, 'Preparing your Yalda story...');

    SLIDES.forEach((slide, index) => {

      this.load.image(
        `opening-art-${index}`,
        slide.image
      );

      this.load.image(
        `opening-counter-${index}`,
        slide.counter
      );

    });

    this.load.image('opening-label-next', labelNext);
    this.load.image('opening-label-both', labelBoth);

  }

  create() {

    playMusic(this, 'fireAmbience', 0.30);

    this.currentSlide = 0;
    this.transitioning = false;
    this.slideObjects = [];

    this.cameras.main.setBackgroundColor('#06243D');

    this.showSlide();

    this.cameras.main.fadeIn(700, 0, 0, 0);

  }

  // =====================================
  // DISPLAY CURRENT SLIDE
  // =====================================

  showSlide() {

    this.slideObjects.forEach(object => object.destroy());
    this.slideObjects = [];

    const slide = SLIDES[this.currentSlide];

    // FULL-SCREEN ARTWORK

    const artwork = this.add.image(
      400,
      300,
      `opening-art-${this.currentSlide}`
    );

    artwork.setScale(
      Math.max(
        800 / artwork.width,
        600 / artwork.height
      )
    );

    this.slideObjects.push(artwork);

    // SCENE COUNTER

    const counter = this.add.image(
      400,
      35,
      `opening-counter-${this.currentSlide}`
    );

    counter.setScale(300 / counter.width);

    this.slideObjects.push(counter);

    // DIALOGUE PANEL

    const panel = this.add.image(
      400,
      480,
      this.currentSlide === 0
        ? 'opening-label-next'
        : 'opening-label-both'
    );

    panel.setDisplaySize(1090, 640);

    this.slideObjects.push(panel);

    // SPEAKER NAME

    const speaker = this.add.text(
      this.currentSlide === 0 ? 373 : 390,
      409,
      slide.speaker,
      {
        fontFamily: 'Georgia, serif',
        fontSize: '19px',
        fontStyle: 'bold',
        color: '#FFE5A0',
        align: 'center'
      }
    ).setOrigin(0.5);

    this.slideObjects.push(speaker);

    // DIALOGUE TEXT

    const dialogue = this.add.text(
      400,
      475,
      slide.text,
      {
        fontFamily: 'Georgia',
        fontSize: '20px',
        color: '#FFF5DF',
        align: 'center',
        wordWrap: {
          width: 540
        },
        lineSpacing: 4
      }
    ).setOrigin(0.5);

    this.slideObjects.push(dialogue);

    // BACK BUTTON

    if (this.currentSlide > 0) {

      this.createButton(
        90,
        543,
        () => {

          if (this.transitioning) return;

          this.currentSlide--;
          this.showSlide();

        }
      );

    }

    // NEXT BUTTON

    this.createButton(
      710,
      543,
      () => {

        if (this.transitioning) return;

        if (this.currentSlide < SLIDES.length - 1) {

          this.currentSlide++;
          this.showSlide();

        } else {

          this.startAdventure();

        }

      }
    );

  }

  // =====================================
  // INTERACTIVE NAVIGATION
  // =====================================

  createButton(x, y, action) {

    const button = this.add.rectangle(
      x,
      y,
      145,
      48,
      0xFFD36B,
      0
    );

    button.setInteractive({
      useHandCursor: true
    });

    button.on('pointerover', () => {
      button.setFillStyle(0xFFD36B, 0.12);
    });

    button.on('pointerout', () => {
      button.setFillStyle(0xFFD36B, 0);
    });

    button.on('pointerdown', () => {
    if (this.transitioning) return;

    this.sound.play('clickSfx', { volume: 0.25 });

    action();
    });

    this.slideObjects.push(button);

  }

  // =====================================
  // START THE YALDA GARDEN
  // =====================================

  startAdventure() {

    if (this.transitioning) return;

    this.transitioning = true;

    this.cameras.main.once(
      'camerafadeoutcomplete',
      () => {
        this.scene.start('Level2');
      }
    );

    this.cameras.main.fadeOut(700, 0, 0, 0);

  }

}