export const CROPS = {
  wheat: {
    id: 'wheat',
    name: '金色小麦',
    emoji: '🌾',
    seedCost: 0, // Free staple crop just like Township!
    sellPrice: 14,
    growTime: 10,
    xp: 10,
    color: 0xf4c430,
    leafColor: 0x8ac926,
    unlockLevel: 1,
    desc: '免费播种的田园基础粮食！用来喂养奶牛小鸡和烘焙面包。',
  },
  corn: {
    id: 'corn',
    name: '香甜玉米',
    emoji: '🌽',
    seedCost: 8,
    sellPrice: 24,
    growTime: 14,
    xp: 14,
    color: 0xffd60a,
    leafColor: 0x52b788,
    unlockLevel: 1,
    desc: '金黄饱满的甜玉米，蛋鸡和奶酪工坊最爱的原料。',
  },
  strawberry: {
    id: 'strawberry',
    name: '甜心草莓',
    emoji: '🍓',
    seedCost: 15,
    sellPrice: 38,
    growTime: 18,
    xp: 18,
    color: 0xff4d6d,
    leafColor: 0x3da35d,
    unlockLevel: 1,
    desc: '生长迅速、香甜多汁，是制作草莓奶油蛋糕的必备原料。',
  },
  carrot: {
    id: 'carrot',
    name: '脆甜胡萝卜',
    emoji: '🥕',
    seedCost: 20,
    sellPrice: 52,
    growTime: 22,
    xp: 22,
    color: 0xff8c42,
    leafColor: 0x4caf50,
    unlockLevel: 1,
    desc: '绵羊牧场与居民订单的抢手蔬菜！',
  },
  sunflower: {
    id: 'sunflower',
    name: '阳光向日葵',
    emoji: '🌻',
    seedCost: 28,
    sellPrice: 74,
    growTime: 26,
    xp: 30,
    color: 0xffcb3b,
    leafColor: 0x43a047,
    unlockLevel: 1,
    desc: '金灿灿的大花盘，可在花店包装成高价花束。',
  },
  blueberry: {
    id: 'blueberry',
    name: '森林蓝莓',
    emoji: '🫐',
    seedCost: 40,
    sellPrice: 108,
    growTime: 34,
    xp: 44,
    color: 0x4a69bd,
    leafColor: 0x2e8b57,
    unlockLevel: 2,
    desc: '酸甜可口的浆果，可熬制手工蓝莓果酱。',
  },
  pumpkin: {
    id: 'pumpkin',
    name: '黄金南瓜',
    emoji: '🎃',
    seedCost: 58,
    sellPrice: 160,
    growTime: 42,
    xp: 62,
    color: 0xf39c12,
    leafColor: 0x2d6a4f,
    unlockLevel: 2,
    desc: '沉甸甸的金色大南瓜，烘焙成南瓜派价值翻倍！',
  },
  tulip: {
    id: 'tulip',
    name: '彩虹郁金香',
    emoji: '🌷',
    seedCost: 85,
    sellPrice: 245,
    growTime: 50,
    xp: 88,
    color: 0xe84393,
    leafColor: 0x38b000,
    unlockLevel: 3,
    desc: '珍稀梦幻花卉，花店礼盒的灵魂花材。',
  },
};

export const ANIMAL_PRODUCTS = {
  milk: { id: 'milk', name: '鲜牛奶', emoji: '🥛', sellPrice: 42, xp: 20 },
  egg: { id: 'egg', name: '土鸡蛋', emoji: '🥚', sellPrice: 36, xp: 18 },
  wool: { id: 'wool', name: '软绵羊毛', emoji: '🧶', sellPrice: 68, xp: 28 },
};

