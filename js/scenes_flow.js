class IntroScene extends Phaser.Scene {
  constructor() { super('IntroScene'); }

  create() {
    const g = this.add.graphics();
    // सूर्यास्त और मेघघाटी की पहाड़ियों का बैकग्राउंड
    g.fillGradientStyle(0x1a2a6c, 0x1a2a6c, 0xfdbb2d, 0xb21f1f, 1).fillRect(0, 0, 1280, 720);
    g.fillStyle(0x2d5a27, 1).fillEllipse(320, 620, 900, 320).fillEllipse(980, 640, 850, 300);
    g.fillStyle(0x3e7a34, 1).fillRect(0, 560, 1280, 160);

    // लकड़ी का मुख्य टाइटल बोर्ड (Stardew स्टाइल)
    g.fillStyle(0x3b1d08, 0.95).lineStyle(6, 0xf1c40f, 1);
    g.fillRoundedRect(290, 95, 700, 185, 20).strokeRoundedRect(290, 95, 700, 185, 20);

    this.add.text(640, 155, '🌾 मेघघाटी RPG 🌾', {
      fontSize: '54px', fontStyle: 'bold', color: '#ffd700', stroke: '#1b0d02', strokeThickness: 6
    }).setOrigin(0.5);

    this.add.text(640, 225, 'दादाजी की विरासत • अंतहीन खेती और रोमांच', {
      fontSize: '22px', fontStyle: 'bold', color: '#ffe599'
    }).setOrigin(0.5);

    const hasSave = !!localStorage.getItem('meghghati_save_v1');

    // नया खेल बटन
    const newBtn = this.add.text(640, 360, '🌱 नया सफ़र शुरू करें (Story Intro)', {
      fontSize: '26px', fontStyle: 'bold', backgroundColor: '#27ae60', color: '#ffffff', padding: { x: 28, y: 14 }
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });

    // सेव लोड बटन
    const loadBtn = this.add.text(640, 445, hasSave ? '💾 पुराना खेल जारी रखें (Load Save)' : '💾 कोई पुराना सेव नहीं मिला', {
      fontSize: '23px', fontStyle: 'bold', backgroundColor: hasSave ? '#2980b9' : '#555555', color: '#ffffff', padding: { x: 24, y: 12 }
    }).setOrigin(0.5).setInteractive({ useHandCursor: hasSave });

    newBtn.on('pointerdown', () => {
      localStorage.removeItem('meghghati_save_v1');
      this.playGrandpaIntro();
    });

    if (hasSave) {
      loadBtn.on('pointerdown', () => this.scene.start('ValleyScene', { loadSave: true }));
    }
  }

  playGrandpaIntro() {
    const box = this.add.graphics().setDepth(20);
    box.fillStyle(0xfdf3d7, 0.98).lineStyle(6, 0x6e3b17, 1);
    box.fillRoundedRect(220, 120, 840, 480, 18).strokeRoundedRect(220, 120, 840, 480, 18);

    this.add.text(640, 175, '📜 दादाजी का अंतिम पत्र...', {
      fontSize: '28px', fontStyle: 'bold', color: '#5d2e0c'
    }).setOrigin(0.5).setDepth(21);

    const story = 'मेरे प्यारे पोते,\n\nशहर की भीड़ और थकान से दूर, मेघघाटी में हमारा पुराना फ़ार्म तुम्हारा इंतज़ार कर रहा है।\n\nखेतों को फिर से हरा-भरा करो, गुफा के रहस्यों को सुलझाओ, गाँव वालों का दिल जीतो और 1,500 सोना कमाकर मेघघाटी का गौरव लौटाओ!\n\n— तुम्हारे दादाजी';
    this.add.text(640, 345, story, {
      fontSize: '21px', color: '#2c1608', align: 'center', wordWrap: { width: 740 }, lineSpacing: 8
    }).setOrigin(0.5).setDepth(21);

    const goBtn = this.add.text(640, 535, '🚂 मेघघाटी एक्सप्रेस में बैठें (खेल शुरू करें) ▶', {
      fontSize: '23px', fontStyle: 'bold', backgroundColor: '#922b21', color: '#ffd700', padding: { x: 24, y: 12 }
    }).setOrigin(0.5).setDepth(22).setInteractive({ useHandCursor: true });

    goBtn.on('pointerdown', () => this.scene.start('ValleyScene', { loadSave: false }));
  }
}

