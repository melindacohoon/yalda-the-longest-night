import Phaser from 'phaser';

import { playMusic } from './MusicManager.js';
import { clearCheckpoint } from './SaveManager.js';
import { createLoadingScreen } from './LoadingScreen.js';

// Closing scene illustrations
import closing1 from './assets/Cutscenes/Closing Scene 1.png';
import closing2 from './assets/Cutscenes/Closing Scene 2.png';
import closing3 from './assets/Cutscenes/Closing Scene 3.png';
import closing4 from './assets/Cutscenes/Closing Scene 4.png';
import closing5 from './assets/Cutscenes/Closing Scene 5.png';
import closing6 from './assets/Cutscenes/Closing Scene 6.png';

// Scene counters
import counter1 from './assets/SceneCounter/Scene1.png';
import counter2 from './assets/SceneCounter/Scene2.png';
import counter3 from './assets/SceneCounter/Scene3.png';
import counter4 from './assets/SceneCounter/Scene4.png';
import counter5 from './assets/SceneCounter/Scene5.png';
import counter6 from './assets/SceneCounter/Scene6.png';

// Dialogue panels
import labelBackNext from './assets/Labels/label_back and next.png';
import labelNextOnly from './assets/Labels/label_next button only.png';

const CLOSING_DIALOGUE = [
    {
        speaker: 'Zahra',
        text: 'Grandma, we did it! We brought back the light!'
    },
    {
        speaker: 'Maman Bozorg',
        text: 'Well done, children! Even the longest night must come to an end.'
    },
    {
        speaker: 'Amir',
        text: "Now I understand why we celebrate Yalda. It's about hope, family, and being together."
    },
    {
        speaker: 'Maman Bozorg',
        text: 'Remember, my dears, even in the darkest times, there is always hope for brighter days.'
    },
    {
        speaker: 'Narrator',
        text: 'As the sun rose, the family welcomed the promise of longer, brighter days.'
    },
    {
        speaker: '',
        text: ''
    }
];

export default class ClosingCutscene extends Phaser.Scene {

    constructor() {
        super('ClosingCutscene');
    }

    preload() {

        createLoadingScreen(this, 'Preparing the final chapter...');

        const closingImages = [
            closing1,
            closing2,
            closing3,
            closing4,
            closing5,
            closing6
        ];

        const counterImages = [
            counter1,
            counter2,
            counter3,
            counter4,
            counter5,
            counter6
        ];

        closingImages.forEach((image, index) => {
            this.load.image(`closing${index + 1}`, image);
        });

        counterImages.forEach((image, index) => {
            this.load.image(`closingCounter${index + 1}`, image);
        });

        this.load.image('closingLabelBackNext', labelBackNext);
        this.load.image('closingLabelNextOnly', labelNextOnly);
    }

    create() {

        clearCheckpoint();
        
        playMusic(this, 'fireAmbience', 0.30, true);
        
        this.currentSlide = 0;
        this.totalSlides = 6;
        this.slideObjects = [];
        this.transitioning = false;

        this.cameras.main.setBackgroundColor('#000000');

        this.showSlide();

        this.cameras.main.fadeIn(700, 0, 0, 0);
    }

