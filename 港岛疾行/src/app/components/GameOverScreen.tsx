import { motion } from 'motion/react';
import { soundManager } from '../utils/soundManager';
import { LandmarkData } from '../types/game';

type GameOverScreenProps = {
  landmark: LandmarkData;
  score: number;
  onRetry: () => void;
  onBack: () => void;
};

export function GameOverScreen({ landmark, score, onRetry, onBack }: GameOverScreenProps) {
  const percentComplete = landmark.targetScore > 0 
    ? Math.floor((score / landmark.targetScore) * 100) 
    : 0;
  const barWidth = landmark.targetScore > 0 
    ? Math.min((score / landmark.targetScore) * 100, 100) 
    : 0;

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-gradient-to-br from-gray-100 to-blue-100 rounded-3xl p-8 max-w-md w-full shadow-2xl border-4 border-gray-400"
      >
        <div className="text-center mb-6">
          <motion.div
            initial={{ rotate: 0 }}
            animate={{ rotate: [0, -10, 10, -10, 0] }}
            transition={{ duration: 0.5 }}
            className="text-8xl mb-4"
          >
            😢
          </motion.div>
          
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            步数用完了!
          </h1>
          
          <p className="text-xl text-gray-700">
            差一点就能完成 {landmark.name} 的配送了
          </p>
        </div>

        <div className="bg-white/70 rounded-2xl p-6 mb-6">
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center">
              <div className="text-4xl font-bold text-blue-600 mb-1">
                {score}
              </div>
              <div className="text-sm text-gray-700">你的分数</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-orange-600 mb-1">
                {landmark.targetScore}
              </div>
              <div className="text-sm text-gray-700">目标分数</div>
            </div>
          </div>

          <div className="mt-4">
            <div className="flex justify-between text-sm text-gray-700 mb-1">
              <span>完成度</span>
              <span>{percentComplete}%</span>
            </div>
            <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-blue-500 to-cyan-500"
                style={{ width: `${barWidth}%` }}
              />
            </div>
          </div>
        </div>

        <div className="bg-yellow-100 rounded-xl p-4 mb-6 border-2 border-yellow-400">
          <div className="text-center">
            <div className="text-2xl mb-2">💡</div>
            <div className="text-sm text-yellow-900">
              试试优先完成订单获得更多分数!
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <button
            onClick={() => {
              soundManager.click();
              onRetry();
            }}
            className="w-full bg-gradient-to-r from-orange-500 to-red-600 text-white py-4 rounded-xl font-bold text-xl shadow-lg hover:scale-105 transition-transform"
          >
            重新挑战 🔥
          </button>
          
          <button
            onClick={() => {
              soundManager.click();
              onBack();
            }}
            className="w-full bg-gray-500 text-white py-3 rounded-xl font-bold shadow-lg hover:scale-105 transition-transform"
          >
            返回主菜单 ←
          </button>
        </div>
      </motion.div>
    </div>
  );
}