export const BARNS = {
  cow: {
    id: 'cow',
    name: '荷斯坦奶牛牧场',
    emoji: '🐄',
    productId: 'milk',
    feedItem: 'wheat',
    feedQty: 2,
    produceTime: 14,
    yieldQty: 2,
    pos: { x: -24, z: -2 },
    desc: '投喂 2 份金色小麦，产下 2 瓶新鲜牛奶 🥛！',
  },
  chicken: {
    id: 'chicken',
    name: '田园蛋鸡舍',
    emoji: '🐔',
    productId: 'egg',
    feedItem: 'corn',
    feedQty: 1,
    produceTime: 12,
    yieldQty: 2,
    pos: { x: -16, z: -2 },
    desc: '投喂 1 份香甜玉米，收获 2 枚新鲜土鸡蛋 🥚！',
  },
  sheep: {
    id: 'sheep',
    name: '云朵绵羊牧场',
    emoji: '🐑',
    productId: 'wool',
    feedItem: 'carrot',
    feedQty: 1,
    produceTime: 18,
    yieldQty: 2,
    pos: { x: -32, z: -2 },
    desc: '投喂 1 份脆甜胡萝卜，剪下 2 卷软绵羊毛 🧶！',
  },
};

export const CONSUMABLES = {
  juice: {
    id: 'juice',
    name: '元气果汁',
    emoji: '🧃',
    cost: 28,
    staminaRestore: 45,
    desc: '喝一口立刻恢复 45 点体力，逛小镇和耕作的好帮手！',
  },
  fertilizer: {
    id: 'fertilizer',
    name: '神奇加速肥',
    emoji: '✨',
    cost: 35,
    desc: '洒在农田上可直接让当前作物瞬间成熟！',
  },
  tonic: {
    id: 'tonic',
    name: '诊所超级能量饮',
    emoji: '🧪',
    cost: 55,
    staminaRestore: 100,
    desc: '仁心小诊所特调配方，一口气恢复 100 点体力！',
  },
};

export const RECIPES = {
  bread: {
    id: 'bread',
    name: '香脆法棍面包',
    emoji: '🥖',
    ingredients: { wheat: 2 },
    sellPrice: 58,
    xp: 24,
    craftTime: 10,
    staminaCost: 4,
    desc: '刚出炉的麦香法棍，直升机居民订单的超级常客！',
  },
  cream: {
    id: 'cream',
    name: '浓醇鲜奶油',
    emoji: '🧈',
    ingredients: { milk: 2 },
    sellPrice: 125,
    xp: 36,
    craftTime: 12,
    staminaCost: 5,
    desc: '用牧场鲜奶搅打出的丝滑奶油，火车货运超抢手！',
  },
  cheese: {
    id: 'cheese',
    name: '黄金农场奶酪',
    emoji: '🧀',
    ingredients: { milk: 2, corn: 1 },
    sellPrice: 168,
    xp: 45,
    craftTime: 15,
    staminaCost: 6,
    desc: '浓郁拉丝的手工奶酪，小镇高级餐厅指定食材。',
  },
  strawberry_cake: {
    id: 'strawberry_cake',
    name: '草莓奶油蛋糕',
    emoji: '🍰',
    ingredients: { strawberry: 2, egg: 1 },
    sellPrice: 165,
    xp: 48,
    craftTime: 16,
    staminaCost: 8,
    desc: '用甜心草莓与土鸡蛋烘焙的招牌甜点，在烘焙坊可享额外高价！',
  },
  blueberry_jam: {
    id: 'blueberry_jam',
    name: '手工蓝莓果酱',
    emoji: '🫙',
    ingredients: { blueberry: 2 },
    sellPrice: 290,
    xp: 55,
    craftTime: 18,
    staminaCost: 8,
    desc: '浓郁香甜的蓝莓果酱，小镇游客最爱的伴手礼。',
  },
  pumpkin_pie: {
    id: 'pumpkin_pie',
    name: '焦糖南瓜派',
    emoji: '🥧',
    ingredients: { pumpkin: 1, egg: 1, wheat: 1 },
    sellPrice: 340,
    xp: 72,
    craftTime: 20,
    staminaCost: 10,
    desc: '温暖酥脆的农场派，下午茶人气王。',
  },
  wool_scarf: {
    id: 'wool_scarf',
    name: '手工羊毛围巾',
    emoji: '🧣',
    ingredients: { wool: 2 },
    sellPrice: 215,
    xp: 52,
    craftTime: 16,
    staminaCost: 6,
    desc: '温暖柔软的绵羊毛编织围巾，服装店与火车订单热门货！',
  },
  sunflower_bouquet: {
    id: 'sunflower_bouquet',
    name: '阳光向日葵花束',
    emoji: '💐',
    ingredients: { sunflower: 2 },
    sellPrice: 235,
    xp: 48,
    craftTime: 12,
    staminaCost: 6,
    station: 'florist',
    desc: '花店限定手捧花束，精致丝带包装！',
  },
  tulip_giftbox: {
    id: 'tulip_giftbox',
    name: '梦幻郁金香礼盒',
    emoji: '🎁',
    ingredients: { tulip: 1, sunflower: 1 },
    sellPrice: 460,
    xp: 90,
    craftTime: 18,
    staminaCost: 8,
    station: 'florist',
    desc: '馥郁花店顶级定制礼盒，价值连城！',
  },
};

