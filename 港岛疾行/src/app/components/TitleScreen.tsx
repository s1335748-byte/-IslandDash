import { motion } from 'motion/react';
import { soundManager } from '../utils/soundManager';
import myBg from '../assets/my-bg.jpg';
import titleLogo from '../assets/logo.png';

type TitleScreenProps = {
  onStart: () => void;
};

export function TitleScreen({ onStart }: TitleScreenProps) {
  return (
    <div 
      className="min-h-screen flex items-center justify-center relative overflow-hidden"
      style={{
        backgroundImage: `url(${myBg})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      {/* 内容 */}
      <div className="relative z-10 text-center px-4">
        {/* 游戏标题 */}
        <motion.div
          initial={{ y: -100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.8, type: 'spring' }}
          className="mb-12"
        >
          <img 
            src={titleLogo} 
            alt="港岛疾行"
            className="w-full max-w-2xl mx-auto mb-4"
          />
          <div className="flex justify-center gap-4 text-4xl md:text-5xl">
            <motion.span
              animate={{ y: [0, -12, 0] }}
              transition={{ repeat: Infinity, duration: 1.5, delay: 0 }}
              className="drop-shadow-lg"
            >
              ⛴️
            </motion.span>
            <motion.span
              animate={{ y: [0, -12, 0] }}
              transition={{ repeat: Infinity, duration: 1.5, delay: 0.2 }}
            >
              🚡
            </motion.span>
            <motion.span
              animate={{ y: [0, -12, 0] }}
              transition={{ repeat: Infinity, duration: 1.5, delay: 0.4 }}
            >
              🎡
            </motion.span>
            <motion.span
              animate={{ y: [0, -12, 0] }}
              transition={{ repeat: Infinity, duration: 1.5, delay: 0.6 }}
            >
              ⛰️
            </motion.span>
          </div>
        </motion.div>

        {/* 开始按钮 */}
        <motion.button
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.5, type: 'spring', stiffness: 200 }}
          whileHover={{ 
            scale: 1.05,
            boxShadow: "0 0 25px rgba(59,130,246,0.8)",
            textShadow: "0 0 10px rgba(255,255,255,0.8)"
          }}
          whileTap={{ scale: 0.95 }}
          onClick={() => {
            soundManager.click();
            onStart();
          }}
          className="relative px-16 py-6 rounded-full text-3xl font-bold overflow-hidden group"
          style={{
            background: 'linear-gradient(135deg, #1e3c72 0%, #2a5298 50%, #0f2b4f 100%)',
            boxShadow: '0 8px 32px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.2)',
            color: 'white',
            letterSpacing: '2px',
            border: '1px solid rgba(59,130,246,0.5)'
          }}
        >
          {/* 闪光效果 */}
          <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
          {/* 按钮文字 */}
          <span className="relative z-10 flex items-center gap-2">
            <span>▶</span>
            START
            <span>✨</span>
          </span>
        </motion.button>

        {/* 副标题 */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="mt-8 text-white text-xl md:text-2xl drop-shadow-lg"
        >
          穿梭维港两岸 · 品味港式风情
        </motion.p>
      </div>

      {/* 装饰元素 */}
      <motion.div
        animate={{ 
          rotate: 360,
          scale: [1, 1.1, 1]
        }}
        transition={{ 
          rotate: { duration: 20, repeat: Infinity, ease: 'linear' },
          scale: { duration: 3, repeat: Infinity }
        }}
        className="absolute top-10 right-10 text-6xl opacity-20"
      >
        🏙️
      </motion.div>

      <motion.div
        animate={{ 
          rotate: -360,
          scale: [1, 1.2, 1]
        }}
        transition={{ 
          rotate: { duration: 25, repeat: Infinity, ease: 'linear' },
          scale: { duration: 4, repeat: Infinity }
        }}
        className="absolute bottom-10 left-10 text-6xl opacity-20"
      >
        ⛴️
      </motion.div>
    </div>
  );
}
