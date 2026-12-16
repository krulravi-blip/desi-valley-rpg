class ValleyScene extends Phaser.Scene {
  constructor() {
    super('ValleyScene');
  }

  create() {
    TextureBuilder.init(this);

    this.worldCols = 68;
    this.worldRows = 44;
    this.tileSize = 32;

    this.state = {
      currentZoneName: 'मेघघाटी फ़ार्म एवं मुख्य शहर',
      inHouse: false,
      inCity2: false,
      year: 1,
      maxYears: 200,
      seasonIndex: 0,
      seasons: ['वसंत', 'ग्रीष्म', 'शरद', 'शीत'],
      day: 1,
      hour: 6,
      minute: 0,
      gold: 500,
      energy: 100,
      maxEnergy: 100,
      seeds: 12,
      harvested: 0,
      ore: 4,
      weaponLevel: 1,
      weaponName: 'लोहे की तलवार Lv.1',
      swordDmg: 15,
      swordTint: 0xffffff,
      selectedTool: 'sword'
    };

    this.soilMap = {};
    this.rocks = {};
    this.nightLights = [];
    this.worldObjects = this.add.group();
    this.interiorObjects = this.add.group();
    this.targetPos = null;
    this.pendingAction = null;

    this.buildOverworld();
    this.createCharacterAnims('player_sheet', 'player');
    this.createCharacterAnims('npc_ramu', 'ramu');
    this.createCharacterAnims('npc_blacksmith', 'smith');

    this.player = this.physics.add.sprite(20 * 32 + 16, 13 * 32 + 16, 'player_sheet', 0);
    this.player.setCollideWorldBounds(true).setDepth(20);
    this.player.facing = 'down';

    this.weaponSprite = this.add.image(this.player.x, this.player.y, 'weapon_sword')
      .setDepth(21).setOrigin(0.5, 1).setVisible(false);

    this.tapMarker = this.add.image(0, 0, 'tap_marker').setDepth(6).setVisible(false);

    const w = this.worldCols * this.tileSize;
    const h = this.worldRows * this.tileSize;
    this.physics.world.setBounds(0, 0, w, h);
    this.cameras.main.setBounds(0, 0, w, h);
    this.cameras.main.startFollow(this.player, true, 0.14, 0.14);
    this.cameras.main.setZoom(1.3);

    this.spawnMonsters();
    this.setupDayNightSystem();
    this.setupControls();

    UIManager.init(this);

    this.time.addEvent({
      delay: 750,
      callback: () => this.advanceMinutes(10),
      callbackScope: this,
      loop: true
    });
  }

  buildOverworld() {
    this.worldObjects.clear(true, true);

    for (let r = 0; r < this.worldRows; r++) {
      for (let c = 0; c < this.worldCols; c++) {
        let tex = 'tile_grass';
        if (r >= 38) tex = 'tile_water';
        else if (r >= 34) tex = 'tile_sand';
        else if ((c >= 20 && c <= 22 && r >= 11 && r <= 33) || (r >= 17 && r <= 18 && c >= 6 && c <= 62)) {
          tex = 'tile_path';
        }
        const t = this.add.image(c * 32, r * 32, tex).setOrigin(0, 0).setDepth(0);
        this.worldObjects.add(t);
      }
    }

    const house = this.add.image(18 * 32, 8 * 32, 'farmhouse').setOrigin(0.5, 0.5).setDepth(10);
    const houseLbl = this.add.text(15 * 32, 4 * 32, '🏠 फ़ार्महाउस (अंदर जाएँ)', {
      fontSize: '12px', backgroundColor: '#2b1b10', color: '#ffe599', padding: { x: 5, y: 2 }
    }).setDepth(11);

    const bin = this.add.image(24 * 32 + 16, 10 * 32 + 16, 'shipping_bin').setDepth(10);
    const binLbl = this.add.text(23 * 32, 9 * 32 - 6, 'विक्रय पेटी', {
      fontSize: '12px', backgroundColor: '#2b1b10', color: '#ffd700', padding: { x: 4, y: 2 }
    }).setDepth(11);

    const shop = this.add.image(33 * 32, 8 * 32, 'shop_building').setOrigin(0.5, 0.5).setDepth(10);
    const shopLbl = this.add.text(30 * 32 + 10, 4 * 32, '🏪 मेघघाटी दुकान (रामू)', {
      fontSize: '12px', backgroundColor: '#1b3b5a', color: '#ffe599', padding: { x: 5, y: 2 }
    }).setDepth(11);

    this.ramu = this.physics.add.sprite(33 * 32, 12 * 32, 'npc_ramu', 0).setDepth(15);
    this.tweens.add({ targets: this.ramu, x: 36 * 32, duration: 3000, yoyo: true, repeat: -1 });

    const smithBldg = this.add.image(44 * 32, 8 * 32, 'blacksmith_building').setOrigin(0.5, 0.5).setDepth(10);
    const smithLbl = this.add.text(41 * 32, 4 * 32, '⚔️ लोहार भट्टी (तलवार अपग्रेड)', {
      fontSize: '12px', backgroundColor: '#2c3e50', color: '#ffd700', padding: { x: 5, y: 2 }
    }).setDepth(11);

    this.smith = this.physics.add.sprite(44 * 32, 12 * 32, 'npc_blacksmith', 0).setDepth(15);

    const mine = this.add.image(55 * 32, 8 * 32, 'mine_entrance').setOrigin(0.5, 0.5).setDepth(10);
    const mineLbl = this.add.text(52 * 32, 4 * 32, '⛏️ अनंत खदान (अयस्क व लड़ाई)', {
      fontSize: '12px', backgroundColor: '#17202a', color: '#e67e22', padding: { x: 5, y: 2 }
    }).setDepth(11);

    for (let c = 6; c <= 62; c++) {
      const rail = this.add.image(c * 32, 27 * 32, 'rail_track').setOrigin(0, 0).setDepth(2);
      this.worldObjects.add(rail);
    }
    this.train = this.add.image(28 * 32, 26 * 32 + 12, 'express_train').setDepth(12);
    const trainLbl = this.add.text(25 * 32, 24 * 32 + 10, '🚂 सूर्यपुर एक्सप्रेस ट्रेन (टैप करके शहर बदलें)', {
      fontSize: '13px', fontStyle: 'bold', backgroundColor: '#922b21', color: '#ffffff', padding: { x: 6, y: 3 }
    }).setDepth(13);

    this.worldObjects.addMultiple([house, houseLbl, bin, binLbl, shop, shopLbl, this.ramu, smithBldg, smithLbl, this.smith, mine, mineLbl, this.train, trainLbl]);

    [[20, 12], [23, 17], [32, 12], [43, 12], [27, 25]].forEach(([lc, lr]) => {
      const lp = this.add.image(lc * 32 + 16, lr * 32, 'street_lamp').setDepth(12);
      const gl = this.add.image(lc * 32 + 16, lr * 32 - 10, 'warm_glow').setDepth(45).setBlendMode(Phaser.BlendModes.ADD).setAlpha(0);
      this.nightLights.push(gl);
      this.worldObjects.addMultiple([lp, gl]);
    });

    [[8, 6], [11, 5], [27, 6], [61, 6], [9, 15], [10, 23], [58, 15]].forEach(([tc, tr]) => {
      const trObj = this.add.image(tc * 32 + 16, tr * 32, 'tree_oak').setOrigin(0.5, 0.8).setDepth(12);
      this.worldObjects.add(trObj);
    });

    [[53, 12], [55, 13], [57, 12], [54, 15], [56, 15], [26, 14]].forEach(([rc, rr]) => {
      const rk = this.add.image(rc * 32, rr * 32, 'rock_ore').setOrigin(0, 0).setDepth(4);
      this.rocks[`${rc},${rr}`] = rk;
      this.worldObjects.add(rk);
    });
  }

  enterFarmhouseInterior() {
    this.state.inHouse = true;
    this.state.currentZoneName = '🏠 फ़ार्महाउस के अंदर (बेडरूम)';
    this.worldObjects.setVisible(false);
    this.monsters.setVisible(false);
    this.interiorObjects.clear(true, true);

    for (let r = 8; r <= 20; r++) {
      for (let c = 14; c <= 28; c++) {
        const fl = this.add.image(c * 32, r * 32, 'tile_wood_floor').setOrigin(0, 0).setDepth(1);
        this.interiorObjects.add(fl);
      }
    }

    const bed = this.add.image(16 * 32, 11 * 32, 'indoor_bed').setDepth(5);
    const bedLbl = this.add.text(15 * 32, 9 * 32, '🛏️ बिस्तर (सोएँ)', {
      fontSize: '12px', backgroundColor: '#4a235a', color: '#ffffff', padding: { x: 4, y: 2 }
    }).setDepth(6);

    const tv = this.add.image(21 * 32, 10 * 32, 'indoor_tv').setDepth(5);
    const tvLbl = this.add.text(20 * 32, 8 * 32 + 12, '📺 टीवी (समाचार)', {
      fontSize: '12px', backgroundColor: '#1b4f72', color: '#ffffff', padding: { x: 4, y: 2 }
    }).setDepth(6);

    const exitDoor = this.add.text(20 * 32, 19 * 32, '🚪 बाहर खेत में निकलें', {
      fontSize: '14px', fontStyle: 'bold', backgroundColor: '#922b21', color: '#ffe599', padding: { x: 8, y: 4 }
    }).setDepth(6);

    this.interiorObjects.addMultiple([bed, bedLbl, tv, tvLbl, exitDoor]);
    this.player.setPosition(21 * 32, 17 * 32);
    UIManager.refresh();
  }

  exitFarmhouseInterior() {
    this.state.inHouse = false;
    this.state.currentZoneName = this.state.inCity2 ? '🏙️ सूर्यपुर मेट्रो सिटी' : 'मेघघाटी फ़ार्म एवं मुख्य शहर';
    this.interiorObjects.clear(true, true);
    this.worldObjects.setVisible(true);
    this.monsters.setVisible(true);
    this.player.setPosition(18 * 32, 11 * 32);
    UIManager.refresh();
  }

  travelByTrain() {
    this.state.inCity2 = !this.state.inCity2;
    if (this.state.inCity2) {
      this.state.currentZoneName = '🏙️ सूर्यपुर बड़ा शहर (ट्रेन यात्रा सफल)';
      this.cameras.main.setBackgroundColor('#1c2833');
      this.showFloatingText(this.player.x, this.player.y - 45, '🚂 ट्रेन से सूर्यपुर शहर पहुँच गए!', '#ffd700');
    } else {
      this.state.currentZoneName = 'मेघघाटी फ़ार्म एवं मुख्य शहर';
      this.cameras.main.setBackgroundColor('#090d0a');
      this.showFloatingText(this.player.x, this.player.y - 45, '🚂 वापस मेघघाटी स्टेशन आ गए!', '#7bed9f');
    }
    UIManager.refresh();
  }

  openCraftingOrBlacksmith() {
    const nextLv = this.state.weaponLevel + 1;
    const costGold = nextLv * 120;
    const costOre = nextLv * 2;
    const swordTitles = ['ताँबा तलवार', 'इस्पात तलवार', 'स्वर्ण खड्ग', 'नीलम महातलवार', 'अग्नि-ड्रैगन ब्लेड', 'ब्रह्मास्त्र तलवार'];
    const nextName = `${swordTitles[(nextLv - 1) % swordTitles.length]} Lv.${nextLv}`;

    UIManager.showModal(
      '⚔️ लोहार की भट्टी — अनलिमिटेड स्वॉर्ड फोर्ज',
      `वर्तमान हथियार: ${this.state.weaponName} (${this.state.swordDmg} DMG)\n\nअगला अपग्रेड: ${nextName} (${this.state.swordDmg + 12} DMG)\nलागत: ${costGold} G सोना + ${costOre} ताँबा अयस्क`,
      `🔨 ${nextName} गढ़ें`,
      () => {
        if (this.state.gold >= costGold && this.state.ore >= costOre) {
          this.state.gold -= costGold;
          this.state.ore -= costOre;
          this.state.weaponLevel = nextLv;
          this.state.weaponName = nextName;
          this.state.swordDmg += 12;
          const tints = [0xffffff, 0xe67e22, 0x3498db, 0xf1c40f, 0x9b59b6, 0xe74c3c];
          this.state.swordTint = tints[nextLv % tints.length];
          this.weaponSprite.setTint(this.state.swordTint);
          UIManager.modalContainer.setVisible(false);
          this.showFloatingText(this.player.x, this.player.y - 40, `नया हथियार: ${nextName}!`, '#ffd700');
        } else {
          this.showFloatingText(this.player.x, this.player.y - 40, 'पर्याप्त सोना या अयस्क नहीं है!', '#ff4d4d');
        }
      }
    );
  }

  createCharacterAnims(sheet, prefix) {
    const dirs = [{ k: 'down', r: 0 }, { k: 'up', r: 1 }, { k: 'left', r: 2 }, { k: 'right', r: 3 }];
    dirs.forEach(d => {
      const s = d.r * 6;
      this.anims.create({
        key: `${prefix}_walk_${d.k}`,
        frames: this.anims.generateFrameNumbers(sheet, { start: s + 1, end: s + 5 }),
        frameRate: 11,
        repeat: -1
      });
      this.anims.create({
        key: `${prefix}_idle_${d.k}`,
        frames: [{ key: sheet, frame: s }],
        frameRate: 1
      });
    });
  }

  setupDayNightSystem() {
    this.dayNightOverlay = this.add.rectangle(0, 0, 1280, 720, 0x0a1433, 0)
      .setScrollFactor(0).setDepth(50).setOrigin(0, 0);
    this.updateLightingByTime();
  }

  updateLightingByTime() {
    const h = this.state.hour + this.state.minute / 60;
    let color = 0x0a1433, alpha = 0, lampAlpha = 0, period = 'सुबह';
    if (this.state.inHouse) {
      alpha = 0; period = 'घर के अंदर';
    } else if (h >= 6 && h < 8) {
      color = 0xffb347; alpha = 0.14; period = 'सुबह';
    } else if (h >= 8 && h < 17) {
      alpha = 0; period = 'दोपहर';
    } else if (h >= 17 && h < 19.5) {
      color = 0xd95f18; alpha = 0.28; lampAlpha = 0.6; period = 'शाम';
    } else {
      color = 0x070f2b; alpha = 0.56; lampAlpha = 1; period = 'रात';
    }
    this.dayNightOverlay.setFillStyle(color, alpha);
    this.nightLights.forEach(l => l.setAlpha(lampAlpha));
    this.currentPeriod = period;
  }

  spawnMonsters() {
    this.monsters = this.physics.add.group();
    [[54, 17], [58, 20], [52, 23], [60, 22]].forEach(([mc, mr]) => {
      const m = this.monsters.create(mc * 32 + 16, mr * 32 + 16, 'slime_monster');
      m.hp = 40;
      m.setDepth(14);
      this.tweens.add({ targets: m, x: m.x + 42, duration: 1500, yoyo: true, repeat: -1 });
    });
  }

  setupControls() {
    this.input.on('pointerdown', (pointer) => {
      if (UIManager.modalContainer && UIManager.modalContainer.visible) return;
      if (pointer.y > 630 || pointer.y < 105) return;

      const worldPoint = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
      const col = Math.floor(worldPoint.x / 32);
      const row = Math.floor(worldPoint.y / 32);

      if (col < 0 || col >= this.worldCols || row < 0 || row >= 37) return;

      const destX = col * 32 + 16;
      const destY = row * 32 + 16;
      this.targetPos = new Phaser.Math.Vector2(destX, destY);
      this.pendingAction = { col, row };

      this.tapMarker.setPosition(destX, destY).setVisible(true).setScale(1.2);
      this.tweens.add({
        targets: this.tapMarker, scale: 0.6, alpha: 0.3, duration: 400,
        onComplete: () => this.tapMarker.setAlpha(1).setVisible(false)
      });
    });

    this.cursors = this.input.keyboard.createCursorKeys();
    this.wasd = this.input.keyboard.addKeys('W,A,S,D');
  }

  swingAction() {
    this.weaponSprite.setPosition(this.player.x, this.player.y).setVisible(true).setAngle(-65);
    this.tweens.add({
      targets: this.weaponSprite, angle: 95, duration: 180,
      onComplete: () => this.weaponSprite.setVisible(false)
    });

    if (this.state.selectedTool === 'sword' && !this.state.inHouse) {
      this.monsters.getChildren().forEach(m => {
        if (m.active && Phaser.Math.Distance.Between(this.player.x, this.player.y, m.x, m.y) < 76) {
          m.hp -= this.state.swordDmg;
          this.showFloatingText(m.x, m.y - 20, `-${this.state.swordDmg} HP!`, '#ff4d4d');
          if (m.hp <= 0) {
            m.destroy();
            this.state.gold += 50;
            this.state.ore += 1;
            this.showFloatingText(m.x, m.y - 35, '+50 G & +1 अयस्क!', '#ffd700');
            UIManager.refresh();
          }
        }
      });
    }
  }

  executeTileAction(col, row) {
    if (this.state.inHouse) {
      if (col <= 17 && row <= 13) {
        this.sleepNextDay();
      } else if (col >= 20 && col <= 22 && row <= 12) {
        this.showFloatingText(this.player.x, this.player.y - 35, '📺 मौसम समाचार: आज फसल उगाने के लिए उत्तम दिन है!', '#85c1e9');
      } else if (row >= 18) {
        this.exitFarmhouseInterior();
      }
      return;
    }

    const x = col * 32;
    const y = row * 32;
    const key = `${col},${row}`;
    const tool = this.state.selectedTool;

    if (Math.abs(col - 18) <= 1 && Math.abs(row - 9) <= 1) {
      this.enterFarmhouseInterior();
      return;
    }

    if (Math.abs(col - 24) <= 1 && Math.abs(row - 10) <= 1) {
      if (this.state.harvested > 0) {
        const earned = this.state.harvested * 70;
        this.state.gold += earned;
        this.showFloatingText(this.player.x, this.player.y - 30, `+${earned} G बिक्री!`, '#ffd700');
        this.state.harvested = 0;
        UIManager.refresh();
      } else {
        this.showFloatingText(this.player.x, this.player.y - 30, 'पकी फसल काटकर यहाँ बेचें', '#ffffff');
      }
      return;
    }

    if (Math.abs(col - 33) <= 2 && Math.abs(row - 10) <= 3) {
      UIManager.showModal(
        '🏪 मेघघाटी जनरल स्टोर (रामू)',
        'रामू: "नमस्ते किसान भाई! ताज़े बीज लो और अपनी फसल बढ़ाओ।"\n\nपैकेट: 10 चमत्कारी बीज = 80 G सोना',
        '🌱 10 बीज खरीदें (80 G)',
        () => {
          if (this.state.gold >= 80) {
            this.state.gold -= 80;
            this.state.seeds += 10;
            this.showFloatingText(this.player.x, this.player.y - 35, '+10 बीज खरीदे!', '#7bed9f');
          } else {
            this.showFloatingText(this.player.x, this.player.y - 35, '80 G सोना चाहिए!', '#ff4d4d');
          }
        }
      );
      return;
    }

    if (Math.abs(col - 44) <= 2 && Math.abs(row - 10) <= 3) {
      this.openCraftingOrBlacksmith();
      return;
    }

    if (Math.abs(col - 28) <= 3 && Math.abs(row - 26) <= 2) {
      this.travelByTrain();
      return;
    }

    if (this.rocks[key]) {
      this.swingAction();
      this.rocks[key].destroy();
      delete this.rocks[key];
      this.state.ore += 2;
      this.showFloatingText(x + 16, y, '+2 ताँबा अयस्क!', '#e67e22');
      UIManager.refresh();
      return;
    }

    if (tool === 'sword') {
      this.swingAction();
      return;
    }

    if (row >= 33) return;

    if (tool === 'hoe' && !this.soilMap[key]) {
      this.swingAction();
      const sp = this.add.image(x, y, 'tile_soil_dry').setOrigin(0, 0).setDepth(1);
      this.worldObjects.add(sp);
      this.soilMap[key] = { watered: false, cropStage: 0, sprite: sp, cropSprite: null };
      this.state.energy = Math.max(0, this.state.energy - 2);
    } else if (tool === 'seed' && this.soilMap[key] && this.soilMap[key].cropStage === 0 && this.state.seeds > 0) {
      const cs = this.add.image(x, y, 'crop_stage_1').setOrigin(0, 0).setDepth(2);
      this.worldObjects.add(cs);
      this.soilMap[key].cropStage = 1;
      this.soilMap[key].cropSprite = cs;
      this.state.seeds -= 1;
      this.showFloatingText(x + 16, y, 'बीज बोया!', '#a8e6cf');
    } else if (tool === 'water' && this.soilMap[key]) {
      this.swingAction();
      this.soilMap[key].sprite.setTexture('tile_soil_wet');
      this.soilMap[key].watered = true;
      this.state.energy = Math.max(0, this.state.energy - 1);
    } else if (tool === 'harvest' && this.soilMap[key] && this.soilMap[key].cropStage === 3) {
      this.swingAction();
      this.soilMap[key].cropSprite.destroy();
      this.soilMap[key].cropStage = 0;
      this.soilMap[key].cropSprite = null;
      this.state.harvested += 1;
      this.showFloatingText(x + 16, y, '+1 पकी फसल!', '#ffdf73');
    }
    UIManager.refresh();
  }

  sleepNextDay() {
    this.state.hour = 6;
    this.state.minute = 0;
    this.state.day += 1;
    this.state.energy = this.state.maxEnergy;

    Object.values(this.soilMap).forEach(cell => {
      if (cell.watered && cell.cropStage > 0 && cell.cropStage < 3) {
        cell.cropStage += 1;
        cell.cropSprite.setTexture(`crop_stage_${cell.cropStage}`);
      }
      cell.watered = false;
      cell.sprite.setTexture('tile_soil_dry');
    });

    if (this.state.day > 28) {
      this.state.day = 1;
      this.state.seasonIndex = (this.state.seasonIndex + 1) % 4;
      if (this.state.seasonIndex === 0 && this.state.year < this.state.maxYears) this.state.year += 1;
    }

    this.updateLightingByTime();
    UIManager.refresh();
    this.showFloatingText(this.player.x, this.player.y - 40, `नया दिन ${this.state.day} — ऊर्जा 100%!`, '#7bed9f');
  }

  advanceMinutes(mins) {
    this.state.minute += mins;
    if (this.state.minute >= 60) {
      this.state.minute -= 60;
      this.state.hour += 1;
    }
    if (this.state.hour >= 24) {
      this.sleepNextDay();
      return;
    }
    this.updateLightingByTime();
    UIManager.refresh();
  }

  showFloatingText(x, y, msg, color) {
    const t = this.add.text(x, y, msg, {
      fontSize: '16px', fontStyle: 'bold', color, stroke: '#000', strokeThickness: 3
    }).setOrigin(0.5).setDepth(250);
    this.tweens.add({ targets: t, y: y - 32, alpha: 0, duration: 950, onComplete: () => t.destroy() });
  }

  update() {
    const speed = 205;
    let vx = 0, vy = 0;

    if (this.cursors.left.isDown || this.wasd.A.isDown) vx = -speed;
    else if (this.cursors.right.isDown || this.wasd.D.isDown) vx = speed;
    if (this.cursors.up.isDown || this.wasd.W.isDown) vy = -speed;
    else if (this.cursors.down.isDown || this.wasd.S.isDown) vy = speed;

    if (vx !== 0 || vy !== 0) {
      this.targetPos = null;
      this.pendingAction = null;
      this.player.setVelocity(vx, vy);
      this.player.facing = Math.abs(vx) > Math.abs(vy) ? (vx < 0 ? 'left' : 'right') : (vy < 0 ? 'up' : 'down');
      this.player.anims.play(`player_walk_${this.player.facing}`, true);
      return;
    }

    if (this.targetPos) {
      const dist = Phaser.Math.Distance.Between(this.player.x, this.player.y, this.targetPos.x, this.targetPos.y);
      if (dist > 8) {
        const angle = Phaser.Math.Angle.Between(this.player.x, this.player.y, this.targetPos.x, this.targetPos.y);
        vx = Math.cos(angle) * speed;
        vy = Math.sin(angle) * speed;
        this.player.setVelocity(vx, vy);
        this.player.facing = Math.abs(vx) > Math.abs(vy) ? (vx < 0 ? 'left' : 'right') : (vy < 0 ? 'up' : 'down');
        this.player.anims.play(`player_walk_${this.player.facing}`, true);
      } else {
        this.player.setVelocity(0, 0);
        this.player.anims.play(`player_idle_${this.player.facing}`, true);
        this.targetPos = null;
        if (this.pendingAction) {
          this.executeTileAction(this.pendingAction.col, this.pendingAction.row);
          this.pendingAction = null;
        }
      }
    } else {
      this.player.setVelocity(0, 0);
      this.player.anims.play(`player_idle_${this.player.facing}`, true);
    }
  }
}

