import Phaser from 'phaser';
import { SEASONS, CROPS, INITIAL_INVENTORY } from '../data/gameData.js';
import { generatePixelTextures } from '../systems/TextureFactory.js';

export class FarmScene extends Phaser.Scene {
  constructor() {
    super('FarmScene');
    this.TILE = 48; this.COLS = 26; this.ROWS = 20;
    this.coins = 500; this.shippingTotal = 0;
    this.energy = 100; this.maxEnergy = 100;
    this.day = 1; this.seasonIdx = 0; this.minutes = 360;
    this.farmingXP = 0; this.farmingLevel = 1;
    this.selectedSlot = 0;
    this.inventory = JSON.parse(JSON.stringify(INITIAL_INVENTORY));
    this.farmGrid = {}; this.shopOpen = false;
  }

  create() {
    generatePixelTextures(this);
    this.tileSprites = {}; this.cropSprites = {};
    for (let r = 0; r < this.ROWS; r++) {
      for (let c = 0; c < this.COLS; c++) {
        const key = `${c},${r}`;
        const isPath = (r === 6 && c >= 4 && c <= 18) || (c === 10 && r >= 6 && r <= 15);
        const tex = isPath ? 'tile_path' : 'tile_grass';
        this.tileSprites[key] = this.add.image(c * this.TILE + 24, r * this.TILE + 24, tex);
        this.farmGrid[key] = { state: isPath ? 'path' : 'grass', crop: null, stage: 0, watered: false };
      }
    }

    this.house = this.add.image(5 * this.TILE, 3.2 * this.TILE, 'farmhouse');
    this.shippingBox = this.add.image(8.5 * this.TILE, 5 * this.TILE, 'shipping_box');
    this.add.text(7.3 * this.TILE, 4.1 * this.TILE, 'विक्रय पेटी', { fontSize: '13px', fill: '#ffe066', backgroundColor: '#000000aa', padding: { x: 4, y: 2 } });

    this.shopStall = this.add.image(15 * this.TILE, 4.6 * this.TILE, 'seed_shop');
    this.add.text(13.6 * this.TILE, 3.3 * this.TILE, 'बीज भंडार (Shop)', { fontSize: '13px', fill: '#80ffdb', backgroundColor: '#000000aa', padding: { x: 4, y: 2 } });

    this.player = this.physics.add.sprite(6 * this.TILE, 6 * this.TILE, 'player');
    this.player.setCollideWorldBounds(true);
    this.physics.world.setBounds(0, 0, this.COLS * this.TILE, this.ROWS * this.TILE);
    this.cameras.main.setBounds(0, 0, this.COLS * this.TILE, this.ROWS * this.TILE);
    this.cameras.main.startFollow(this.player, true, 0.1, 0.1);

    this.nightOverlay = this.add.rectangle(0, 0, this.COLS * this.TILE * 2, this.ROWS * this.TILE * 2, 0x0a1128, 0).setDepth(50);
    this.cursors = this.input.keyboard.createCursorKeys();
    this.wasd = this.input.keyboard.addKeys('W,A,S,D,SPACE,E');

    this.time.addEvent({
      delay: 1200, loop: true,
      callback: () => {
        if (this.shopOpen) return;
        this.minutes += 10;
        if (this.minutes >= 1560) this.sleepNextDay('देर रात होने के कारण आप सो गए!');
        this.updateDayNightLighting(); this.updateHUD();
      }
    });

    this.createHUD(); this.createMobileControls(); this.createShopModal(); this.updateHUD();
  }

  update() {
    if (this.shopOpen) { this.player.setVelocity(0); return; }
    const speed = 190; let vx = 0, vy = 0;
    if (this.cursors.left.isDown || this.wasd.A.isDown || this.touchDir.x < -0.2) vx = -speed;
    else if (this.cursors.right.isDown || this.wasd.D.isDown || this.touchDir.x > 0.2) vx = speed;
    if (this.cursors.up.isDown || this.wasd.W.isDown || this.touchDir.y < -0.2) vy = -speed;
    else if (this.cursors.down.isDown || this.wasd.S.isDown || this.touchDir.y > 0.2) vy = speed;
    this.player.setVelocity(vx, vy);
    if (Phaser.Input.Keyboard.JustDown(this.wasd.SPACE) || Phaser.Input.Keyboard.JustDown(this.wasd.E)) this.performAction();
  }

