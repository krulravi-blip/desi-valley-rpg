const UIManager = {
  init(scene) {
    this.scene = scene;
    this.toolButtons = {};
    this.buildTopPanels();
    this.buildWeaponAndToolPanel();
    this.buildDialogModal();
    this.refresh();
  },

  buildTopPanels() {
    const s = this.scene;

    const leftPanel = s.add.graphics().setScrollFactor(0).setDepth(200);
    leftPanel.fillStyle(0x24150b, 0.94).lineStyle(3, 0xd49b4b, 1);
    leftPanel.fillRoundedRect(14, 14, 370, 86, 10).strokeRoundedRect(14, 14, 370, 86, 10);

    this.zoneText = s.add.text(26, 22, '📍 मेघघाटी फ़ार्म एवं शहर', {
      fontSize: '15px', fontStyle: 'bold', color: '#7bed9f'
    }).setScrollFactor(0).setDepth(201);

    const skipBtn = s.add.text(260, 20, '⏩ +3 घंटे', {
      fontSize: '13px', fontStyle: 'bold', backgroundColor: '#1f6fa8', color: '#ffffff', padding: { x: 8, y: 4 }
    }).setScrollFactor(0).setDepth(202).setInteractive({ useHandCursor: true });
    skipBtn.on('pointerdown', () => s.advanceMinutes(180));

    this.resourceText = s.add.text(26, 50, '', {
      fontSize: '14px', fontStyle: 'bold', color: '#ffffff'
    }).setScrollFactor(0).setDepth(201);

    this.weaponInfoText = s.add.text(26, 73, '', {
      fontSize: '13px', color: '#ffe599'
    }).setScrollFactor(0).setDepth(201);

    const rightPanel = s.add.graphics().setScrollFactor(0).setDepth(200);
    rightPanel.fillStyle(0x24150b, 0.94).lineStyle(3, 0xd49b4b, 1);
    rightPanel.fillRoundedRect(906, 14, 360, 86, 10).strokeRoundedRect(906, 14, 360, 86, 10);

    this.calendarText = s.add.text(920, 22, '', {
      fontSize: '15px', fontStyle: 'bold', color: '#ffe599'
    }).setScrollFactor(0).setDepth(201);

    this.clockText = s.add.text(920, 48, '', {
      fontSize: '15px', fontStyle: 'bold', color: '#ffffff'
    }).setScrollFactor(0).setDepth(201);

    this.goldText = s.add.text(920, 72, '', {
      fontSize: '15px', fontStyle: 'bold', color: '#ffd700'
    }).setScrollFactor(0).setDepth(201);
  },

  buildWeaponAndToolPanel() {
    const s = this.scene;

    const barPanel = s.add.graphics().setScrollFactor(0).setDepth(200);
    barPanel.fillStyle(0x24150b, 0.95).lineStyle(3, 0xd49b4b, 1);
    barPanel.fillRoundedRect(230, 636, 820, 70, 12).strokeRoundedRect(230, 636, 820, 70, 12);

    const slots = [
      { id: 'sword', label: '⚔️ Sword' },
      { id: 'hoe', label: '⛏️ Hoe' },
      { id: 'seed', label: '🌱 Seeds' },
      { id: 'water', label: '💧 Water' },
      { id: 'harvest', label: '🌾 Harvest' },
      { id: 'craft', label: '🔨 भट्टी/शिल्प' }
    ];

    slots.forEach((slot, idx) => {
      const btn = s.add.text(248 + idx * 132, 652, slot.label, {
        fontSize: '15px',
        fontStyle: 'bold',
        backgroundColor: '#3d2514',
        padding: { x: 10, y: 9 },
        color: '#ffffff'
      }).setScrollFactor(0).setDepth(202).setInteractive({ useHandCursor: true });

      btn.on('pointerdown', () => {
        if (slot.id === 'craft') {
          s.openCraftingOrBlacksmith();
        } else {
          this.selectSlot(slot.id);
        }
      });
      this.toolButtons[slot.id] = btn;
    });

    this.selectSlot(s.state.selectedTool);
  },

  selectSlot(id) {
    this.scene.state.selectedTool = id;
    Object.keys(this.toolButtons).forEach(k => {
      this.toolButtons[k].setStyle({
        backgroundColor: k === id ? '#a35d27' : '#3d2514',
        color: k === id ? '#ffe599' : '#ffffff'
      });
    });
  },

  buildDialogModal() {
    const s = this.scene;
    this.modalContainer = s.add.container(340, 180).setScrollFactor(0).setDepth(300).setVisible(false);

    const bg = s.add.graphics();
    bg.fillStyle(0x1c1109, 0.96).lineStyle(3, 0xffd700, 1);
    bg.fillRoundedRect(0, 0, 600, 320, 14).strokeRoundedRect(0, 0, 600, 320, 14);

    this.modalTitle = s.add.text(24, 20, '', { fontSize: '20px', fontStyle: 'bold', color: '#ffd700' });
    this.modalBody = s.add.text(24, 60, '', { fontSize: '16px', color: '#ffffff', wordWrap: { width: 550 } });

    this.modalActionBtn = s.add.text(24, 250, '', {
      fontSize: '16px', fontStyle: 'bold', backgroundColor: '#27ae60', color: '#ffffff', padding: { x: 14, y: 10 }
    }).setInteractive({ useHandCursor: true });

    const closeBtn = s.add.text(460, 250, '✖ बंद करें', {
      fontSize: '16px', fontStyle: 'bold', backgroundColor: '#c0392b', color: '#ffffff', padding: { x: 14, y: 10 }
    }).setInteractive({ useHandCursor: true });
    closeBtn.on('pointerdown', () => this.modalContainer.setVisible(false));

    this.modalContainer.add([bg, this.modalTitle, this.modalBody, this.modalActionBtn, closeBtn]);
  },

  showModal(title, body, actionLabel, onAction) {
    this.modalTitle.setText(title);
    this.modalBody.setText(body);
    this.modalActionBtn.setText(actionLabel);
    this.modalActionBtn.removeAllListeners('pointerdown');
    this.modalActionBtn.on('pointerdown', () => {
      onAction();
      this.refresh();
    });
    this.modalContainer.setVisible(true);
  },

  refresh() {
    const st = this.scene.state;
    const hr = String(st.hour).padStart(2, '0');
    const mn = String(st.minute).padStart(2, '0');

    this.zoneText.setText(`📍 ${st.currentZoneName}`);
    this.resourceText.setText(`⚡${st.energy} | 🌱${st.seeds} | 🌾${st.harvested} | ⛏️${st.ore} Ore`);
    this.weaponInfoText.setText(`⚔️ वर्तमान हथियार: ${st.weaponName} (शक्ति: ${st.swordDmg} DMG)`);
    this.calendarText.setText(`वर्ष ${st.year}/200 • ${st.seasons[st.seasonIndex]} • दिन ${st.day}`);
    this.clockText.setText(`🕒 समय: ${hr}:${mn} (${this.scene.currentPeriod || 'सुबह'})`);
    this.goldText.setText(`💰 स्वर्ण मुद्राएँ: ${st.gold} G`);
  }
};