const config = {
  type: Phaser.AUTO,
  parent: 'game-container',
  width: 1280,
  height: 720,
  pixelArt: true,
  roundPixels: true,
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  physics: { default: 'arcade', arcade: { gravity: { y: 0 }, debug: false } },
  scene: [ValleyScene]
};

new Phaser.Game(config);

ValleyScene.prototype.initAdvancedSystems = function() {
  TextureBuilder.addExpansionTextures(this);
  this.state.level = 1; this.state.xp = 0; this.state.weather = 'साफ़ धूप';
  this.state.quests = [
    { title: 'मिशन 1: 3 स्लाइम मॉन्स्टर हराओ', target: 3, progress: 0, reward: 250 },
    { title: 'मिशन 2: 6 ताँबा/स्वर्ण अयस्क तोड़ो', target: 6, progress: 0, reward: 400 },
    { title: 'मिशन 3: महाकाय गोलम बॉस को हराओ', target: 1, progress: 0, reward: 1000 }
  ];
  this.state.questIdx = 0;

  // सरपंच जी (मिशन देने वाले NPC) और मछली घाट
  this.sarpanch = this.physics.add.sprite(25 * 32, 16 * 32, 'npc_sarpanch', 0).setDepth(15);
  this.sarpanchLbl = this.add.text(23 * 32, 14 * 32, '👑 सरपंच जी (मिशन)', { fontSize: '12px', backgroundColor: '#4a235a', color: '#ffd700', padding: { x: 4, y: 2 } }).setDepth(16);
  for (let r = 34; r <= 39; r++) this.worldObjects.add(this.add.image(21 * 32, r * 32, 'wood_pier').setOrigin(0, 0).setDepth(5));
  this.pierLbl = this.add.text(19 * 32, 39 * 32, '🎣 मछली घाट (टैप करें)', { fontSize: '12px', backgroundColor: '#154360', color: '#7bed9f', padding: { x: 5, y: 2 } }).setDepth(12);
  this.worldObjects.addMultiple([this.sarpanch, this.sarpanchLbl, this.pierLbl]);
};

