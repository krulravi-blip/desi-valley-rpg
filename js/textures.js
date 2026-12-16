const TextureBuilder = {
  init(scene) {
    this.createTerrainTiles(scene);
    this.createBuildingsAndLandmarks(scene);
    this.createTrainAndRails(scene);
    this.createCropsOresAndWeapons(scene);
    this.createCharacterSheet(scene, 'player_sheet', '#d93829', '#e8b948');
    this.createCharacterSheet(scene, 'npc_ramu', '#2980b9', '#5c3317');
    this.createCharacterSheet(scene, 'npc_blacksmith', '#34495e', '#7f8c8d');
    this.createMonstersAndEffects(scene);
  },

  createTerrainTiles(scene) {
    const g = scene.make.graphics({ x: 0, y: 0, add: false });

    g.fillStyle(0x478736, 1).fillRect(0, 0, 32, 32);
    g.fillStyle(0x5aa346, 1).fillRect(3, 5, 2, 5).fillRect(18, 12, 2, 6).fillRect(26, 4, 2, 4);
    g.fillStyle(0x366b28, 1).fillRect(10, 22, 3, 3).fillRect(22, 25, 3, 2);
    g.fillStyle(0xffdf5d, 1).fillRect(7, 10, 2, 2);
    g.fillStyle(0xffffff, 1).fillRect(24, 17, 2, 2);
    g.generateTexture('tile_grass', 32, 32).clear();

    g.fillStyle(0xc9965b, 1).fillRect(0, 0, 32, 32);
    g.lineStyle(1, 0x9c6d38, 0.55).strokeRect(0, 0, 32, 32);
    g.fillStyle(0xab7941, 1).fillRoundedRect(4, 5, 7, 5, 2).fillRoundedRect(18, 17, 8, 6, 2);
    g.fillStyle(0xe0b37b, 1).fillRect(14, 7, 5, 3);
    g.generateTexture('tile_path', 32, 32).clear();

    g.fillStyle(0x703e1e, 1).fillRect(0, 0, 32, 32);
    g.lineStyle(1, 0x3b1d0b, 0.8).strokeRect(0, 0, 32, 32);
    g.fillStyle(0x4d2810, 1).fillRect(3, 6, 26, 3).fillRect(3, 15, 26, 3).fillRect(3, 24, 26, 3);
    g.generateTexture('tile_soil_dry', 32, 32).clear();

    g.fillStyle(0x3d1e0c, 1).fillRect(0, 0, 32, 32);
    g.lineStyle(1, 0x1f0d04, 0.9).strokeRect(0, 0, 32, 32);
    g.fillStyle(0x261105, 1).fillRect(3, 6, 26, 3).fillRect(3, 15, 26, 3).fillRect(3, 24, 26, 3);
    g.generateTexture('tile_soil_wet', 32, 32).clear();

    g.fillStyle(0xe8cd89, 1).fillRect(0, 0, 32, 32);
    g.fillStyle(0xd1b369, 1).fillRect(6, 9, 4, 2).fillRect(20, 21, 5, 2);
    g.generateTexture('tile_sand', 32, 32).clear();

    g.fillStyle(0x18649c, 1).fillRect(0, 0, 32, 32);
    g.fillStyle(0x4da8e8, 1).fillRect(3, 9, 14, 2).fillRect(14, 23, 13, 2);
    g.generateTexture('tile_water', 32, 32).clear();

    g.fillStyle(0x8f5629, 1).fillRect(0, 0, 32, 32);
    g.lineStyle(1, 0x5c3415, 0.8).strokeRect(0, 0, 32, 16).strokeRect(0, 16, 32, 16);
    g.generateTexture('tile_wood_floor', 32, 32).clear();

    g.fillStyle(0x3a3f47, 1).fillRect(0, 0, 32, 32);
    g.lineStyle(1, 0x23272c, 0.8).strokeRect(0, 0, 32, 32);
    g.fillStyle(0x525863, 1).fillRect(6, 8, 6, 4).fillRect(19, 20, 7, 5);
    g.generateTexture('tile_mine_floor', 32, 32).destroy();
  },

  createBuildingsAndLandmarks(scene) {
    const g = scene.make.graphics({ x: 0, y: 0, add: false });

    g.fillStyle(0x000000, 0.35).fillEllipse(90, 138, 172, 24);
    g.fillStyle(0xa65e29, 1).fillRect(18, 54, 144, 78);
    g.lineStyle(2, 0x3b1e08, 1).strokeRect(18, 54, 144, 78);
    for (let y = 65; y < 130; y += 11) g.fillStyle(0x7d4217, 1).fillRect(20, y, 140, 2);
    g.fillStyle(0x7a3526, 1).fillRect(126, 8, 20, 40).lineStyle(2, 0x3b1e08, 1).strokeRect(126, 8, 20, 40);
    g.fillStyle(0xa83224, 1).fillTriangle(90, 10, 6, 56, 174, 56);
    g.lineStyle(2, 0x42110b, 1).strokeTriangle(90, 10, 6, 56, 174, 56);
    g.fillStyle(0x4a240b, 1).fillRect(76, 84, 30, 48).lineStyle(2, 0x261104, 1).strokeRect(76, 84, 30, 48);
    g.fillStyle(0xffdf73, 1).fillRect(34, 76, 26, 26).fillRect(120, 76, 26, 26);
    g.lineStyle(2, 0x3b1e08, 1).strokeRect(34, 76, 26, 26).strokeRect(120, 76, 26, 26);
    g.generateTexture('farmhouse', 180, 148).clear();

    g.fillStyle(0x000000, 0.35).fillEllipse(85, 134, 162, 22);
    g.fillStyle(0xd9b382, 1).fillRect(15, 50, 140, 78).lineStyle(2, 0x4a3219, 1).strokeRect(15, 50, 140, 78);
    g.fillStyle(0x245b8a, 1).fillTriangle(85, 10, 5, 52, 165, 52).lineStyle(2, 0x12304a, 1).strokeTriangle(85, 10, 5, 52, 165, 52);
    g.fillStyle(0xc0392b, 1).fillRect(15, 52, 140, 12);
    g.fillStyle(0xf1c40f, 1).fillRect(35, 52, 20, 12).fillRect(75, 52, 20, 12).fillRect(115, 52, 20, 12);
    g.fillStyle(0x4a240b, 1).fillRect(70, 82, 30, 46);
    g.generateTexture('shop_building', 170, 142).clear();

    g.fillStyle(0x000000, 0.35).fillEllipse(80, 128, 150, 22);
    g.fillStyle(0x5d6d7e, 1).fillRect(14, 46, 132, 76).lineStyle(2, 0x212f3d, 1).strokeRect(14, 46, 132, 76);
    g.fillStyle(0x2c3e50, 1).fillTriangle(80, 10, 6, 48, 154, 48);
    g.fillStyle(0xe67e22, 1).fillRect(26, 84, 34, 38);
    g.fillStyle(0xffd700, 1).fillRect(32, 92, 22, 24);
    g.fillStyle(0x1c2833, 1).fillRect(102, 102, 28, 14);
    g.generateTexture('blacksmith_building', 160, 136).clear();

    g.fillStyle(0x566573, 1).fillTriangle(80, 8, 4, 118, 156, 118).lineStyle(2, 0x2c3e50, 1).strokeTriangle(80, 8, 4, 118, 156, 118);
    g.fillStyle(0x17202a, 1).fillRoundedRect(54, 66, 52, 52, { tl: 24, tr: 24, bl: 0, br: 0 });
    g.lineStyle(3, 0x874b20, 1).strokeRoundedRect(54, 66, 52, 52, { tl: 24, tr: 24, bl: 0, br: 0 });
    g.generateTexture('mine_entrance', 160, 124).clear();

    g.fillStyle(0x000000, 0.28).fillEllipse(32, 76, 46, 14);
    g.fillStyle(0x6b3d1e, 1).fillRect(26, 46, 12, 30);
    g.fillStyle(0x1e521d, 1).fillCircle(32, 34, 25);
    g.fillStyle(0x2e752c, 1).fillCircle(28, 29, 20);
    g.fillStyle(0x479e44, 1).fillCircle(24, 24, 13);
    g.generateTexture('tree_oak', 64, 84).clear();

    g.fillStyle(0x5c3317, 1).fillRect(4, 8, 40, 32).lineStyle(2, 0x2b1506, 1).strokeRect(4, 8, 40, 32);
    g.fillStyle(0x8c522b, 1).fillRect(6, 10, 36, 12);
    g.fillStyle(0xffd700, 1).fillRect(21, 18, 6, 6);
    g.generateTexture('shipping_bin', 48, 44).clear();

    g.fillStyle(0x3d2817, 1).fillRect(13, 12, 6, 36);
    g.fillStyle(0xffd54f, 1).fillRect(10, 4, 12, 10);
    g.generateTexture('street_lamp', 32, 48).clear();

    g.fillStyle(0x8e44ad, 1).fillRect(4, 4, 56, 84).lineStyle(2, 0x2c1506, 1).strokeRect(4, 4, 56, 84);
    g.fillStyle(0xffffff, 1).fillRect(10, 10, 44, 18);
    g.fillStyle(0xc0392b, 1).fillRect(8, 32, 48, 50);
    g.generateTexture('indoor_bed', 64, 92).clear();

    g.fillStyle(0x2c3e50, 1).fillRect(4, 4, 40, 32).lineStyle(2, 0x000000, 1).strokeRect(4, 4, 40, 32);
    g.fillStyle(0x3498db, 1).fillRect(8, 8, 32, 20);
    g.generateTexture('indoor_tv', 48, 40).destroy();
  },

  createTrainAndRails(scene) {
    const g = scene.make.graphics({ x: 0, y: 0, add: false });
    g.fillStyle(0x5c3a21, 1).fillRect(4, 4, 4, 24).fillRect(24, 4, 4, 24);
    g.fillStyle(0x95a5a6, 1).fillRect(0, 8, 32, 3).fillRect(0, 21, 32, 3);
    g.generateTexture('rail_track', 32, 32).clear();

    g.fillStyle(0xc0392b, 1).fillRoundedRect(6, 8, 168, 44, 8).lineStyle(2, 0x1c2833, 1).strokeRoundedRect(6, 8, 168, 44, 8);
    g.fillStyle(0xf1c40f, 1).fillRect(6, 34, 168, 6);
    g.fillStyle(0x85c1e9, 1).fillRect(24, 16, 22, 14).fillRect(58, 16, 22, 14).fillRect(92, 16, 22, 14).fillRect(126, 16, 22, 14);
    g.fillStyle(0x1c2833, 1).fillCircle(28, 54, 7).fillCircle(68, 54, 7).fillCircle(112, 54, 7).fillCircle(150, 54, 7);
    g.generateTexture('express_train', 180, 64).destroy();
  },

  createCropsOresAndWeapons(scene) {
    const g = scene.make.graphics({ x: 0, y: 0, add: false });

    g.fillStyle(0xd9b36c, 1).fillCircle(10, 14, 2).fillCircle(21, 18, 2).fillCircle(15, 23, 2);
    g.generateTexture('crop_stage_1', 32, 32).clear();

    g.fillStyle(0x5cd65c, 1).fillRect(14, 12, 4, 12).fillRect(9, 14, 6, 4).fillRect(17, 12, 6, 4);
    g.generateTexture('crop_stage_2', 32, 32).clear();

    g.fillStyle(0x3cb33c, 1).fillRect(12, 14, 8, 12);
    g.fillStyle(0xff4d4d, 1).fillCircle(16, 12, 7);
    g.fillStyle(0x66ff66, 1).fillRect(12, 3, 8, 4);
    g.generateTexture('crop_stage_3', 32, 32).clear();

    g.fillStyle(0x6c7a89, 1).fillRoundedRect(4, 8, 24, 18, 6).lineStyle(2, 0x2c3e50, 1).strokeRoundedRect(4, 8, 24, 18, 6);
    g.fillStyle(0xe67e22, 1).fillRect(9, 13, 5, 4).fillRect(18, 16, 4, 4);
    g.generateTexture('rock_ore', 32, 32).clear();

    g.fillStyle(0xffffff, 1).fillRect(14, 2, 4, 22);
    g.fillStyle(0xd4af37, 1).fillRect(9, 22, 14, 3);
    g.fillStyle(0x5c3317, 1).fillRect(14, 25, 4, 6);
    g.generateTexture('weapon_sword', 32, 32).clear();

    g.lineStyle(3, 0x00ffcc, 1).strokeCircle(16, 16, 12);
    g.generateTexture('tap_marker', 32, 32).destroy();
  },

  createMonstersAndEffects(scene) {
    const g = scene.make.graphics({ x: 0, y: 0, add: false });
    g.fillStyle(0x2ecc71, 0.95).fillRoundedRect(4, 10, 28, 20, 10).lineStyle(2, 0x145a32, 1).strokeRoundedRect(4, 10, 28, 20, 10);
    g.fillStyle(0xffffff, 1).fillRect(10, 15, 4, 4).fillRect(22, 15, 4, 4);
    g.fillStyle(0x000000, 1).fillRect(11, 16, 2, 2).fillRect(23, 16, 2, 2);
    g.generateTexture('slime_monster', 36, 36).clear();

    for (let r = 60; r > 0; r -= 6) g.fillStyle(0xffd54f, 0.04).fillCircle(64, 64, r);
    g.generateTexture('warm_glow', 128, 128).destroy();
  },

  createCharacterSheet(scene, key, shirtColor, hatColor) {
    const fw = 48;
    const fh = 64;
    const cols = 6;
    const canvas = document.createElement('canvas');
    canvas.width = fw * cols;
    canvas.height = fh * 4;
    const ctx = canvas.getContext('2d');

    const drawFrame = (dir, step, ox, oy) => {
      const phase = (step / cols) * Math.PI * 2;
      const bob = step === 0 ? 0 : Math.abs(Math.sin(phase)) * -3.5;
      const legStride = step === 0 ? 0 : Math.sin(phase) * 5;
      const armStride = step === 0 ? 0 : -Math.sin(phase) * 5;

      ctx.fillStyle = 'rgba(0,0,0,0.34)';
      ctx.beginPath();
      ctx.ellipse(ox + 24, oy + 59, 13, 5, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#24477a';
      ctx.fillRect(ox + 15, oy + 40 + bob + legStride, 7, 15);
      ctx.fillRect(ox + 26, oy + 40 + bob - legStride, 7, 15);
      ctx.fillStyle = '#4d2b14';
      ctx.fillRect(ox + 14, oy + 53 + bob + legStride, 9, 5);
      ctx.fillRect(ox + 25, oy + 53 + bob - legStride, 9, 5);

      ctx.fillStyle = shirtColor;
      ctx.fillRect(ox + 13, oy + 24 + bob, 22, 17);
      ctx.strokeStyle = '#1a1a1a';
      ctx.lineWidth = 1;
      ctx.strokeRect(ox + 13, oy + 24 + bob, 22, 17);

      ctx.fillStyle = '#f5c6a0';
      ctx.fillRect(ox + 8, oy + 25 + bob + armStride, 5, 14);
      ctx.fillRect(ox + 35, oy + 25 + bob - armStride, 5, 14);

      ctx.fillStyle = '#f7cfa8';
      ctx.fillRect(ox + 14, oy + 9 + bob, 20, 16);
      ctx.fillStyle = hatColor;
      ctx.fillRect(ox + 9, oy + 8 + bob, 30, 4);
      ctx.fillRect(ox + 14, oy + 3 + bob, 20, 6);

      ctx.fillStyle = '#1a1a1a';
      if (dir === 0) {
        ctx.fillRect(ox + 18, oy + 16 + bob, 3, 4);
        ctx.fillRect(ox + 27, oy + 16 + bob, 3, 4);
      } else if (dir === 2) {
        ctx.fillRect(ox + 15, oy + 16 + bob, 3, 4);
      } else if (dir === 3) {
        ctx.fillRect(ox + 30, oy + 16 + bob, 3, 4);
      }
    };

    for (let dir = 0; dir < 4; dir++) {
      for (let step = 0; step < cols; step++) {
        drawFrame(dir, step, step * fw, dir * fh);
      }
    }

    scene.textures.addSpriteSheet(key, canvas, { frameWidth: fw, frameHeight: fh });
  }
};

TextureBuilder.addExpansionTextures = function(scene) {
  const g = scene.make.graphics({ x: 0, y: 0, add: false });
  // बारिश की बूँद और बर्फ़ के कण
  g.fillStyle(0x74b9ff, 0.85).fillRect(0, 0, 2, 10).generateTexture('rain_drop', 2, 10).clear();
  g.fillStyle(0xffffff, 0.95).fillCircle(3, 3, 3).generateTexture('snow_flake', 6, 6).clear();
  // मछली पकड़ने का लकड़ी का घाट (Pier) और स्वर्ण अयस्क
  g.fillStyle(0x6e3b17, 1).fillRect(0, 0, 32, 32).lineStyle(2, 0x3b1d08, 1).strokeRect(0, 0, 32, 32).generateTexture('wood_pier', 32, 32).clear();
  g.fillStyle(0x5d6d7e, 1).fillRoundedRect(3, 6, 26, 20, 6).fillStyle(0xffd700, 1).fillRect(8, 11, 6, 5).fillRect(18, 15, 5, 5).generateTexture('gold_ore_node', 32, 32).clear();
  // महाकाय बॉस मॉन्स्टर (Golem Boss)
  g.fillStyle(0x8e44ad, 1).fillRoundedRect(4, 4, 48, 48, 12).lineStyle(3, 0xf1c40f, 1).strokeRoundedRect(4, 4, 48, 48, 12);
  g.fillStyle(0xff0000, 1).fillRect(14, 18, 8, 6).fillRect(34, 18, 8, 6).generateTexture('boss_golem', 56, 56).destroy();
  this.createCharacterSheet(scene, 'npc_sarpanch', '#8e44ad', '#f1c40f');
};

TextureBuilder.addRealisticPack = function(scene) {
  const g = scene.make.graphics({ x: 0, y: 0, add: false });

  // 1. गहरा समंदर और सफेद झाग वाली लहरें (Ocean + Foam)
  g.fillStyle(0x0b4870, 1).fillRect(0, 0, 32, 32);
  g.fillStyle(0x146ca4, 1).fillRect(2, 6, 16, 4).fillRect(14, 20, 16, 4);
  g.fillStyle(0xdff9fb, 0.85).fillRect(4, 4, 12, 2).fillRect(16, 18, 12, 2);
  g.generateTexture('tile_deep_ocean', 32, 32).clear();

  // 2. वाटर बोरिंग / हैंडपंप टैप (Water Boring Tap)
  g.fillStyle(0x7f8c8d, 1).fillRect(10, 18, 12, 14).fillStyle(0x2980b9, 1).fillRect(12, 6, 8, 14);
  g.fillStyle(0xe74c3c, 1).fillRect(6, 8, 12, 3).fillStyle(0x74b9ff, 0.9).fillCircle(22, 16, 3);
  g.generateTexture('water_boring_tap', 32, 32).clear();

  // 3. गुफा की दीवार व चमकते क्रिस्टल (Cave Wall & Crystals)
  g.fillStyle(0x1e2229, 1).fillRect(0, 0, 32, 32).lineStyle(2, 0x111317, 1).strokeRect(0, 0, 32, 32);
  g.fillStyle(0x00cec9, 1).fillTriangle(16, 6, 10, 22, 22, 22);
  g.generateTexture('cave_crystal', 32, 32).destroy();

  // 8 अलग-अलग गाँव वाले (चलने-फिरने और बात करने वाले NPCs)
  const villagers = [
    ['npc_v1', '#e67e22', '#2c3e50'], ['npc_v2', '#9b59b6', '#f1c40f'],
    ['npc_v3', '#16a085', '#ecf0f1'], ['npc_v4', '#c0392b', '#34495e'],
    ['npc_v5', '#27ae60', '#d35400'], ['npc_v6', '#2980b9', '#f39c12'],
    ['npc_v7', '#d35400', '#1abc9c'], ['npc_v8', '#8e44ad', '#bdc3c7']
  ];
  villagers.forEach(([key, shirt, hat]) => this.createCharacterSheet(scene, key, shirt, hat));
};

TextureBuilder.upgradeToPixelArt = function(scene) {
  ['tile_grass', 'tile_water', 'tile_deep_ocean', 'farmhouse', 'tree_oak'].forEach(k => {
    if (scene.textures.exists(k)) scene.textures.remove(k);
  });
  const g = scene.make.graphics({ x: 0, y: 0, add: false });

  // 1. शेडेड हरी घास + फूल व घास के तिनके (Stardew स्टाइल)
  g.fillStyle(0x4c9a2a, 1).fillRect(0, 0, 32, 32);
  g.fillStyle(0x3b7d1e, 1).fillRect(2, 4, 4, 2).fillRect(18, 22, 5, 2).fillRect(24, 8, 3, 2);
  g.fillStyle(0x68b83e, 1).fillRect(6, 12, 3, 4).fillRect(20, 14, 2, 4).fillRect(12, 26, 3, 3);
  g.fillStyle(0xfff176, 1).fillRect(9, 10, 2, 2);
  g.generateTexture('tile_grass', 32, 32).clear();

  // 2. लहरों और चमक वाला समंदर (Shaded Ocean)
  g.fillStyle(0x0a3d62, 1).fillRect(0, 0, 32, 32);
  g.fillStyle(0x1e6b9c, 1).fillRect(0, 6, 32, 5).fillRect(4, 20, 24, 4);
  g.fillStyle(0x82ccdd, 0.8).fillRect(6, 7, 12, 2).fillRect(14, 21, 10, 2);
  g.generateTexture('tile_deep_ocean', 32, 32).clear();

  // 3. लकड़ी की बनावट, छत की टाइलें और परछाई वाला फ़ार्महाउस
  g.fillStyle(0x000000, 0.35).fillEllipse(64, 104, 118, 22);
  g.fillStyle(0x8c5327, 1).fillRect(14, 46, 100, 56);
  g.fillStyle(0x6e3b17, 1).fillRect(14, 58, 100, 3).fillRect(14, 74, 100, 3).fillRect(14, 90, 100, 3);
  g.fillStyle(0xa93226, 1).fillTriangle(64, 6, 4, 48, 124, 48);
  g.fillStyle(0x7b241c, 1).fillRect(12, 44, 104, 5);
  g.fillStyle(0x4a235a, 1).fillRect(52, 66, 24, 36);
  g.fillStyle(0xf9e79f, 1).fillRect(26, 64, 18, 16).fillRect(84, 64, 18, 16);
  g.generateTexture('farmhouse', 128, 112).clear();

  // 4. घनी पत्तियों और ज़मीन पर परछाई वाला पेड़
  g.fillStyle(0x000000, 0.35).fillEllipse(32, 88, 46, 14);
  g.fillStyle(0x5d3a1a, 1).fillRect(26, 52, 12, 36);
  g.fillStyle(0x1e5631, 1).fillCircle(32, 38, 26);
  g.fillStyle(0x2e8b57, 1).fillCircle(24, 32, 18).fillCircle(40, 34, 16);
  g.fillStyle(0x58d68d, 0.7).fillCircle(26, 24, 10);
  g.generateTexture('tree_oak', 64, 96).destroy();
};
