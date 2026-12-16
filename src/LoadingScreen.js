// =====================================
// SHARED YALDA LOADING SCREEN
// =====================================

export function createLoadingScreen(
  scene,
  message = 'Preparing your adventure...'
) {

  const { width, height } = scene.scale;
  const centerX = width / 2;
  const centerY = height / 2;

  const startTime = performance.now();

  // LOADING SCREEN CONTAINER

  const panel = scene.add.container(0, 0)
    .setDepth(10000)
    .setScrollFactor(0);

  // NAVY BACKGROUND

  const background = scene.add.rectangle(
    centerX,
    centerY,
    width,
    height,
    0x101b2e
  );

  // GOLD BORDER

  const border = scene.add.rectangle(
    centerX,
    centerY,
    width - 30,
    height - 30
  ).setStrokeStyle(2, 0xc9a052);

  // DECORATIVE POMEGRANATE

  const fruit = scene.add.graphics();

  fruit.fillStyle(0xb92735, 1);
  fruit.fillCircle(centerX, centerY - 130, 30);

  fruit.lineStyle(2, 0xe9b94f, 1);
  fruit.strokeCircle(centerX, centerY - 130, 30);

  fruit.fillStyle(0xb92735, 1);
  fruit.fillTriangle(
    centerX - 15, centerY - 154,
    centerX - 20, centerY - 176,
    centerX + 15, centerY - 154
  );

  fruit.fillTriangle(
    centerX - 15, centerY - 154,
    centerX + 20, centerY - 176,
    centerX + 15, centerY - 154
  );

  fruit.fillTriangle(
    centerX - 10, centerY - 154,
    centerX, centerY - 180,
    centerX + 10, centerY - 154
  );

  // GAME TITLE

  const title = scene.add.text(
    centerX,
    centerY - 65,
    'Yalda',
    {
      fontFamily: 'Georgia, serif',
      fontSize: '42px',
      fontStyle: 'bold',
      color: '#ffe3a0'
    }
  ).setOrigin(0.5);

  // LOADING MESSAGE

  const loadingText = scene.add.text(
    centerX,
    centerY,
    message,
    {
      fontFamily: 'Georgia, serif',
      fontSize: '24px',
      color: '#ffe3a0',
      align: 'center'
    }
  ).setOrigin(0.5);

  // PROGRESS BAR

  const barWidth = 420;
  const barHeight = 22;
  const barX = centerX - barWidth / 2;
  const barY = centerY + 40;

  const progressBox = scene.add.graphics();

  progressBox.fillStyle(0x24354d, 1);
  progressBox.fillRoundedRect(
    barX,
    barY,
    barWidth,
    barHeight,
    5
  );

  progressBox.lineStyle(2, 0xc9a052, 1);
  progressBox.strokeRoundedRect(
    barX,
    barY,
    barWidth,
    barHeight,
    5
  );

  const progressBar = scene.add.graphics();

  // PERCENTAGE

  const percentText = scene.add.text(
    centerX,
    centerY + 92,
    '0%',
    {
      fontFamily: 'Georgia, serif',
      fontSize: '26px',
      fontStyle: 'bold',
      color: '#ffe3a0'
    }
  ).setOrigin(0.5);

  // ELAPSED TIME

  const timingText = scene.add.text(
    centerX,
    centerY + 130,
    '0.0 seconds elapsed',
    {
      fontFamily: 'Georgia, serif',
      fontSize: '16px',
      color: '#d8c9ac'
    }
  ).setOrigin(0.5);

  panel.add([
    background,
    border,
    fruit,
    title,
    loadingText,
    progressBox,
    progressBar,
    percentText,
    timingText
  ]);

  // LIVE ELAPSED TIMER

  const timer = window.setInterval(() => {

    const elapsed =
      (performance.now() - startTime) / 1000;

    timingText.setText(
      `${elapsed.toFixed(1)} seconds elapsed`
    );

  }, 100);

  // REAL LOADING PROGRESS

  const updateProgress = value => {

    percentText.setText(
      `${Math.round(value * 100)}%`
    );

    progressBar.clear();

    if (value > 0) {

      progressBar.fillStyle(0xe9b94f, 1);

      progressBar.fillRoundedRect(
        barX + 3,
        barY + 3,
        (barWidth - 6) * value,
        barHeight - 6,
        4
      );

    }

  };

  // CLEANUP

  const cleanup = () => {

    window.clearInterval(timer);

    scene.load.off('progress', updateProgress);
    scene.load.off('complete', cleanup);
    scene.events.off('shutdown', cleanup);

    panel.destroy();

  };

  scene.load.on('progress', updateProgress);
  scene.load.once('complete', cleanup);
  scene.events.once('shutdown', cleanup);

}