ValleyScene.prototype.spawnBossAndWeather = function() {
  // स्वर्ण अयस्क नोड्स
  [[59, 13], [61, 15], [63, 14], [60, 17]].forEach(([gc, gr]) => {
    const grk = this.add.image(gc * 32, gr * 32, 'gold_ore_node').setOrigin(0, 0).setDepth(4);
    this.rocks[`${gc},${gr}`] = grk; this.worldObjects.add(grk);
  });

  // खदान का बॉस मॉन्स्टर
  this.boss = this.monsters.create(62 * 32, 21 * 32, 'boss_golem').setDepth(15);
  this.boss.hp = 150; this.boss.isBoss = true;
  this.tweens.add({ targets: this.boss, y: this.boss.y + 45, duration: 1800, yoyo: true, repeat: -1 });

  // बारिश पार्टिकल सिस्टम
  this.rainEmitter = this.add.particles(0, 0, 'rain_drop', {
    x: { min: 0, max: 1280 }, y: -10, lifespan: 1200, speedY: { min: 320, max: 450 },
    scale: 1, quantity: 4, emitting: false
  }).setScrollFactor(0).setDepth(150);

  UIManager.initQuestPanel();
  this.updateQuestHUD();
};

ValleyScene.prototype.progressQuest = function(stepIdx, amount) {
  if (this.state.questIdx !== stepIdx) return;
  const q = this.state.quests[stepIdx];
  q.progress += amount;
  if (q.progress >= q.target) {
    this.state.gold += q.reward; this.state.xp += 100; this.state.level += 1;
    this.showFloatingText(this.player.x, this.player.y - 50, `🎉 मिशन पूरा! +${q.reward} G & लेवल ${this.state.level}!`, '#00ffcc');
    this.state.questIdx = Math.min(this.state.quests.length - 1, this.state.questIdx + 1);
  }
  this.updateQuestHUD(); UIManager.refresh();
};

