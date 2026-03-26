import { motion } from 'motion/react';
import { LandmarkData } from '../types/game';
import { soundManager } from '../utils/soundManager';
import myBg from '../assets/1.jpg';
import mongkokIcon from '../assets/2.png';
import tstIcon from '../assets/3.png';
import centralIcon from '../assets/4.png';
import causewayIcon from '../assets/5.png';

type LandmarkMapProps = {
  landmarks: LandmarkData[];
  currentPosition: string | null;
  ferryUnlocked: boolean;
  onSelectLandmark: (landmark: LandmarkData) => void;
  onPurchaseFerry: () => void;
  playerCoins: number;
  isTstCompleted: boolean;
  needsTst?: boolean;
  children?: React.ReactNode;
};

const FERRY_COST = 200;

const LANDMARK_POSITIONS: Record<string, { x: number; y: number }> = {
  'mongkok': { x: 25, y: 15 },
  'tst': { x: 65, y: 15 },
  'central': { x: 25, y: 85 },
  'causeway': { x: 65, y: 85 },
};

function LandmarkIcon({ id }: { id: string }) {
  const icons: Record<string, JSX.Element> = {
    'mongkok': (
      <motion.div 
        className="w-full h-full"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        style={{
          backgroundImage: `url(${mongkokIcon})`,
          backgroundSize: 'contain',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
        }}
      />
    ),
    'tst': (
      <motion.div 
        className="w-full h-full"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        style={{
          backgroundImage: `url(${tstIcon})`,
          backgroundSize: 'contain',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
        }}
      />
    ),
    'central': (
      <motion.div 
        className="w-full h-full"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        style={{
          backgroundImage: `url(${centralIcon})`,
          backgroundSize: 'contain',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
        }}
      />
    ),
    'causeway': (
      <motion.div 
        className="w-full h-full"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        style={{
          backgroundImage: `url(${causewayIcon})`,
          backgroundSize: 'contain',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
        }}
      />
    ),
  };

  return icons[id] || <div className="w-full h-full bg-gray-300" />;
}