  performAction() {
    const px = this.player.x, py = this.player.y;
    if (Phaser.Math.Distance.Between(px, py, this.house.x, this.house.y + 45) < 60) {
      this.sleepNextDay('शुभ प्रभात! एक नया दिन शुरू हुआ।'); return;
    }
    if (Phaser.Math.Distance.Between(px, py, this.shopStall.x, this.shopStall.y + 30) < 65) {
      this.toggleShop(true); return;
    }
    const col = Math.floor(px / this.TILE), row = Math.floor(py / this.TILE);
    const key = `${col},${row}`, cell = this.farmGrid[key], item = this.inventory[this.selectedSlot];

    if (Phaser.Math.Distance.Between(px, py, this.shippingBox.x, this.shippingBox.y) < 60) {
      if (item && item.type === 'crop' && item.count > 0) {
        const earned = item.sellPrice * item.count;
        this.shippingTotal += earned;
        this.showToast(`विक्रय पेटी में ${item.name} (${item.count}) डाला (+${earned} कॉइन्स रात को मिलेंगे)`);
        this.inventory[this.selectedSlot] = null; this.updateHUD();
      } else {
        this.showToast('बेचने के लिए हाथ में कोई कटी हुई फसल चुनें!');
      }
      return;
    }

    if (!cell || cell.state === 'path') return;
    if (cell.crop && cell.stage >= CROPS[cell.crop].daysToGrow) {
      const cropInfo = CROPS[cell.crop];
      this.addCropToInventory(cropInfo);
      this.farmingXP += cropInfo.xp;
      if (this.farmingXP >= this.farmingLevel * 100) {
        this.farmingLevel++;
        this.showToast(`🎉 बधाई हो! खेती लेवल ${this.farmingLevel} पर पहुँच गया!`);
      } else {
        this.showToast(`🌾 ${cropInfo.name} की कटाई की! (+${cropInfo.xp} XP)`);
      }
      cell.crop = null; cell.stage = 0;
      if (this.cropSprites[key]) { this.cropSprites[key].destroy(); delete this.cropSprites[key]; }
      this.updateHUD(); return;
    }

    if (!item) return;
    if (item.id === 'hoe' && cell.state === 'grass') {
      if (!this.useEnergy(3)) return;
      cell.state = 'tilled'; this.tileSprites[key].setTexture('tile_tilled'); this.updateHUD();
    } else if (item.type === 'seed' && cell.state === 'tilled' && !cell.crop && item.count > 0) {
      cell.crop = item.cropId; cell.stage = 0; item.count--;
      if (item.count <= 0) this.inventory[this.selectedSlot] = null;
      this.renderCropSprite(col, row, cell);
      this.showToast(`🌱 ${CROPS[cell.crop].name} का बीज बोया!`); this.updateHUD();
    } else if (item.id === 'watering_can' && cell.state === 'tilled') {
      if (!this.useEnergy(2)) return;
      cell.watered = true; this.tileSprites[key].setTexture('tile_watered'); this.updateHUD();
    }
  }

  renderCropSprite(col, row, cell) {
    const key = `${col},${row}`;
    if (this.cropSprites[key]) this.cropSprites[key].destroy();
    const cropInfo = CROPS[cell.crop];
    const progress = Math.min(1, cell.stage / cropInfo.daysToGrow);
    const circle = this.add.circle(col * this.TILE + 24, row * this.TILE + 24, 5 + progress * 12, progress >= 1 ? cropInfo.color : 0x7ae582).setDepth(5);
    circle.setStrokeStyle(2, 0x1b4332);
    this.cropSprites[key] = circle;
  }

  sleepNextDay(msg) {
    this.day++;
    if (this.day > 28) { this.day = 1; this.seasonIdx = (this.seasonIdx + 1) % SEASONS.length; }
    this.minutes = 360; this.energy = this.maxEnergy;
    let bonusMsg = '';
    if (this.shippingTotal > 0) {
      this.coins += this.shippingTotal;
      bonusMsg = ` | बिक्री से +${this.shippingTotal} कॉइन्स मिले!`;
      this.shippingTotal = 0;
    }
    Object.keys(this.farmGrid).forEach(key => {
      const cell = this.farmGrid[key];
      if (cell.crop && cell.watered) {
        cell.stage++;
        const [c, r] = key.split(',').map(Number);
        this.renderCropSprite(c, r, cell);
      }
      if (cell.state === 'tilled') { cell.watered = false; this.tileSprites[key].setTexture('tile_tilled'); }
    });
    this.updateDayNightLighting(); this.updateHUD(); this.showToast(`${msg}${bonusMsg}`);
  }