ValleyScene.prototype.updateQuestHUD = function() {
  if (!UIManager.questDesc) return;
  const q = this.state.quests[this.state.questIdx];
  UIManager.questDesc.setText(`${q.title}\nप्रगति: ${Math.min(q.progress, q.target)} / ${q.target} (इनाम: ${q.reward} G)`);
  UIManager.levelBadge.setText(`⭐ किसान लेवल: ${this.state.level} | मौसम: ${this.state.weather}`);
};

ValleyScene.prototype.toggleWeather = function() {
  const modes = ['साफ़ धूप', 'बारिश 🌧️', 'बर्फ़बारी ❄️'];
  const next = modes[(modes.indexOf(this.state.weather) + 1) % modes.length];
  this.state.weather = next;
  this.rainEmitter.setTexture(next.includes('बर्फ़') ? 'snow_flake' : 'rain_drop');
  this.rainEmitter.emitting = !next.includes('धूप');
  this.updateQuestHUD();
};

const _origCreate = ValleyScene.prototype.create;
ValleyScene.prototype.create = function() {
  _origCreate.call(this);
  this.initAdvancedSystems();
  this.spawnBossAndWeather();
  const wBtn = this.add.text(14, 210, '🌦️ मौसम बदलें', { fontSize: '13px', fontStyle: 'bold', backgroundColor: '#1f6fa8', color: '#fff', padding: { x: 8, y: 5 } }).setScrollFactor(0).setDepth(205).setInteractive({ useHandCursor: true });
  wBtn.on('pointerdown', () => this.toggleWeather());
};

