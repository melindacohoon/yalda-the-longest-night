import Phaser from 'phaser';

import titleImage from './assets/TitleScreen/yalda-title.png';
import { getCheckpoint, clearCheckpoint } from './SaveManager.js';

import startButton from './assets/TitleScreenLabels/Start Game.png';
import continueButton from './assets/TitleScreenLabels/Continue Game.png';
import instructionsButton from './assets/TitleScreenLabels/Instructions.png';
import creditsButton from './assets/TitleScreenLabels/Credits.png';

import instructionBackground from './assets/Cutscenes/CutScene_FloralBorder.png';
import { playMusic, stopMusic } from './MusicManager.js';
import { createLoadingScreen } from './LoadingScreen.js';

// MUSIC ASSETS
import menuMusic from './Music/Credits and Instructions_vadim_makes_sound-atlas-iran-560988.mp3';
import winterMusic from './Music/The Longest Night_vjgalaxy-ancient-persia-epic-soundtrack-02-531389.mp3';
import gardenMusic from './Music/The Yalda Garden_vjgalaxy-ancient-persia-epic-soundtrack-09-532245.mp3';
import hafezMusic from './Music/Hafez_echobrainz-persian-624218.mp3';
import endingMusic from './Music/End_sounovamusic-zir-e-noor-473059.mp3';
import fireAmbience from './Music/king_of_the_christmas-fireplace-loop-original-noise-178209.mp3';

// SOUND EFFECTS
import collectSfx from './SoundEffects/freesound_community-item-equip-6904.mp3';
import letterSfx from './SoundEffects/benkirb-shine-11-268907.mp3';
import rewardSfx from './SoundEffects/256998__nsmusic__santur-phrase-iii.wav';
import clickSfx from './SoundEffects/chisper-ui-click-wooden-634791.mp3';


export default class TitleScene extends Phaser.Scene {

  constructor() {
    super('TitleScene');
  }

preload() {

  createLoadingScreen(
    this,
    'Preparing your Yalda adventure...'
  );

  // IMAGES
  this.load.image('yalda-title', titleImage);
  this.load.image('instruction-background', instructionBackground);

  // TITLE SCREEN BUTTONS
  this.load.image('btn-start', startButton);
  this.load.image('btn-continue', continueButton);
  this.load.image('btn-instructions', instructionsButton);
  this.load.image('btn-credits', creditsButton);

  // MUSIC
  this.load.audio('menuMusic', menuMusic);
  this.load.audio('winterMusic', winterMusic);
  this.load.audio('gardenMusic', gardenMusic);
  this.load.audio('hafezMusic', hafezMusic);
  this.load.audio('endingMusic', endingMusic);
  this.load.audio('fireAmbience', fireAmbience);

  // SOUND EFFECTS
  this.load.audio('collectSfx', collectSfx);
  this.load.audio('letterSfx', letterSfx);
  this.load.audio('rewardSfx', rewardSfx);
  this.load.audio('clickSfx', clickSfx);

}

  create() {

    const bootLoadingScreen =
      document.getElementById('boot-loading-screen');

    if (bootLoadingScreen) {

      bootLoadingScreen.classList.add('hidden');

      window.setTimeout(() => {
        bootLoadingScreen.remove();
      }, 500);

    }

    playMusic(this, 'menuMusic', 0.25);

    const { width, height } = this.scale;

    // TITLE SCREEN BACKGROUND

    this.add.image(0, 0, 'yalda-title')
      .setOrigin(0, 0)
      .setDisplaySize(width, height);

    this.menuOpen = false;
    this.instructionPanel = null;

        // START GAME

    this.createMenuButton(
      width * 0.50,
      height * 0.49,
      'btn-start',
      () => {
        if (getCheckpoint()) {

          if (!window.confirm(
            'Start a new game? Your saved progress will be lost.'
          )) return;

        }
        this.cameras.main.fadeOut(700, 0, 0, 0);

        this.cameras.main.once(
          'camerafadeoutcomplete',
          () => {
            clearCheckpoint();
            this.scene.start('OpeningCutscene');
          }
        );
      }
    );

    // CONTINUE GAME

    const savedLevel = getCheckpoint();

    const continueGameButton = this.createMenuButton(
      width * 0.505,
      height * 0.565,
      'btn-continue',
      () => {

        if (!savedLevel) return;

        this.cameras.main.fadeOut(700, 0, 0, 0);

        this.cameras.main.once(
          'camerafadeoutcomplete',
          () => {
            this.scene.start(savedLevel);
          }
        );

      }
    );

    if (!savedLevel) {
      continueGameButton.setAlpha(0.45);
      continueGameButton.disableInteractive();
    }

    // INSTRUCTIONS

    this.createMenuButton(
      width * 0.50,
      height * 0.635,
      'btn-instructions',
      () => this.showInstructions()
    );

    // CREDITS

    this.createMenuButton(
      width * 0.50,
      height * 0.70,
      'btn-credits',
      () => this.showCredits()
    );

    this.cameras.main.fadeIn(700, 0, 0, 0);

  }

