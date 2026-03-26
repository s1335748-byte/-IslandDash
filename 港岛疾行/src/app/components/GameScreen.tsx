import { useState, useEffect, useRef } from 'react';
import { PlayerData, Order, FoodType, FOOD_ITEMS, FOOD_NAMES, LandmarkData, FOOD_DESCRIPTIONS } from '../types/game';
import { Match3Board } from './Match3Board';
import { OrderDisplay } from './OrderDisplay';
import { PlayerInfo } from './PlayerInfo';
import { DeliveryGame } from './DeliveryGame';
import { ItemShop } from './ItemShop';
import { motion, AnimatePresence } from 'motion/react';
import { soundManager } from '../utils/soundManager';

type GameScreenProps = {
  landmark: LandmarkData;
  player: PlayerData;
  onUpdatePlayer: (player: PlayerData) => void;
  onVictory: (score: number) => void;
  onGameOver: () => void;
  onBack: () => void;
};

export function GameScreen({
  landmark,
  player,
  onUpdatePlayer,
  onVictory,
  onGameOver,
  onBack,
}: GameScreenProps) {
  const [score, setScore] = useState(0);
  const [moves, setMoves] = useState(landmark.maxMoves);
  const [timeLeft, setTimeLeft] = useState(landmark.timeLimit || null);
  const [currentOrder, setCurrentOrder] = useState<Order | null>(null);
  const [orderProgress, setOrderProgress] = useState<Record<string, number>>({});
  const [isDelivering, setIsDelivering] = useState(false);
  const [completedOrders, setCompletedOrders] = useState(0);
  const [showNotification, setShowNotification] = useState<string | null>(null);
  const [combo, setCombo] = useState(0);
  const [selectedFood, setSelectedFood] = useState<FoodType | null>(null);
  const [showItemShop, setShowItemShop] = useState(false);
  const hasAwardedBonus = useRef(false);
  const [showNoMovesDialog, setShowNoMovesDialog] = useState(false);
  const [showTimeOutDialog, setShowTimeOutDialog] = useState(false);

  // 倒计时功能
  useEffect(() => {
    if (timeLeft === null || isDelivering) return;

    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev === null || prev <= 0) {
          clearInterval(timer);
          setShowTimeOutDialog(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft, isDelivering]);

  useEffect(() => {
    generateNewOrder();
  }, []);

  const generateNewOrder = () => {
    const destinations = [landmark.name];
    let numFoods = Math.floor(Math.random() * 2) + 2; // 2-3种食物
    
    // 铜锣湾关卡需要更多食物
    if (landmark.id === 'causeway') {
      numFoods = Math.floor(Math.random() * 2) + 3; // 3-4种食物
    }
    
    const foods: FoodType[] = [];
    
    for (let i = 0; i < numFoods; i++) {
      const randomFood = FOOD_ITEMS[Math.floor(Math.random() * FOOD_ITEMS.length)];
      foods.push(randomFood);
    }

    const baseReward = 50 + completedOrders * 10;
    const boxBonus = 1 + (player.boxLevel * 0.1);
    
    const newOrder: Order = {
      id: `${Date.now()}`,
      foods,
      destination: destinations[0],
      reward: Math.floor(baseReward * boxBonus),
    };

    setCurrentOrder(newOrder);
    setOrderProgress({});
  };

  const calculateRemainingMovesBonus = () => {
    if (hasAwardedBonus.current) return 0;
    if (moves > 0 && score >= landmark.targetScore) {
      hasAwardedBonus.current = true; 
      const bonus = moves * 5;
      setScore(prev => {
        const newScore = prev + bonus;
        setShowNotification(`🎉 通关奖励！剩余${moves}步，+${bonus}分`);
        setTimeout(() => setShowNotification(null), 2000);
        return newScore;
      });
      return bonus;
    }
    return 0;
  };

  const handleMatch = (foods: FoodType[]) => {
    const basePoints = foods.length * 10;
    const comboMultiplier = 1 + combo * 0.1;
    const points = Math.floor(basePoints * comboMultiplier);
    setScore(prev => prev + points);
    setCombo(prev => prev + 1);

    if (currentOrder) {
      const newProgress = { ...orderProgress };
      
      foods.forEach(food => {
        if (currentOrder.foods.includes(food)) {
          newProgress[food] = (newProgress[food] || 0) + 1;
        }
      });

      setOrderProgress(newProgress);

      const isComplete = currentOrder.foods.every(
        food => (newProgress[food] || 0) >= 1
      );

      if (isComplete) {
        completeOrder();
      }
    }

    setTimeout(() => setCombo(0), 2000);
  };

  const completeOrder = () => {
    if (!currentOrder) return;

    soundManager.coin();
    
    const orderScore = currentOrder.reward;
    setScore(prev => prev + orderScore);

    setShowNotification(`订单完成! +${orderScore}分 💰`);
    setTimeout(() => setShowNotification(null), 2000);

    setIsDelivering(true);
  };

  const handleDeliveryComplete = (tip: number) => {
    if (!currentOrder) return;

    const totalReward = currentOrder.reward + tip; 
    const exp = Math.floor(totalReward / 5);

    const newPlayer = { ...player };
    newPlayer.coins += totalReward;
    newPlayer.exp += exp;

    if (newPlayer.exp >= newPlayer.expToNextLevel) {
      newPlayer.level += 1;
      newPlayer.exp = 0;
      newPlayer.expToNextLevel = Math.floor(newPlayer.expToNextLevel * 1.5);
      
      if (newPlayer.level <= 2) newPlayer.title = '新手骑手';
      else if (newPlayer.level <= 4) newPlayer.title = '外卖新星';
      else if (newPlayer.level <= 6) newPlayer.title = '车神';
      else newPlayer.title = '五星外卖王';

      soundManager.fanfare();
      setShowNotification(`升级! Lv.${newPlayer.level} ${newPlayer.title}`);
      setTimeout(() => setShowNotification(null), 2000);
    }

    onUpdatePlayer(newPlayer);
    setShowNotification(`配送完成！获得 ${totalReward} 金币 💰`);
    setTimeout(() => setShowNotification(null), 2000);

    setCurrentOrder(null);
    setIsDelivering(false);
    setCompletedOrders(prev => prev + 1);

    setTimeout(() => generateNewOrder(), 500);
  };

  const handleMoveUsed = () => {
    setMoves(prev => prev - 1);
  };

  const handleRetry = () => {
    setScore(0);
    setMoves(landmark.maxMoves);
    setTimeLeft(landmark.timeLimit || null);
    setCompletedOrders(0);
    setCombo(0);
    setOrderProgress({});
    setShowNoMovesDialog(false);
    setShowTimeOutDialog(false);
    generateNewOrder();
  };

  useEffect(() => {
    // 检查胜利条件
    if (score >= landmark.targetScore && !hasAwardedBonus.current) {
      soundManager.victory();
      const bonus = calculateRemainingMovesBonus();
      const finalScore = score + bonus;
      setTimeout(() => onVictory(finalScore), 1000);
      return;
    }
    
    // 步数用完且未通关，显示弹窗
    if (moves <= 0 && score < landmark.targetScore) {
      setShowNoMovesDialog(true);
    }
  }, [score, moves, timeLeft]);

  const handleFoodClick = (food: FoodType) => {
    setSelectedFood(food);
  };

  const handlePurchaseItem = (item: 'hint' | 'shuffle') => {
    const prices = { hint: 30, shuffle: 50 };
    const price = prices[item];

    if (player.coins >= price) {
      const newPlayer = { ...player };
      newPlayer.coins -= price;
      
      if (item === 'hint') {
        newPlayer.hintCards += 1;
      } else {
        newPlayer.shuffleCards += 1;
      }
      
      onUpdatePlayer(newPlayer);
      setShowNotification(`购买成功! +1 ${item === 'hint' ? '提示卡' : '洗牌卡'}`);
      setTimeout(() => setShowNotification(null), 2000);
    }
  };

  const handleUseHint = () => {
    if (player.hintCards > 0) {
      const newPlayer = { ...player };
      newPlayer.hintCards -= 1;
      onUpdatePlayer(newPlayer);
    }
  };

  const handleUseShuffle = () => {
    if (player.shuffleCards > 0) {
      const newPlayer = { ...player };
      newPlayer.shuffleCards -= 1;
      onUpdatePlayer(newPlayer);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-orange-50 to-yellow-50">
      {/* 顶部信息栏 */}
      <div className="w-full bg-white/90 shadow-lg border-b-2 border-orange-300">
        <div className="max-w-7xl mx-auto px-4 py-3">
          <div className="flex flex-wrap justify-between items-center gap-4">
            <button
              onClick={() => {
                soundManager.click();
                onBack();
              }}
              className="bg-gray-500 text-white px-4 py-2 rounded-lg font-bold hover:bg-gray-600 transition-colors"
            >
              ← 返回
            </button>

            <div className="flex items-center gap-2">
              <span className="text-2xl">{landmark.icon}</span>
              <span className="font-bold text-orange-900 text-xl">{landmark.name}</span>
            </div>

            <div className="flex gap-6 text-lg">
              <div className="font-bold text-blue-600">
                分数: {score} / {landmark.targetScore}
              </div>
              <div className={`font-bold ${moves <= 5 ? 'text-red-600' : 'text-green-600'}`}>
                步数: {moves}
              </div>
              {timeLeft !== null && (
                <div className={`font-bold ${timeLeft <= 30 ? 'text-red-600 animate-pulse' : 'text-orange-600'}`}>
                  ⏱️ {Math.floor(timeLeft / 60)}:{String(timeLeft % 60).padStart(2, '0')}
                </div>
              )}
              <div className="font-bold text-purple-600">
                订单: {completedOrders}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Combo提示 */}
      {combo > 1 && (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="text-center pt-2"
        >
          <span className="bg-gradient-to-r from-yellow-400 to-orange-500 text-white px-4 py-2 rounded-full font-bold shadow-lg">
            🔥 Combo x{combo}!
          </span>
        </motion.div>
      )}

      {/* 主游戏区域 */}
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-[300px_1fr_300px] gap-4">
          {/* 左侧 - 玩家信息 */}
          <div className="space-y-4">
            <div className="bg-white/90 rounded-lg p-4 shadow-lg border-2 border-orange-300 space-y-2">
              <div className="text-center mb-2 font-bold text-orange-900">
                道具卡
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs mb-2">
                <div className="bg-yellow-100 rounded p-2 text-center">
                  <div className="text-2xl mb-1">💡</div>
                  <div className="text-yellow-900">提示卡: {player.hintCards}</div>
                </div>
                <div className="bg-blue-100 rounded p-2 text-center">
                  <div className="text-2xl mb-1">🔄</div>
                  <div className="text-blue-900">洗牌卡: {player.shuffleCards}</div>
                </div>
              </div>
              <button
                onClick={() => {
                  soundManager.click();
                  setShowItemShop(true);
                }}
                className="w-full bg-gradient-to-r from-green-500 to-emerald-600 text-white px-4 py-3 rounded-lg font-bold hover:scale-105 transition-transform shadow-lg"
              >
                🛒 购买道具
              </button>
            </div>
          </div>

          {/* 中间 - 游戏棋盘 */}
          <div className="flex justify-center items-start">
            <Match3Board
              onMatch={handleMatch}
              onMoveUsed={handleMoveUsed}
              onFoodClick={handleFoodClick}
              disabled={moves <= 0 || isDelivering}
              difficulty={landmark.difficulty}
              hintAvailable={player.hintCards > 0}
              shuffleAvailable={player.shuffleCards > 0}
              onUseHint={handleUseHint}
              onUseShuffle={handleUseShuffle}
            />
          </div>

          {/* 右侧 - 订单信息和美食介绍 */}
          <div className="space-y-4">
            <OrderDisplay order={currentOrder} progress={orderProgress} />
            
            <AnimatePresence>
              {selectedFood && (
                <motion.div
                  initial={{ x: 100, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  exit={{ x: 100, opacity: 0 }}
                  className="bg-gradient-to-br from-orange-50 to-yellow-50 rounded-2xl p-5 shadow-xl border-4 border-orange-300"
                >
                  <button
                    onClick={() => {
                      soundManager.click();
                      setSelectedFood(null);
                    }}
                    className="float-right text-2xl hover:scale-110 transition-transform text-orange-600"
                  >
                    ✕
                  </button>
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring', duration: 0.5 }}
                    className="text-6xl text-center mb-3"
                  >
                    {selectedFood}
                  </motion.div>
                  <h3 className="text-2xl font-bold text-orange-900 text-center mb-3">
                    {FOOD_NAMES[selectedFood]}
                  </h3>
                  <div className="bg-white/70 rounded-xl p-4 border-2 border-orange-200">
                    <p className="text-orange-800 leading-relaxed text-sm">
                      {FOOD_DESCRIPTIONS[selectedFood]}
                    </p>
                  </div>
                  <div className="flex justify-center gap-2 mt-3 text-xl opacity-50">
                    <span>🏮</span>
                    <span>🇭🇰</span>
                    <span>🏮</span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* 配送小游戏 */}
      <AnimatePresence>
        {isDelivering && currentOrder && (
          <DeliveryGame
            order={{ ...currentOrder, tipBonus: 0 }}
            playerSpeed={1 + player.bikeLevel * 0.05}
            onComplete={handleDeliveryComplete}
            landmarkId={landmark.id}
          />
        )}
      </AnimatePresence>

      {/* 奖励通知 */}
      <AnimatePresence>
        {showNotification && (
          <motion.div
            initial={{ y: -100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -100, opacity: 0 }}
            className="fixed top-4 left-1/2 -translate-x-1/2 z-50"
          >
            <div className="bg-yellow-400 text-yellow-900 px-8 py-4 rounded-2xl shadow-2xl font-bold text-xl">
              {showNotification}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 🆕 步数用完弹窗 */}
      <AnimatePresence>
        {showNoMovesDialog && (
          <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.5, opacity: 0 }}
              className="bg-gradient-to-br from-blue-100 to-purple-100 rounded-3xl p-8 max-w-md w-full shadow-2xl border-4 border-blue-400 text-center"
            >
              <div className="text-7xl mb-4">😫</div>
              <h2 className="text-3xl font-bold text-blue-700 mb-2">步数用完了！</h2>
              <p className="text-gray-700 mb-6">很遗憾，步数不够了...再试一次吧！</p>
              
              <div className="space-y-3">
                <button
                  onClick={() => {
                    soundManager.click();
                    handleRetry();
                  }}
                  className="w-full bg-gradient-to-r from-green-500 to-emerald-600 text-white py-3 rounded-xl font-bold text-lg hover:scale-105 transition-transform"
                >
                  再试一次 🔄
                </button>
                
                <button
                  onClick={() => {
                    soundManager.click();
                    setShowNoMovesDialog(false);
                    onBack();
                  }}
                  className="w-full bg-gradient-to-r from-blue-500 to-cyan-600 text-white py-3 rounded-xl font-bold text-lg hover:scale-105 transition-transform"
                >
                  返回主页面 🏠
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 倒计时结束弹窗 */}
      <AnimatePresence>
        {showTimeOutDialog && (
          <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.5, opacity: 0 }}
              className="bg-gradient-to-br from-red-100 to-orange-100 rounded-3xl p-8 max-w-md w-full shadow-2xl border-4 border-red-400 text-center"
            >
              <div className="text-7xl mb-4">⏰</div>
              <h2 className="text-3xl font-bold text-red-700 mb-2">时间到了！</h2>
              <p className="text-gray-700 mb-6">很遗憾，配送超时了...再试一次吧！</p>
              
              <div className="space-y-3">
                <button
                  onClick={() => {
                    soundManager.click();
                    handleRetry();
                  }}
                  className="w-full bg-gradient-to-r from-green-500 to-emerald-600 text-white py-3 rounded-xl font-bold text-lg hover:scale-105 transition-transform"
                >
                  再试一次 🔄
                </button>
                
                <button
                  onClick={() => {
                    soundManager.click();
                    setShowTimeOutDialog(false);
                    onBack();
                  }}
                  className="w-full bg-gradient-to-r from-blue-500 to-cyan-600 text-white py-3 rounded-xl font-bold text-lg hover:scale-105 transition-transform"
                >
                  返回主页面 🏠
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 商店 */}
      <ItemShop
        visible={showItemShop}
        onClose={() => setShowItemShop(false)}
        onPurchase={handlePurchaseItem}
        player={player}
      />
    </div>
  );
}