const _origExec = ValleyScene.prototype.executeTileAction;
ValleyScene.prototype.executeTileAction = function(col, row) {
  if (!this.state.inHouse && Math.abs(col - 21) <= 1 && row >= 34) {
    const fishGold = Phaser.Math.Between(45, 95);
    this.state.gold += fishGold; this.swingAction();
    this.showFloatingText(this.player.x, this.player.y - 35, `🎣 सुनहरी मछली पकड़ी! +${fishGold} G`, '#7bed9f');
    UIManager.refresh(); return;
  }
  if (this.rocks[`${col},${row}`]) this.progressQuest(1, 1);
  _origExec.call(this, col, row);
};

const _origSwing = ValleyScene.prototype.swingAction;
ValleyScene.prototype.swingAction = function() {
  const before = this.monsters ? this.monsters.countActive(true) : 0;
  _origSwing.call(this);
  const after = this.monsters ? this.monsters.countActive(true) : 0;
  if (after < before) { this.progressQuest(0, 1); if (!this.boss || !this.boss.active) this.progressQuest(2, 1); }

};

ValleyScene.prototype.buildRealisticWorldAndVillagers = function() {
  TextureBuilder.addRealisticPack(this);
  this.state.waterLevel = 100;
  this.state.inCave = false;

  // 1. नीचे की तरफ़ गहरा समंदर (Ocean) व चलती लहरें
  for (let r = 39; r < this.worldRows; r++) {
    for (let c = 0; c < this.worldCols; c++) {
      const oc = this.add.image(c * 32, r * 32, 'tile_deep_ocean').setOrigin(0, 0).setDepth(1);
      this.worldObjects.add(oc);
    }
  }

  // 2. खेत के पास वाटर बोरिंग टैप (पानी भरने का नल)
  this.boringTap = this.add.image(15 * 32 + 16, 12 * 32 + 16, 'water_boring_tap').setDepth(11);
  this.boringLbl = this.add.text(13 * 32, 11 * 32 - 4, '🚰 बोरिंग टैप (पानी भरें)', {
    fontSize: '12px', backgroundColor: '#154360', color: '#74b9ff', padding: { x: 4, y: 2 }
  }).setDepth(12);
  this.worldObjects.addMultiple([this.boringTap, this.boringLbl]);

  // 3. 8 जीवित ग्रामीण (चलते-फिरते और टैप करने पर हिंदी में बात करते हुए)
  const villagerData = [
    { key: 'npc_v1', name: 'मोहन चाचा', x: 24, y: 15, msg: 'मोहन चाचा: "सुबह-सुबह बोरिंग टैप से पानी भर लेना, फसल हरी रहेगी!"' },
    { key: 'npc_v2', name: 'राधा देवी', x: 29, y: 14, msg: 'राधा देवी: "आज बाज़ार में टमाटर और फूलों के अच्छे दाम मिल रहे हैं।"' },
    { key: 'npc_v3', name: 'कबीर (मछुआरा)', x: 22, y: 33, msg: 'कबीर: "समंदर की लहरें शांत हैं, घाट पर बड़ी मछलियाँ मिलेंगी!"' },
    { key: 'npc_v4', name: 'बबलू', x: 37, y: 16, msg: 'बबलू: "सूर्यपुर जाने वाली ट्रेन अब तैयार खड़ी है, टिकट मुफ़्त है!"' },
    { key: 'npc_v5', name: 'मीरा', x: 31, y: 20, msg: 'मीरा: "मेघघाटी की हवा कितनी ताज़ी है, शाम को लालटेनें जल उठेंगी।"' },
    { key: 'npc_v6', name: 'जग्गू (खनिक)', x: 51, y: 11, msg: 'जग्गू: "संभलकर! उत्तर की गुफा के अंदर नीले क्रिस्टल और बड़ा बॉस है।"' },
    { key: 'npc_v7', name: 'लक्ष्मी', x: 17, y: 18, msg: 'लक्ष्मी: "तुम्हारे खेत की मिट्टी बहुत उपजाऊ है किसान भाई!"' },
    { key: 'npc_v8', name: 'आर्यन', x: 42, y: 15, msg: 'आर्यन: "लोहार भट्टी में अयस्क ले जाओ, वह तुम्हारी तलवार चमका देगा।"' }
  ];

  this.villagers = [];
  villagerData.forEach((v, idx) => {
    this.createCharacterAnims(v.key, `v_${idx}`);
    const sp = this.physics.add.sprite(v.x * 32, v.y * 32, v.key, 0).setDepth(15);
    const lbl = this.add.text(v.x * 32 - 24, v.y * 32 - 42, v.name, {
      fontSize: '11px', backgroundColor: '#2c3e50', color: '#ffe599', padding: { x: 4, y: 1 }
    }).setDepth(16);
    sp.dialog = v.msg; sp.lbl = lbl; sp.prefix = `v_${idx}`;
    this.villagers.push(sp);
    this.worldObjects.addMultiple([sp, lbl]);
  });

  // हर 2.5 सेकंड में सभी 8 बंदे अपने आप चलेंगे-फिरेंगे
  this.time.addEvent({
    delay: 2500, loop: true,
    callback: () => {
      if (this.state.inHouse || this.state.inCave) return;
      this.villagers.forEach(v => {
        const move = Phaser.Utils.Array.GetRandom([
          { vx: 42, vy: 0, dir: 'right' }, { vx: -42, vy: 0, dir: 'left' },
          { vx: 0, vy: 42, dir: 'down' }, { vx: 0, vy: -42, dir: 'up' }, { vx: 0, vy: 0, dir: 'idle' }
        ]);
        v.setVelocity(move.vx, move.vy);
        v.anims.play(move.dir === 'idle' ? `${v.prefix}_idle_down` : `${v.prefix}_walk_${move.dir}`, true);
      });
    }
  });
};