class DaySummaryScene extends Phaser.Scene {
  constructor() { super('DaySummaryScene'); }
  init(data) { this.summary = data; }

  create() {
    const g = this.add.graphics();
    g.fillStyle(0x090d16, 0.96).fillRect(0, 0, 1280, 720);
    g.fillStyle(0x2b1b10, 1).lineStyle(5, 0xf1c40f, 1);
    g.fillRoundedRect(320, 140, 640, 420, 18).strokeRoundedRect(320, 140, 640, 420, 18);

    this.add.text(640, 200, `🌙 दिन ${this.summary.day - 1} समाप्त — रात का हिसाब`, {
      fontSize: '30px', fontStyle: 'bold', color: '#ffd700'
    }).setOrigin(0.5);

    const details = `मौसम: ${this.summary.season} | वर्ष: ${this.summary.year}\nकुल सोना (Gold): ${this.summary.gold} G\nकिसान लेवल: ${this.summary.level}\n\n✅ प्रगति ऑटो-सेव कर ली गई है!`;
    this.add.text(640, 340, details, {
      fontSize: '22px', color: '#ffffff', align: 'center', lineSpacing: 10
    }).setOrigin(0.5);

    const nextBtn = this.add.text(640, 490, '☀️ अगली सुबह उठें (Continue)', {
      fontSize: '24px', fontStyle: 'bold', backgroundColor: '#27ae60', color: '#fff', padding: { x: 26, y: 12 }
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });

    nextBtn.on('pointerdown', () => {
      this.scene.stop();
      this.scene.resume('ValleyScene');
    });
  }
}

class EndingScene extends Phaser.Scene {
  constructor() { super('EndingScene'); }
  init(data) { this.stats = data; }

  create() {
    const g = this.add.graphics();
    g.fillGradientStyle(0x141e30, 0x141e30, 0x243b55, 0x243b55, 1).fillRect(0, 0, 1280, 720);
    g.fillStyle(0x2b1b10, 0.96).lineStyle(6, 0xffd700, 1);
    g.fillRoundedRect(240, 100, 800, 520, 22).strokeRoundedRect(240, 100, 800, 520, 22);

    this.add.text(640, 165, '🏆 मेघघाटी गौरव समारोह (GRAND ENDING) 🏆', {
      fontSize: '30px', fontStyle: 'bold', color: '#ffd700'
    }).setOrigin(0.5);

    const msg = `बधाई हो किसान! तुमने दादाजी का सपना पूरा कर दिखाया!\n\nकुल संपत्ति: ${this.stats.gold} G सोना | लेवल: ${this.stats.level}\nउपाधि: ⭐ मेघघाटी का महानायक ⭐\n\nअब तुम्हारा फ़ार्म पूरी तरह आबाद हो चुका है। तुम चाहो तो यहीं से अंतहीन (Endless) खेती और रोमांच जारी रख सकते हो!`;
    this.add.text(640, 345, msg, {
      fontSize: '21px', color: '#ffe599', align: 'center', wordWrap: { width: 720 }, lineSpacing: 8
    }).setOrigin(0.5);

    const endlessBtn = this.add.text(640, 535, '♾️ अंतहीन यात्रा जारी रखें (Continue Endless Mode)', {
      fontSize: '23px', fontStyle: 'bold', backgroundColor: '#1f6fa8', color: '#fff', padding: { x: 24, y: 12 }
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });

    endlessBtn.on('pointerdown', () => {
      this.scene.stop();
      this.scene.resume('ValleyScene');
    });
  }
}
