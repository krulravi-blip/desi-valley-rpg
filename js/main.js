class ValleyScene extends Phaser.Scene {
  constructor() { super('ValleyScene'); }

  create() {
    TextureBuilder.init(this);
    if (TextureBuilder.addExpansionTextures) TextureBuilder.addExpansionTextures(this);
    if (TextureBuilder.addRealisticPack) TextureBuilder.addRealisticPack(this);

    this.worldCols = 68; this.worldRows = 44; this.tileSize = 32;
    this.state = {
      currentZoneName: 'मेघघाटी फ़ार्म एवं मुख्य शहर', inHouse: false, inCave: false, inCity2: false,
      year: 1, maxYears: 200, seasonIndex: 0, seasons: ['वसंत', 'ग्रीष्म', 'शरद', 'शीत'],
      day: 1, hour: 6, minute: 0, gold: 500, energy: 100, maxEnergy: 100, waterLevel: 100,
      seeds: 12, harvested: 0, ore: 4, weaponLevel: 1, weaponName: 'लोहे की तलवार Lv.1',
      swordDmg: 15, selectedTool: 'sword', level: 1, xp: 0, weather: 'साफ़ धूप', questIdx: 0,
      quests: [
        { title: 'मिशन 1: 3 स्लाइम हराओ', target: 3, progress: 0, reward: 250 },
        { title: 'मिशन 2: 5 अयस्क तोड़ो', target: 5, progress: 0, reward: 400 },
        { title: 'मिशन 3: गोलम बॉस हराओ', target: 1, progress: 0, reward: 1000 }
      ]
    };

    this.soilMap = {}; this.rocks = {}; this.nightLights = []; this.villagers = [];
    this.worldObjects = this.add.group(); this.interiorObjects = this.add.group();
    this.targetPos = null; this.pendingAction = null;

    this.buildOverworld();
    this.createCharacterAnims('player_sheet', 'player');
    this.createCharacterAnims('npc_ramu', 'ramu');
    this.createCharacterAnims('npc_blacksmith', 'smith');

    this.player = this.physics.add.sprite(20 * 32 + 16, 13 * 32 + 16, 'player_sheet', 0).setCollideWorldBounds(true).setDepth(20);
    this.player.facing = 'down';
    this.weaponSprite = this.add.image(this.player.x, this.player.y, 'weapon_sword').setDepth(21).setOrigin(0.5, 1).setVisible(false);
    this.tapMarker = this.add.image(0, 0, 'tap_marker').setDepth(6).setVisible(false);

    const w = this.worldCols * 32, h = this.worldRows * 32;
    this.physics.world.setBounds(0, 0, w, h);
    this.cameras.main.setBounds(0, 0, w, h).startFollow(this.player, true, 0.14, 0.14).setZoom(1.3);

    this.spawnMonstersAndWeather();
    this.setupDayNightSystem();
    this.setupControls();
    UIManager.init(this);
    if (UIManager.initQuestPanel) { UIManager.initQuestPanel(); this.updateQuestHUD(); }

    const wBtn = this.add.text(14, 210, '🌦️ मौसम बदलें', { fontSize: '13px', fontStyle: 'bold', backgroundColor: '#1f6fa8', color: '#fff', padding: { x: 8, y: 5 } }).setScrollFactor(0).setDepth(205).setInteractive({ useHandCursor: true });
    wBtn.on('pointerdown', () => this.toggleWeather());
    const mapBtn = this.add.text(145, 210, '🗺️ मैप (Stardew)', { fontSize: '13px', fontStyle: 'bold', backgroundColor: '#8c5327', color: '#ffe599', padding: { x: 8, y: 5 } }).setScrollFactor(0).setDepth(205).setInteractive({ useHandCursor: true });
    mapBtn.on('pointerdown', () => { if (UIManager.toggleMap) UIManager.toggleMap(); });

    this.time.addEvent({ delay: 750, callback: () => this.advanceMinutes(10), loop: true });
  }
  buildOverworld() {
    this.worldObjects.clear(true, true);
    for (let r = 0; r < this.worldRows; r++) {
      for (let c = 0; c < this.worldCols; c++) {
        let tex = r >= 39 ? 'tile_deep_ocean' : (r >= 38 ? 'tile_water' : (r >= 34 ? 'tile_sand' : (((c >= 20 && c <= 22 && r >= 11 && r <= 33) || (r >= 17 && r <= 18 && c >= 6 && c <= 62)) ? 'tile_path' : 'tile_grass')));
        this.worldObjects.add(this.add.image(c * 32, r * 32, tex).setOrigin(0, 0).setDepth(0));
      }
    }
    const items = [
      this.add.image(18 * 32, 8 * 32, 'farmhouse').setDepth(10),
      this.add.text(15 * 32, 4 * 32, '🏠 फ़ार्महाउस (अंदर जाएँ)', { fontSize: '12px', backgroundColor: '#2b1b10', color: '#ffe599', padding: { x: 5, y: 2 } }).setDepth(11),
      this.add.image(24 * 32 + 16, 10 * 32 + 16, 'shipping_bin').setDepth(10),
      this.add.text(23 * 32, 9 * 32 - 6, 'विक्रय पेटी', { fontSize: '12px', backgroundColor: '#2b1b10', color: '#ffd700', padding: { x: 4, y: 2 } }).setDepth(11),
      this.add.image(15 * 32 + 16, 12 * 32 + 16, 'water_boring_tap').setDepth(11),
      this.add.text(13 * 32, 11 * 32 - 4, '🚰 बोरिंग टैप', { fontSize: '12px', backgroundColor: '#154360', color: '#74b9ff', padding: { x: 4, y: 2 } }).setDepth(12),
      this.add.image(33 * 32, 8 * 32, 'shop_building').setDepth(10),
      this.add.text(30 * 32 + 10, 4 * 32, '🏪 मेघघाटी दुकान (रामू)', { fontSize: '12px', backgroundColor: '#1b3b5a', color: '#ffe599', padding: { x: 5, y: 2 } }).setDepth(11),
      this.add.image(44 * 32, 8 * 32, 'blacksmith_building').setDepth(10),
      this.add.text(41 * 32, 4 * 32, '⚔️ लोहार भट्टी', { fontSize: '12px', backgroundColor: '#2c3e50', color: '#ffd700', padding: { x: 5, y: 2 } }).setDepth(11),
      this.add.image(55 * 32, 8 * 32, 'mine_entrance').setDepth(10),
      this.add.text(52 * 32, 4 * 32, '🕳️ रहस्यमयी गुफा (Cave)', { fontSize: '12px', backgroundColor: '#17202a', color: '#00cec9', padding: { x: 5, y: 2 } }).setDepth(11)
    ];
    this.ramu = this.physics.add.sprite(33 * 32, 12 * 32, 'npc_ramu', 0).setDepth(15);
    this.tweens.add({ targets: this.ramu, x: 36 * 32, duration: 3000, yoyo: true, repeat: -1 });
    this.smith = this.physics.add.sprite(44 * 32, 12 * 32, 'npc_blacksmith', 0).setDepth(15);

    for (let c = 6; c <= 62; c++) this.worldObjects.add(this.add.image(c * 32, 27 * 32, 'rail_track').setOrigin(0, 0).setDepth(2));
    for (let r = 34; r <= 39; r++) this.worldObjects.add(this.add.image(21 * 32, r * 32, 'wood_pier').setOrigin(0, 0).setDepth(5));
    this.train = this.add.image(28 * 32, 26 * 32 + 12, 'express_train').setDepth(12);
    const trainLbl = this.add.text(25 * 32, 24 * 32 + 10, '🚂 सूर्यपुर एक्सप्रेस ट्रेन', { fontSize: '13px', fontStyle: 'bold', backgroundColor: '#922b21', color: '#fff', padding: { x: 6, y: 3 } }).setDepth(13);
    const pierLbl = this.add.text(19 * 32, 39 * 32, '🎣 मछली घाट', { fontSize: '12px', backgroundColor: '#154360', color: '#7bed9f', padding: { x: 5, y: 2 } }).setDepth(12);
    this.worldObjects.addMultiple([...items, this.ramu, this.smith, this.train, trainLbl, pierLbl]);

    [[20, 12], [23, 17], [32, 12], [43, 12], [27, 25]].forEach(([lc, lr]) => {
      const lp = this.add.image(lc * 32 + 16, lr * 32, 'street_lamp').setDepth(12);
      const gl = this.add.image(lc * 32 + 16, lr * 32 - 10, 'warm_glow').setDepth(45).setBlendMode(Phaser.BlendModes.ADD).setAlpha(0);
      this.nightLights.push(gl); this.worldObjects.addMultiple([lp, gl]);
    });
    [[8, 6], [11, 5], [27, 6], [61, 6], [9, 15], [10, 23], [58, 15]].forEach(([tc, tr]) => this.worldObjects.add(this.add.image(tc * 32 + 16, tr * 32, 'tree_oak').setOrigin(0.5, 0.8).setDepth(12)));
    [[53, 12], [55, 13], [57, 12], [54, 15], [26, 14]].forEach(([rc, rr]) => { const rk = this.add.image(rc * 32, rr * 32, 'rock_ore').setOrigin(0, 0).setDepth(4); this.rocks[`${rc},${rr}`] = rk; this.worldObjects.add(rk); });
    [[59, 13], [61, 15], [63, 14]].forEach(([gc, gr]) => { const gk = this.add.image(gc * 32, gr * 32, 'gold_ore_node').setOrigin(0, 0).setDepth(4); this.rocks[`${gc},${gr}`] = gk; this.worldObjects.add(gk); });

    const vList = [
      { k: 'npc_v1', n: 'मोहन चाचा', x: 24, y: 15, m: 'मोहन चाचा: "बोरिंग टैप से पानी भरकर फसल सींचो!"' },
      { k: 'npc_v2', n: 'राधा देवी', x: 29, y: 14, m: 'राधा देवी: "बाज़ार में फसलों के बढ़िया दाम मिल रहे हैं।"' },
      { k: 'npc_v3', n: 'कबीर', x: 22, y: 33, m: 'कबीर: "समंदर की लहरें शांत हैं, घाट पर मछली पकड़ो!"' },
      { k: 'npc_v4', n: 'बबलू', x: 37, y: 16, m: 'बबलू: "सूर्यपुर जाने वाली एक्सप्रेस ट्रेन तैयार है!"' },
      { k: 'npc_v5', n: 'मीरा', x: 31, y: 20, m: 'मीरा: "शाम होते ही गाँव की लालटेनें चमक उठती हैं।"' },
      { k: 'npc_v6', n: 'जग्गू', x: 51, y: 11, m: 'जग्गू: "गुफा के अंदर नीले क्रिस्टल और बड़ा बॉस है!"' },
      { k: 'npc_v7', n: 'लक्ष्मी', x: 17, y: 18, m: 'लक्ष्मी: "तुम्हारे खेत की मिट्टी बहुत उपजाऊ है!"' },
      { k: 'npc_v8', n: 'आर्यन', x: 42, y: 15, m: 'आर्यन: "लोहार भट्टी में जाकर अपनी तलवार अपग्रेड करो।"' }
    ];
    vList.forEach((v, idx) => {
      this.createCharacterAnims(v.k, `v_${idx}`);
      const sp = this.physics.add.sprite(v.x * 32, v.y * 32, v.k, 0).setDepth(15);
      const lbl = this.add.text(v.x * 32 - 24, v.y * 32 - 42, v.n, { fontSize: '11px', backgroundColor: '#2c3e50', color: '#ffe599', padding: { x: 4, y: 1 } }).setDepth(16);
      sp.dialog = v.m; sp.lbl = lbl; sp.prefix = `v_${idx}`;
      this.villagers.push(sp); this.worldObjects.addMultiple([sp, lbl]);
    });
    this.time.addEvent({ delay: 2500, loop: true, callback: () => {
      if (this.state.inHouse || this.state.inCave) return;
      this.villagers.forEach(v => {
        const mv = Phaser.Utils.Array.GetRandom([{ vx: 40, vy: 0, d: 'right' }, { vx: -40, vy: 0, d: 'left' }, { vx: 0, vy: 40, d: 'down' }, { vx: 0, vy: -40, d: 'up' }, { vx: 0, vy: 0, d: 'idle' }]);
        v.setVelocity(mv.vx, mv.vy); v.anims.play(mv.d === 'idle' ? `${v.prefix}_idle_down` : `${v.prefix}_walk_${mv.d}`, true);
      });
    }});
  }
  enterFarmhouseInterior() {
    this.state.inHouse = true; this.state.currentZoneName = '🏠 फ़ार्महाउस के अंदर';
    this.worldObjects.setVisible(false); this.monsters.setVisible(false); this.interiorObjects.clear(true, true);
    for (let r = 8; r <= 20; r++) for (let c = 14; c <= 28; c++) this.interiorObjects.add(this.add.image(c * 32, r * 32, 'tile_wood_floor').setOrigin(0, 0).setDepth(1));
    this.interiorObjects.addMultiple([this.add.image(16 * 32, 11 * 32, 'indoor_bed').setDepth(5), this.add.text(15 * 32, 9 * 32, '🛏️ बिस्तर (सोएँ)', { fontSize: '12px', backgroundColor: '#4a235a', color: '#fff', padding: { x: 4, y: 2 } }).setDepth(6), this.add.text(20 * 32, 19 * 32, '🚪 बाहर निकलें', { fontSize: '14px', fontStyle: 'bold', backgroundColor: '#922b21', color: '#ffe599', padding: { x: 8, y: 4 } }).setDepth(6)]);
    this.player.setPosition(21 * 32, 17 * 32); UIManager.refresh();
  }

  enterCaveInterior() {
    this.state.inCave = true; this.state.currentZoneName = '🕳️ रहस्यमयी गुफा (तल-1)';
    this.worldObjects.setVisible(false); this.interiorObjects.clear(true, true);
    for (let r = 6; r <= 24; r++) for (let c = 12; c <= 34; c++) this.interiorObjects.add(this.add.image(c * 32, r * 32, 'tile_mine_floor').setOrigin(0, 0).setDepth(1));
    [[16, 10], [28, 12], [20, 18], [30, 19]].forEach(([cc, cr]) => { const cry = this.add.image(cc * 32, cr * 32, 'cave_crystal').setOrigin(0, 0).setDepth(4); this.rocks[`cave_${cc},${cr}`] = cry; this.interiorObjects.add(cry); });
    this.interiorObjects.add(this.add.text(21 * 32, 23 * 32, '🚪 गुफा से बाहर निकलें', { fontSize: '14px', fontStyle: 'bold', backgroundColor: '#922b21', color: '#ffe599', padding: { x: 8, y: 4 } }).setDepth(6));
    this.player.setPosition(22 * 32, 21 * 32); UIManager.refresh();
  }

  exitToOverworld(px, py) {
    this.state.inHouse = false; this.state.inCave = false;
    this.state.currentZoneName = this.state.inCity2 ? '🏙️ सूर्यपुर मेट्रो सिटी' : 'मेघघाटी फ़ार्म एवं मुख्य शहर';
    this.interiorObjects.clear(true, true); this.worldObjects.setVisible(true); this.monsters.setVisible(true);
    this.player.setPosition(px, py); this.updateLightingByTime(); UIManager.refresh();
  }

  openCraftingOrBlacksmith() {
    const nextLv = this.state.weaponLevel + 1, costGold = nextLv * 120, costOre = nextLv * 2;
    const nextName = `महातलवार Lv.${nextLv}`;
    UIManager.showModal('⚔️ लोहार भट्टी', `वर्तमान: ${this.state.weaponName} (${this.state.swordDmg} DMG)\nअगला: ${nextName} (${this.state.swordDmg + 12} DMG)\nलागत: ${costGold} G + ${costOre} अयस्क`, `🔨 ${nextName} गढ़ें`, () => {
      if (this.state.gold >= costGold && this.state.ore >= costOre) {
        this.state.gold -= costGold; this.state.ore -= costOre; this.state.weaponLevel = nextLv; this.state.weaponName = nextName; this.state.swordDmg += 12;
        UIManager.modalContainer.setVisible(false); this.showFloatingText(this.player.x, this.player.y - 40, `नया हथियार: ${nextName}!`, '#ffd700');
      } else this.showFloatingText(this.player.x, this.player.y - 40, 'सोना या अयस्क कम है!', '#ff4d4d');
    });
  }

  createCharacterAnims(sheet, prefix) {
    [{ k: 'down', r: 0 }, { k: 'up', r: 1 }, { k: 'left', r: 2 }, { k: 'right', r: 3 }].forEach(d => {
      const s = d.r * 6;
      this.anims.create({ key: `${prefix}_walk_${d.k}`, frames: this.anims.generateFrameNumbers(sheet, { start: s + 1, end: s + 5 }), frameRate: 11, repeat: -1 });
      this.anims.create({ key: `${prefix}_idle_${d.k}`, frames: [{ key: sheet, frame: s }], frameRate: 1 });
    });
  }

  setupDayNightSystem() { this.dayNightOverlay = this.add.rectangle(0, 0, 1280, 720, 0x0a1433, 0).setScrollFactor(0).setDepth(50).setOrigin(0, 0); this.updateLightingByTime(); }
  updateLightingByTime() {
    const h = this.state.hour + this.state.minute / 60;
    let c = 0x0a1433, a = 0, la = 0, p = 'सुबह';
    if (this.state.inHouse) { a = 0; p = 'घर के अंदर'; } else if (this.state.inCave) { c = 0x05070d; a = 0.42; p = 'गुफा'; }
    else if (h >= 6 && h < 8) { c = 0xffb347; a = 0.14; p = 'सुबह'; } else if (h >= 8 && h < 17) { a = 0; p = 'दोपहर'; }
    else if (h >= 17 && h < 19.5) { c = 0xd95f18; a = 0.28; la = 0.6; p = 'शाम'; } else { c = 0x070f2b; a = 0.56; la = 1; p = 'रात'; }
    this.dayNightOverlay.setFillStyle(c, a); this.nightLights.forEach(l => l.setAlpha(la)); this.currentPeriod = p;
  }

  spawnMonstersAndWeather() {
    this.monsters = this.physics.add.group();
    [[54, 17], [58, 20], [52, 23]].forEach(([mc, mr]) => { const m = this.monsters.create(mc * 32 + 16, mr * 32 + 16, 'slime_monster').setDepth(14); m.hp = 40; this.tweens.add({ targets: m, x: m.x + 40, duration: 1500, yoyo: true, repeat: -1 }); });
    this.boss = this.monsters.create(62 * 32, 21 * 32, 'boss_golem').setDepth(15); this.boss.hp = 150; this.boss.isBoss = true;
    this.rainEmitter = this.add.particles(0, 0, 'rain_drop', { x: { min: 0, max: 1280 }, y: -10, lifespan: 1200, speedY: { min: 320, max: 450 }, quantity: 4, emitting: false }).setScrollFactor(0).setDepth(150);
  }

  toggleWeather() {
    const modes = ['साफ़ धूप', 'बारिश 🌧️', 'बर्फ़बारी ❄️'];
    this.state.weather = modes[(modes.indexOf(this.state.weather) + 1) % modes.length];
    this.rainEmitter.setTexture(this.state.weather.includes('बर्फ़') ? 'snow_flake' : 'rain_drop');
    this.rainEmitter.emitting = !this.state.weather.includes('धूप');
    this.updateQuestHUD();
  }

  progressQuest(idx, amt) {
    if (this.state.questIdx !== idx) return;
    const q = this.state.quests[idx]; q.progress += amt;
    if (q.progress >= q.target) { this.state.gold += q.reward; this.state.level += 1; this.showFloatingText(this.player.x, this.player.y - 50, `🎉 मिशन पूरा! +${q.reward} G!`, '#00ffcc'); this.state.questIdx = Math.min(2, idx + 1); }
    this.updateQuestHUD(); UIManager.refresh();
  }

  updateQuestHUD() {
    if (!UIManager.questDesc) return;
    const q = this.state.quests[this.state.questIdx];
    UIManager.questDesc.setText(`${q.title}\nप्रगति: ${Math.min(q.progress, q.target)} / ${q.target} (${q.reward} G)`);
    UIManager.levelBadge.setText(`⭐ लेवल: ${this.state.level} | मौसम: ${this.state.weather}`);
  }

  setupControls() {
    this.input.on('pointerdown', (p) => {
      if ((UIManager.modalContainer && UIManager.modalContainer.visible) || (UIManager.mapContainer && UIManager.mapContainer.visible) || p.y > 630 || p.y < 105) return;
      const wp = this.cameras.main.getWorldPoint(p.x, p.y);
      const col = Math.floor(wp.x / 32), row = Math.floor(wp.y / 32);
      if (col < 0 || col >= this.worldCols || row < 0 || row >= 39) return;
      this.targetPos = new Phaser.Math.Vector2(col * 32 + 16, row * 32 + 16);
      this.pendingAction = { col, row };
      this.tapMarker.setPosition(col * 32 + 16, row * 32 + 16).setVisible(true);
      this.tweens.add({ targets: this.tapMarker, alpha: 0.2, duration: 350, onComplete: () => this.tapMarker.setAlpha(1).setVisible(false) });
    });
    this.cursors = this.input.keyboard.createCursorKeys(); this.wasd = this.input.keyboard.addKeys('W,A,S,D');
  }

  swingAction() {
    this.weaponSprite.setPosition(this.player.x, this.player.y).setVisible(true).setAngle(-65);
    this.tweens.add({ targets: this.weaponSprite, angle: 95, duration: 180, onComplete: () => this.weaponSprite.setVisible(false) });
    if (this.state.selectedTool === 'sword' && !this.state.inHouse) {
      this.monsters.getChildren().forEach(m => {
        if (m.active && Phaser.Math.Distance.Between(this.player.x, this.player.y, m.x, m.y) < 76) {
          m.hp -= this.state.swordDmg; this.showFloatingText(m.x, m.y - 20, `-${this.state.swordDmg} HP!`, '#ff4d4d');
          if (m.hp <= 0) { const isB = m.isBoss; m.destroy(); this.state.gold += isB ? 300 : 50; this.state.ore += 2; this.progressQuest(isB ? 2 : 0, 1); UIManager.refresh(); }
        }
      });
    }
  }

  executeTileAction(col, row) {
    if (this.state.inHouse) { if (col <= 17 && row <= 13) this.sleepNextDay(); else if (row >= 18) this.exitToOverworld(18 * 32, 11 * 32); return; }
    if (this.state.inCave) {
      const ck = `cave_${col},${row}`;
      if (this.rocks[ck]) { this.swingAction(); this.rocks[ck].destroy(); delete this.rocks[ck]; this.state.ore += 4; this.state.gold += 80; this.showFloatingText(col * 32, row * 32, '+4 क्रिस्टल & +80 G!', '#00cec9'); UIManager.refresh(); return; }
      if (row >= 22) this.exitToOverworld(55 * 32, 11 * 32); return;
    }
    const nearV = this.villagers.find(v => Phaser.Math.Distance.Between(this.player.x, this.player.y, v.x, v.y) < 62);
    if (nearV) { this.showFloatingText(nearV.x, nearV.y - 52, nearV.dialog, '#ffe599'); return; }
    if (Math.abs(col - 18) <= 1 && Math.abs(row - 9) <= 1) return this.enterFarmhouseInterior();
    if (Math.abs(col - 55) <= 2 && Math.abs(row - 9) <= 2) return this.enterCaveInterior();
    if (Math.abs(col - 15) <= 1 && Math.abs(row - 12) <= 1) { this.state.waterLevel = 100; this.showFloatingText(this.player.x, this.player.y - 35, '🚰 बोरिंग टैप से पानी भर गया!', '#74b9ff'); return; }
    if (Math.abs(col - 21) <= 1 && row >= 34) { const fg = Phaser.Math.Between(45, 95); this.state.gold += fg; this.swingAction(); this.showFloatingText(this.player.x, this.player.y - 35, `🎣 मछली पकड़ी! +${fg} G`, '#7bed9f'); UIManager.refresh(); return; }
    if (Math.abs(col - 24) <= 1 && Math.abs(row - 10) <= 1) { if (this.state.harvested > 0) { const e = this.state.harvested * 70; this.state.gold += e; this.state.harvested = 0; this.showFloatingText(this.player.x, this.player.y - 30, `+${e} G बिक्री!`, '#ffd700'); UIManager.refresh(); } return; }
    if (Math.abs(col - 33) <= 2 && Math.abs(row - 10) <= 3) { UIManager.showModal('🏪 मेघघाटी दुकान', '10 बीज = 80 G', '🌱 10 बीज खरीदें', () => { if (this.state.gold >= 80) { this.state.gold -= 80; this.state.seeds += 10; } }); return; }
    if (Math.abs(col - 44) <= 2 && Math.abs(row - 10) <= 3) return this.openCraftingOrBlacksmith();
    if (Math.abs(col - 28) <= 3 && Math.abs(row - 26) <= 2) { this.state.inCity2 = !this.state.inCity2; this.state.currentZoneName = this.state.inCity2 ? '🏙️ सूर्यपुर मेट्रो सिटी' : 'मेघघाटी फ़ार्म एवं मुख्य शहर'; this.showFloatingText(this.player.x, this.player.y - 40, '🚂 शहर बदल गया!', '#ffd700'); UIManager.refresh(); return; }
    const x = col * 32, y = row * 32, key = `${col},${row}`, tool = this.state.selectedTool;
    if (this.rocks[key]) { this.swingAction(); this.rocks[key].destroy(); delete this.rocks[key]; this.state.ore += 2; this.progressQuest(1, 1); this.showFloatingText(x + 16, y, '+2 अयस्क!', '#e67e22'); UIManager.refresh(); return; }
    if (tool === 'sword') return this.swingAction();
    if (row >= 33) return;
    if (tool === 'hoe' && !this.soilMap[key]) { this.swingAction(); const sp = this.add.image(x, y, 'tile_soil_dry').setOrigin(0, 0).setDepth(1); this.worldObjects.add(sp); this.soilMap[key] = { watered: false, cropStage: 0, sprite: sp, cropSprite: null }; }
    else if (tool === 'seed' && this.soilMap[key] && this.soilMap[key].cropStage === 0 && this.state.seeds > 0) { const cs = this.add.image(x, y, 'crop_stage_1').setOrigin(0, 0).setDepth(2); this.worldObjects.add(cs); this.soilMap[key].cropStage = 1; this.soilMap[key].cropSprite = cs; this.state.seeds -= 1; }
    else if (tool === 'water' && this.soilMap[key]) { this.swingAction(); this.soilMap[key].sprite.setTexture('tile_soil_wet'); this.soilMap[key].watered = true; }
    else if (tool === 'harvest' && this.soilMap[key] && this.soilMap[key].cropStage === 3) { this.swingAction(); this.soilMap[key].cropSprite.destroy(); this.soilMap[key].cropStage = 0; this.soilMap[key].cropSprite = null; this.state.harvested += 1; }
    UIManager.refresh();
  }

  sleepNextDay() {
    this.state.hour = 6; this.state.minute = 0; this.state.day += 1; this.state.energy = 100;
    Object.values(this.soilMap).forEach(c => { if (c.watered && c.cropStage > 0 && c.cropStage < 3) { c.cropStage += 1; c.cropSprite.setTexture(`crop_stage_${c.cropStage}`); } c.watered = false; c.sprite.setTexture('tile_soil_dry'); });
    if (this.state.day > 28) { this.state.day = 1; this.state.seasonIndex = (this.state.seasonIndex + 1) % 4; if (this.state.seasonIndex === 0 && this.state.year < 200) this.state.year += 1; }
    this.updateLightingByTime(); UIManager.refresh();
  }

  advanceMinutes(m) { this.state.minute += m; if (this.state.minute >= 60) { this.state.minute -= 60; this.state.hour += 1; } if (this.state.hour >= 24) return this.sleepNextDay(); this.updateLightingByTime(); UIManager.refresh(); }
  showFloatingText(x, y, msg, color) { const t = this.add.text(x, y, msg, { fontSize: '15px', fontStyle: 'bold', color, stroke: '#000', strokeThickness: 3 }).setOrigin(0.5).setDepth(250); this.tweens.add({ targets: t, y: y - 32, alpha: 0, duration: 950, onComplete: () => t.destroy() }); }

  update() {
    this.villagers.forEach(v => v.lbl.setPosition(v.x - 24, v.y - 42));
    const speed = 205; let vx = 0, vy = 0;
    if (this.cursors.left.isDown || this.wasd.A.isDown) vx = -speed; else if (this.cursors.right.isDown || this.wasd.D.isDown) vx = speed;
    if (this.cursors.up.isDown || this.wasd.W.isDown) vy = -speed; else if (this.cursors.down.isDown || this.wasd.S.isDown) vy = speed;
    if (vx !== 0 || vy !== 0) { this.targetPos = null; this.pendingAction = null; this.player.setVelocity(vx, vy); this.player.facing = Math.abs(vx) > Math.abs(vy) ? (vx < 0 ? 'left' : 'right') : (vy < 0 ? 'up' : 'down'); this.player.anims.play(`player_walk_${this.player.facing}`, true); return; }
    if (this.targetPos) {
      const dist = Phaser.Math.Distance.Between(this.player.x, this.player.y, this.targetPos.x, this.targetPos.y);
      if (dist > 8) {
        const a = Phaser.Math.Angle.Between(this.player.x, this.player.y, this.targetPos.x, this.targetPos.y);
        vx = Math.cos(a) * speed; vy = Math.sin(a) * speed; this.player.setVelocity(vx, vy);
        this.player.facing = Math.abs(vx) > Math.abs(vy) ? (vx < 0 ? 'left' : 'right') : (vy < 0 ? 'up' : 'down');
        this.player.anims.play(`player_walk_${this.player.facing}`, true);
      } else {
        this.player.setVelocity(0, 0); this.player.anims.play(`player_idle_${this.player.facing}`, true); this.targetPos = null;
        if (this.pendingAction) { this.executeTileAction(this.pendingAction.col, this.pendingAction.row); this.pendingAction = null; }
      }
    } else { this.player.setVelocity(0, 0); this.player.anims.play(`player_idle_${this.player.facing}`, true); }
  }
}