ValleyScene.prototype.enterCaveInterior = function() {
  this.state.inCave = true;
  this.state.currentZoneName = '🕳️ मेघघाटी रहस्यमयी गुफा (तल-1)';
  this.worldObjects.setVisible(false);
  this.interiorObjects.clear(true, true);

  for (let r = 6; r <= 24; r++) {
    for (let c = 12; c <= 34; c++) {
      this.interiorObjects.add(this.add.image(c * 32, r * 32, 'tile_mine_floor').setOrigin(0, 0).setDepth(1));
    }
  }
  // गुफा के अंदर चमकते नीले क्रिस्टल और स्वर्ण अयस्क
  [[16, 10], [28, 12], [20, 18], [30, 19], [24, 9]].forEach(([cc, cr]) => {
    const cry = this.add.image(cc * 32, cr * 32, 'cave_crystal').setOrigin(0, 0).setDepth(4);
    this.rocks[`cave_${cc},${cr}`] = cry;
    this.interiorObjects.add(cry);
  });

  const exitCave = this.add.text(21 * 32, 23 * 32, '🚪 गुफा से बाहर निकलें', {
    fontSize: '14px', fontStyle: 'bold', backgroundColor: '#922b21', color: '#ffe599', padding: { x: 8, y: 4 }
  }).setDepth(6);
  this.interiorObjects.add(exitCave);

  this.player.setPosition(22 * 32, 21 * 32);
  this.dayNightOverlay.setFillStyle(0x05070d, 0.45);
  UIManager.refresh();
};