  useEnergy(amount) {
    if (this.energy < amount) { this.showToast('ऊर्जा खत्म हो गई है! घर जाकर सोएँ।'); return false; }
    this.energy -= amount; return true;
  }

  addCropToInventory(cropInfo) {
    const existing = this.inventory.find(i => i && i.id === `crop_${cropInfo.id}`);
    if (existing) { existing.count++; return; }
    const emptyIdx = this.inventory.findIndex(i => i === null);
    if (emptyIdx !== -1) this.inventory[emptyIdx] = { id: `crop_${cropInfo.id}`, name: cropInfo.name, type: 'crop', sellPrice: cropInfo.sellPrice, count: 1, icon: '🧺' };
  }

  updateDayNightLighting() {
    this.nightOverlay.setAlpha(this.minutes >= 1080 ? Math.min(0.58, ((this.minutes - 1080) / 480) * 0.58) : 0);
  }

  formatTime() {
    const totalMins = this.minutes % 1440;
    let hrs = Math.floor(totalMins / 60);
    const mins = totalMins % 60;
    const ampm = hrs >= 12 ? 'PM' : 'AM';
    hrs = hrs % 12 || 12;
    return `${hrs}:${mins.toString().padStart(2, '0')} ${ampm}`;
  }

  createHUD() {
    const w = this.scale.width;
    this.hudBox = this.add.rectangle(w - 145, 58, 270, 96, 0x2b1d0e, 0.92).setScrollFactor(0).setDepth(100).setStrokeStyle(3, 0xd4a373);
    this.hudText = this.add.text(w - 270, 18, '', { fontSize: '15px', fill: '#fefae0', lineSpacing: 5 }).setScrollFactor(0).setDepth(101);
    this.energyBg = this.add.rectangle(w - 40, this.scale.height - 110, 22, 130, 0x1a120b, 0.9).setScrollFactor(0).setDepth(100);
    this.energyBar = this.add.rectangle(w - 40, this.scale.height - 110, 16, 124, 0x52b788, 1).setScrollFactor(0).setDepth(101);

    this.slotBoxes = []; this.slotLabels = [];
    const startX = w / 2 - 220, y = this.scale.height - 42;
    for (let i = 0; i < 8; i++) {
      const box = this.add.rectangle(startX + i * 62, y, 56, 56, 0x3d2814, 0.92).setScrollFactor(0).setDepth(100).setInteractive().setStrokeStyle(2, 0xa98467);
      box.on('pointerdown', () => { this.selectedSlot = i; this.updateHUD(); });
      const lbl = this.add.text(startX + i * 62 - 22, y - 22, '', { fontSize: '12px', fill: '#fff' }).setScrollFactor(0).setDepth(101);
      this.slotBoxes.push(box); this.slotLabels.push(lbl);
    }
    this.toastText = this.add.text(w / 2, 32, '', { fontSize: '15px', fill: '#fff', backgroundColor: '#1b4332ee', padding: { x: 12, y: 6 } }).setOrigin(0.5).setScrollFactor(0).setDepth(150).setAlpha(0);
  }

  updateHUD() {
    this.hudText.setText(`📅 ${SEASONS[this.seasonIdx]} — दिन ${this.day} | ⏰ ${this.formatTime()}\n🪙 मुद्रा: ${this.coins} कॉइन्स\n🌾 खेती लेवल: ${this.farmingLevel} (${this.farmingXP}/${this.farmingLevel * 100} XP)`);
    this.energyBar.height = Math.max(2, (this.energy / this.maxEnergy) * 124);
    for (let i = 0; i < 8; i++) {
      const item = this.inventory[i];
      this.slotBoxes[i].setStrokeStyle(i === this.selectedSlot ? 4 : 2, i === this.selectedSlot ? 0xffd166 : 0xa98467);
      this.slotLabels[i].setText(item ? `${item.icon}\n${item.count > 1 ? item.count : ''}` : '');
    }
  }