  // CLICKABLE MENU BUTTONS

  createMenuButton(x, y, texture, action) {

  const button = this.add.image(x, y, texture)
    .setDepth(10)
    .setInteractive({ useHandCursor: true });

  // INDIVIDUAL BUTTON SIZES

  const buttonSizes = {
    'btn-start': [220, 42],
    'btn-continue': [210, 40],
    'btn-instructions': [200, 38],
    'btn-credits': [190, 36]
  };

  const [buttonWidth, buttonHeight] =
    buttonSizes[texture] || [220, 42];

  button.setDisplaySize(buttonWidth, buttonHeight);

  // HOVER EFFECT

  button.on('pointerover', () => {

    if (!this.menuOpen) {

      button.setDisplaySize(
        buttonWidth * 1.05,
        buttonHeight * 1.05
      );

      button.setTint(0xffe6a0);

    }

  });

  // RESTORE BUTTON

  button.on('pointerout', () => {

    button.setDisplaySize(buttonWidth, buttonHeight);
    button.clearTint();

  });

  // CLICK EFFECT

  button.on('pointerdown', () => {

    if (this.menuOpen) return;

    this.sound.play('clickSfx', {
      volume: 0.25
    });

    button.setDisplaySize(
      buttonWidth * 0.95,
      buttonHeight * 0.95
    );

    this.time.delayedCall(100, () => {

      button.setDisplaySize(buttonWidth, buttonHeight);
      button.clearTint();

      action();

    });

  });

  return button;

}
  // INSTRUCTIONS AND EDUCATIONAL REFLECTION

    showInstructions(startPage = 0) {

      if (this.menuOpen) return;

      playMusic(this, 'menuMusic', 0.25);

      this.menuOpen = true;

    this.instructionPage = startPage;

    this.instructionPages = [

      // PAGE 1 — HOW TO PLAY

      {
        title: 'How to Play',
        fontSize: '20px',
        content:
          'Join Zahra and Amir on a magical Yalda adventure!\n\n' +

          'Keyboard: ← → or A D — Move\n' +
          'SPACE, ↑ or W — Jump\n\n' +

          'Mobile: Use the on-screen arrows and JUMP button.\n' +
          'Turn your device sideways for the best experience.\n\n' +

          'The Yalda Garden\n' +
          'Collect pomegranates, watermelon, and ajil.\n\n' +

          "The Poet's Gift\n" +
          'Collect books, scrolls, and Persian letters.\n\n' +

          'The Longest Night\n' +
          'Gather lanterns and stars to welcome the light!'
      },

      // PAGE 2 — LEARNING OBJECTIVES

      {
        title: 'Learning Objectives',
        fontSize: '18px',
        intro:
          'By the end of your adventure, you will be able to:',
        items: [
          'Explain what Shab-e Yalda is and why it is celebrated.',

          'Identify traditional Yalda foods and describe their cultural meanings.',

          'Recognize Hafez and explain the tradition of Fal-e Hafez.',

          'Describe the winter solstice and the return of longer days.',

          'Explain how Yalda celebrates family, togetherness, resilience, and hope.'
        ]
      },

      // PAGE 3 — GRADES K–2

      {
        title: 'Reflection Questions: K–2',
        fontSize: '19px',
        intro:
          'After playing, talk about your answers or draw pictures.',
        items: [
          'What is the name of the celebration in our story?',

          'What three foods did Zahra and Amir collect?',

          'What special book did they find?',

          'What happened first, next, and last in their adventure?',

          'After the longest night, do the days get longer or shorter?',

          'How did Zahra, Amir, and Maman Bozorg help each other?',

          'Draw your favorite part of the adventure. Tell someone why you chose it.'
        ]
      },

      // PAGE 4 — GRADES 3–5

      {
        title: 'Reflection Questions: 3–5',
        fontSize: '18px',
        intro:
          'After playing, discuss or write your answers. Use examples from the game.',
        items: [
          'What is the winter solstice, and how is it connected to Yalda?',

          'What do pomegranates, watermelon, and ajil represent?',

          'Who was Hafez, and why do some families read his poetry during Yalda?',

          'How does sharing poetry and stories help preserve cultural traditions?',

          'How did the sky change during The Longest Night? What did this represent?',

          'How did the adventures demonstrate cooperation, resilience, and hope?',

          'Why is it important to remember that families may celebrate traditions differently?'
        ]
      }

    ];

    this.renderInstructionPage();
  }