ValleyScene.prototype.exitCaveInterior = function() {
  this.state.inCave = false;
  this.state.currentZoneName = 'मेघघाटी फ़ार्म एवं मुख्य शहर';
  this.interiorObjects.clear(true, true);
  this.worldObjects.setVisible(true);
  this.player.setPosition(55 * 32, 11 * 32);
  this.updateLightingByTime();
  UIManager.refresh();
};

const _prevCreate2 = ValleyScene.prototype.create;
ValleyScene.prototype.create = function() {
  _prevCreate2.call(this);
  this.buildRealisticWorldAndVillagers();

  // ऊपर बाएँ कोने में '🗺️ मैप' बटन जोड़ें
  const mapBtn = this.add.text(145, 210, '🗺️ मैप (Stardew)', {
    fontSize: '13px', fontStyle: 'bold', backgroundColor: '#8c5327', color: '#ffe599', padding: { x: 8, y: 5 }
  }).setScrollFactor(0).setDepth(205).setInteractive({ useHandCursor: true });
  mapBtn.on('pointerdown', () => UIManager.toggleMap());
};

const _prevUpdate2 = ValleyScene.prototype.update;
ValleyScene.prototype.update = function() {
  _prevUpdate2.call(this);
  if (this.villagers) {
    this.villagers.forEach(v => v.lbl.setPosition(v.x - 24, v.y - 42));
  }
};

