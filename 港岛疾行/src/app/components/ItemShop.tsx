import { motion, AnimatePresence } from 'motion/react';
import { PlayerData } from '../types/game';
import { soundManager } from '../utils/soundManager';

type ItemShopProps = {
  player: PlayerData;
  onPurchase: (item: 'hint' | 'shuffle') => void;
  onClose: () => void;
  visible: boolean;
};

const ITEM_PRICES = {
  hint: 30,
  shuffle: 50,
};

export function ItemShop({ player, onPurchase, onClose, visible }: ItemShopProps) {
  if (!visible) return null;

  const canBuyHint = player.coins >= ITEM_PRICES.hint;
  const canBuyShuffle = player.coins >= ITEM_PRICES.shuffle;

  const handlePurchase = (item: 'hint' | 'shuffle') => {
    const price = ITEM_PRICES[item];
    if (player.coins >= price) {
      soundManager.coin();
      onPurchase(item);
    } else {
      soundManager.error();
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          className="bg-gradient-to-br from-blue-100 to-cyan-100 rounded-2xl p-6 max-w-md w-full shadow-2xl border-4 border-blue-300"
        >
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-3xl font-bold text-blue-900">道具商店</h2>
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

          {/* 道具列表 */}
          <div className="space-y-4">
            {/* 提示卡 */}
            <div className="bg-white/70 rounded-xl p-5 border-2 border-blue-200">
              <div className="flex items-center gap-4 mb-3">
                <div className="text-5xl">💡</div>
                <div className="flex-1">
                  <div className="font-bold text-blue-900 text-xl">提示卡</div>
                  <div className="text-sm text-blue-700">
                    高亮显示可消除的位置
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-orange-600">
                    {ITEM_PRICES.hint} 💰
                  </div>
                  <div className="text-sm text-blue-700">
                    拥有: {player.hintCards}张
                  </div>
                </div>
              </div>

              <button
                onClick={() => handlePurchase('hint')}
                disabled={!canBuyHint}
                className={`w-full py-3 rounded-lg font-bold transition-all ${
                  canBuyHint
                    ? 'bg-gradient-to-r from-green-500 to-emerald-600 text-white hover:scale-105 shadow-lg'
                    : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                }`}
              >
                {canBuyHint ? `购买提示卡` : '金币不足'}
              </button>
            </div>

            {/* 洗牌卡 */}
            <div className="bg-white/70 rounded-xl p-5 border-2 border-blue-200">
              <div className="flex items-center gap-4 mb-3">
                <div className="text-5xl">🔄</div>
                <div className="flex-1">
                  <div className="font-bold text-blue-900 text-xl">洗牌卡</div>
                  <div className="text-sm text-blue-700">
                    重新排列所有图标
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-orange-600">
                    {ITEM_PRICES.shuffle} 💰
                  </div>
                  <div className="text-sm text-blue-700">
                    拥有: {player.shuffleCards}张
                  </div>
                </div>
              </div>

              <button
                onClick={() => handlePurchase('shuffle')}
                disabled={!canBuyShuffle}
                className={`w-full py-3 rounded-lg font-bold transition-all ${
                  canBuyShuffle
                    ? 'bg-gradient-to-r from-green-500 to-emerald-600 text-white hover:scale-105 shadow-lg'
                    : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                }`}
              >
                {canBuyShuffle ? `购买洗牌卡` : '金币不足'}
              </button>
            </div>
          </div>

          {/* 提示 */}
          <div className="mt-6 text-center text-sm text-blue-700 bg-blue-50 rounded-lg p-3">
            💡 道具卡可在游戏中使用，帮助你完成更高难度的关卡！
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}