  // RENDER CURRENT INSTRUCTION PAGE

  renderInstructionPage() {

    if (this.instructionPanel) {
      this.instructionPanel.destroy();
    }

    const { width, height } = this.scale;

    const page = this.instructionPages[this.instructionPage];

    const panel = this.add.container(0, 0)
      .setDepth(100);

    this.instructionPanel = panel;

    // FULL-SCREEN PARCHMENT BACKGROUND

    const background = this.add.image(
      width / 2,
      height / 2,
      'instruction-background'
    )
      .setDisplaySize(width, height)
      .setInteractive();

    panel.add(background);

    // PAGE TITLE

    const title = this.add.text(
      width / 2,
      75,
      page.title,
      {
        fontFamily: 'Georgia, serif',
        fontSize: '30px',
        fontStyle: 'bold',
        color: '#633b20',
        align: 'center'
      }
    ).setOrigin(0.5);

    panel.add(title);

    // PAGE NUMBER

    const counter = this.add.text(
      width / 2,
      108,
      `${this.instructionPage + 1} / ${this.instructionPages.length}`,
      {
        fontFamily: 'Georgia, serif',
        fontSize: '16px',
        color: '#8a6339'
      }
    ).setOrigin(0.5);

    panel.add(counter);

    // GAMEPLAY INSTRUCTIONS

    if (page.content) {

      const body = this.add.text(
        width / 2,
        310,
        page.content,
        {
          fontFamily: 'Georgia, serif',
          fontSize: page.fontSize,
          color: '#50321e',
          align: 'center',
          lineSpacing: 3,
          wordWrap: { width: 590 }
        }
      ).setOrigin(0.5);

      panel.add(body);
    }

    // LEARNING OBJECTIVES AND QUESTIONS

    if (page.items) {

      const intro = this.add.text(
        width / 2,
        140,
        page.intro,
        {
          fontFamily: 'Georgia, serif',
          fontSize: '18px',
          fontStyle: 'italic',
          color: '#704827',
          align: 'center',
          wordWrap: { width: 590 }
        }
      ).setOrigin(0.5, 0);

      panel.add(intro);

      let currentY = 140 + intro.height + 18;

      page.items.forEach((item, index) => {

        const number = this.add.text(
          105,
          currentY,
          `${index + 1}.`,
          {
            fontFamily: 'Georgia, serif',
            fontSize: page.fontSize,
            fontStyle: 'bold',
            color: '#986020'
          }
        );

        const question = this.add.text(
          140,
          currentY,
          item,
          {
            fontFamily: 'Georgia, serif',
            fontSize: page.fontSize,
            color: '#50321e',
            lineSpacing: 2,
            wordWrap: { width: 550 }
          }
        );

        panel.add([number, question]);

        currentY += question.height + 9;
      });
    }

    // NAVIGATION BUTTONS

    if (this.instructionPage > 0) {

      this.createInstructionButton(
        panel,
        170,
        535,
        '← Back',
        () => {
          this.instructionPage--;
          this.renderInstructionPage();
        }
      );
    }

    this.createInstructionButton(
      panel,
      400,
      535,
      'Main Menu',
      () => {
        stopMusic(this);
        panel.destroy();
        this.instructionPanel = null;
        this.menuOpen = false;
      }
    );

    if (
      this.instructionPage <
      this.instructionPages.length - 1
    ) {

      this.createInstructionButton(
        panel,
        630,
        535,
        'Next →',
        () => {
          this.instructionPage++;
          this.renderInstructionPage();
        }
      );
    }
  }

  // INSTRUCTION NAVIGATION BUTTON

  createInstructionButton(panel, x, y, label, action) {

    const button = this.add.rectangle(
      x,
      y,
      155,
      42,
      0x10243b
    )
      .setStrokeStyle(3, 0xe9b94f)
      .setInteractive({ useHandCursor: true });

    const text = this.add.text(
      x,
      y,
      label,
      {
        fontFamily: 'Georgia, serif',
        fontSize: '18px',
        fontStyle: 'bold',
        color: '#ffe3a0'
      }
    ).setOrigin(0.5);

    button.on('pointerover', () => {
      button.setFillStyle(0x267479);
    });

    button.on('pointerout', () => {
      button.setFillStyle(0x10243b);
    });

    button.on('pointerdown', () => {
      this.sound.play('clickSfx', { volume: 0.25 });
      action();
    });

    panel.add([button, text]);
  }