UIManager.initQuestPanel = function() {
  const s = this.scene;
  const qBox = s.add.graphics().setScrollFactor(0).setDepth(200);
  qBox.fillStyle(0x1b1109, 0.92).lineStyle(2, 0x00ffcc, 1);
  qBox.fillRoundedRect(14, 110, 320, 92, 10).strokeRoundedRect(14, 110, 320, 92, 10);

  this.questTitle = s.add.text(24, 118, '📜 सक्रिय मिशन (टास्क)', {
    fontSize: '14px', fontStyle: 'bold', color: '#00ffcc'
  }).setScrollFactor(0).setDepth(201);

  this.questDesc = s.add.text(24, 140, '', {
    fontSize: '13px', color: '#ffffff', wordWrap: { width: 300 }
  }).setScrollFactor(0).setDepth(201);

  this.levelBadge = s.add.text(24, 178, '', {
    fontSize: '13px', fontStyle: 'bold', color: '#ffd700'
  }).setScrollFactor(0).setDepth(201);
};

UIManager.buildWorldMapModal = function() {
  const s = this.scene;
  this.mapContainer = s.add.container(290, 120).setScrollFactor(0).setDepth(350).setVisible(false);

  const bg = s.add.graphics();
  bg.fillStyle(0x1b1209, 0.96).lineStyle(4, 0xf1c40f, 1);
  bg.fillRoundedRect(0, 0, 700, 460, 16).strokeRoundedRect(0, 0, 700, 460, 16);

  // मैप के अंदर ज़मीन, शहर, खदान, रेलवे और समंदर का नक्शा
  bg.fillStyle(0x4a8c38, 1).fillRect(30, 60, 640, 270); // हरी घाटी
  bg.fillStyle(0xebd291, 1).fillRect(30, 330, 640, 30); // सुनहरा बीच
  bg.fillStyle(0x0b4870, 1).fillRect(30, 360, 640, 70); // गहरा समंदर (Ocean)
  bg.fillStyle(0xc9965b, 1).fillRect(30, 180, 640, 16); // मुख्य सड़क

  const title = s.add.text(30, 18, '🗺️ मेघघाटी एवं सूर्यपुर का पूरा नक्शा (Stardew World Map)', {
    fontSize: '18px', fontStyle: 'bold', color: '#ffd700'
  });

  const labels = [
    s.add.text(70, 110, '🏠 तुम्हारा फ़ार्म\n& Water Tap', { fontSize: '13px', backgroundColor: '#2b1b10', color: '#7bed9f', padding: { x: 5, y: 3 } }),
    s.add.text(250, 110, '🏪 मेघघाटी बाज़ार\n& सरपंच चौपाल', { fontSize: '13px', backgroundColor: '#1b3b5a', color: '#fff', padding: { x: 5, y: 3 } }),
    s.add.text(430, 110, '⚔️ Blacksmith Forge', { fontSize: '13px', backgroundColor: '#2c3e50', color: '#ffd700', padding: { x: 5, y: 3 } }),
    s.add.text(550, 100, '🕳️ रहस्यमयी गुफा\n(Cave & Boss)', { fontSize: '13px', backgroundColor: '#17202a', color: '#00cec9', padding: { x: 5, y: 3 } }),
    s.add.text(240, 250, '🚂 रेलवे स्टेशन (सूर्यपुर एक्सप्रेस)', { fontSize: '13px', backgroundColor: '#922b21', color: '#fff', padding: { x: 5, y: 3 } }),
    s.add.text(250, 385, '🌊 विशाल नीला समंदर एवं Fishing Pier', { fontSize: '14px', fontStyle: 'bold', color: '#dff9fb' })
  ];

  this.playerPin = s.add.circle(100, 150, 8, 0xff0000).setStrokeStyle(2, 0xffffff);
  const closeMap = s.add.text(580, 16, '✖ बंद करें', {
    fontSize: '14px', fontStyle: 'bold', backgroundColor: '#c0392b', color: '#fff', padding: { x: 10, y: 5 }
  }).setInteractive({ useHandCursor: true });
  closeMap.on('pointerdown', () => this.mapContainer.setVisible(false));

  this.mapContainer.add([bg, title, ...labels, this.playerPin, closeMap]);
};

UIManager.toggleMap = function() {
  if (!this.mapContainer) this.buildWorldMapModal();
  const vis = !this.mapContainer.visible;
  if (vis) {
    const px = 30 + (this.scene.player.x / (this.scene.worldCols * 32)) * 640;
    const py = 60 + (this.scene.player.y / (this.scene.worldRows * 32)) * 360;
    this.playerPin.setPosition(px, py);
  }
  this.mapContainer.setVisible(vis);
};
