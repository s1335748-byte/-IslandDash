import { Order } from '../types/game';
import { FOOD_NAMES } from '../types/game';

type OrderDisplayProps = {
  order: Order | null;
  progress: Record<string, number>;
};

export function OrderDisplay({ order, progress }: OrderDisplayProps) {
  if (!order) {
    return (
      <div className="bg-gradient-to-br from-orange-100 to-yellow-100 rounded-xl p-4 shadow-lg border-2 border-orange-300">
        <div className="text-center text-orange-700">
          <div className="text-3xl mb-2">📋</div>
          <div className="text-sm">等待新订单...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-br from-orange-100 to-yellow-100 rounded-xl p-4 shadow-lg border-2 border-orange-300">
      {/* 订单头部 */}
      <div className="flex items-center justify-between mb-3 pb-2 border-b border-orange-200">
        <div className="flex items-center gap-2">
          <div className="text-2xl">📋</div>
          <div className="font-bold text-orange-800 text-sm">
            订单 #{order.id.slice(-6)}
          </div>
        </div>
        <div className="bg-orange-500 text-white px-2 py-1 rounded-full text-xs font-bold">
          {order.reward} 💰
        </div>
      </div>

      {/* 配送目的地 */}
      <div className="flex items-center gap-2 mb-3 text-sm">
        <span className="text-orange-600">📍 送到：</span>
        <span className="font-bold text-orange-800">{order.destination}</span>
      </div>

      {/* 美食列表 */}
      <div className="bg-orange-50/80 rounded-lg p-3 mb-3">
        <div className="text-xs text-orange-500 mb-2">📦 订单内容</div>
        <div className="space-y-2">
          {order.foods.map((food, index) => {
            const count = progress[food] || 0;
            const isComplete = count >= 1;
            
            return (
              <div key={index} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-2xl">{food}</span>
                  <span className={`text-sm ${isComplete ? 'text-green-600 font-medium' : 'text-orange-700'}`}>
                    {FOOD_NAMES[food]}
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  {isComplete ? (
                    <span className="text-green-500 text-sm">✓ 已完成</span>
                  ) : (
                    <span className="text-orange-500 text-sm">
                      进度: {count}/1
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 进度提示 */}
      <div className="text-xs text-orange-500 text-center mt-2">
        💡 消除对应食物即可完成订单
      </div>
    </div>
  );
}