export const FISH_TYPES = [
  { id: 'carp', name: '湖畔小鲤鱼', emoji: '🐟', sellPrice: 45, xp: 18, rarity: '常见', weight: 40 },
  { id: 'trout', name: '彩虹鳟鱼', emoji: '🐠', sellPrice: 88, xp: 32, rarity: '稀有', weight: 30 },
  { id: 'koi', name: '黄金锦鲤', emoji: '🐡', sellPrice: 175, xp: 58, rarity: '珍稀', weight: 18 },
  { id: 'pearl_shell', name: '月光珍珠贝', emoji: '🦪', sellPrice: 260, xp: 85, rarity: '传说', weight: 12 },
];

export const ORDER_CUSTOMERS = [
  { name: '阿花阿姨', emoji: '👩‍🌾', quote: '杂货铺客人点名要这些新鲜货，快派直升机送来吧！' },
  { name: '可可姐姐', emoji: '👩‍🍳', quote: '烘焙坊急需新鲜原料，多谢棠棠啦！' },
  { name: '元气教练', emoji: '🏋️', quote: '健身房会员们需要高蛋白营养补给！' },
  { name: '奶糖店长', emoji: '☕', quote: '猫猫咖啡馆下午茶高峰到啦，救急！' },
  { name: '镇长爷爷', emoji: '🎩', quote: '镇政厅要接待外地贵宾，拜托棠棠准备一下～' },
  { name: '莉莉丝', emoji: '👗', quote: '时装周秀场茶歇需要这些精致好物！' },
];

export const CAFE_MENU = [
  { id: 'latte', name: '猫爪焦糖拿铁', emoji: '☕', cost: 24, stamina: 50, xp: 12, desc: '香浓丝滑，喝完立刻恢复 50 体力！' },
  { id: 'matcha', name: '宇治抹茶冰沙', emoji: '🍵', cost: 36, stamina: 75, xp: 18, desc: '清甜解腻，恢复 75 体力并获得 18 经验！' },
  { id: 'parfait', name: '草莓猫咪芭菲', emoji: '🍨', cost: 52, stamina: 120, xp: 28, desc: '猫猫咖啡馆镇店之宝，瞬间回满大量体力！' },
];

export const LIBRARY_BOOKS = [
  { id: 'book_farm', name: '《高效田园种植百科》', emoji: '📗', cost: 120, stamina: 12, desc: '永久提升所有农作物生长速度 +20%！' },
  { id: 'book_trade', name: '《小镇商业经营之道》', emoji: '📘', cost: 150, stamina: 12, desc: '永久提升所有商品出售与订单收益 +15%！' },
  { id: 'book_fitness', name: '《元气少女体能指南》', emoji: '📙', cost: 130, stamina: 12, desc: '永久增加最大体力上限 +25，行走更轻快！' },
];

export const CINEMA_MOVIES = [
  { id: 'mov_meadow', name: '《风吹麦浪的夏天》', emoji: '🌾', cost: 35, xp: 45, prosperity: 6, desc: '治愈系田园动画电影（⭐+45 · 🌸+6）。' },
  { id: 'mov_star', name: '《星光小镇奇遇记》', emoji: '✨', cost: 55, xp: 75, prosperity: 10, desc: '超人气奇幻冒险大片（⭐+75 · 🌸+10）。' },
];

