import { PlayerData } from '../types/game';

type PlayerInfoProps = {
  player: PlayerData;
  showUpgradeButton?: boolean;  
  onUpgrade?: () => void;     
};

export function PlayerInfo({ player, showUpgradeButton = false, onUpgrade }: PlayerInfoProps) {
  const expPercentage = (player.exp / player.expToNextLevel) * 100;

  return (
    <div className="bg-gradient-to-br from-blue-900 to-purple-900 rounded-2xl p-4 shadow-lg border-2 border-blue-500 relative">
      {/* 升级按钮 - 只有 showUpgradeButton 为 true 时才显示 */}
      {showUpgradeButton && onUpgrade && (
        <button
          onClick={onUpgrade}
          className="absolute top-3 right-3 bg-gradient-to-r from-blue-500 to-cyan-500 text-white px-4 py-2 rounded-xl text-sm font-bold shadow-lg hover:scale-105 transition-all"
        >
          ⬆️ 升级装备
        </button>
      )}

      <div className="flex items-center gap-3 mb-3">
        <div className="text-4xl">🚴</div>
        <div className="flex-1">
          <div className="font-bold text-white">Lv.{player.level} {player.title}</div>
          <div className="text-sm text-yellow-400">金币: {player.coins} 💰</div>
        </div>
      </div>
      
      {/* 经验条 */}
      <div className="mb-2">
        <div className="flex justify-between text-xs text-white/70 mb-1">
          <span>经验值</span>
          <span>{player.exp}/{player.expToNextLevel}</span>
        </div>
        <div className="h-3 bg-white/20 rounded-full overflow-hidden">
          <div 
            className="h-full bg-gradient-to-r from-yellow-400 to-orange-500 transition-all duration-300"
            style={{ width: `${expPercentage}%` }}
          />
        </div>
      </div>

      {/* 装备信息 */}
      <div className="grid grid-cols-2 gap-2 text-xs">
        <div className="bg-white/10 rounded p-2">
          <div className="text-white/90">🚲 单车 Lv.{player.bikeLevel}</div>
          <div className="text-yellow-400 text-[10px]">速度 +{player.bikeLevel * 5}%</div>
        </div>
        <div className="bg-white/10 rounded p-2">
          <div className="text-white/90">📦 保温箱 Lv.{player.boxLevel}</div>
          <div className="text-yellow-400 text-[10px]">奖励 +{player.boxLevel * 10}%</div>
        </div>
      </div>

      {/* 道具卡 */}
      <div className="grid grid-cols-2 gap-2 text-xs mt-2">
        <div className="bg-white/10 rounded p-2">
          <div className="text-white/90">💡 提示卡</div>
          <div className="text-yellow-400 text-[10px]">x{player.hintCards}</div>
        </div>
        <div className="bg-white/10 rounded p-2">
          <div className="text-white/90">🔄 洗牌卡</div>
          <div className="text-yellow-400 text-[10px]">x{player.shuffleCards}</div>
        </div>
      </div>
    </div>
  );
}