import Phaser from 'phaser';

export class MoonScene extends Phaser.Scene {
  private hero!: Phaser.GameObjects.Container;
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private keys!: Record<string, Phaser.Input.Keyboard.Key>;
  private speed = 190;
  constructor() { super('MoonScene'); }

  create() {
    const { width, height } = this.scale;
    const g = this.add.graphics();
    g.fillGradientStyle(0x1c1838, 0x1c1838, 0x29345a, 0x29345a, 1);
    g.fillRect(0, 0, width, height);
    // Pixel-art style moonlit meadow, drawn with crisp rectangles (no external assets required).
    for (let i = 0; i < 48; i++) {
      const x = Phaser.Math.Between(8, width - 8), y = Phaser.Math.Between(12, height - 12);
      this.add.rectangle(x, y, 2, 2, i % 3 ? 0xc9c2ff : 0x8ce6d0, 0.65).setDepth(0);
    }
    g.fillStyle(0x334b50, 1); g.fillRect(0, height * 0.72, width, height * 0.28);
    for (let i = 0; i < 12; i++) {
      const x = i * (width / 11);
      this.add.rectangle(x, height * 0.72 + 8, 10, 5, 0x54745b).setDepth(1);
    }
    this.add.circle(width * 0.82, height * 0.2, 27, 0xf5e9b6).setAlpha(0.9);
    this.add.text(16, 14, 'ЛУНОЛЕСЬЕ  ·  ПОЛЯНА', { fontFamily: 'monospace', fontSize: '12px', color: '#e8e2ff', backgroundColor: '#171329aa', padding: { x: 8, y: 6 } }).setDepth(5);

    const body = this.add.rectangle(0, 0, 24, 20, 0x9b8bff).setStrokeStyle(2, 0x282044);
    const ears = this.add.graphics(); ears.fillStyle(0xb6aaff); ears.fillTriangle(-10, -7, -8, -18, -2, -8); ears.fillTriangle(10, -7, 8, -18, 2, -8);
    const eyes = this.add.graphics(); eyes.fillStyle(0x201b37); eyes.fillRect(-6, -3, 3, 4); eyes.fillRect(4, -3, 3, 4);
    this.hero = this.add.container(width * 0.48, height * 0.62, [body, ears, eyes]).setDepth(4);
    this.add.text(width * 0.48, height * 0.62 + 22, 'Люми', { fontFamily: 'monospace', fontSize: '10px', color: '#fff' }).setOrigin(0.5).setDepth(5);
    if (this.input.keyboard) {
      this.cursors = this.input.keyboard.createCursorKeys();
      this.keys = this.input.keyboard.addKeys('W,A,S,D') as Record<string, Phaser.Input.Keyboard.Key>;
    }
    this.input.on('pointerdown', (p: Phaser.Input.Pointer) => { this.moveToward(p.x, p.y); });
  }

  private moveToward(x: number, y: number) {
    this.tweens.add({ targets: this.hero, x: Phaser.Math.Clamp(x, 18, this.scale.width - 18), y: Phaser.Math.Clamp(y, 45, this.scale.height - 15), duration: 360, ease: 'Sine.Out' });
  }

  update(_time: number, delta: number) {
    if (!this.cursors || !this.keys) return;
    const dx = Number(this.cursors.right.isDown || this.keys.D.isDown) - Number(this.cursors.left.isDown || this.keys.A.isDown);
    const dy = Number(this.cursors.down.isDown || this.keys.S.isDown) - Number(this.cursors.up.isDown || this.keys.W.isDown);
    if (dx || dy) {
      const length = Math.hypot(dx, dy) || 1;
      this.hero.x = Phaser.Math.Clamp(this.hero.x + dx / length * this.speed * delta / 1000, 12, this.scale.width - 12);
      this.hero.y = Phaser.Math.Clamp(this.hero.y + dy / length * this.speed * delta / 1000, 42, this.scale.height - 12);
    }
  }
}