  // =====================================
// CREDITS
// =====================================

showCredits(startPage = 0) {

  if (this.menuOpen) return;

  playMusic(this, 'menuMusic', 0.25);

  this.menuOpen = true;
  this.instructionPage = startPage;

  this.instructionPages = [

    // PAGE 1 — GAME CREDITS

    {
      title: 'Credits',
      fontSize: '21px',
      content:
        'Yalda: The Longest Night\n\n' +

        'An educational adventure celebrating\n' +
        'Persian culture and traditions.\n\n' +

        'Game Design & Development\n' +
        'Melinda Cohoon\n\n' +

        'Created in collaboration with Peyvand\n\n' +

        'Yalda Mobarak!'
    },

    // PAGE 2 — VISUAL ASSETS

    {
      title: 'Visual Assets',
      fontSize: '20px',
      content:
        'Winter Valley Parallax\n' +
        'Reborn80\n\n' +

        'Cozy Workshop: 100 Harvest Fruits & Vegetables\n' +
        'Jason Coleman (JasonTV)\n\n' +

        'Additional Artwork & Visual Design\n' +
        'Created and adapted for Yalda\n\n' +

        'Built with Phaser and Vite'
    },

    // PAGE 3 — AUDIO

    {
      title: 'Music & Sound',
      fontSize: '18px',
      content:
        'Atlas Iran — Vadim Makes Sound\n\n' +

        'Ancient Persia 02 & 09 — VJGalaxy\n\n' +

        'Persian — EchoBrainz\n\n' +

        'Fireplace Loop — King of the Christmas\n' +
        'Item Equip — Freesound Community\n' +
        'Shine 11 — Benkirb\n' +
        'UI Click Wooden — Chisper\n' +
        'Santur Phrase III — nsmusic\n\n' +

        'Audio sourced from Pixabay and Freesound'
    }

  ];

  this.renderInstructionPage();
}

  // SHARED POPUP PANEL

  showPanel(heading, content) {

    if (this.menuOpen) return;

    this.menuOpen = true;

    const { width, height } = this.scale;

    const panel = this.add.container(0, 0)
      .setDepth(100);

    // DARKEN BACKGROUND

    const overlay = this.add.rectangle(
      width / 2,
      height / 2,
      width,
      height,
      0x000000,
      0.75
    ).setInteractive();

    // PANEL BACKGROUND

    const background = this.add.rectangle(
      width / 2,
      height / 2,
      width * 0.83,
      height * 0.86,
      0x10243b,
      0.98
    );

    background.setStrokeStyle(4, 0xe9b94f);

    // PANEL TITLE

    const title = this.add.text(
      width / 2,
      height * 0.12,
      heading,
      {
        fontFamily: 'Georgia, serif',
        fontSize: '32px',
        fontStyle: 'bold',
        color: '#ffe3a0',
        stroke: '#40200f',
        strokeThickness: 3
      }
    ).setOrigin(0.5);

    // PANEL CONTENT

    const body = this.add.text(
      width / 2,
      height * 0.47,
      content,
      {
        fontFamily: 'Georgia, serif',
        fontSize: '19px',
        color: '#fff1d0',
        align: 'center',
        lineSpacing: 5,
        wordWrap: {
          width: width * 0.73
        }
      }
    ).setOrigin(0.5);

    // BACK BUTTON

    const backButton = this.add.rectangle(
      width / 2,
      height * 0.86,
      190,
      45,
      0x164b50
    )
      .setStrokeStyle(3, 0xe9b94f)
      .setInteractive({ useHandCursor: true });

    const backText = this.add.text(
      width / 2,
      height * 0.86,
      'Back to Menu',
      {
        fontFamily: 'Georgia, serif',
        fontSize: '20px',
        fontStyle: 'bold',
        color: '#ffe3a0'
      }
    ).setOrigin(0.5);

    backButton.on('pointerover', () => {
      backButton.setFillStyle(0x267479);
    });

    backButton.on('pointerout', () => {
      backButton.setFillStyle(0x164b50);
    });

    () => {
      panel.destroy();
      this.instructionPanel = null;
      this.menuOpen = false;
    }

    panel.add([
      overlay,
      background,
      title,
      body,
      backButton,
      backText
    ]);
  }
}
