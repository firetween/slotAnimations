import { Application, Assets } from "pixi.js";
import { Spine } from '@esotericsoftware/spine-pixi-v8';
import { AnimationButton } from "./animationButton";
import {
  createAnimationState, getNextSkin, getNextTrack
} from "./animationTypes";
import type { AnimationState } from "./animationTypes";


async function init() {
  const app = new Application();
  await app.init({
    width: 1000,
    height: 600,
    background: "#222222",
  });

  document.body.appendChild(app.canvas);

  // Animation state
  const animationState: AnimationState = createAnimationState();

  // Spine animation
  let spineAnimation: Spine | null = null;

  // Function to load and setup animation
  const loadAnimation = async () => {
    try {
      console.log(`Loading animation: ${animationState.currentSkin}, track: ${animationState.currentTrack}`);

      // Quick check - let's just look at the data structure
      const response = await fetch('src/assets/symbolsAnim.json');
      const spineData = await response.json();

      console.log('Quick Spine data check:');
      console.log('- Version:', spineData.skeleton?.spine);
      console.log('- Animations:', Object.keys(spineData.animations || {}));

      // 1. Load skeleton and atlas files
      Assets.add({ alias: "skeleton-data", src: "src/assets/symbolsAnim.json" });
      Assets.add({ alias: "skeleton-atlas", src: "src/assets/symbolsAnim.atlas" });

      await Assets.load(["skeleton-data", "skeleton-atlas"]);

      console.log('Assets loaded');

      // 2. If animation already exists, remove it
      if (spineAnimation && spineAnimation.parent) {
        spineAnimation.parent.removeChild(spineAnimation);
        spineAnimation = null;
      }

      // 3. Create new spine animation
      spineAnimation = Spine.from({
        atlas: "skeleton-atlas",
        skeleton: "skeleton-data",
        scale: 0.6
      });

      console.log('Spine object created');

      // 4. Set skin
      spineAnimation.skeleton.setSkinByName(animationState.currentSkin);
      spineAnimation.skeleton.setSlotsToSetupPose();

      // 5. Position in center
      spineAnimation.x = app.renderer.width / 2;
      spineAnimation.y = app.renderer.height / 2 - 50;

      // 6. Add to scene
      app.stage.addChild(spineAnimation);

      // 7. Start track
      spineAnimation.state.setAnimation(0, animationState.currentTrack, true);

      console.log(`Animation loaded successfully! Skin: ${animationState.currentSkin}, Track: ${animationState.currentTrack}`);


    } catch (error) {
      console.error("Error loading animation:", error);

    }
  };

  // Animation control functions
  const playAnimation = () => {
    animationState.isPlaying = true;
    if (spineAnimation) {
      spineAnimation.state.timeScale = 1;
    }
    console.log("Animation playing");
  };

  const pauseAnimation = () => {
    animationState.isPlaying = false;
    if (spineAnimation) {
      spineAnimation.state.timeScale = 0;
    }
    console.log("Animation paused");
  };

  const nextSkin = () => {
    animationState.currentSkin = getNextSkin(animationState.currentSkin);

    // Set new skin
    if (spineAnimation) {
      try {
        spineAnimation.skeleton.setSkinByName(animationState.currentSkin);
        spineAnimation.skeleton.setSlotsToSetupPose();
        console.log(`Skin changed to: ${animationState.currentSkin}`);
      } catch (error) {
        console.error(`Error setting skin ${animationState.currentSkin}:`, error);
      }
    }

    // Update button text
    nextSkinButton.setLabel(`Next Skin`);
  };

  const nextTrack = () => {
    animationState.currentTrack = getNextTrack(animationState.currentTrack);

    // Switch animation track
    if (spineAnimation) {
      try {
        spineAnimation.state.setAnimation(0, animationState.currentTrack, true);
        console.log(`Track changed to: ${animationState.currentTrack}`);
      } catch (error) {
        console.error(`Error setting track ${animationState.currentTrack}:`, error);
      }
    }

    // Update button text
    nextTrackButton.setLabel(`Track "${animationState.currentTrack}" >> Next Track`);
  };

  const togglePlayPause = () => {
    if (animationState.isPlaying) {
      pauseAnimation();
      playButton.setLabel("Play");
      playButton.setButtonColor(0x2ecc71, 0x27ae60, 0x1e8449); // Green
    } else {
      playAnimation();
      playButton.setLabel("Pause");
      playButton.setButtonColor(0xe74c3c, 0xc0392b, 0x922b21); // Red
    }
  };

  // Button dimensions and positioning
  const buttonWidth = 200;
  const buttonHeight = 70;
  const gapBetweenButtons = 30;
  const largeGap = 60;

  // Center buttons horizontally
  const totalWidth = (buttonWidth * 4) + (gapBetweenButtons * 2) + largeGap;
  const startX = app.renderer.width - totalWidth -220;
  const centerY = app.renderer.height - 100;

  // 1. Next Skin button
  const nextSkinButton = new AnimationButton(
    buttonWidth,
    buttonHeight,
    `Next Skin`,
    0x9b59b6,
    0x8e44ad,
    0x7d3c98,
    12
  );

  nextSkinButton.x = startX + buttonWidth + largeGap;
  nextSkinButton.y = centerY;
  nextSkinButton.on("buttonClick", nextSkin);

  // 2. Play/Pause button
  const playButton = new AnimationButton(
    buttonWidth,
    buttonHeight,
    "Pause",
    0xe74c3c,
    0xc0392b,
    0x922b21,
    8
  );

  playButton.x = startX + buttonWidth + largeGap + buttonWidth + gapBetweenButtons;
  playButton.y = centerY;
  playButton.on("buttonClick", togglePlayPause);

  // 3. Next Track button
  const nextTrackButton = new AnimationButton(
    buttonWidth + 80,
    buttonHeight,
    `Track "${animationState.currentTrack}" >> Next Track`,
    0x3498db,
    0x2980b9,
    0x1c5a7d,
    12
  );

  nextTrackButton.x = startX + buttonWidth + largeGap + (buttonWidth + gapBetweenButtons) * 2;
  nextTrackButton.y = centerY;
  nextTrackButton.on("buttonClick", nextTrack);

  // Add all buttons to the scene
  app.stage.addChild(nextSkinButton, playButton, nextTrackButton);

  // Load initial animation
  await loadAnimation();

  // Console information
  console.log("=== Spine Animation Control System ===");
  console.log("Skin:", animationState.currentSkin);
  console.log("Track:", animationState.currentTrack);
  console.log("Playing:", animationState.isPlaying);
  console.log("======================================");
}

init().catch((error) => {
  console.error("Critical error:", error);
  alert(`Error: ${error}. Check console.`);
});