export function LandmarkMap({
  landmarks,
  currentPosition,
  ferryUnlocked,
  onSelectLandmark,
  onPurchaseFerry,
  playerCoins,
  isTstCompleted,
  children,
}: LandmarkMapProps) {
  const mongkok = landmarks.find(l => l.id === 'mongkok');
  const tst = landmarks.find(l => l.id === 'tst');
  const central = landmarks.find(l => l.id === 'central');
  const causeway = landmarks.find(l => l.id === 'causeway');

  const canBuyFerry = playerCoins >= FERRY_COST;

  return (
    <div 
      className="relative min-h-screen w-full"
      style={{
        backgroundImage: `url(${myBg})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundAttachment: 'fixed',
      }}
    >
      <div className="relative z-10 pt-8 px-4">
        {children}
      </div>
      <div className="relative z-10 max-w-5xl mx-auto py-8 px-4">
        {/* 九龙区域 - 橙色主题 */}
        <div className="mb-8">
          <div className="text-center mb-4">
            <h3 className="text-2xl font-bold text-orange-500 inline-block px-6 py-2 drop-shadow-lg">
              🏮 九龙区域 🏮
            </h3>
          </div>
          <div className="grid grid-cols-2 gap-6 max-w-2xl mx-auto">
            {mongkok && (
              <LandmarkCard
                landmark={mongkok}
                isCurrentPosition={currentPosition === mongkok.id}
                onSelect={onSelectLandmark}
              />
            )}
            {tst && (
              <LandmarkCard
                landmark={tst}
                isCurrentPosition={currentPosition === tst.id}
                onSelect={onSelectLandmark}
              />
            )}
          </div>
        </div>

        {/* 维多利亚港 - 美化版 */}
        <div className="relative my-12">
          {/* 波浪装饰 */}
          <div className="absolute -top-8 left-0 right-0 flex justify-center gap-1 opacity-50">
            {[...Array(12)].map((_, i) => (
              <div key={i} className="w-2 h-2 bg-blue-300 rounded-full animate-pulse" style={{ animationDelay: `${i * 0.1}s` }} />
            ))}
          </div>
          
          <div className="relative overflow-hidden rounded-3xl shadow-2xl">
            {/* 渐变背景 */}
            <div className="h-36 bg-gradient-to-r from-cyan-500 via-blue-500 to-indigo-500 relative">
              {/* 波纹动画 */}
              <motion.div
                animate={{ x: ['-100%', '100%'] }}
                transition={{ duration: 10, repeat: Infinity, ease: 'linear' }}
                className="absolute inset-0 opacity-30"
                style={{
                  background: 'repeating-linear-gradient(90deg, transparent, transparent 40px, rgba(255,255,255,0.4) 40px, rgba(255,255,255,0.4) 80px)',
                }}
              />
              
              {/* 小船装饰 */}
              <motion.div
                animate={{ x: [0, 20, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute left-1/4 top-1/2 text-3xl"
              >
                ⛵
              </motion.div>
              <motion.div
                animate={{ x: [0, -15, 0] }}
                transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
                className="absolute right-1/4 top-1/2 text-3xl"
              >
                🚤
              </motion.div>
              
              {/* 城市剪影 */}
              <div className="absolute bottom-0 left-0 right-0 h-12 bg-gradient-to-t from-black/30 to-transparent" />
              <div className="absolute bottom-2 left-0 right-0 flex justify-center gap-1">
                {[...Array(10)].map((_, i) => (
                  <div key={i} className="w-3 bg-white/30 backdrop-blur-sm rounded-t-lg" style={{ height: `${12 + (i % 5) * 2}px` }} />
                ))}
              </div>
            </div>
            
            {/* 文字内容 */}
            <div className="absolute inset-0 flex items-center justify-center flex-col z-10">
              <motion.div
                animate={{ y: [0, -3, 0] }}
                transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                className="text-4xl mb-1 drop-shadow-lg"
              >
                🌊⛴️🌊
              </motion.div>
              <h3 className="text-2xl font-bold text-white drop-shadow-lg bg-black/30 px-5 py-1 rounded-full backdrop-blur-sm">
                维多利亚港
              </h3>
              <p className="text-xs text-white/80 mt-1 drop-shadow">香港岛 · 九龙 · 维港夜景</p>
            </div>
          </div>
          
          {/* 天星小轮按钮 */}
          <div className="flex justify-center mt-4">
            {!ferryUnlocked ? (
              <motion.button
                onClick={() => {
                  if (!isTstCompleted) {
                    soundManager.error();
                    return;
                  }
                  if (canBuyFerry) {
                    soundManager.coin();
                    onPurchaseFerry();
                  } else {
                    soundManager.error();
                  }
                }}
                disabled={!canBuyFerry || !isTstCompleted}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.98 }}
                className={`px-6 py-2 rounded-xl font-bold text-white transition-all flex items-center gap-2 shadow-lg ${
                  canBuyFerry && isTstCompleted
                    ? 'bg-gradient-to-r from-emerald-500 to-teal-600 hover:shadow-emerald-500/30'
                    : 'bg-gray-400 cursor-not-allowed'
                }`}
              >
                <span className="text-xl">⛴️</span>
                <span>购买天星小轮船票</span>
                <span className="text-yellow-300">{FERRY_COST}💰</span>
                {!isTstCompleted && <span className="text-xs ml-1">（需先完成尖沙咀）</span>}
              </motion.button>
            ) : (
              <motion.div
                animate={{ x: [0, 5, 0] }}
                transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                className="bg-gradient-to-r from-blue-500/40 to-cyan-500/40 backdrop-blur-sm px-5 py-2 rounded-xl text-white font-medium flex items-center gap-2"
              >
                <span className="text-2xl">⛴️</span>
                <span>天星小轮已解锁</span>
                <span className="text-yellow-300">随时过海！</span>
              </motion.div>
            )}
          </div>
        </div>

        {/* 香港岛区域 - 橙色主题 */}
        <div>
          <div className="text-center mb-4">
            <h3 className="text-2xl font-bold text-orange-500 inline-block px-6 py-2 drop-shadow-lg">
              🏙️ 香港岛区域 🏙️
            </h3>
          </div>
          <div className="grid grid-cols-2 gap-6 max-w-2xl mx-auto">
            {central && (
              <LandmarkCard
                landmark={central}
                isCurrentPosition={currentPosition === central.id}
                onSelect={onSelectLandmark}
                requiresFerry={!ferryUnlocked}
                needsTst={!landmarks.find(l => l.id === 'tst')?.highScore}
              />
            )}
            {causeway && (
              <LandmarkCard
                landmark={causeway}
                isCurrentPosition={currentPosition === causeway.id}
                onSelect={onSelectLandmark}
                requiresFerry={!ferryUnlocked}
                needsTst={!landmarks.find(l => l.id === 'central')?.highScore}
              />
            )}
          </div>
        </div>
      </div>

      {/* 骑手位置 */}
      {currentPosition && (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="absolute top-0 left-0 text-5xl pointer-events-none"
          style={{
            left: `${LANDMARK_POSITIONS[currentPosition].x}%`,
            top: `${LANDMARK_POSITIONS[currentPosition].y}%`,
          }}
        >
          🚴
        </motion.div>
      )}
    </div>
  );
}

type LandmarkCardProps = {
  landmark: LandmarkData;
  isCurrentPosition: boolean;
  onSelect: (landmark: LandmarkData) => void;
  requiresFerry?: boolean;
  needsTst?: boolean;
};

function LandmarkCard({
  landmark,
  isCurrentPosition,
  onSelect,
  requiresFerry = false,
  needsTst = false,
}: LandmarkCardProps) {
  const isLocked = !landmark.unlocked;
  const canClick = landmark.unlocked && !requiresFerry && !needsTst; 

  return (
    <motion.button
      onClick={() => {
        if (canClick) {
          soundManager.click();
          onSelect(landmark);
        } else if (!landmark.unlocked) {
          soundManager.error();
        } else if (needsTst) {
          soundManager.error();  
        } else if (requiresFerry) {
          soundManager.error();
        }
      }}
      disabled={!canClick}
      whileHover={canClick ? { scale: 1.05 } : {}}
      whileTap={canClick ? { scale: 0.95 } : {}}
      className={`relative rounded-2xl overflow-hidden transition-all ${
        isCurrentPosition
          ? 'ring-4 ring-yellow-400 shadow-2xl shadow-yellow-400/50'
          : isLocked
          ? 'opacity-50'
          : requiresFerry
          ? 'ring-4 ring-blue-400 opacity-70'
          : 'ring-2 ring-orange-400/50 hover:shadow-xl hover:ring-orange-500'
      }`}
    >
      <div className="h-48 relative">
        <LandmarkIcon id={landmark.id} />
        
        <div className="absolute top-2 right-2 z-20">
          {isLocked && (
            <span className="bg-red-500 text-white px-3 py-1 rounded-full text-sm font-bold">
              🔒 未解锁
            </span>
          )}
          {needsTst && !isLocked && (
            <span className="bg-red-500 text-white px-3 py-1 rounded-full text-sm font-bold">
              🔒 需先完成尖沙咀
            </span>
          )}
          {requiresFerry && !isLocked && !needsTst && (
            <span className="bg-blue-500 text-white px-3 py-1 rounded-full text-sm font-bold">
              🚢 需要船票
            </span>
          )}
          {isCurrentPosition && (
            <span className="bg-yellow-500 text-white px-3 py-1 rounded-full text-sm font-bold">
              📍 当前位置
            </span>
          )}
        </div>

        <div className="absolute bottom-0 left-0 right-0 p-4 text-white z-10">
          <div className="flex items-center justify-between mb-2">
            <div className="text-4xl">{landmark.icon}</div>
            <div className="flex gap-1">
              {[...Array(3)].map((_, i) => (
                <span key={i} className={i < landmark.stars ? 'text-yellow-400' : 'text-gray-400'}>
                  ⭐
                </span>
              ))}
            </div>
          </div>
          <div className="text-sm opacity-90">
            目标: {landmark.targetScore}分 | {landmark.maxMoves}步
            {landmark.timeLimit && (
              <span className="ml-1">| ⏱️ {Math.floor(landmark.timeLimit / 60)}分钟</span>
            )}
          </div>
          {landmark.highScore > 0 && (
            <div className="text-xs opacity-75 mt-1">
              最高分: {landmark.highScore}
            </div>
          )}
        </div>
      </div>

      {isLocked && landmark.unlockCondition && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/50 z-30">
          <div className="bg-white rounded-xl p-4 text-center">
            <div className="text-4xl mb-2">🔒</div>
            <p className="text-sm text-gray-700">{landmark.unlockCondition}</p>
          </div>
        </div>
      )}
    </motion.button>
  );
}