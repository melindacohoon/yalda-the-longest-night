import Phaser from 'phaser';
import { gardenDialogue } from './GardenDialogue.js';
import { playMusic } from './MusicManager.js';
import { createLoadingScreen } from './LoadingScreen.js';

import floralBackground from './assets/Cutscenes/CutScene_FloralBorder.png';
import dialogueLabel from './assets/Labels/label_back and next.png';
import dialogueLabelNext from './assets/Labels/label_next button only.png';
import closedBook from './assets/Divan-e Hafez/Closed.png';
import openBook from './assets/Divan-e Hafez/Open.png';

const portraitFiles = import.meta.glob(
    './assets/CharacterFrames/*.png',
    {
        eager: true,
        query: '?url',
        import: 'default'
    }
);

export default class DialogueScene extends Phaser.Scene {

    constructor() {
        super('DialogueScene');
    }

    init(data) {
        this.dialogue = data.dialogue || gardenDialogue;
        this.nextScene = data.nextScene || 'Level3';
        this.dialogueType = data.dialogueType || 'garden';
        this.currentSlide = 0;
        this.transitioning = false;
    }

    preload() {

        createLoadingScreen(this, 'Preparing the next chapter...');

        const assets = {
            dialogueBackground: floralBackground,
            dialogueLabel: dialogueLabel,
            dialogueLabelNext: dialogueLabelNext,
            dialogueClosedBook: closedBook,
            dialogueOpenBook: openBook
        };

        for (const [key, url] of Object.entries(assets)) {
            if (!this.textures.exists(key)) {
                this.load.image(key, url);
            }
        }

        for (const [path, url] of Object.entries(portraitFiles)) {
            const name = path.split('/').pop().replace('.png', '');

            if (!this.textures.exists(name)) {
                this.load.image(name, url);
            }
        }
    }

    create() {

        playMusic(this, 'fireAmbience', 0.30, true);

        this.slideObjects = [];

        this.add.image(400, 300, 'dialogueBackground')
            .setDisplaySize(800, 600);

        this.showSlide();

        this.cameras.main.fadeIn(500);
    }