export const OUTFITS = {
  strawberry: { id: 'strawberry', name: '草莓甜心裙', emoji: '🎀', cost: 0, dressColor: 0xff758f, trimColor: 0xfff5f7, ribbonColor: 0xe63946, shoeColor: 0xc9184a, desc: '棠棠最喜欢的经典草莓粉连衣裙。' },
  sunflower: { id: 'sunflower', name: '向日葵阳光裙', emoji: '🌻', cost: 120, dressColor: 0xffc93c, trimColor: 0xfffbeb, ribbonColor: 0xf77f00, shoeColor: 0xd66800, desc: '明媚温暖的鹅黄色百褶裙。' },
  forest: { id: 'forest', name: '森林薄荷裙', emoji: '🍀', cost: 180, dressColor: 0x52b788, trimColor: 0xf4fff8, ribbonColor: 0x2d6a4f, shoeColor: 0x1b4332, desc: '清新自然的小森女风穿搭。' },
  ocean: { id: 'ocean', name: '海风蓝水手裙', emoji: '⚓', cost: 240, dressColor: 0x4ea8de, trimColor: 0xffffff, ribbonColor: 0x1d3557, shoeColor: 0x274c77, desc: '清爽可爱的学院水手裙！' },
  sakura: { id: 'sakura', name: '樱花漫舞裙', emoji: '🌸', cost: 280, dressColor: 0xffb7c5, trimColor: 0xfff0f5, ribbonColor: 0xd81159, shoeColor: 0x8f2d56, desc: '霓裳服装店限定款，柔粉花瓣配色。' },
  lavender: { id: 'lavender', name: '星光薰衣草裙', emoji: '🌟', cost: 340, dressColor: 0xa29bfe, trimColor: 0xfef9ff, ribbonColor: 0x6c5ce7, shoeColor: 0x4834d4, desc: '宛如夏夜星空的梦幻礼裙！' },
  gardener: { id: 'gardener', name: '田园牛仔背带裙', emoji: '👒', cost: 210, dressColor: 0x5c7cfa, trimColor: 0xfff4e6, ribbonColor: 0xf08c00, shoeColor: 0x8d5524, desc: '俏皮实用的农场主专属穿搭！' },
  tennis: { id: 'tennis', name: '元气雪白网球裙', emoji: '🎾', cost: 260, dressColor: 0xf8f9fa, trimColor: 0x52b788, ribbonColor: 0xff6b6b, shoeColor: 0x2a9d8f, desc: '健身房和公园散步的超活力运动风！' },
};

export const GYM_EXERCISES = {
  treadmill: { id: 'treadmill', name: '跑步机元气慢跑', emoji: '🏃‍♀️', staminaCost: 16, fitnessXp: 35, rewardCoins: 28, playerXp: 25, desc: '跟随节拍精准点击，提升心肺活力与奔跑速度！' },
  dumbbells: { id: 'dumbbells', name: '粉色小哑铃训练', emoji: '🏋️‍♀️', staminaCost: 20, fitnessXp: 48, rewardCoins: 36, playerXp: 32, desc: '增强手臂力量，永久提升最大体力上限！' },
  yoga: { id: 'yoga', name: '阳光拉伸瑜伽', emoji: '🧘‍♀️', staminaCost: 10, fitnessXp: 26, rewardCoins: 20, playerXp: 22, desc: '舒缓身心的温和锻炼，消耗极少体力。' },
};

export const TOWN_DECORATIONS = {
  cherry_trees: { id: 'cherry_trees', name: '樱花林荫大道', emoji: '🌸', cost: 160, bricks: 1, prosperity: 25, population: 35, desc: '在广场与商业街旁种下浪漫樱花树，吸引新居民入住！' },
  flower_arch: { id: 'flower_arch', name: '鲜花迎宾拱门', emoji: '💐', cost: 220, bricks: 2, prosperity: 35, population: 45, desc: '在开心农场入口竖起缠满鲜花的木质拱门。' },
  cafe_patio: { id: 'cafe_patio', name: '露天甜品茶座', emoji: '☕', cost: 280, bricks: 2, prosperity: 45, population: 60, desc: '摆放遮阳伞与咖啡桌椅，大幅提升小镇人气！' },
  windmill: { id: 'windmill', name: '荷兰田园大风车', emoji: '🎡', cost: 420, bricks: 3, prosperity: 75, population: 110, desc: '建造一座缓缓旋转的童话地标大风车！' },
};