    showSlide() {

        // Remove previous slide elements
        this.slideObjects.forEach(object => object.destroy());
        this.slideObjects = [];

        const slideNumber = this.currentSlide + 1;
        const isFinalSlide = this.currentSlide === 5;

        // Closing illustration
        const artwork = this.add.image(
            400,
            300,
            `closing${slideNumber}`
        );

        // Fill the entire canvas while preserving proportions
        const scale = Math.max(
            800 / artwork.width,
            600 / artwork.height
        );

        artwork.setScale(scale);
        artwork.setDepth(0);

        this.slideObjects.push(artwork);

        // Scene progress counter
        const counter = this.add.image(
            400,
            35,
            `closingCounter${slideNumber}`
        )
            .setDisplaySize(300, 100)
            .setDepth(10);

        this.slideObjects.push(counter);

        // Final greeting scene
        if (isFinalSlide) {

            this.createFinalButtons();

            return;
        }

        // Dialogue panel
        const panelTexture = this.currentSlide === 0
            ? 'closingLabelNextOnly'
            : 'closingLabelBackNext';

        const panel = this.add.image(
            400,
            480,
            panelTexture
        )
            .setDisplaySize(1090, 640)
            .setDepth(2);

        this.slideObjects.push(panel);

        const dialogue = CLOSING_DIALOGUE[this.currentSlide];

        // Speaker name
        const speaker = this.add.text(
        this.currentSlide === 0 ? 380 : 390,
        410,
            dialogue.speaker,
            {
                fontFamily: 'Georgia',
                fontSize: '21px',
                fontStyle: 'bold',
                color: '#ffe4a1',
                align: 'center'
            }
        )
            .setOrigin(0.5)
            .setDepth(3);

        this.slideObjects.push(speaker);

        // Dialogue text
        const dialogueText = this.add.text(
            400,
            475,
            dialogue.text,
            {
                fontFamily: 'Georgia',
                fontSize: '19px',
                color: '#fff4d6',
                align: 'center',
                wordWrap: {
                    width: 540
                },
                lineSpacing: 5
            }
        )
            .setOrigin(0.5)
            .setDepth(3);

        this.slideObjects.push(dialogueText);

        // Back button
        if (this.currentSlide > 0) {

            this.createHitArea(
                90,
                543,
                145,
                48,
                () => {
                    this.currentSlide--;
                    this.showSlide();
                }
            );
        }

        // Next button
        this.createHitArea(
            710,
            543,
            145,
            48,
            () => {
                this.currentSlide++;
                this.showSlide();
            }
        );
    }

    createHitArea(x, y, width, height, action) {

        const button = this.add.rectangle(
            x,
            y,
            width,
            height,
            0xffd36b,
            0
        )
            .setDepth(20)
            .setInteractive({
                useHandCursor: true
            });

        button.on('pointerover', () => {
            button.setFillStyle(0xffd36b, 0.12);
        });

        button.on('pointerout', () => {
            button.setFillStyle(0xffd36b, 0);
        });

        button.on('pointerdown', () => {
            if (!this.transitioning) {
                this.sound.play('clickSfx', { volume: 0.25 });
                action();
            }
        });

        this.slideObjects.push(button);
    }

    createFinalButtons() {

        // Return to previous closing scene
        this.createMenuButton(
            100,
            565,
            150,
            'Back',
            () => {
                this.currentSlide--;
                this.showSlide();
            }
        );

        // Return to title screen
        this.createMenuButton(
            400,
            565,
            190,
            'Main Menu',
            () => {
                this.returnToMenu();
            }
        );
    }

    createMenuButton(x, y, width, label, action) {

        const background = this.add.rectangle(
            x,
            y,
            width,
            40,
            0x651c29
        )
            .setStrokeStyle(2, 0xe5bd59)
            .setDepth(15)
            .setInteractive({
                useHandCursor: true
            });

        const text = this.add.text(
            x,
            y,
            label,
            {
                fontFamily: 'Georgia',
                fontSize: '19px',
                fontStyle: 'bold',
                color: '#ffe4a1'
            }
        )
            .setOrigin(0.5)
            .setDepth(16);

        background.on('pointerover', () => {
            background.setFillStyle(0x943346);
        });

        background.on('pointerout', () => {
            background.setFillStyle(0x651c29);
        });

        background.on('pointerdown', () => {
            if (!this.transitioning) {
                action();
            }
        });

        this.slideObjects.push(background, text);
    }

    returnToMenu() {

        if (this.transitioning) return;

        this.transitioning = true;

        this.cameras.main.fadeOut(700, 0, 0, 0);

        this.cameras.main.once(
            'camerafadeoutcomplete',
            () => {
                this.scene.start('TitleScene');
            }
        );
    }
}