const _prevExec2 = ValleyScene.prototype.executeTileAction;
ValleyScene.prototype.executeTileAction = function(col, row) {
  // गुफा के अंदर के एक्शन
  if (this.state.inCave) {
    const cKey = `cave_${col},${row}`;
    if (this.rocks[cKey]) {
      this.swingAction(); this.rocks[cKey].destroy(); delete this.rocks[cKey];
      this.state.ore += 4; this.state.gold += 80;
      this.showFloatingText(col * 32, row * 32, '+4 नीला क्रिस्टल अयस्क & +80 G!', '#00cec9');
      UIManager.refresh(); return;
    }
    if (row >= 22) this.exitCaveInterior();
    return;
  }

  // 1. गुफा के द्वार पर टैप करने से गुफा के अंदर प्रवेश
  if (Math.abs(col - 55) <= 2 && Math.abs(row - 9) <= 2) return this.enterCaveInterior();

  // 2. वाटर बोरिंग टैप पर पानी भरना
  if (Math.abs(col - 15) <= 1 && Math.abs(row - 12) <= 1) {
    this.state.waterLevel = 100;
    this.showFloatingText(this.player.x, this.player.y - 35, '🚰 बोरिंग टैप से पानी की टंकी 100% भर गई!', '#74b9ff');
    return;
  }

  // 3. किसी भी ग्रामीण (NPC) के पास टैप करने पर हिंदी में बातचीत
  if (this.villagers) {
    const nearV = this.villagers.find(v => Phaser.Math.Distance.Between(this.player.x, this.player.y, v.x, v.y) < 62);
    if (nearV) {
      this.showFloatingText(nearV.x, nearV.y - 52, nearV.dialog, '#ffe599');
      return;
    }
  }

  _prevExec2.call(this, col, row);
};

const _prevCreate2 = ValleyScene.prototype.create;
ValleyScene.prototype.create = function() {
  _prevCreate2.call(this);
  this.buildRealisticWorldAndVillagers();

  // ऊपर बाएँ कोने में '🗺️ मैप' बटन जोड़ें
  const mapBtn = this.add.text(145, 210, '🗺️ मैप (Stardew)', {
    fontSize: '13px', fontStyle: 'bold', backgroundColor: '#8c5327', color: '#ffe599', padding: { x: 8, y: 5 }
  }).setScrollFactor(0).setDepth(205).setInteractive({ useHandCursor: true });
  mapBtn.on('pointerdown', () => UIManager.toggleMap());
};

const _prevUpdate2 = ValleyScene.prototype.update;
ValleyScene.prototype.update = function() {
  _prevUpdate2.call(this);
  if (this.villagers) {
    this.villagers.forEach(v => v.lbl.setPosition(v.x - 24, v.y - 42));
  }
};

const _prevExec2 = ValleyScene.prototype.executeTileAction;
ValleyScene.prototype.executeTileAction = function(col, row) {
  // गुफा के अंदर के एक्शन
  if (this.state.inCave) {
    const cKey = `cave_${col},${row}`;
    if (this.rocks[cKey]) {
      this.swingAction(); this.rocks[cKey].destroy(); delete this.rocks[cKey];
      this.state.ore += 4; this.state.gold += 80;
      this.showFloatingText(col * 32, row * 32, '+4 नीला क्रिस्टल अयस्क & +80 G!', '#00cec9');
      UIManager.refresh(); return;
    }
    if (row >= 22) this.exitCaveInterior();
    return;
  }

  // 1. गुफा के द्वार पर टैप करने से गुफा के अंदर प्रवेश
  if (Math.abs(col - 55) <= 2 && Math.abs(row - 9) <= 2) return this.enterCaveInterior();

  // 2. वाटर बोरिंग टैप पर पानी भरना
  if (Math.abs(col - 15) <= 1 && Math.abs(row - 12) <= 1) {
    this.state.waterLevel = 100;
    this.showFloatingText(this.player.x, this.player.y - 35, '🚰 बोरिंग टैप से पानी की टंकी 100% भर गई!', '#74b9ff');
    return;
  }

  // 3. किसी भी ग्रामीण (NPC) के पास टैप करने पर हिंदी में बातचीत
  if (this.villagers) {
    const nearV = this.villagers.find(v => Phaser.Math.Distance.Between(this.player.x, this.player.y, v.x, v.y) < 62);
    if (nearV) {
      this.showFloatingText(nearV.x, nearV.y - 52, nearV.dialog, '#ffe599');
      return;
    }
  }

  _prevExec2.call(this, col, row);
};
