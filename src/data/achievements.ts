import type { AchievementDef, AchievementId } from '../types/game';

export const ACHIEVEMENTS: readonly AchievementDef[] = [
  {
    id: 'city_truck',
    title: '公路启程',
    desc: '在城市街道首次召唤并驾驶重型厢式卡车',
    points: 100,
  },
  {
    id: 'lamp_first',
    title: '路灯清障手',
    desc: '首次高速驾驶卡车撞倒街道路灯',
    points: 50,
  },
  {
    id: 'lamp_5',
    title: '街区横扫',
    desc: '累计撞倒 5 盏城市道路路灯',
    points: 150,
  },
  {
    id: 'lamp_15',
    title: '夜间破坏王',
    desc: '累计撞倒 15 盏城市道路路灯',
    points: 300,
  },
  {
    id: 'lamp_30',
    title: '街头清障传奇',
    desc: '累计撞倒 30 盏城市道路路灯',
    points: 600,
  },
  {
    id: 'cave_explorer',
    title: '地底商街漫游',
    desc: '穿过溶洞隧道抵达地下商业街与大型商场',
    points: 200,
  },
  {
    id: 'collector_5',
    title: '拾遗初成',
    desc: '收集 5 件不同地点的旧物记忆',
    points: 200,
  },
  {
    id: 'collector_all',
    title: '全境巡礼',
    desc: '集齐全部 17 件场景旧物',
    points: 1000,
  },
];

const ACH_MAP = new Map<AchievementId, AchievementDef>(
  ACHIEVEMENTS.map((a) => [a.id, a]),
);

export function getAchievementDef(id: AchievementId): AchievementDef | undefined {
  return ACH_MAP.get(id);
}