    showSlide() {

        // Remove objects from the previous dialogue frame.
        this.slideObjects.forEach(object => object.destroy());
        this.slideObjects = [];

        const slide = this.dialogue[this.currentSlide];

        // Select the appropriate frame layout.
        if (slide.type === 'closedBook') {

            this.showClosedBook(slide);

        } else if (slide.type === 'openBook') {

            this.showOpenBook(slide);

        } else {

            this.showCharacterDialogue(slide);

        }

        // Progress indicator.
        const totalSlides = this.dialogue.length;
        const spacing = Math.min(22, 600 / totalSlides);
        const startX = 400 - ((totalSlides - 1) * spacing) / 2;

        for (let i = 0; i < totalSlides; i++) {

            const dot = this.add.circle(
                startX + i * spacing,
                35,
                6,
                i === this.currentSlide
                    ? 0x922d24
                    : i < this.currentSlide
                        ? 0xb98232
                        : 0xd9b575
            );

            dot.setStrokeStyle(1.5, 0x865326);

            this.slideObjects.push(dot);
        }

        // Slide counter.
        const counter = this.add.text(
            400,
            55,
            `${this.currentSlide + 1} / ${totalSlides}`,
            {
                fontFamily: 'Georgia, serif',
                fontSize: '14px',
                color: '#754523'
            }
        ).setOrigin(0.5);

        this.slideObjects.push(counter);

        // Back button.
        if (this.currentSlide > 0) {
            this.createButton(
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

        // Next button.
        // The closed book must be clicked to continue.
        if (slide.type !== 'closedBook') {

            this.createButton(
                710,
                543,
                145,
                48,
                () => {
                    this.advanceSlide();
                }
            );
        }
    }

    // =====================================
    // CHARACTER DIALOGUE
    // =====================================

    showCharacterDialogue(slide) {

        const gardenLowerSlides = [
            3, 4, 5, 6, 7, 8, 9, 11, 14, 15, 16
        ];

        const poetryLowerSlides = [
            3, 4, 5, 6, 7, 8, 11, 12, 15, 16, 17
        ];

        const lowerPortraitSlides =
            this.dialogueType === 'poetry'
                ? poetryLowerSlides
                : gardenLowerSlides;

        const portraitY =
            lowerPortraitSlides.includes(this.currentSlide + 1)
                ? 294
                : 264;

        const portrait = this.add.image(
            400,
            portraitY,
            slide.portrait
        );

        portrait.setScale(
            Math.min(
                800 / portrait.width,
                390 / portrait.height
            )
        );

        this.slideObjects.push(portrait);

        this.showDialoguePanel(slide.speaker, slide.text);
    }

    // =====================================
    // SHARED DIALOGUE PANEL
    // =====================================

    showDialoguePanel(speaker, text) {

        const panel = this.add.image(
            400,
            480,
            this.currentSlide === 0
                ? 'dialogueLabelNext'
                : 'dialogueLabel'
        );

        panel.setDisplaySize(1090, 640);

        this.slideObjects.push(panel);

    // Speaker name — centered for both panel variants.
    const speakerName = this.add.text(
        this.currentSlide === 0 ? 380 : 390,
        410,
        speaker,
        {
            fontFamily: 'Georgia, serif',
            fontSize: '21px',
            fontStyle: 'bold',
            color: '#ffe8b0',
            align: 'center'
        }
    ).setOrigin(0.5);

        this.slideObjects.push(speakerName);

        // Dialogue text.
        const dialogueText = this.add.text(
            400,
            475,
            text,
            {
                fontFamily: 'Georgia, serif',
                fontSize: '19px',
                color: '#fff4dc',
                align: 'center',
                lineSpacing: 4,
                wordWrap: {
                    width: 540,
                    useAdvancedWrap: true
                }
            }
        ).setOrigin(0.5);

        this.slideObjects.push(dialogueText);
    }

    // =====================================
    // CLOSED DIVAN-E HAFEZ
    // =====================================

    showClosedBook(slide) {

        const book = this.add.image(
            400,
            265,
            'dialogueClosedBook'
        );

        book.setScale(
            Math.min(
                300 / book.width,
                340 / book.height
            )
        );

        book.setInteractive({
            useHandCursor: true
        });

        const originalScale = book.scaleX;

        book.on('pointerover', () => {
            book.setScale(originalScale * 1.04);
        });

        book.on('pointerout', () => {
            book.setScale(originalScale);
        });

        book.on('pointerdown', () => {
            if (!this.transitioning) {
                this.sound.play('clickSfx', { volume: 0.65 });
                this.advanceSlide();
            }
        });

        this.slideObjects.push(book);

        // Book title.
        const title = this.add.text(
            400,
            85,
            slide.title,
            {
                fontFamily: 'Georgia, serif',
                fontSize: '24px',
                fontStyle: 'bold',
                color: '#754523'
            }
        ).setOrigin(0.5);

        this.slideObjects.push(title);

        // Instructions.
        const instructions = this.add.text(
            400,
            475,
            'Think of a wish, then click on the book to reveal your poem!',
            {
                fontFamily: 'Georgia, serif',
                fontSize: '22px',
                fontStyle: 'bold',
                color: '#754523',
                align: 'center',
                lineSpacing: 6,
                wordWrap: {
                    width: 540
                }
            }
        ).setOrigin(0.5);

        this.slideObjects.push(instructions);

        // Back navigation.
        this.showBookNavigation(false);
    }

    // =====================================
    // OPEN DIVAN-E HAFEZ
    // =====================================

    showOpenBook(slide) {

        const book = this.add.image(
            400,
            260,
            'dialogueOpenBook'
        );

        book.setScale(
            Math.min(
                850 / book.width,
                480 / book.height
            )
        );

        this.slideObjects.push(book);

        // Fal-e Hafez title.
        const title = this.add.text(
            400,
            85,
            slide.title,
            {
                fontFamily: 'Georgia, serif',
                fontSize: '26px',
                fontStyle: 'bold',
                color: '#754523'
            }
        ).setOrigin(0.5);

        this.slideObjects.push(title);

        // English translation.
        const translation = this.add.text(
            400,
            460,
            slide.text,
            {
                fontFamily: 'Georgia, serif',
                fontSize: '20px',
                fontStyle: 'italic',
                color: '#542d19',
                align: 'center',
                lineSpacing: 7,
                wordWrap: {
                    width: 580
                }
            }
        ).setOrigin(0.5);

        this.slideObjects.push(translation);

        // Attribution.
        const attribution = this.add.text(
            400,
            505,
            slide.attribution,
            {
                fontFamily: 'Georgia, serif',
                fontSize: '16px',
                color: '#754523'
            }
        ).setOrigin(0.5);

        this.slideObjects.push(attribution);

        this.showBookNavigation(true);
    }

    // =====================================
    // BOOK FRAME NAVIGATION
    // =====================================

    showBookNavigation(showNext) {

        const backLabel = this.add.text(
            90,
            543,
            '◀ Back',
            {
                fontFamily: 'Georgia, serif',
                fontSize: '23px',
                color: '#ffe3a0',
                backgroundColor: '#062638',
                padding: {
                    x: 18,
                    y: 8
                }
            }
        ).setOrigin(0.5);

        this.slideObjects.push(backLabel);

        if (showNext) {

            const nextLabel = this.add.text(
                710,
                543,
                'Next ▶',
                {
                    fontFamily: 'Georgia, serif',
                    fontSize: '23px',
                    color: '#ffe3a0',
                    backgroundColor: '#062638',
                    padding: {
                        x: 18,
                        y: 8
                    }
                }
            ).setOrigin(0.5);

            this.slideObjects.push(nextLabel);
        }
    }

    // =====================================
    // ADVANCE DIALOGUE
    // =====================================

    advanceSlide() {

        if (this.transitioning) return;

        if (this.currentSlide < this.dialogue.length - 1) {

            this.currentSlide++;
            this.showSlide();

        } else {

            this.finishDialogue();

        }
    }

    // =====================================
    // INTERACTIVE BUTTONS
    // =====================================

    createButton(x, y, width, height, action) {

        const button = this.add.rectangle(
            x,
            y,
            width,
            height,
            0xffffff,
            0
        );

        button.setInteractive({
            useHandCursor: true
        });

        button.on('pointerover', () => {
            button.setFillStyle(0xffd36b, 0.12);
        });

        button.on('pointerout', () => {
            button.setFillStyle(0xffffff, 0);
        });

        button.on('pointerdown', () => {
            if (!this.transitioning) {
                this.sound.play('clickSfx', { volume: 0.25 });
                action();
            }
        });
        this.slideObjects.push(button);
    }

    // =====================================
    // FINISH CUTSCENE
    // =====================================

    finishDialogue() {

        if (this.transitioning) return;

        this.transitioning = true;

        this.cameras.main.fadeOut(700);

        this.cameras.main.once(
            'camerafadeoutcomplete',
            () => {
                this.scene.start(this.nextScene);
            }
        );
    }
}