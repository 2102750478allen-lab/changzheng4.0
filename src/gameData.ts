export type EventChoice = {
  text: string;
  description: string;
  staminaChange: number;
  troopsChange: number;
  moraleChange: number;
};

export type GameEvent = {
  title: string;
  description: string;
  staminaChange?: number;
  troopsChange?: number;
  moraleChange?: number;
  choices?: EventChoice[];
};

export type GameNode = {
  id: string;
  name: string;
  x: number; // percentage 0-100
  y: number; // percentage 0-100
  neighbors: string[];
  event: GameEvent;
  scoutInfo: string;
  terrain: 'city' | 'mountain' | 'river' | 'grassland' | 'snow';
};

export const nodes: Record<string, GameNode> = {
  l0: {
    id: "l0",
    name: "瑞金",
    x: 80,
    y: 80,
    neighbors: ["l1_a", "l1_b"],
    terrain: "city",
    event: {
      title: "长征出发",
      description: "中央红军主力从瑞金等地出发，开始了举世闻名的二万五千里长征。",
      choices: [{
        text: "誓师出征",
        description: "带上所有能带的辎重与设备，稳扎稳打向着未知的征途前进。",
        staminaChange: 0,
        troopsChange: 0,
        moraleChange: 10,
      }]
    },
    scoutInfo: "我军根据地，无异常。",
  },
  l1_a: {
    id: "l1_a",
    name: "湘江战役",
    x: 65,
    y: 75,
    neighbors: ["l2"],
    terrain: "river",
    event: {
      title: "血战湘江",
      description: "红军在湘江两岸与国民党军展开了长征以来最惨烈、最残酷的一场战役。重兵合围，局势危急！",
      choices: [
        {
          text: "死打硬拼",
          description: "掩护中央纵队缓慢渡江，与敌血战到底！消耗极大兵力，但能极大鼓舞生存者的士气。",
          staminaChange: -20,
          troopsChange: -35000,
          moraleChange: +10,
        },
        {
          text: "丢弃辎重，轻装突围",
          description: "壮士断腕！丢弃所有重型武器和机器设备，全速强渡湘江。减少人员伤亡，但严重打击士气。",
          staminaChange: -35,
          troopsChange: -15000,
          moraleChange: -20,
        }
      ]
    },
    scoutInfo: "情报显示前方敌军重兵集结，预计会发生极其惨烈的战斗。兵力损耗极大！",
  },
  l1_b: {
    id: "l1_b",
    name: "粤北突围",
    x: 70,
    y: 85,
    neighbors: ["l2"],
    terrain: "mountain",
    event: {
      title: "绕道粤北",
      description: "为了避开敌人的重兵合围，部队选择绕远路穿过山区。虽然避免了正面决战，但山路崎岖，给养匮乏。",
      choices: [
        {
          text: "急行军穿插",
          description: "日夜兼程，用极端的体力消耗换取部队的完整建制。",
          staminaChange: -45,
          troopsChange: -2000,
          moraleChange: -5,
        },
        {
          text: "稳步推进",
          description: "走走停停，沿途遭遇部分敌地方武装骚扰。",
          staminaChange: -20,
          troopsChange: -8000,
          moraleChange: -10,
        }
      ]
    },
    scoutInfo: "此路为偏僻山路，敌军防守薄弱，但路面极其难行，将严重消耗部队体力。",
  },
  l2: {
    id: "l2",
    name: "遵义",
    x: 50,
    y: 70,
    neighbors: ["l3_a", "l3_b"],
    terrain: "city",
    event: {
      title: "遵义会议",
      description: "在极端危急的历史关头，党中央召开了遵义会议，确立了毛泽东在党中央和红军的领导地位。",
      choices: [
        {
          text: "宣传新路线",
          description: "在全军范围广泛传达会议精神，极大提振红军士气！",
          staminaChange: +30,
          troopsChange: +2000, 
          moraleChange: +40,
        },
        {
          text: "扩编部队为主",
          description: "利用休整期在当地大张旗鼓地招募新兵，补充新鲜血液。",
          staminaChange: +10,
          troopsChange: +8000, 
          moraleChange: +10,
        }
      ]
    },
    scoutInfo: "防务空虚，若是占领此处可获得休整与大量物资补充。",
  },
  l3_a: {
    id: "l3_a",
    name: "娄山关",
    x: 40,
    y: 60,
    neighbors: ["l4"],
    terrain: "mountain",
    event: {
      title: "娄山关大捷",
      description: "雄关漫道真如铁，而今迈步从头越！面对易守难攻的娄山关险要，我军必须夺下此关。",
      choices: [
        {
          text: "正面强攻",
          description: "集中火力猛攻敌军阵地，速战速决！",
          staminaChange: -10,
          troopsChange: -8000,
          moraleChange: +20,
        },
        {
          text: "迂回包抄",
          description: "派精锐小分队翻越悬崖，袭击敌军后方。极具挑战的战术动作！",
          staminaChange: -30,
          troopsChange: -2000,
          moraleChange: +30,
        }
      ]
    },
    scoutInfo: "敌军利用天险防守，强攻将损失一定兵力，但胜利能极大鼓舞全军。",
  },
  l3_b: {
    id: "l3_b",
    name: "四渡赤水",
    x: 45,
    y: 75,
    neighbors: ["l4"],
    terrain: "river",
    event: {
      title: "四渡赤水出奇兵",
      description: "蒋介石重兵合围。伟人指挥红军在赤水河两岸穿插，企图粉碎敌人的围剿计划。",
      choices: [
        {
          text: "灵活机动，大范围穿插",
          description: "完全迷惑敌人！体力消耗极大，但几乎无伤亡。",
          staminaChange: -40,
          troopsChange: -500,
          moraleChange: +35,
        },
        {
          text: "抓住战机，运动中歼敌",
          description: "在穿插中寻找战机，消灭部分敌军。提振士气但也伴随一定伤亡。",
          staminaChange: -20,
          troopsChange: -4000,
          moraleChange: +25,
        }
      ]
    },
    scoutInfo: "灵活穿插敌军后方进行机动作战。兵力损失极小，但战术机动极大消耗士兵体力。",
  },
  l4: {
    id: "l4",
    name: "金沙江",
    x: 30,
    y: 65,
    neighbors: ["l5_a", "l5_b"],
    terrain: "river",
    event: {
      title: "巧渡金沙江",
      description: "红军靠着找到的几条小船，在船工的帮助下连续摆渡，企图甩开敌人的几十万追兵。",
      choices: [
        {
          text: "有组织撤退，布防掩护",
          description: "后卫部队构筑阻击阵地，掩护主力从容渡河。",
          staminaChange: -10,
          troopsChange: -3000,
          moraleChange: +15,
        },
        {
          text: "丢弃重物，全速渡江",
          description: "争分夺秒，所有人只带随身物品登船，避免了伤亡。",
          staminaChange: -25,
          troopsChange: 0,
          moraleChange: 0,
        }
      ]
    },
    scoutInfo: "江流湍急但敌军追兵未至，只要找到船只即可安全渡河。",
  },
  l5_a: {
    id: "l5_a",
    name: "大渡河",
    x: 20,
    y: 55,
    neighbors: ["l6"],
    terrain: "river",
    event: {
      title: "强渡大渡河",
      description: "对岸敌军火力密集。十七勇士准备冒着惊涛骇浪乘坐小舟冲向对岸。",
      choices: [
        {
          text: "火力全开掩护突击",
          description: "集中全军炮火压制对岸，掩护勇士强渡！消耗巨大，但能最快拿下阵地。",
          staminaChange: -15,
          troopsChange: -8000,
          moraleChange: +20,
        },
        {
          text: "夜间隐蔽泅渡",
          description: "利用夜色掩护，悄悄渡河突袭。极大考验体力和意志。",
          staminaChange: -35,
          troopsChange: -2000,
          moraleChange: +10,
        }
      ]
    },
    scoutInfo: "重兵防守的宽阔江面。正面强突伤亡惨重，必须做好准备。",
  },
  l5_b: {
    id: "l5_b",
    name: "泸定桥",
    x: 15,
    y: 65,
    neighbors: ["l6"],
    terrain: "river",
    event: {
      title: "飞夺泸定桥",
      description: "桥板已被敌人抽走。红四团昼夜奔袭一百二十里，二十二名突击队员即将冒着枪林弹雨攀爬铁索！",
      choices: [
        {
          text: "不顾一切，极限奔袭",
          description: "跑死马的急行军！赶在敌人援军前夺桥。虽然全军疲惫近乎瘫痪，但伤亡极小。",
          staminaChange: -45,
          troopsChange: -1500,
          moraleChange: +40,
        },
        {
          text: "放缓行军，与援军血战",
          description: "稍作休息后投入战斗，与敌援军在桥头堡展开残酷争夺。",
          staminaChange: -15,
          troopsChange: -8000,
          moraleChange: +20,
        }
      ]
    },
    scoutInfo: "桥板已被敌人抽走。需急行军赶在敌军增援前发起突击。剧烈消耗体力，但能有效保存军力。",
  },
  l6: {
    id: "l6",
    name: "夹金山",
    x: 15,
    y: 40,
    neighbors: ["l7"],
    terrain: "snow",
    event: {
      title: "翻越雪山",
      description: "第一座大雪山！山上终年积雪，空气稀薄。单衣草鞋的战士们面临极其严酷的自然考验。",
      choices: [
        {
          text: "发扬互助精神，结伴缓慢翻越",
          description: "大家互帮互助，走走停停。极大消耗了总体力，但保住了更多人的性命。",
          staminaChange: -50,
          troopsChange: -6000,
          moraleChange: +10,
        },
        {
          text: "强行军快速翻越",
          description: "为了不在这冰天雪地中冻死，命令全军加速翻越，掉队的只能永远留在雪山...",
          staminaChange: -20,
          troopsChange: -18000,
          moraleChange: -25,
        }
      ]
    },
    scoutInfo: "连绵雪山气候极度恶劣！跨过去是对体力与意志的终极考验，预计造成大量非战斗减员。",
  },
  l7: {
    id: "l7",
    name: "松潘草地",
    x: 25,
    y: 25,
    neighbors: ["l8"],
    terrain: "grassland",
    event: {
      title: "艰难过草地",
      description: "茫茫泥沼连绵不绝，毒气弥漫，饥寒交迫。红军面临断粮的绝境。",
      choices: [
        {
          text: "杀马充饥，同心协力",
          description: "忍痛杀掉战马，寻找野菜草根。极其艰苦，体力濒临极限。",
          staminaChange: -45,
          troopsChange: -12000,
          moraleChange: +5,
        },
        {
          text: "以建制为单位分散探路",
          description: "分散开来寻找出路与食物，部分连队因此陷入泥沼失去联系...",
          staminaChange: -25,
          troopsChange: -22000,
          moraleChange: -20,
        }
      ]
    },
    scoutInfo: "无边无际的泥沼地带宽广且荒凉，没有补给可寻，每走一步都有深陷泥潭的危险。",
  },
  l8: {
    id: "l8",
    name: "腊子口",
    x: 35,
    y: 15,
    neighbors: ["l9"],
    terrain: "mountain",
    event: {
      title: "天险腊子口",
      description: "周围重峦叠嶂，峡谷狭窄，敌人碉堡林立。这是通向陕北的最后一道大门。",
      choices: [
        {
          text: "智取：攀岩突袭",
          description: "苗族连长带队徒手攀爬垂直峭壁，从天而降摧毁敌军碉堡！",
          staminaChange: -30,
          troopsChange: -1000,
          moraleChange: +35,
        },
        {
          text: "血拼：狂轰滥炸",
          description: "集中最后的炸药，强行拔除敌军火力点！",
          staminaChange: -10,
          troopsChange: -6000,
          moraleChange: +15,
        }
      ]
    },
    scoutInfo: "北上的最后一道天险，防守十分严密。突破它，前面就是曙光！",
  },
  l9: {
    id: "l9",
    name: "延安",
    x: 50,
    y: 10,
    neighbors: [],
    terrain: "city",
    event: {
      title: "胜利会师大会",
      description: "红旗漫卷西风，历经千难万险，终于抵达了陕北革命根据地！长征，以我们的胜利和敌人的失败而告终！",
      choices: [{
        text: "庆祝胜利",
        description: "会宁会师，三军过后尽开颜！",
        staminaChange: 0,
        troopsChange: 0,
        moraleChange: 50,
      }]
    },
    scoutInfo: "陕北红军的根据地，胜利的终点站！",
  },
};

export const randomEvents = [
  { name: "老乡带路", desc: "部队遇到一位熟悉当地地形的老乡，指引了一条小路，节省了队伍大量时间。", st: 15, tr: 0, mo: 5 },
  { name: "突击征兵", desc: "在途经的村庄打土豪分田地，宣传革命主张，许多贫苦农民踊跃报名参加红军。", st: -5, tr: 2000, mo: 10 },
  { name: "筹集物资", desc: "缴获了敌军的一批后勤辎重，补充了宝贵的粮食与医药。", st: 20, tr: 0, mo: 10 },
  { name: "敌机轰炸", desc: "在旷野行军时，突然遭遇国民党空军的狂轰滥炸，伤亡惨重。", st: -5, tr: -3000, mo: -10 },
  { name: "恶劣狂风", desc: "途经峡谷路段，遭遇强对流天气与暴雨泥石流，部队前进举步维艰。", st: -20, tr: -1000, mo: -5 },
  { name: "截获密电", desc: "我军电报员成功截获并破译了敌人的围剿计划密电，部队提前做好了防备！", st: 0, tr: +1500, mo: 15 }, // positive effect simulating saving troops
];
