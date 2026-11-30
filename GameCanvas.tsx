import { useEffect, useRef } from 'react';
import Phaser from 'phaser';
import { MoonScene } from './MoonScene';

export function GameCanvas() {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!host.current) return;
    const game = new Phaser.Game({ type: Phaser.AUTO, parent: host.current, width: host.current.clientWidth, height: 300, backgroundColor: '#1c1838', pixelArt: true, antialias: false, scale: { mode: Phaser.Scale.RESIZE, autoCenter: Phaser.Scale.CENTER_BOTH }, scene: [MoonScene] });
    return () => game.destroy(true);
  }, []);
  return <div className="game-frame" ref={host} aria-label="Игровая сцена Лунолесья" />;
}