const _baseCreate3 = ValleyScene.prototype.create;
ValleyScene.prototype.create = function(data) {
  TextureBuilder.upgradeToPixelArt(this);
  _baseCreate3.call(this);
  this.state.endingShown = false;

  if (data && data.loadSave) {
    const saved = JSON.parse(localStorage.getItem('meghghati_save_v1') || 'null');
    if (saved) Object.assign(this.state, saved);
    this.updateLightingByTime();
    if (this.updateQuestHUD) this.updateQuestHUD();
    UIManager.refresh();
    this.showFloatingText(this.player.x, this.player.y - 45, '💾 पुराना सेव लोड हो गया!', '#00ffcc');
  }

  const endBtn = this.add.text(295, 210, '🏆 समारोह (Ending)', {
    fontSize: '13px', fontStyle: 'bold', backgroundColor: '#922b21', color: '#ffd700', padding: { x: 8, y: 5 }
  }).setScrollFactor(0).setDepth(205).setInteractive({ useHandCursor: true });
  endBtn.on('pointerdown', () => {
    this.scene.pause();
    this.scene.launch('EndingScene', { gold: this.state.gold, level: this.state.level });
  });
};

const _baseSleep3 = ValleyScene.prototype.sleepNextDay;
ValleyScene.prototype.sleepNextDay = function() {
  _baseSleep3.call(this);
  localStorage.setItem('meghghati_save_v1', JSON.stringify(this.state));
  this.scene.pause();
  this.scene.launch('DaySummaryScene', {
    day: this.state.day, season: this.state.seasons[this.state.seasonIndex],
    year: this.state.year, gold: this.state.gold, level: this.state.level
  });
};

const _baseRefresh3 = UIManager.refresh;
UIManager.refresh = function() {
  _baseRefresh3.call(this);
  const s = this.scene && this.scene.state;
  if (s && !s.endingShown && s.gold >= 1500) {
    s.endingShown = true;
    localStorage.setItem('meghghati_save_v1', JSON.stringify(s));
    this.scene.scene.pause();
    this.scene.scene.launch('EndingScene', { gold: s.gold, level: s.level });
  }
};

new Phaser.Game({
  type: Phaser.AUTO, parent: 'game-container', width: 1280, height: 720, pixelArt: true, roundPixels: true,
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  physics: { default: 'arcade', arcade: { gravity: { y: 0 }, debug: false } },
  scene: [IntroScene, ValleyScene, DaySummaryScene, EndingScene]
});
