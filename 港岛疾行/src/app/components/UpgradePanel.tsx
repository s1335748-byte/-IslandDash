import { PlayerData } from '../types/game';
import { motion } from 'motion/react';
import { soundManager } from '../utils/soundManager';

type UpgradePanelProps = {
  player: PlayerData;
  onUpgrade: (type: 'bike' | 'box') => void;
  onClose: () => void;
};

const UPGRADE_COST = 50;

export function UpgradePanel({ player, onUpgrade, onClose }: UpgradePanelProps) {
  const canUpgradeBike = player.coins >= UPGRADE_COST;
  const canUpgradeBox = player.coins >= UPGRADE_COST;

  const handleUpgrade = (type: 'bike' | 'box') => {
    if (player.coins >= UPGRADE_COST) {
      soundManager.fanfare();
      onUpgrade(type);
    } else {
      soundManager.error();
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-gradient-to-br from-purple-100 to-pink-100 rounded-2xl p-6 max-w-md w-full shadow-2xl border-4 border-purple-300"
      >
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-3xl font-bold text-purple-900">升级商店</h2>
          <button
            onClick={() => {
              soundManager.click();
              onClose();
            }}
            className="text-3xl hover:scale-110 transition-transform"
          >
            ✕
          </button>
        </div>

        {/* 金币显示 */}
        <div className="bg-yellow-100 rounded-xl p-4 mb-6 text-center border-2 border-yellow-400">
          <div className="text-2xl font-bold text-yellow-900">
            💰 {player.coins} 金币
          </div>
        </div>

        {/* 自行车升级 */}
        <div className="bg-white/70 rounded-xl p-4 mb-4">
          <div className="flex items-center gap-3 mb-3">
            <div className="text-4xl">🚴</div>
            <div className="flex-1">
              <div className="font-bold text-purple-900">自行车</div>
              <div className="text-sm text-purple-700">
                Lv.{player.bikeLevel} → Lv.{player.bikeLevel + 1}
              </div>
            </div>
          </div>

          <div className="mb-3">
            <div className="text-sm text-purple-700 mb-1">
              配送速度: +{player.bikeLevel * 5}% → +{(player.bikeLevel + 1) * 5}%
            </div>
            <div className="h-2 bg-purple-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-purple-500 to-pink-500"
                style={{ width: `${Math.min((player.bikeLevel + 1) * 10, 100)}%` }}
              />
            </div>
          </div>

          <button
            onClick={() => handleUpgrade('bike')}
            disabled={!canUpgradeBike}
            className={`w-full py-3 rounded-lg font-bold transition-all ${
              canUpgradeBike
                ? 'bg-gradient-to-r from-green-500 to-emerald-600 text-white hover:scale-105 shadow-lg'
                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
            }`}
          >
            {canUpgradeBike ? `升级 (${UPGRADE_COST} 💰)` : '金币不足'}
          </button>
        </div>

        {/* 保温箱升级 */}
        <div className="bg-white/70 rounded-xl p-4">
          <div className="flex items-center gap-3 mb-3">
            <div className="text-4xl">📦</div>
            <div className="flex-1">
              <div className="font-bold text-purple-900">保温箱</div>
              <div className="text-sm text-purple-700">
                Lv.{player.boxLevel} → Lv.{player.boxLevel + 1}
              </div>
            </div>
          </div>

          <div className="mb-3">
            <div className="text-sm text-purple-700 mb-1">
              订单奖励: +{player.boxLevel * 10}% → +{(player.boxLevel + 1) * 10}%
            </div>
            <div className="h-2 bg-purple-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-orange-500 to-yellow-500"
                style={{ width: `${Math.min((player.boxLevel + 1) * 10, 100)}%` }}
              />
            </div>
          </div>

          <button
            onClick={() => handleUpgrade('box')}
            disabled={!canUpgradeBox}
            className={`w-full py-3 rounded-lg font-bold transition-all ${
              canUpgradeBox
                ? 'bg-gradient-to-r from-green-500 to-emerald-600 text-white hover:scale-105 shadow-lg'
                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
            }`}
          >
            {canUpgradeBox ? `升级 (${UPGRADE_COST} 💰)` : '金币不足'}
          </button>
        </div>

        {/* 提示 */}
        <div className="mt-4 text-center text-sm text-purple-700">
          💡 升级提升你的配送能力和收入!
        </div>
      </motion.div>
    </div>
  );
}