export const BUILDING_UPGRADES = {
  farm: { id: 'farm', name: '自动灌溉农场', emoji: '🚿', maxLevel: 3, costs: [0, 180, 380], benefits: ['基础农田', '作物生长速度 +25%', '作物生长速度 +55%，每次收获额外 +15% 金币'] },
  shop: { id: 'shop', name: '暖暖精品商业街', emoji: '🏪', maxLevel: 3, costs: [0, 200, 420], benefits: ['标准收购价', '全部售价与订单收益 +15%', '全部售价与订单收益 +35%，每日分红翻倍'] },
  gym: { id: 'gym', name: '星级活力健身房', emoji: '💪', maxLevel: 3, costs: [0, 180, 360], benefits: ['基础健身器械', '健身经验与金币 +30%', '健身经验与金币 +65%，体力消耗 -20%'] },
};

export const QUESTS = [
  // === 第一章：初见阳光镇 ===
  { id: 'q_plant_first', chapter: '第一章 · 初见阳光镇', title: '田园开垦', desc: '在西侧开心农场种下 3 颗种子（金色小麦免费无限种！）。', goalType: 'planted', target: 3, rewardCoins: 80, rewardXp: 45, rewardProsperity: 6 },
  { id: 'q_feed_animal', chapter: '第一章 · 初见阳光镇', title: '牧场小管家', desc: '给奶牛、蛋鸡或绵羊投喂 1 次饲料并收获鲜奶/鸡蛋/羊毛。', goalType: 'animalsHarvested', target: 1, rewardCoins: 100, rewardXp: 55, rewardProsperity: 8 },
  { id: 'q_heli_order', chapter: '第一章 · 初见阳光镇', title: '直升机首单发货', desc: '点击左侧【📋 订单】，派出 3D 直升机完成 1 笔居民订单！', goalType: 'heliOrders', target: 1, rewardCoins: 150, rewardXp: 75, rewardProsperity: 12 },
  { id: 'q_explore_rooms', chapter: '第一章 · 初见阳光镇', title: '漫游小镇建筑', desc: '走进 4 栋不同的 3D 室内房间，感受小镇烟火气。', goalType: 'roomsVisitedCount', target: 4, rewardCoins: 140, rewardXp: 70, rewardProsperity: 12 },

  // === 第二章：商业街大繁荣 ===
  { id: 'q_train_send', chapter: '第二章 · 商业街大繁荣', title: '梦想小火车启程', desc: '点击左侧【🚂 火车】，装满 3 节车厢发出 1 趟货运列车！', goalType: 'trainsSent', target: 1, rewardCoins: 190, rewardXp: 95, rewardProsperity: 16 },
  { id: 'q_factory_craft', chapter: '第二章 · 商业街大繁荣', title: '全能加工大师', desc: '在加工厂、烘焙坊或花店制作 2 份精致商品。', goalType: 'baked', target: 2, rewardCoins: 160, rewardXp: 85, rewardProsperity: 14 },
  { id: 'q_cafe_fun', chapter: '第二章 · 商业街大繁荣', title: '猫咖萌宠时光', desc: '走进【猫猫咖啡馆】，撸猫、点咖啡或玩一局翻翻乐！', goalType: 'cafeVisits', target: 1, rewardCoins: 130, rewardXp: 75, rewardProsperity: 12 },
  { id: 'q_sell_rich', chapter: '第二章 · 商业街大繁荣', title: '商业街小富婆', desc: '累计卖出 6 份农产品、甜点、渔获或订单商品。', goalType: 'sold', target: 6, rewardCoins: 200, rewardXp: 100, rewardProsperity: 15 },

  // === 第三章：海空自由探险 ===
  { id: 'q_sky_rings', chapter: '第三章 · 海空自由探险', title: '蓝天飞行员', desc: '亲自驾驶【🚁 梦想观光直升机】，穿越 1 个高空金色光环！', goalType: 'skyRings', target: 1, rewardCoins: 180, rewardXp: 95, rewardProsperity: 15 },
  { id: 'q_treasure_hunt', chapter: '第三章 · 海空自由探险', title: '小镇寻宝猎人', desc: '开着汽车、警车或直升机，找到并开启 2 个神秘金色宝箱 🎁！', goalType: 'chestsOpened', target: 2, rewardCoins: 220, rewardXp: 110, rewardProsperity: 18 },
  { id: 'q_catch_fish', chapter: '第三章 · 海空自由探险', title: '湖畔垂钓达人', desc: '走进【湖畔水族馆】，钓起 2 条湖畔鲜鱼或珍珠贝。', goalType: 'fishCaught', target: 2, rewardCoins: 160, rewardXp: 85, rewardProsperity: 14 },
  { id: 'q_library_quiz', chapter: '第三章 · 海空自由探险', title: '博学小博士', desc: '走进【静谧图书馆】，完成 1 次百科知识竞答或研读秘籍。', goalType: 'booksRead', target: 1, rewardCoins: 180, rewardXp: 95, rewardProsperity: 15 },

  // === 第四章：梦想大镇长 ===
  { id: 'q_gym_workout', chapter: '第四章 · 梦想大镇长', title: '元气健身达人', desc: '走进【活力健身房】，完成 1 次节奏健身锻炼。', goalType: 'workouts', target: 1, rewardCoins: 150, rewardXp: 85, rewardProsperity: 14 },
  { id: 'q_explore_all', chapter: '第四章 · 梦想大镇长', title: '全镇大冒险家', desc: '逛遍小镇至少 9 栋不同的 3D 室内房间！', goalType: 'roomsVisitedCount', target: 9, rewardCoins: 300, rewardXp: 150, rewardProsperity: 26 },
  { id: 'q_decorate_town', chapter: '第四章 · 梦想大镇长', title: '建设地标风景', desc: '走进【小镇管理处】，建造 1 处小镇标志性风景！', goalType: 'decorationsBuilt', target: 1, rewardCoins: 260, rewardXp: 130, rewardProsperity: 24 },
];

