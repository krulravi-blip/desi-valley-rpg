class StardewScene extends Phaser.Scene {
  constructor() { super('StardewScene'); }
  preload() {
    ['grass','path','sand','water','wood','volcano','hero','npc','tree','house','boat','dragon']
      .forEach(k => this.load.image(k, `assets/${k}.png?v=30`));
  }
  create() {
    this.zoneGroup = this.add.group();
    this.solids = this.physics.add.staticGroup();
    this.npcs = []; this.exits = []; this.fireballs = this.physics.add.group();
    this.player = this.physics.add.sprite(400, 300, 'hero').setScale(1.15).setCollideWorldBounds(true);
    this.player.body.setSize(18, 14).setOffset(7, 16);
    this.physics.add.collider(this.player, this.solids);
    this.physics.world.setBounds(0, 0, 28*32, 18*32);
    this.cameras.main.setBounds(0, 0, 28*32, 18*32).startFollow(this.player, true, 0.14, 0.14).setZoom(1.55);

    this.hud = this.add.text(12, 10, '', {fontSize:'16px',fontStyle:'bold',backgroundColor:'#2b180c',color:'#ffe599',padding:{x:10,y:6}}).setScrollFactor(0).setDepth(900);
    this.actBtn = this.add.text(1110, 620, '⚡ ACTION\nTalk / Boat / Fight', {fontSize:'17px',fontStyle:'bold',align:'center',backgroundColor:'#b9770e',color:'#fff',padding:{x:14,y:12}}).setOrigin(0.5).setScrollFactor(0).setDepth(900).setInteractive({useHandCursor:true});
    this.actBtn.on('pointerdown', () => this.triggerAction());
    this.makeDialogueUI();

    this.cursors = this.input.keyboard.createCursorKeys();
    this.wasd = this.input.keyboard.addKeys('W,A,S,D,SPACE');
    this.input.on('pointerdown', p => {
      if (this.dlgBox.visible) { this.nextDialogue(); return; }
      if (p.x > 980 && p.y > 550) return;
      const wp = this.cameras.main.getWorldPoint(p.x, p.y);
      this.target = new Phaser.Math.Vector2(wp.x, wp.y);
    });
    this.loadZone('farm', 14, 10);
  }

  makeDialogueUI() {
    this.dlgBox = this.add.container(0, 0).setScrollFactor(0).setDepth(950).setVisible(false);
    const g = this.add.graphics();
    g.fillStyle(0xfdf0d5, 0.98).lineStyle(5, 0x6e3b17, 1).fillRoundedRect(180, 520, 920, 175, 14).strokeRoundedRect(180, 520, 920, 175, 14);
    this.dlgPortrait = this.add.image(250, 605, 'npc').setScale(2.8);
    this.dlgName = this.add.text(320, 540, '', {fontSize:'22px',fontStyle:'bold',color:'#5d2e0c'});
    this.dlgText = this.add.text(320, 578, '', {fontSize:'19px',color:'#2c1608',wordWrap:{width:740}});
    const hint = this.add.text(1065, 670, 'Tap to continue ▶', {fontSize:'14px',color:'#7e5109'}).setOrigin(1);
    this.dlgBox.add([g, this.dlgPortrait, this.dlgName, this.dlgText, hint]);
  }

  openDialogue(name, lines) {
    this.target = null; this.dlgLines = lines; this.dlgIdx = 0;
    this.dlgName.setText(name); this.dlgText.setText(lines[0]); this.dlgBox.setVisible(true);
  }
  nextDialogue() {
    this.dlgIdx++;
    if (this.dlgIdx < this.dlgLines.length) this.dlgText.setText(this.dlgLines[this.dlgIdx]);
    else this.dlgBox.setVisible(false);
  }

  loadZone(key, px, py) {
    this.zoneKey = key; const z = ZONES[key]; this.target = null; this.dragon = null; this.boatSprite = null;
    this.zoneGroup.clear(true, true); this.solids.clear(true, true); this.fireballs.clear(true, true);
    this.npcs = []; this.exits = z.exits || []; this.hud.setText(z.name);

    for (let r=0; r<z.rows; r++) for (let c=0; c<z.cols; c++) {
      let tex = z.base, isWater = false;
      if (z.waterFromRow && r >= z.waterFromRow) { tex = 'water'; isWater = true; }
      if (z.islandBorder && (r<2 || r>15 || c<3 || c>24)) { tex = 'water'; isWater = true; }
      else if (z.islandBorder && (r==2 || r==15 || c==3 || c==24)) tex = 'sand';
      if (z.paths) z.paths.forEach(([x1,y1,x2,y2]) => { if (c>=x1 && c<=x2 && r>=y1 && r<=y2) tex = 'path'; });
      if (z.pier && c===z.pier.col && r>=z.pier.from && r<=z.pier.to) { tex = 'wood'; isWater = false; }
      if (z.boat && c===z.boat.x && r===z.boat.y) isWater = false;
      const im = this.add.image(c*32+16, r*32+16, tex).setDepth(1);
      this.zoneGroup.add(im);
      if (isWater) {
        const b = this.add.rectangle(c*32+16, r*32+16, 32, 32, 0, 0);
        this.solids.add(b); this.zoneGroup.add(b);
      }
    }

    (z.houses||[]).forEach(h => {
      const sp = this.add.image(h.x*32+16, h.y*32, 'house').setDepth(h.y*32+36);
      const lb = this.add.text(h.x*32+16, h.y*32-58, h.label, {fontSize:'12px',backgroundColor:'#2b180c',color:'#ffe599',padding:{x:5,y:2}}).setOrigin(0.5).setDepth(800);
      const col = this.add.rectangle(h.x*32+16, h.y*32+18, 84, 48, 0, 0);
      this.solids.add(col); this.zoneGroup.addMultiple([sp, lb, col]);
    });

    (z.trees||[]).forEach(([tc,tr]) => {
      const sp = this.add.image(tc*32+16, tr*32, 'tree').setDepth(tr*32+20);
      const col = this.add.rectangle(tc*32+16, tr*32+16, 26, 22, 0, 0);
      this.solids.add(col); this.zoneGroup.addMultiple([sp, col]);
    });

    (z.npcs||[]).forEach(n => {
      const sp = this.add.image(n.x*32+16, n.y*32+16, 'npc').setScale(1.15).setDepth(n.y*32+16);
      const lb = this.add.text(n.x*32+16, n.y*32-12, `💬 ${n.name}`, {fontSize:'11px',backgroundColor:'#1b3b5a',color:'#fff',padding:{x:4,y:1}}).setOrigin(0.5).setDepth(800);
      const col = this.add.rectangle(n.x*32+16, n.y*32+22, 20, 16, 0, 0);
      this.solids.add(col); this.zoneGroup.addMultiple([sp, lb, col]);
      this.npcs.push({x:n.x*32+16, y:n.y*32+16, name:n.name, lines:n.lines});
    });

    if (z.boat) {
      this.boatData = z.boat;
      this.boatSprite = this.add.image(z.boat.x*32+16, z.boat.y*32+16, 'boat').setDepth(z.boat.y*32+10);
      const bl = this.add.text(z.boat.x*32+16, z.boat.y*32-24, z.boat.label, {fontSize:'12px',fontStyle:'bold',backgroundColor:'#154360',color:'#ffd700',padding:{x:5,y:2}}).setOrigin(0.5).setDepth(800);
      this.zoneGroup.addMultiple([this.boatSprite, bl]);
    } else this.boatData = null;

    if (z.dragon) {
      this.dragon = this.add.image(z.dragon.x*32+16, z.dragon.y*32+16, 'dragon').setScale(1.5).setDepth(500);
      this.dragon.hp = z.dragon.hp;
      this.dragonHpTxt = this.add.text(this.dragon.x, this.dragon.y-62, `🐉 Fire Dragon HP: ${this.dragon.hp}/200`, {fontSize:'13px',fontStyle:'bold',backgroundColor:'#7b241c',color:'#ffd700',padding:{x:6,y:2}}).setOrigin(0.5).setDepth(800);
      this.tweens.add({targets:this.dragon, y:this.dragon.y-12, duration:900, yoyo:true, repeat:-1});
      this.zoneGroup.addMultiple([this.dragon, this.dragonHpTxt]);
    }

    (z.exits||[]).forEach(e => {
      const t = this.add.text(e.x*32+16, e.y*32+16, e.label, {fontSize:'12px',fontStyle:'bold',backgroundColor:'#1e8449',color:'#fff',padding:{x:4,y:2}}).setOrigin(0.5).setDepth(800);
      this.zoneGroup.add(t);
    });

    this.player.setPosition(px*32+16, py*32+16);
    this.cameras.main.fadeIn(260);
  }

  triggerAction() {
    if (this.dlgBox.visible) { this.nextDialogue(); return; }
    const n = this.npcs.find(v => Phaser.Math.Distance.Between(this.player.x, this.player.y, v.x, v.y) < 75);
    if (n) { this.openDialogue(n.name, n.lines); return; }
    if (this.boatData && Phaser.Math.Distance.Between(this.player.x, this.player.y, this.boatSprite.x, this.boatSprite.y) < 85) {
      this.loadZone(this.boatData.to, this.boatData.tx, this.boatData.ty); return;
    }
    if (this.dragon && this.dragon.active && Phaser.Math.Distance.Between(this.player.x, this.player.y, this.dragon.x, this.dragon.y) < 110) {
      this.dragon.hp -= 25;
      this.dragon.setTint(0xffaaaa); this.time.delayedCall(120, () => this.dragon && this.dragon.clearTint());
      this.dragonHpTxt.setText(`🐉 Fire Dragon HP: ${Math.max(0,this.dragon.hp)}/200`);
      if (this.dragon.hp <= 0) {
        this.dragon.destroy(); this.dragonHpTxt.destroy();
        this.openDialogue("🏆 Victory!", ["You defeated the Fire Dragon of Dragon Island!","The ancient island treasure is now yours!"]);
      }
    }
  }

  update() {
    if (this.dlgBox.visible) { this.player.setVelocity(0,0); return; }
    if (Phaser.Input.Keyboard.JustDown(this.wasd.SPACE)) this.triggerAction();
    const sp = 165; let vx = 0, vy = 0;
    if (this.cursors.left.isDown || this.wasd.A.isDown) vx = -sp; else if (this.cursors.right.isDown || this.wasd.D.isDown) vx = sp;
    if (this.cursors.up.isDown || this.wasd.W.isDown) vy = -sp; else if (this.cursors.down.isDown || this.wasd.S.isDown) vy = sp;
    if (vx || vy) { this.target = null; this.player.setVelocity(vx, vy); }
    else if (this.target) {
      const d = Phaser.Math.Distance.Between(this.player.x, this.player.y, this.target.x, this.target.y);
      if (d > 8) { const a = Phaser.Math.Angle.Between(this.player.x, this.player.y, this.target.x, this.target.y); this.player.setVelocity(Math.cos(a)*sp, Math.sin(a)*sp); }
      else { this.player.setVelocity(0,0); this.target = null; }
    } else this.player.setVelocity(0,0);

    this.player.setDepth(this.player.y + 12);
    const pc = Math.floor(this.player.x/32), pr = Math.floor(this.player.y/32);
    for (const e of this.exits) {
      if (pc >= e.x && pc < e.x + e.w && pr >= e.y && pr < e.y + e.h) { this.loadZone(e.to, e.tx, e.ty); break; }
    }
  }
}

new Phaser.Game({
  type: Phaser.AUTO, parent: 'game', width: 1280, height: 720, pixelArt: true, roundPixels: true,
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  physics: { default: 'arcade', arcade: { gravity: { y: 0 } } },
  scene: [StardewScene]
});
