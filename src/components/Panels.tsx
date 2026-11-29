import { ACHIEVEMENTS } from '../data/achievements';
import { SCENES_META } from '../data/scenesMeta';
import type { AchievementId, PanelId, PerfMode, SceneId, TouchMode } from '../types/game';

interface PanelsProps {
  activePanel: PanelId;
  collected: Set<SceneId>;
  achievements: Set<AchievementId>;
  score: number;
  lampsKnocked: number;
  resScale: number;
  perf: PerfMode;
  bgmOn: boolean;
  bgmVolume: number;
  sfxOn: boolean;
  sfxVolume: number;
  touchMode: TouchMode;
  fov: number;
  immersive: boolean;
  onClose: () => void;
  onInspectCollectible: (title: string, body: string) => void;
  onChangeRes: (val: number) => void;
  onChangePerf: (val: PerfMode) => void;
  onChangeBgmOn: (val: boolean) => void;
  onChangeBgmVolume: (val: number) => void;
  onChangeSfxOn: (val: boolean) => void;
  onChangeSfxVolume: (val: number) => void;
  onChangeTouch: (val: TouchMode) => void;
  onChangeFov: (val: number) => void;
  onToggleImmersive: () => void;
}

export function Panels({
  activePanel,
  collected,
  achievements,
  score,
  lampsKnocked,
  resScale,
  perf,
  bgmOn,
  bgmVolume,
  sfxOn,
  sfxVolume,
  touchMode,
  fov,
  immersive,
  onClose,
  onInspectCollectible,
  onChangeRes,
  onChangePerf,
  onChangeBgmOn,
  onChangeBgmVolume,
  onChangeSfxOn,
  onChangeSfxVolume,
  onChangeTouch,
  onChangeFov,
  onToggleImmersive,
}: PanelsProps) {
  const visibleEntries = SCENES_META.map((m, idx) => ({ m, idx })).filter(
    ({ m }) => !m.hidden,
  );
  const total = visibleEntries.length;

  return (
    <>
      <div className={`panel${activePanel === 'col' ? ' open' : ''}`} id="panel-col">
        <h3>
          <span>
            旧物拾遗 ({collected.size}/{total})
          </span>
          <button type="button" className="btn" onClick={onClose}>
            关闭
          </button>
        </h3>
        <div className="col-list" id="col-list">
          {visibleEntries.map(({ m }, order) => {
            const got = collected.has(m.id);
            return (
              <button
                key={m.id}
                type="button"
                className={`col-item ${got ? 'got' : 'miss'}`}
                disabled={!got}
                onClick={() => {
                  if (got) {
                    onInspectCollectible(m.item, `${m.desc}\n\n发现地：${m.name}`);
                  }
                }}
              >
                <span>
                  {String(order + 1).padStart(2, '0')} · {got ? m.item : '未寻得'}
                </span>
                <span>{got ? m.name : '?'}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className={`panel${activePanel === 'ach' ? ' open' : ''}`} id="panel-ach">
        <h3>
          <span>
            城市成就 ({achievements.size}/{ACHIEVEMENTS.length})
          </span>
          <button type="button" className="btn" onClick={onClose}>
            关闭
          </button>
        </h3>
        <div className="ach-summary">
          <div>
            <span className="ach-sum-lbl">当前总积分</span>
            <strong className="ach-sum-val">{score}</strong>
          </div>
          <div>
            <span className="ach-sum-lbl">撞倒路灯</span>
            <strong className="ach-sum-val">{lampsKnocked} 盏</strong>
          </div>
        </div>
        <div className="ach-list" id="ach-list">
          {ACHIEVEMENTS.map((a) => {
            const unlocked = achievements.has(a.id);
            return (
              <div key={a.id} className={`ach-item ${unlocked ? 'got' : 'lock'}`}>
                <div className="ach-item-head">
                  <span className="ach-item-title">{a.title}</span>
                  <span className="ach-item-pts">
                    {unlocked ? `已完成 +${a.points}` : `+${a.points}`}
                  </span>
                </div>
                <div className="ach-item-desc">{a.desc}</div>
              </div>
            );
          })}
        </div>
      </div>

      <div className={`panel${activePanel === 'set' ? ' open' : ''}`} id="panel-set">
        <h3>
          <span>画面、声音与操作</span>
          <button type="button" className="btn" onClick={onClose}>
            关闭
          </button>
        </h3>

        <div className="set-row">
          <span>分辨率倍率</span>
          <div className="seg" id="seg-res">
            <button
              type="button"
              className={resScale === 0.75 ? 'on' : ''}
              onClick={() => onChangeRes(0.75)}
            >
              0.75x
            </button>
            <button
              type="button"
              className={resScale === 1 ? 'on' : ''}
              onClick={() => onChangeRes(1)}
            >
              1x
            </button>
            <button
              type="button"
              className={resScale === 1.5 ? 'on' : ''}
              onClick={() => onChangeRes(1.5)}
            >
              1.5x
            </button>
          </div>
        </div>

        <div className="set-row">
          <span>渲染质量</span>
          <div className="seg" id="seg-perf">
            <button
              type="button"
              className={perf === 'high' ? 'on' : ''}
              onClick={() => onChangePerf('high')}
            >
              光影柔和
            </button>
            <button
              type="button"
              className={perf === 'fast' ? 'on' : ''}
              onClick={() => onChangePerf('fast')}
            >
              流畅优先
            </button>
          </div>
        </div>

        <div className="set-row">
          <span>背景音乐 (BGM)</span>
          <div className="vol-ctrl">
            <div className="seg" id="seg-bgm">
              <button
                type="button"
                className={bgmOn ? 'on' : ''}
                onClick={() => onChangeBgmOn(true)}
              >
                开
              </button>
              <button
                type="button"
                className={!bgmOn ? 'on' : ''}
                onClick={() => onChangeBgmOn(false)}
              >
                关
              </button>
            </div>
            <input
              type="range"
              id="rng-bgm"
              className="vol-slider"
              aria-label="背景音乐音量"
              min={0}
              max={100}
              value={Math.round(bgmVolume * 100)}
              onChange={(e) => onChangeBgmVolume(Number(e.target.value) / 100)}
            />
          </div>
        </div>

        <div className="set-row">
          <span>音效与脚步 (SFX)</span>
          <div className="vol-ctrl">
            <div className="seg" id="seg-sfx">
              <button
                type="button"
                className={sfxOn ? 'on' : ''}
                onClick={() => onChangeSfxOn(true)}
              >
                开
              </button>
              <button
                type="button"
                className={!sfxOn ? 'on' : ''}
                onClick={() => onChangeSfxOn(false)}
              >
                关
              </button>
            </div>
            <input
              type="range"
              id="rng-sfx"
              className="vol-slider"
              aria-label="音效音量"
              min={0}
              max={100}
              value={Math.round(sfxVolume * 100)}
              onChange={(e) => onChangeSfxVolume(Number(e.target.value) / 100)}
            />
          </div>
        </div>

        <div className="set-row">
          <span>触屏虚拟摇杆</span>
          <div className="seg" id="seg-touch">
            <button
              type="button"
              className={touchMode === 'auto' ? 'on' : ''}
              onClick={() => onChangeTouch('auto')}
            >
              自动
            </button>
            <button
              type="button"
              className={touchMode === '1' ? 'on' : ''}
              onClick={() => onChangeTouch('1')}
            >
              显示
            </button>
            <button
              type="button"
              className={touchMode === '0' ? 'on' : ''}
              onClick={() => onChangeTouch('0')}
            >
              隐藏
            </button>
          </div>
        </div>

        <div className="set-row">
          <span>视野广角 FOV</span>
          <div className="seg" id="seg-fov">
            <button
              type="button"
              className={fov === 55 ? 'on' : ''}
              onClick={() => onChangeFov(55)}
            >
              55°
            </button>
            <button
              type="button"
              className={fov === 68 ? 'on' : ''}
              onClick={() => onChangeFov(68)}
            >
              68°
            </button>
            <button
              type="button"
              className={fov === 82 ? 'on' : ''}
              onClick={() => onChangeFov(82)}
            >
              82°
            </button>
          </div>
        </div>

        <div className="set-row">
          <span>沉浸模式（隐藏界面）</span>
          <button type="button" className="btn" id="btn-set-imm" onClick={onToggleImmersive}>
            {immersive ? '退出沉浸' : '进入沉浸 [F]'}
          </button>
        </div>
      </div>
    </>
  );
}
