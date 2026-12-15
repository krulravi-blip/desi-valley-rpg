import Phaser from 'phaser';
import { FarmScene } from './scenes/FarmScene.js';

new Phaser.Game({
  type: Phaser.AUTO, parent: 'game-container',
  width: window.innerWidth, height: window.innerHeight, backgroundColor: '#2d5a27',
  physics: { default: 'arcade', arcade: { debug: false } },
  scene: [FarmScene]
});
