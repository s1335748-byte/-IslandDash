// 游戏类型定义

export type FoodType = '🥣' | '🍚' | '🧋' | '🥧' | '🍜' | '🥟' | '🍖' | '🍢';

export type CellType = {
  type: FoodType | '🚧' | '🚋' | null;
  id: string;
  isMatched?: boolean;
  isSelected?: boolean;
  obstacleHealth?: number; 
  isSpecial?: boolean; 
};

export type Order = {
  id: string;
  foods: FoodType[];
  destination: string;
  reward: number;
  tipBonus?: number;
};

export type PlayerData = {
  level: number;
  exp: number;
  expToNextLevel: number;
  coins: number;
  title: string;
  bikeLevel: number;
  boxLevel: number;
  hintCards: number; 
  shuffleCards: number; 
};

export type LandmarkData = {
  id: string;
  name: string;
  icon: string;
  unlocked: boolean;
  highScore: number;
  stars: number;
  targetScore: number;
  maxMoves: number;
  unlockCondition?: string;
  difficulty: number; // 难度等级：1-简单，2-中等，3-困难
  timeLimit?: number; 
};

export type GameMode = 'classic' | 'timed' | 'endless';

export type GameState = 'title' | 'menu' | 'playing' | 'delivery' | 'upgrade' | 'paused' | 'victory' | 'gameover';

export const FOOD_ITEMS: FoodType[] = ['🥣', '🍚', '🧋', '🥧', '🍜', '🥟', '🍖', '🍢'];

export const FOOD_NAMES: Record<FoodType, string> = {
  '🥣': '碗仔翅',
  '🍚': '煲仔饭',
  '🧋': '丝袜奶茶',
  '🥧': '菠萝包',
  '🍜': '云吞面',
  '🥟': '虾饺',
  '🍖': '牛杂',
  '🍢': '鱼蛋',
};

export const FOOD_DESCRIPTIONS: Record<FoodType, string> = {
  '🥣': '碗仔翅，香港街头小吃的怀旧味道。本是平民版鱼翅羹，以粉丝代替鱼翅，加入木耳丝、冬菇丝、鸡肉丝，汤头用猪骨熬制。吃时点上几滴胡椒粉和浙醋，浓稠鲜香，是七八十年代港人的集体回忆。',
  '🍚': '煲仔饭，香港人冬日最暖心的主食。瓦煲在炭火上烧得滚烫，米粒吸饱腊味油脂，粒粒分明。最诱人的是锅底那层金黄饭焦，淋上特制酱油，滋滋作响，香气扑鼻。',
  '🧋': '丝袜奶茶，香港茶餐厅的灵魂。师傅将多种茶叶拼配，用棉纱网反复拉茶，茶味浓郁醇厚。撞入淡奶的瞬间，茶香奶香交融，入口丝滑。一杯奶茶，一份报纸，就是港式下午茶的标准配置。',
  '🥧': '菠萝包，港式面包的经典代表。金黄酥脆的菠萝皮在烘烤时自然龟裂，形似菠萝而得名。最正宗的吃法是"菠萝油"——新鲜出炉的菠萝包夹入冰镇厚切牛油，冷热交替、甜咸交融，是茶餐厅的镇店之宝。',
  '🍜': '云吞面，港人又称"细蓉"。碗中卧着金黄竹升面，几颗饱满鲜虾云吞，汤头用大地鱼、虾籽、猪骨熬煮数小时，清澈却鲜美无比。一口汤、一口面、一口云吞，是香港人最熟悉的慰藉。',
  '🥟': '虾饺，饮茶必点"四大天王"之首。澄面皮擀得极薄，透出内馅粉嫩虾仁。师傅巧手捏出十余道褶，形如弯月。一口咬下，虾肉爽脆弹牙，汁水丰盈，是粤式点心的极致体现。',
  '🍖': '牛杂，深水埗、旺角街头的流动风景。牛肚、牛肺、牛筋、牛膀在卤水中慢炖数小时，吸满香料精华。配上白萝卜，再淋上秘制辣椒酱，软烂入味、咸香微辣，是香港最接地气的街头美味。',
  '🍢': '鱼蛋，香港街头小吃的王者。以新鲜鱼肉打成鱼浆，手工挤成丸子，入口弹牙爽口。分咖喱鱼蛋和原味鱼蛋两种，街边小摊的咖喱汁是各家秘方。一串鱼蛋边走边吃，是港剧里最常见的画面。',
};

export const TITLES = [
  '新手骑手',
  '外卖学徒',
  '外卖新星',
  '资深骑手',
  '车神',
  '配送之王',
  '五星外卖王',
];