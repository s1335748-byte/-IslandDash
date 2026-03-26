import { motion } from 'motion/react';
import { soundManager } from '../utils/soundManager';
import { LandmarkData } from '../types/game';

type VictoryScreenProps = {
  landmark: LandmarkData;
  score: number;
  onContinue: () => void;
  onRetry: () => void;
  isLastLevel?: boolean;        
  onShowComingSoon?: () => void;   
};

export function VictoryScreen({ 
  landmark, 
  score, 
  onContinue, 
  onRetry,
  isLastLevel = false,
  onShowComingSoon
}: VictoryScreenProps) {
  const stars = score >= landmark.targetScore * 1.5 ? 3 : score >= landmark.targetScore * 1.2 ? 2 : 1;

  const handleContinue = () => {
    soundManager.click();
    if (isLastLevel && onShowComingSoon) {
      onShowComingSoon();
    } else {
      onContinue();
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
      <motion.div
        initial={{ scale: 0.5, opacity: 0, rotate: -10 }}
        animate={{ scale: 1, opacity: 1, rotate: 0 }}
        transition={{ type: 'spring', duration: 0.6 }}
        className="bg-gradient-to-br from-yellow-100 to-orange-100 rounded-3xl p-8 max-w-md w-full shadow-2xl border-4 border-yellow-400"
      >
        {/* 烟花效果 */}
        <div className="text-center mb-6">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: [0, 1.2, 1] }}
            transition={{ duration: 0.5 }}
            className="text-8xl mb-4"
          >
            🎉
          </motion.div>
          
          <motion.h1
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-4xl font-bold text-orange-900 mb-2"
          >
            恭喜通关!
          </motion.h1>
          
          <motion.p
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="text-xl text-orange-700"
          >
            {landmark.name} 配送完成!
          </motion.p>
        </div>

        {/* 星级评价 */}
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.4 }}
          className="flex justify-center gap-2 mb-6"
        >
          {[1, 2, 3].map((star) => (
            <motion.span
              key={star}
              initial={{ rotate: -180, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              transition={{ delay: 0.4 + star * 0.1 }}
              className="text-6xl"
            >
              {star <= stars ? '⭐' : '☆'}
            </motion.span>
          ))}
        </motion.div>

        {/* 分数 */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.7 }}
          className="bg-white/70 rounded-2xl p-6 mb-6"
        >
          <div className="text-center mb-4">
            <div className="text-6xl font-bold text-orange-600 mb-2">
              {score}
            </div>
            <div className="text-lg text-orange-700">最终分数</div>
          </div>

          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="bg-yellow-100 rounded-lg p-3 text-center">
              <div className="text-2xl mb-1">🎯</div>
              <div className="text-orange-700">目标</div>
              <div className="font-bold text-orange-900">{landmark.targetScore}</div>
            </div>
            <div className="bg-green-100 rounded-lg p-3 text-center">
              <div className="text-2xl mb-1">✅</div>
              <div className="text-green-700">完成度</div>
              <div className="font-bold text-green-900">
                {Math.floor((score / landmark.targetScore) * 100)}%
              </div>
            </div>
          </div>
        </motion.div>

        {/* 按钮 */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.9 }}
          className="space-y-3"
        >
          <button
            onClick={handleContinue}
            className="w-full bg-gradient-to-r from-green-500 to-emerald-600 text-white py-4 rounded-xl font-bold text-xl shadow-lg hover:scale-105 transition-transform"
          >
            继续冒险 🚀
          </button>
          
          <button
            onClick={() => {
              soundManager.click();
              onRetry();
            }}
            className="w-full bg-gradient-to-r from-blue-500 to-cyan-600 text-white py-3 rounded-xl font-bold shadow-lg hover:scale-105 transition-transform"
          >
            再来一次 🔄
          </button>
        </motion.div>
      </motion.div>
    </div>
  );
}
