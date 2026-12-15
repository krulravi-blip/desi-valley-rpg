export function generatePixelTextures(scene) {
  const g = scene.make.graphics({ x: 0, y: 0, add: false });

  g.fillStyle(0x4a8f3c, 1); g.fillRect(0, 0, 48, 48);
  g.fillStyle(0x5aa648, 1); g.fillRect(6, 8, 4, 4); g.fillRect(28, 14, 4, 4); g.fillRect(16, 34, 4, 4); g.fillRect(38, 36, 4, 4);
  g.fillStyle(0x3b7530, 1); g.fillRect(12, 20, 3, 5); g.fillRect(34, 24, 3, 5);
  g.generateTexture('tile_grass', 48, 48); g.clear();

  g.fillStyle(0x8c5832, 1); g.fillRect(0, 0, 48, 48);
  g.fillStyle(0x6e4223, 1); g.fillRect(4, 6, 40, 6); g.fillRect(4, 20, 40, 6); g.fillRect(4, 34, 40, 6);
  g.generateTexture('tile_tilled', 48, 48); g.clear();

  g.fillStyle(0x4f2e18, 1); g.fillRect(0, 0, 48, 48);
  g.fillStyle(0x381f0e, 1); g.fillRect(4, 6, 40, 6); g.fillRect(4, 20, 40, 6); g.fillRect(4, 34, 40, 6);
  g.generateTexture('tile_watered', 48, 48); g.clear();

  g.fillStyle(0xb07d4f, 1); g.fillRect(0, 0, 48, 48);
  g.lineStyle(2, 0x6b4726, 1); g.strokeRect(1, 1, 46, 22); g.strokeRect(1, 25, 46, 22);
  g.generateTexture('tile_path', 48, 48); g.clear();

  g.fillStyle(0x000000, 0.25); g.fillEllipse(24, 44, 26, 10);
  g.fillStyle(0x2b59c3, 1); g.fillRect(16, 28, 6, 14); g.fillRect(26, 28, 6, 14);
  g.fillStyle(0xd94e34, 1); g.fillRect(14, 16, 20, 14);
  g.fillStyle(0xffcfa3, 1); g.fillRect(16, 4, 16, 13);
  g.fillStyle(0x4a2c18, 1); g.fillRect(14, 2, 20, 6);
  g.fillStyle(0x111111, 1); g.fillRect(19, 9, 2, 3); g.fillRect(27, 9, 2, 3);
  g.generateTexture('player', 48, 48); g.clear();

  g.fillStyle(0x7a4928, 1); g.fillRect(10, 48, 124, 88);
  g.fillStyle(0xa83232, 1); g.fillTriangle(4, 52, 72, 4, 140, 52);
  g.fillStyle(0x4a2810, 1); g.fillRect(58, 92, 28, 44);
  g.fillStyle(0xffe066, 1); g.fillRect(24, 72, 22, 22); g.fillRect(98, 72, 22, 22);
  g.generateTexture('farmhouse', 144, 140); g.clear();

  g.fillStyle(0x9c6635, 1); g.fillRect(4, 8, 40, 36);
  g.lineStyle(3, 0x4f3015, 1); g.strokeRect(4, 8, 40, 36);
  g.fillStyle(0xffd166, 1); g.fillRect(18, 18, 12, 8);
  g.generateTexture('shipping_box', 48, 48); g.clear();

  g.fillStyle(0x6b4226, 1); g.fillRect(8, 24, 80, 44);
  g.fillStyle(0x2a9d8f, 1); g.fillRect(4, 6, 88, 20);
  g.generateTexture('seed_shop', 96, 72); g.clear();
}