export const BUILDINGS = {
  townhall: { id: 'townhall', district: '北侧文化区', name: '小镇管理处', shortName: '管理处', emoji: '🏛️', desc: '升级建筑、建造风车与樱花道、领取每日繁荣分红', position: { x: 0, z: -26 }, doorPos: { x: 0, z: -21.0 }, roofColor: 0xd4a373, wallColor: 0xfff8f0, width: 8.8, depth: 6.4, height: 5.2, style: 'clocktower' },
  home: { id: 'home', district: '北侧文化区', name: '棠棠的小屋', shortName: '小屋', emoji: '🏡', desc: '休息睡觉进入下一天、换装衣柜、温馨厨房烘焙与弹钢琴', position: { x: -16, z: -20 }, doorPos: { x: -16, z: -15.4 }, roofColor: 0xe76f51, wallColor: 0xfff4e6, style: 'cottage' },
  dollhouse: { id: 'dollhouse', district: '北侧文化区', name: '棠棠的梦幻娃娃屋', shortName: '娃娃屋', emoji: '🎀', desc: '专属粉嫩双层娃娃屋！泡泡浴、玩偶茶话会、公主梳妆换装与自由休息', position: { x: -27, z: -26 }, doorPos: { x: -27, z: -21.2 }, roofColor: 0xff8fab, wallColor: 0xfff0f6, width: 7.4, depth: 5.8, height: 4.5, style: 'dollhouse' },
  library: { id: 'library', district: '北侧文化区', name: '静谧小镇图书馆', shortName: '图书馆', emoji: '📚', desc: '研读农业/商业/体能秘籍，获得永久属性加成', position: { x: 16, z: -20 }, doorPos: { x: 16, z: -15.4 }, roofColor: 0x6d597a, wallColor: 0xfdf6ec, style: 'classical' },
  clinic: { id: 'clinic', district: '北侧文化区', name: '仁心小诊所', shortName: '诊所', emoji: '🏥', desc: '元气理疗瞬间回满体力、购买超级能量饮', position: { x: -29, z: -14 }, doorPos: { x: -29, z: -9.4 }, roofColor: 0x52b788, wallColor: 0xf4fff8, style: 'clinic' },
  shop: { id: 'shop', district: '东侧商业街', name: '暖暖杂货铺', shortName: '杂货铺', emoji: '🏪', desc: '买 8 种种子与化肥、高价出售农产与加工品', position: { x: 20, z: -5 }, doorPos: { x: 20, z: -0.4 }, roofColor: 0x2a9d8f, wallColor: 0xfefae0, style: 'shop' },
  bakery: { id: 'bakery', district: '东侧商业街', name: '甜蜜烘焙坊', shortName: '烘焙坊', emoji: '🍰', desc: '工厂级烘焙加工：法棍、奶酪、奶油、蛋糕 +25% 收购！', position: { x: 32, z: -5 }, doorPos: { x: 32, z: -0.4 }, roofColor: 0xf4a261, wallColor: 0xfff3e6, style: 'bakery' },
  boutique: { id: 'boutique', district: '东侧商业街', name: '霓裳精品服装店', shortName: '服装店', emoji: '👗', desc: '8 套 3D 可爱裙装试穿与购买，打造时尚棠棠', position: { x: 20, z: 11 }, doorPos: { x: 20, z: 15.6 }, roofColor: 0xff758f, wallColor: 0xfff0f5, style: 'shop' },
  florist: { id: 'florist', district: '东侧商业街', name: '馥郁花店', shortName: '花店', emoji: '💐', desc: '将向日葵与郁金香扎成高价礼盒花束', position: { x: 32, z: 11 }, doorPos: { x: 32, z: 15.6 }, roofColor: 0xe9c46a, wallColor: 0xf9fff2, style: 'florist' },
  gym: { id: 'gym', district: '南侧湖畔区', name: '活力健身房', shortName: '健身房', emoji: '🏋️', desc: '跑步机、哑铃、瑜伽节拍锻炼，永久提升体力与移速', position: { x: 18, z: 26 }, doorPos: { x: 18, z: 30.6 }, roofColor: 0x457b9d, wallColor: 0xf1faee, style: 'modern' },
  cafe: { id: 'cafe', district: '南侧湖畔区', name: '湖畔猫猫咖啡馆', shortName: '猫咖', emoji: '☕', desc: '撸 3D 小猫、品尝猫爪拿铁、咖啡师兼职赚钱', position: { x: -16, z: 26 }, doorPos: { x: -16, z: 30.6 }, roofColor: 0xbc6c25, wallColor: 0xfff8eb, style: 'cafe' },
  aquarium: { id: 'aquarium', district: '南侧湖畔区', name: '湖畔水族与渔具馆', shortName: '水族馆', emoji: '🎣', desc: '湖畔垂钓小游戏！钓锦鲤与珍珠贝，展示或高价出售', position: { x: 2, z: 34 }, doorPos: { x: 2, z: 38.6 }, roofColor: 0x0096c7, wallColor: 0xeef9ff, style: 'aquarium' },
  cinema: { id: 'cinema', district: '西侧田园区', name: '星光小影院', shortName: '影院', emoji: '🎬', desc: '观看治愈系小镇电影，获得丰厚经验与繁荣度', position: { x: -30, z: 22 }, doorPos: { x: -30, z: 26.6 }, roofColor: 0xc9184a, wallColor: 0xfff5f8, style: 'cinema' },
};

export const VILLAGER_GREETINGS = [
  { name: '乐乐小朋友', emoji: '👦', line: '哇！北边的小火车站刚刚鸣笛啦，快去装货发车换红砖建材吧！🚂' },
  { name: '王奶奶', emoji: '👵', line: '直升机订单板上有好多居民等着收货呢，按 Tab 还能切换全景俯视视角哦～🚁' },
  { name: '摄影师阿明', emoji: '📷', line: '西侧的奶牛、小鸡和绵羊牧场超治愈，喂点小麦玉米就能收鲜奶鸡蛋！🐄' },
  { name: '邮差小周', emoji: '📮', line: '东侧商业街的烘焙坊可以把牛奶和小麦加工成高价奶酪和蛋糕呢！🍰' },
];
