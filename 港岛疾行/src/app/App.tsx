import { useState } from 'react';
import { GameState, PlayerData, LandmarkData, TITLES } from './types/game';
import { TitleScreen } from './components/TitleScreen';
import { LandmarkMap } from './components/LandmarkMap';
import { GameScreen } from './components/GameScreen';
import { UpgradePanel } from './components/UpgradePanel';
import { VictoryScreen } from './components/VictoryScreen';
import { GameOverScreen } from './components/GameOverScreen';
import { StoryDialog, DialogType } from './components/StoryDialog';
import { soundManager } from './utils/soundManager';

export default function App() {
  const [gameState, setGameState] = useState<GameState>('title');
  const [player, setPlayer] = useState<PlayerData>({
    level: 1,
    exp: 0,
    expToNextLevel: 100,
    coins: 200,
    title: TITLES[0],
    bikeLevel: 1,
    boxLevel: 1,
    hintCards: 2,
    shuffleCards: 1,
  });

  const [landmarks, setLandmarks] = useState<LandmarkData[]>([
    {
      id: 'mongkok',
      name: '旺角',
      icon: '🏮',
      unlocked: true,
      highScore: 0,
      stars: 0,
      targetScore: 500,
      maxMoves: 30,
      difficulty: 1,
    },
    {
      id: 'tst',
      name: '尖沙咀',
      icon: '🗼',
      unlocked: false,
      highScore: 0,
      stars: 0,
      targetScore: 800,
      maxMoves: 30,
      unlockCondition: '完成旺角解锁',
      difficulty: 2,
    },
    {
      id: 'central',
      name: '中环',
      icon: '🎡',
      unlocked: false,
      highScore: 0,
      stars: 0,
      targetScore: 1200,
      maxMoves: 30,
      unlockCondition: '完成尖沙咀并购买天星小轮',
      difficulty: 3,
    },
    {
      id: 'causeway',
      name: '铜锣湾',
      icon: '🛍️',
      unlocked: false,
      highScore: 0,
      stars: 0,
      targetScore: 2000,
      maxMoves: 25,
      timeLimit: 150,
      unlockCondition: '完成中环解锁',
      difficulty: 4,
    },
  ]);

  const [selectedLandmark, setSelectedLandmark] = useState<LandmarkData | null>(null);
  const [currentDialog, setCurrentDialog] = useState<DialogType | null>(null);
  const [currentPosition, setCurrentPosition] = useState<string | null>(null);
  const [ferryUnlocked, setFerryUnlocked] = useState(false);
  const [hasSeenIntro, setHasSeenIntro] = useState(false);
  const [pendingLandmark, setPendingLandmark] = useState<LandmarkData | null>(null);

  // 开始游戏
  const handleStart = () => {
    setGameState('menu');
    if (!hasSeenIntro) {
      setCurrentDialog('intro');
      setHasSeenIntro(true);
    }
  };

  // 选择地标
  const handleSelectLandmark = (landmark: LandmarkData) => {
    if (!landmark.unlocked) {
      soundManager.error();
      return;
    }

    // 检查是否需要船票
    if (['central', 'causeway'].includes(landmark.id) && !ferryUnlocked) {
      setCurrentDialog('ferry-needed');
      return;
    }

    setSelectedLandmark(landmark);
    
    // 第一次玩旺角显示教程
    if (landmark.id === 'mongkok' && landmark.highScore === 0) {
      setCurrentDialog('first-level');
      setPendingLandmark(landmark);
      return;
    }
    
    // 第一次玩尖沙咀显示叮叮车介绍
    if (landmark.id === 'tst' && landmark.highScore === 0) {
      setCurrentDialog('dingding-intro');
      setPendingLandmark(landmark);
      return;
    }
    
    // 第一次玩中环显示难度升级提示
    if (landmark.id === 'central' && landmark.highScore === 0) {
      setCurrentDialog('difficulty-upgrade');
      setPendingLandmark(landmark);
      return;
    }
    
    // 第一次玩铜锣湾显示倒计时警告
    if (landmark.id === 'causeway' && landmark.highScore === 0) {
      setCurrentDialog('causeway-warning');
      setPendingLandmark(landmark);
      return;
    }
    
    setGameState('playing');
  };

  // 购买天星小轮
  const handlePurchaseFerry = () => {
    const ferryCost = 200;
    if (player.coins >= ferryCost) {
      const newPlayer = { ...player, coins: player.coins - ferryCost };
      setPlayer(newPlayer);
      setFerryUnlocked(true);
      
      const newLandmarks = [...landmarks];
      const centralIndex = newLandmarks.findIndex(l => l.id === 'central');
      if (centralIndex !== -1 && !newLandmarks[centralIndex].unlocked) {
        newLandmarks[centralIndex].unlocked = true;
        setLandmarks(newLandmarks);
      }
      
      setCurrentDialog('ferry-purchased');
    }
  };

  // 胜利
  const handleVictory = (score: number) => {
    if (!selectedLandmark) return;

    soundManager.victory();

    const newLandmarks = [...landmarks];
    const landmarkIndex = newLandmarks.findIndex(l => l.id === selectedLandmark.id);
    
    if (landmarkIndex !== -1) {
      if (score > newLandmarks[landmarkIndex].highScore) {
        newLandmarks[landmarkIndex].highScore = score;
      }

      const targetScore = newLandmarks[landmarkIndex].targetScore;
      let stars = 0;
      if (score >= targetScore) stars = 1;
      if (score >= targetScore * 1.5) stars = 2;
      if (score >= targetScore * 2) stars = 3;
      newLandmarks[landmarkIndex].stars = Math.max(stars, newLandmarks[landmarkIndex].stars);

      const unlockSequence = ['mongkok', 'tst', 'central', 'causeway'];
      const currentIndex = unlockSequence.indexOf(selectedLandmark.id);
      
      if (currentIndex !== -1 && currentIndex < unlockSequence.length - 1) {
        const nextLandmarkId = unlockSequence[currentIndex + 1];
        const nextIndex = newLandmarks.findIndex(l => l.id === nextLandmarkId);
        
        if (nextIndex !== -1) {
          if (selectedLandmark.id === 'mongkok') {
            newLandmarks[nextIndex].unlocked = true;
            setCurrentPosition('tst');
            setCurrentDialog('bike-unlocked');
          } else if (selectedLandmark.id === 'tst') {
            newLandmarks[nextIndex].unlocked = true;
            setCurrentDialog('ferry-needed');
          } else if (selectedLandmark.id === 'central') {
            newLandmarks[nextIndex].unlocked = true;
            setCurrentPosition('causeway');
            setCurrentDialog('final-challenge');
          }
        }
      }
    }

    setLandmarks(newLandmarks);
    setGameState('victory');
  };

  // 失败
  const handleGameOver = () => {
    setGameState('gameover');
  };

  // 返回主菜单
  const handleBackToMenu = () => {
    setGameState('menu');
    setSelectedLandmark(null);
  };

  // 重试
  const handleRetry = () => {
    if (selectedLandmark) {
      setGameState('playing');
    }
  };

  // 升级
  const handleUpgrade = (type: 'bike' | 'box') => {
    const costs = {
      bike: 100 * player.bikeLevel,
      box: 80 * player.boxLevel,
    };

    const cost = costs[type];

    if (player.coins >= cost) {
      const newPlayer = { ...player };
      newPlayer.coins -= cost;

      if (type === 'bike') {
        newPlayer.bikeLevel += 1;
      } else {
        newPlayer.boxLevel += 1;
      }

      setPlayer(newPlayer);
      soundManager.coin();
    } else {
      soundManager.error();
    }
  };

  return (
    <div className="min-h-screen">
      {/* 标题页 */}
      {gameState === 'title' && (
        <TitleScreen onStart={handleStart} />
      )}

      {/* 主菜单/地图选择 */}
      {gameState === 'menu' && (
        <LandmarkMap
          landmarks={landmarks}
          currentPosition={currentPosition}
          ferryUnlocked={ferryUnlocked}
          onSelectLandmark={handleSelectLandmark}
          onPurchaseFerry={handlePurchaseFerry}
          playerCoins={player.coins}
          isTstCompleted={landmarks.find(l => l.id === 'tst')?.highScore >= 800}
        >
            <div className="text-center mb-8">
              <h1 className="text-5xl font-bold text-white mb-4 drop-shadow-lg">
                🛵 港岛疾行 🛵
              </h1>
              <div className="bg-white/90 rounded-xl p-4 inline-block shadow-lg border-2 border-orange-300">
                <div className="flex items-center gap-6">
                  <div>
                    <span className="text-lg font-bold text-orange-800">
                      {player.title}
                    </span>
                    <span className="text-sm text-gray-600 ml-2">Lv.{player.level}</span>
                  </div>
                  <div className="text-2xl font-bold text-yellow-400">
                    💰 {player.coins}
                  </div>
                </div>
              </div>
            </div>

            
            <div className="mt-8 text-center">
              <button
                onClick={() => setGameState('upgrade')}
                className="bg-gradient-to-r from-purple-500 to-pink-600 text-white px-8 py-3 rounded-xl text-xl font-bold hover:scale-105 transition-transform shadow-lg"
              >
                ⬆️ 升级装备
              </button>
            </div>
        </LandmarkMap>  
      )}

      {/* 游戏界面 */}
      {gameState === 'playing' && selectedLandmark && (
        <GameScreen
          landmark={selectedLandmark}
          player={player}
          onUpdatePlayer={setPlayer}
          onVictory={handleVictory}
          onGameOver={handleGameOver}
          onBack={handleBackToMenu}
        />
      )}

      {/* 升级界面 */}
      {gameState === 'upgrade' && (
        <UpgradePanel
          player={player}
          onUpgrade={handleUpgrade}
          onClose={handleBackToMenu}
        />
      )}

      {/* 胜利界面 */}
      {gameState === 'victory' && selectedLandmark && (
        <VictoryScreen
          landmark={selectedLandmark}
          score={selectedLandmark.highScore}
          onContinue={handleBackToMenu}
          onRetry={handleRetry}
          isLastLevel={selectedLandmark.id === 'causeway'}
          onShowComingSoon={() => setCurrentDialog('coming-soon')}
        />
      )}

      {/* 失败界面 */}
      {gameState === 'gameover' && (
        <GameOverScreen
          onRetry={handleRetry}
          onBack={handleBackToMenu}
        />
      )}

      {/* 剧情对话 */}
      <StoryDialog
        type={currentDialog}
        onClose={() => {
          const dialogType = currentDialog;
          setCurrentDialog(null);
          if (pendingLandmark) {
            setGameState('playing');
            setPendingLandmark(null);
          }
          if (dialogType === 'coming-soon') {
            setGameState('menu');
          }
        }}
      />
    </div>
  );
}