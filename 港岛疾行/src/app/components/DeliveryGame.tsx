import { useState, useEffect } from 'react';
import { Order } from '../types/game';
import { motion } from 'motion/react';
import { soundManager } from '../utils/soundManager';
import mongkokBg from '../assets/11.jpg';
import tstBg from '../assets/12.jpg';
import centralBg from '../assets/13.jpg';
import causewayBg from '../assets/14.jpg';

type DeliveryGameProps = {
  order: Order;
  playerSpeed: number;
  onComplete: (tip: number) => void;
  landmarkId?: string;
};

const DESTINATIONS = [
  { name: '旺角', icon: '🏮', x: 20, y: 30 },
  { name: '尖沙咀', icon: '🗼', x: 35, y: 15 },
  { name: '中环', icon: '🎡', x: 50, y: 50 },
  { name: '铜锣湾', icon: '🛍️', x: 75, y: 35 },
];

export function DeliveryGame({ order, playerSpeed, onComplete, landmarkId = 'mongkok' }: DeliveryGameProps) {
  const [bikePosition, setBikePosition] = useState({ x: 10, y: 70 });
  const [isDelivering, setIsDelivering] = useState(false);
  const [timeLeft, setTimeLeft] = useState(5);
  const [showBonus, setShowBonus] = useState(false);
  const [tipAmount, setTipAmount] = useState(0);

  const destination = DESTINATIONS.find(d => d.name === order.destination) || DESTINATIONS[0];
  
  const getBackgroundImage = () => {
    switch (order.destination) {
      case '旺角': return mongkokBg;
      case '尖沙咀': return tstBg;
      case '中环': return centralBg;
      case '铜锣湾': return causewayBg;
      default: return mongkokBg;
    }
  };

  const getTipMultiplier = (id: string): number => {
    switch (id) {
      case 'mongkok': return 1;
      case 'tst': return 1.5;
      case 'central': return 2;
      case 'causeway': return 3;
      default: return 1;
    }
  };

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          handleDeliver();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleDeliver = () => {
    if (isDelivering) return;
    
    setIsDelivering(true);
    soundManager.click();

    let baseTip = 0;
    if (timeLeft >= 5) baseTip = 100;
    else if (timeLeft >= 4) baseTip = 80;
    else if (timeLeft >= 3) baseTip = 60;
    else if (timeLeft >= 2) baseTip = 40;
    else if (timeLeft >= 1) baseTip = 20;
    else baseTip = 10;
    
    const multiplier = getTipMultiplier(landmarkId);
    const tip = Math.floor(baseTip * multiplier);
    
    setTipAmount(tip);
    setBikePosition({ x: destination.x, y: destination.y });

    setTimeout(() => {
      soundManager.ding();
      setShowBonus(true);
      setTimeout(() => {
        onComplete(tip);
      }, 1500);
    }, 1000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="w-full max-w-2xl bg-white/90 backdrop-blur-sm rounded-2xl shadow-2xl border-4 border-blue-300/50 overflow-hidden"
      >
        <div className="p-6">
          <h2 className="text-3xl font-bold text-blue-900 mb-4 text-center">配送中 🚴</h2>

          <div 
            className="relative rounded-xl p-8 mb-6 h-64 overflow-hidden"
            style={{
              backgroundImage: `url(${getBackgroundImage()})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
            }}
          >
            <div className="absolute inset-0 bg-black/30 rounded-xl" />
            <div className="relative z-10 h-full">
              {DESTINATIONS.map((dest) => (
                <motion.button
                  key={dest.name}
                  onClick={handleDeliver}
                  disabled={isDelivering}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 transition-all duration-300 ${
                    dest.name === destination.name
                      ? 'text-6xl animate-bounce'
                      : 'text-4xl opacity-60'
                  } ${isDelivering ? 'cursor-not-allowed' : 'cursor-pointer hover:scale-110'}`}
                  style={{ left: `${dest.x}%`, top: `${dest.y}%` }}
                  whileHover={!isDelivering ? { scale: 1.2 } : {}}
                >
                  <div className="relative">
                    {dest.icon}
                    {dest.name === destination.name && !isDelivering && (
                      <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 bg-red-500 text-white text-xs px-2 py-1 rounded whitespace-nowrap">
                        点击配送!
                      </div>
                    )}
                  </div>
                </motion.button>
              ))}

              <motion.div
                className="absolute text-5xl -translate-x-1/2 -translate-y-1/2"
                initial={{ left: `${bikePosition.x}%`, top: `${bikePosition.y}%` }}
                animate={{ 
                  left: isDelivering ? `${destination.x}%` : `${bikePosition.x}%`,
                  top: isDelivering ? `${destination.y}%` : `${bikePosition.y}%`
                }}
                transition={{ duration: 1, ease: 'easeInOut' }}
              >
                🚴
              </motion.div>

              {showBonus && (
                <motion.div
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="absolute inset-0 flex items-center justify-center"
                >
                  <div className="bg-yellow-400 text-yellow-900 px-8 py-6 rounded-2xl shadow-2xl text-center">
                    <div className="text-5xl mb-2">✅</div>
                    <div className="text-2xl font-bold">配送完成!</div>
                    <div className="text-xl mt-2">获得小费 +{tipAmount} 💰</div>
                  </div>
                </motion.div>
              )}
            </div>
          </div>

          <div className="bg-white/70 rounded-xl p-4 mb-4">
            <div className="flex justify-between items-center mb-2">
              <div className="text-lg font-bold text-blue-900">订单 #{order.id.slice(-6)}</div>
              <div className="text-orange-600 font-bold">{order.reward} 💰</div>
            </div>
            <div className="flex gap-2 items-center flex-wrap">
              <span className="text-blue-700">美食:</span>
              {order.foods.map((food, index) => (
                <span key={index} className="text-2xl">{food}</span>
              ))}
            </div>
            <div className="mt-2 text-blue-700">送到: <span className="font-bold">{order.destination}</span></div>
          </div>

          {!isDelivering && (
            <div className="text-center">
              <div className="text-lg text-blue-700 mb-2">快速配送获得更多小费!</div>
              <div className="text-4xl font-bold text-red-600">{timeLeft} 秒</div>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}