import { motion, AnimatePresence } from 'motion/react';
import { soundManager } from '../utils/soundManager';

export type DialogType = 
  | 'intro'
  | 'first-level'
  | 'bike-unlocked'
  | 'ferry-needed'
  | 'ferry-purchased'
  | 'final-challenge'
  | 'coming-soon'
  | 'dingding-intro'
  | 'difficulty-upgrade'
  | 'causeway-warning';  

type StoryDialogProps = {
  type: DialogType | null;
  onClose: () => void;
};

const DIALOG_CONTENT: Record<DialogType, {
  character: string;
  message: string;
  buttonText: string;
}> = {
  'intro': {
    character: '🧑‍💼',
    message: '你好！我系阿杰，新嚟香港嘅打工仔。今日第一日送外卖，希望靠双手搵到生活！旺角够热闹，就从呢度开始啦！',
    buttonText: '开始工作！',
  },
  'first-level': {
    character: '👨‍🏫',
    message: '欢迎来到旺角！这里是香港最繁华的地区之一。虽然你现在还是骑手，但还没有骑行工具。完成这一关，你就能获得自行车啦！',
    buttonText: '开始闯关',
  },
  'bike-unlocked': {
    character: '🎉',
    message: '太棒了！你获得了自行车🚲！现在可以更快地送外卖了。前往尖沙咀继续你的外卖之旅吧！',
    buttonText: '前往尖沙咀',
  },
  'dingding-intro': {
    character: '🚋',
    message: '注意！尖沙咀出现了叮叮车🚋！\n\n当消除叮叮车旁边的食物时，会触发双倍分数效果！\n\n赶紧来试试吧！',
    buttonText: '开始挑战！',
  },
  'ferry-needed': {
    character: '📱',
    message: '叮咚！收到一份来自中环的订单！但是中环在维多利亚港的对岸...我该怎么过去呢？',
    buttonText: '查看解决方案',
  },
  'ferry-purchased': {
    character: '⛴️',
    message: '太好了！你购买了天星小轮的船票！现在可以坐船横渡维港，前往中环接单啦！',
    buttonText: '出发！',
  },
  'difficulty-upgrade': {
    character: '⚠️',
    message: '中环关卡难度升级！\n\n路上会出现路障🚧，需要消除旁边的食物才能打破路障！\n\n小心应对，加油外卖骑手！',
    buttonText: '开始挑战！',
  },
  'final-challenge': {
    character: '🏆',
    message: '中环完成了！最后一站是铜锣湾，这是最繁忙的商业区。准备好迎接最终挑战了吗？',
    buttonText: '挑战铜锣湾！',
  },
  'causeway-warning': {
    character: '⚠️',
    message: '注意！铜锣湾是最后一关，难度再次升级！\n\n⏰ 关卡将会有倒计时限制！\n\n需要在限定时间内完成订单，否则会失败！\n\n加油，外卖骑手！',
    buttonText: '开始挑战！',
  },
  'coming-soon': {
    character: '🏆',
    message: '恭喜你完成了所有关卡！更多精彩关卡正在开发中，敬请期待！',
    buttonText: '返回主菜单',
  },
};

export function StoryDialog({ type, onClose }: StoryDialogProps) {
  if (!type) return null;

  const content = DIALOG_CONTENT[type];

  return (
    <AnimatePresence>
      <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
        <motion.div
          initial={{ scale: 0.5, opacity: 0, y: 100 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.5, opacity: 0, y: 100 }}
          transition={{ type: 'spring', damping: 20 }}
          className="bg-gradient-to-br from-white to-orange-50 rounded-3xl p-8 max-w-lg w-full shadow-2xl border-4 border-orange-400"
        >
          {/* 角色头像 */}
          <motion.div
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: 'spring', delay: 0.2 }}
            className="text-8xl text-center mb-6"
          >
            {content.character}
          </motion.div>

          {/* 对话文本 */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="bg-white/80 rounded-2xl p-6 mb-6 border-2 border-orange-200"
          >
            <p className="text-lg md:text-xl text-gray-800 leading-relaxed">
              {content.message}
            </p>
          </motion.div>

          {/* 按钮 */}
          <motion.button
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.4 }}
            whileHover={{ 
              scale: 1.02,
              boxShadow: "0 0 20px rgba(59,130,246,0.6)"
            }}
            whileTap={{ scale: 0.98 }}
            onClick={() => {
              soundManager.click();
              onClose();
            }}
            className="relative w-full py-4 rounded-xl text-xl font-bold overflow-hidden group"
            style={{
              background: 'linear-gradient(135deg, #1e3c72 0%, #2a5298 50%, #0f2b4f 100%)',
              boxShadow: '0 4px 15px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.2)',
              color: 'white',
              border: '1px solid rgba(59,130,246,0.5)'
            }}
          >
            {/* 闪光效果 */}
            <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
            <span className="relative z-10 flex items-center justify-center gap-2">
              {content.buttonText}
            </span>
          </motion.button>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