  createMobileControls() {
    this.touchDir = { x: 0, y: 0 };
    const h = this.scale.height, w = this.scale.width;
    this.add.circle(85, h - 120, 48, 0xffffff, 0.18).setScrollFactor(0).setDepth(110).setInteractive();
    const joyKnob = this.add.circle(85, h - 120, 22, 0xffd166, 0.7).setScrollFactor(0).setDepth(111);
    this.input.on('pointermove', (p) => {
      if (p.isDown && p.x < w * 0.45) {
        const dx = p.x - 85, dy = p.y - (h - 120), dist = Math.min(40, Math.hypot(dx, dy)), angle = Math.atan2(dy, dx);
        joyKnob.setPosition(85 + Math.cos(angle) * dist, (h - 120) + Math.sin(angle) * dist);
        this.touchDir.x = Math.cos(angle) * (dist / 40); this.touchDir.y = Math.sin(angle) * (dist / 40);
      }
    });
    this.input.on('pointerup', () => { joyKnob.setPosition(85, h - 120); this.touchDir = { x: 0, y: 0 }; });
    const actBtn = this.add.circle(w - 105, h - 120, 38, 0xe76f51, 0.85).setScrollFactor(0).setDepth(110).setInteractive();
    this.add.text(w - 128, h - 128, 'कार्य', { fontSize: '16px', fontStyle: 'bold', fill: '#fff' }).setScrollFactor(0).setDepth(111);
    actBtn.on('pointerdown', () => this.performAction());
  }

  createShopModal() {
    const w = this.scale.width, h = this.scale.height;
    this.shopGroup = this.add.group();
    const bg = this.add.rectangle(w / 2, h / 2, 420, 310, 0x24170c, 0.96).setScrollFactor(0).setDepth(200).setStrokeStyle(4, 0xffd166);
    const title = this.add.text(w / 2, h / 2 - 125, '🏪 मेघघाटी बीज भंडार', { fontSize: '20px', fill: '#ffd166' }).setOrigin(0.5).setScrollFactor(0).setDepth(201);
    this.shopGroup.addMultiple([bg, title]);
    Object.values(CROPS).forEach((crop, idx) => {
      const y = h / 2 - 75 + idx * 46;
      const btn = this.add.rectangle(w / 2, y, 360, 38, 0x3d2814, 1).setScrollFactor(0).setDepth(201).setInteractive();
      const txt = this.add.text(w / 2 - 165, y - 10, `🌱 ${crop.seedName} (${crop.daysToGrow} दिन) — ${crop.seedPrice} कॉइन्स`, { fontSize: '14px', fill: '#fff' }).setScrollFactor(0).setDepth(202);
      btn.on('pointerdown', () => this.buySeed(crop));
      this.shopGroup.addMultiple([btn, txt]);
    });
    const closeBtn = this.add.rectangle(w / 2, h / 2 + 122, 130, 34, 0xd62828, 1).setScrollFactor(0).setDepth(201).setInteractive();
    const closeTxt = this.add.text(w / 2, h / 2 + 122, 'बंद करें', { fontSize: '15px', fill: '#fff' }).setOrigin(0.5).setScrollFactor(0).setDepth(202);
    closeBtn.on('pointerdown', () => this.toggleShop(false));
    this.shopGroup.addMultiple([closeBtn, closeTxt]);
    this.toggleShop(false);
  }

  buySeed(crop) {
    if (this.coins < crop.seedPrice) { this.showToast('पर्याप्त कॉइन्स नहीं हैं!'); return; }
    const existing = this.inventory.find(i => i && i.id === `seed_${crop.id}`);
    if (existing) { this.coins -= crop.seedPrice; existing.count++; this.showToast(`${crop.seedName} खरीदा! (-${crop.seedPrice} कॉइन्स)`); this.updateHUD(); return; }
    const emptyIdx = this.inventory.findIndex(i => i === null);
    if (emptyIdx === -1) { this.showToast('इन्वेंटरी भरी हुई है!'); return; }
    this.coins -= crop.seedPrice;
    this.inventory[emptyIdx] = { id: `seed_${crop.id}`, name: crop.seedName, type: 'seed', cropId: crop.id, count: 1, icon: '🌱' };
    this.showToast(`${crop.seedName} खरीदा! (-${crop.seedPrice} कॉइन्स)`); this.updateHUD();
  }

  toggleShop(state) { this.shopOpen = state; this.shopGroup.setVisible(state); }
  showToast(msg) { this.toastText.setText(msg).setAlpha(1); this.tweens.add({ targets: this.toastText, alpha: 0, delay: 2200, duration: 500 }); }
}
