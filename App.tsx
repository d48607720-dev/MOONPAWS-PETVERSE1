import { useEffect, useState } from 'react';
import { GameCanvas } from './game/GameCanvas';
import { api, type Player } from './api';

const fallback: Player = { id: 'local', name: 'Путник', level: 1, experience: 0, moonTokens: 120, sparks: 5, pet: { name: 'Люми', level: 1, hp: 30, maxHp: 30, type: 'Сияние' } };
const regions = [{ name: 'Лунолесье', detail: 'Светящиеся поляны и грибные пещеры', open: true }, { name: 'Пепельный Край', detail: 'Вулканические тропы и горячие источники', open: true }, { name: 'Приливные Острова', detail: 'Затонувшие тоннели и коралловые рифы', open: false }];

export default function App() {
  const [player, setPlayer] = useState<Player>(fallback);
  const [notice, setNotice] = useState('Добро пожаловать в Лунолесье!');
  const [tab, setTab] = useState('Мир');
  const [busy, setBusy] = useState(false);
  const initData = window.Telegram?.WebApp?.initData || '';
  const isTelegram = Boolean(initData);

  useEffect(() => {
    if (!isTelegram) { setNotice('Локальный режим предпросмотра · открой Mini App через Telegram для сохранения прогресса.'); return; }
    api<{ player: Player }>('/auth', initData, { method: 'POST', body: JSON.stringify({}) })
      .then(({ player }) => setPlayer(player)).catch(() => setNotice('Не удалось подключиться к серверу. Проверь настройки Railway и Telegram.'));
  }, [initData, isTelegram]);

  async function feedPet() {
    setBusy(true);
    try {
      if (isTelegram) {
        const result = await api<{ player: Player; message: string }>('/pet/feed', initData, { method: 'POST', body: JSON.stringify({}) });
        setPlayer(result.player); setNotice(result.message);
      } else {
        setPlayer(p => ({ ...p, pet: { ...p.pet, hp: Math.min(p.pet.maxHp, p.pet.hp + 5) }, moonTokens: Math.max(0, p.moonTokens - 5) }));
        setNotice('Люми довольно мурлычет! (локальный предпросмотр)');
      }
    } catch (e) { setNotice(e instanceof Error ? e.message : 'Ошибка'); }
    finally { setBusy(false); }
  }

  return <main className="app-shell">
    <header className="topbar"><div className="brand-mark">☾</div><div><div className="brand">MOONPAWS</div><div className="subtitle">PIXEL CREATURE ADVENTURE</div></div><div className="level-pill">УР. {player.level}</div></header>
    <section className="resource-row"><div className="resource">✦ <b>{player.moonTokens}</b><small>жетоны</small></div><div className="resource">⚡ <b>{player.sparks}</b><small>искры</small></div><div className="resource">♡ <b>{player.pet.hp}/{player.pet.maxHp}</b><small>здоровье</small></div></section>
    <nav className="tabs">{['Мир', 'Команда', 'Задания', 'Профиль'].map(item => <button className={tab === item ? 'active' : ''} key={item} onClick={() => setTab(item)}>{item}</button>)}</nav>
    {tab === 'Мир' && <><section className="welcome"><div><span className="eyebrow">ТВОЁ ПРИКЛЮЧЕНИЕ НАЧИНАЕТСЯ</span><h1>Здравствуй,<br/>путник.</h1><p>Лунолесье ждёт тебя и Люми.</p></div><div className="moon-art">☾</div></section><GameCanvas /><div className="controls-hint">Двигайся стрелками или WASD · нажми на поляну, чтобы идти</div><section className="panel"><div className="section-heading"><div><span className="eyebrow">ПУТЕШЕСТВИЕ</span><h2>Регионы</h2></div><span className="muted">1 / 7 открыто</span></div><div className="region-list">{regions.map((r, i) => <div className={`region ${!r.open ? 'locked' : ''}`} key={r.name}><div className="region-icon">{['🌙','🔥','🌊'][i]}</div><div className="region-copy"><b>{r.name}</b><small>{r.detail}</small></div><span>{r.open ? '↗' : '🔒'}</span></div>)}</div></section></>}
    {tab === 'Команда' && <section className="panel page-panel"><span className="eyebrow">ТВОЙ СПУТНИК</span><h1>Команда</h1><div className="pet-card"><div className="pet-avatar">✧</div><div><h2>{player.pet.name}</h2><p>{player.pet.type} · уровень {player.pet.level}</p><div className="hp-track"><i style={{ width: `${player.pet.hp / player.pet.maxHp * 100}%` }}/></div><small>HP {player.pet.hp}/{player.pet.maxHp}</small></div></div><button className="primary-button" onClick={feedPet} disabled={busy || player.moonTokens < 5}>♡ Покормить · 5 жетонов</button></section>}
    {tab === 'Задания' && <section className="panel page-panel"><span className="eyebrow">ПУТЬ ИССЛЕДОВАТЕЛЯ</span><h1>Задания</h1><div className="quest"><b>Первое знакомство</b><p>Познакомься с Люми и начни исследование Лунолесья.</p><span>Награда: 30 ✦ · 20 опыта</span></div><div className="quest"><b>Забота о друге</b><p>Покорми своего спутника.</p><span>Награда: 15 ✦</span></div></section>}
    {tab === 'Профиль' && <section className="panel page-panel"><span className="eyebrow">ПРОФИЛЬ ПУТНИКА</span><h1>{player.name}</h1><div className="profile-stats"><div><b>{player.level}</b><small>уровень</small></div><div><b>{player.experience}</b><small>опыт</small></div><div><b>1</b><small>питомец</small></div></div><p className="muted">Путешествие только начинается.</p></section>}
    <div className="notice" role="status">{notice}</div><footer>MOONPAWS <span>·</span> Мир, который светится изнутри.</footer>
  </main>;
}
