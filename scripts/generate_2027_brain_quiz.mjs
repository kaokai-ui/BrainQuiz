import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUTPUT = path.join(ROOT, "365_Brain.quiz.md");
const COUNT = 365;

const DECKS = [
  { name: "Monday", type: "邏輯題" },
  { name: "Tuesday", type: "抽象題" },
  { name: "Wednesday", type: "類比題" },
  { name: "Thursday", type: "工作記憶（倒背）" },
  { name: "Friday", type: "心算" },
];

const PEOPLE_SETS = [
  ["阿文", "阿美", "小志"],
  ["小安", "小晴", "小凱"],
  ["志豪", "怡君", "冠宇"],
  ["明哲", "佩珊", "家豪"],
  ["若涵", "子軒", "品妤"],
  ["嘉偉", "思妤", "承恩"],
  ["柏翰", "欣怡", "宇辰"],
  ["雅婷", "俊傑", "昱廷"],
];

const PERMUTATIONS = [
  [0, 1, 2],
  [0, 2, 1],
  [1, 0, 2],
  [1, 2, 0],
  [2, 0, 1],
  [2, 1, 0],
];

const LOGIC_THEMES = [
  {
    title: "書店選書",
    intro: "到書店挑選書籍並點飲料",
    labelA: "書籍",
    itemsA: ["小說", "科普書", "漫畫"],
    labelB: "飲料",
    itemsB: ["牛奶", "咖啡", "紅茶"],
  },
  {
    title: "寵物日",
    intro: "分享寵物並選一種最喜歡的顏色",
    labelA: "寵物",
    itemsA: ["貓", "狗", "兔子"],
    labelB: "顏色",
    itemsB: ["紅色", "藍色", "黃色"],
  },
  {
    title: "社團博覽會",
    intro: "參加社團並準備一種表演樂器",
    labelA: "社團",
    itemsA: ["科學社", "美術社", "棋藝社"],
    labelB: "樂器",
    itemsB: ["吉他", "鋼琴", "鼓"],
  },
  {
    title: "早餐店",
    intro: "到早餐店選餐點並安排座位",
    labelA: "餐點",
    itemsA: ["三明治", "飯糰", "蛋餅"],
    labelB: "座位",
    itemsB: ["一號桌", "二號桌", "三號桌"],
  },
  {
    title: "水果值日",
    intro: "帶一種水果並負責一天的值日",
    labelA: "水果",
    itemsA: ["蘋果", "香蕉", "葡萄"],
    labelB: "值日",
    itemsB: ["週一", "週二", "週三"],
  },
  {
    title: "教室報告",
    intro: "在不同教室準備不同科目的報告",
    labelA: "教室",
    itemsA: ["101教室", "201教室", "301教室"],
    labelB: "科目",
    itemsB: ["自然", "英文", "社會"],
  },
  {
    title: "甜點鞋子",
    intro: "挑選甜點並穿上一雙不同顏色的鞋子",
    labelA: "甜點",
    itemsA: ["布丁", "蛋糕", "甜甜圈"],
    labelB: "鞋子",
    itemsB: ["紅鞋", "藍鞋", "黑鞋"],
  },
  {
    title: "離島旅行",
    intro: "前往不同島嶼並參加一種活動",
    labelA: "地點",
    itemsA: ["綠島", "蘭嶼", "小琉球"],
    labelB: "活動",
    itemsB: ["游泳", "騎車", "划船"],
  },
  {
    title: "動物園",
    intro: "觀察一種動物並戴一頂不同顏色的帽子",
    labelA: "動物",
    itemsA: ["獅子", "熊貓", "長頸鹿"],
    labelB: "帽子",
    itemsB: ["黃帽", "紅帽", "藍帽"],
  },
  {
    title: "美勞課",
    intro: "完成一件作品並使用一種工具",
    labelA: "作品",
    itemsA: ["海報", "模型", "剪貼簿"],
    labelB: "工具",
    itemsB: ["剪刀", "膠水", "尺"],
  },
  {
    title: "運動會",
    intro: "參加一項比賽並拿到一個號碼牌",
    labelA: "比賽",
    itemsA: ["短跑", "跳遠", "接力"],
    labelB: "號碼牌",
    itemsB: ["1號", "2號", "3號"],
  },
  {
    title: "園遊會",
    intro: "負責一個攤位並準備一種招牌物品",
    labelA: "攤位",
    itemsA: ["飲料攤", "餅乾攤", "遊戲攤"],
    labelB: "物品",
    itemsB: ["檸檬茶", "曲奇餅", "套圈圈"],
  },
  {
    title: "音樂教室",
    intro: "練習一種樂器並選擇一間教室",
    labelA: "樂器",
    itemsA: ["長笛", "小提琴", "木箱鼓"],
    labelB: "教室",
    itemsB: ["A室", "B室", "C室"],
  },
  {
    title: "露營分工",
    intro: "選一項露營工作並使用一件裝備",
    labelA: "工作",
    itemsA: ["搭帳篷", "生火", "找水"],
    labelB: "裝備",
    itemsB: ["營繩", "打火石", "水壺"],
  },
  {
    title: "博物館參觀",
    intro: "參觀一個展區並購買一種紀念品",
    labelA: "展區",
    itemsA: ["恐龍館", "海洋館", "太空館"],
    labelB: "紀念品",
    itemsB: ["明信片", "徽章", "模型"],
  },
  {
    title: "小小農夫",
    intro: "照顧一種作物並使用一項農具",
    labelA: "作物",
    itemsA: ["番茄", "玉米", "南瓜"],
    labelB: "農具",
    itemsB: ["鏟子", "水管", "籃子"],
  },
];

const ABSTRACT_TRIPLES = [
  ["○", "△", "□"],
  ["●", "▲", "■"],
  ["◇", "☆", "⬡"],
  ["＋", "×", "÷"],
  ["♢", "○", "△"],
  ["◆", "★", "⬢"],
];

const FILLED_SHAPE = {
  "○": "●",
  "△": "▲",
  "□": "■",
  "◇": "◆",
  "♢": "♦",
};

const FILLABLE_SHAPE_PAIRS = [
  ["○", "●"],
  ["△", "▲"],
  ["□", "■"],
  ["◇", "◆"],
  ["♢", "♦"],
];

const ANALOGIES = [
  { title: "居所", a: "鳥", b: "鳥巢", c: "蜜蜂", d: "蜂巢", distractors: ["蜂蜜", "花粉", "翅膀"] },
  { title: "工作場所", a: "醫生", b: "醫院", c: "老師", d: "學校", distractors: ["教科書", "操場", "學生"] },
  { title: "工具與用途", a: "剪刀", b: "剪", c: "螺絲起子", d: "鎖緊", distractors: ["測量", "書寫", "烹煮"] },
  { title: "器官功能", a: "眼睛", b: "看", c: "耳朵", d: "聽", distractors: ["走", "聞", "說"] },
  { title: "容器與內容", a: "杯子", b: "水", c: "碗", d: "飯", distractors: ["湯匙", "桌子", "筷子"] },
  { title: "部分與整體", a: "車輪", b: "汽車", c: "書頁", d: "書本", distractors: ["書桌", "鉛筆", "圖書館"] },
  { title: "材料與成品", a: "木頭", b: "桌子", c: "玻璃", d: "窗戶", distractors: ["窗簾", "沙子", "門把"] },
  { title: "動物叫聲", a: "狗", b: "汪汪", c: "貓", d: "喵喵", distractors: ["吱吱", "哞哞", "嘎嘎"] },
  { title: "季節順序", a: "春", b: "夏", c: "秋", d: "冬", distractors: ["雨", "年", "夜"] },
  { title: "方向相對", a: "上", b: "下", c: "左", d: "右", distractors: ["前", "後", "中"] },
  { title: "自然結果", a: "下雨", b: "濕地", c: "下雪", d: "積雪", distractors: ["彩虹", "雲朵", "陽光"] },
  { title: "生長關係", a: "種子", b: "植物", c: "蛹", d: "蝴蝶", distractors: ["鳥巢", "花粉", "魚群"] },
  { title: "保護用品", a: "陽光", b: "防曬乳", c: "雨水", d: "雨衣", distractors: ["雨傘", "毛巾", "手套"] },
  { title: "閱讀與媒介", a: "書", b: "閱讀", c: "音樂", d: "聆聽", distractors: ["觀看", "觸摸", "奔跑"] },
  { title: "食材與成品", a: "麵粉", b: "麵包", c: "牛奶", d: "乳酪", distractors: ["湯匙", "盤子", "火爐"] },
  { title: "交通與駕駛者", a: "火車", b: "司機", c: "飛機", d: "飛行員", distractors: ["船長", "乘客", "售票員"] },
  { title: "場所與活動", a: "圖書館", b: "借書", c: "游泳池", d: "游泳", distractors: ["跑步", "唱歌", "畫畫"] },
  { title: "動物與棲地", a: "魚", b: "海洋", c: "駱駝", d: "沙漠", distractors: ["森林", "河流", "草原"] },
  { title: "溫度程度", a: "溫暖", b: "炎熱", c: "微風", d: "強風", distractors: ["無風", "濃霧", "細雨"] },
  { title: "時間順序", a: "上午", b: "中午", c: "下午", d: "晚上", distractors: ["昨天", "明天", "午夜"] },
  { title: "數字平方", a: "2", b: "4", c: "3", d: "9", distractors: ["6", "8", "12"] },
  { title: "數字加倍", a: "4", b: "8", c: "7", d: "14", distractors: ["11", "21", "28"] },
  { title: "字母跳兩格", a: "A", b: "C", c: "D", d: "F", distractors: ["E", "G", "H"] },
  { title: "字母倒退", a: "H", b: "F", c: "M", d: "K", distractors: ["L", "N", "O"] },
  { title: "幾何邊數", a: "三角形", b: "3", c: "五邊形", d: "5", distractors: ["4", "6", "8"] },
  { title: "長度單位", a: "厘米", b: "公尺", c: "公克", d: "公斤", distractors: ["公升", "秒", "公里"] },
  { title: "數量單位", a: "一打", b: "12", c: "一雙", d: "2", distractors: ["10", "20", "24"] },
  { title: "白天與天體", a: "白天", b: "太陽", c: "夜晚", d: "月亮", distractors: ["星星", "雲朵", "彩虹"] },
  { title: "聲音與來源", a: "鐘", b: "鐘聲", c: "鼓", d: "鼓聲", distractors: ["鼓棒", "節拍", "舞台"] },
  { title: "清潔與工具", a: "掃地", b: "掃把", c: "擦窗", d: "抹布", distractors: ["水桶", "肥皂", "拖鞋"] },
  { title: "烹調與工具", a: "切菜", b: "菜刀", c: "煮飯", d: "鍋子", distractors: ["盤子", "冰箱", "餐巾"] },
  { title: "服裝與部位", a: "頭", b: "帽子", c: "手", d: "手套", distractors: ["鞋子", "圍巾", "襪子"] },
  { title: "植物與部位", a: "樹", b: "樹枝", c: "花", d: "花瓣", distractors: ["泥土", "花瓶", "種子"] },
  { title: "疾病與預防", a: "感冒", b: "休息", c: "蛀牙", d: "刷牙", distractors: ["跑步", "唱歌", "熬夜"] },
  { title: "方位與地圖", a: "東", b: "西", c: "北", d: "南", distractors: ["中", "旁", "外"] },
  { title: "形狀與名稱", a: "圓形", b: "圓", c: "正方形", d: "方", distractors: ["角", "線", "點"] },
  { title: "數列加三", a: "5", b: "8", c: "11", d: "14", distractors: ["12", "13", "15"] },
  { title: "數列減二", a: "10", b: "8", c: "6", d: "4", distractors: ["2", "3", "5"] },
  { title: "事情與結果", a: "播種", b: "發芽", c: "烘烤", d: "變熟", distractors: ["結冰", "融化", "下雨"] },
  { title: "交通與路線", a: "船", b: "河流", c: "火車", d: "鐵路", distractors: ["車站", "機場", "票根"] },
  { title: "問題與解法", a: "口渴", b: "喝水", c: "寒冷", d: "保暖", distractors: ["奔跑", "閱讀", "唱歌"] },
];

const ABSTRACT_SHAPE_BANKS = [
  ["○", "△", "□", "◇", "☆"],
  ["●", "▲", "■", "◆", "★"],
  ["＋", "×", "÷", "＝", "－"],
  ["♢", "♧", "♡", "♤", "☆"],
];

function pad(number) {
  return String(number).padStart(3, "0");
}

function rotate(values, amount) {
  const offset = ((amount % values.length) + values.length) % values.length;
  return values.slice(offset).concat(values.slice(0, offset));
}

function formatGroup(values) {
  return values.join("");
}

function formatSequence(values) {
  return values.join("－");
}

function unique(values) {
  return [...new Set(values)];
}

function optionsWithAnswer(correct, decoys, offset) {
  const values = unique([correct, ...decoys]);
  if (values.length < 4) {
    throw new Error("選項不足，無法形成四選一：correct=" + correct + "，decoys=" + JSON.stringify(decoys));
  }
  const selected = rotate(values.slice(0, 4), offset % 4);
  const correctIndex = selected.indexOf(correct);
  return {
    options: selected,
    answer: String.fromCharCode(65 + correctIndex) + ". " + correct,
  };
}

function formatEntry(index, title, type, question, answer) {
  const questionText = question
    .split("\n")
    .map((line) => "  " + line)
    .join("\n");
  const answerText = answer
    .split("\n")
    .map((line) => "  " + line)
    .join("\n");
  return [
    "### Q" + pad(index) + "：" + title,
    "- 題型：" + type,
    "- 題目：",
    questionText,
    "- 答案：",
    answerText,
    "",
  ].join("\n");
}

function buildMonday(index) {
  const theme = LOGIC_THEMES[(index - 1) % LOGIC_THEMES.length];
  const people = PEOPLE_SETS[Math.floor((index - 1) / LOGIC_THEMES.length) % PEOPLE_SETS.length];
  const permutationA = PERMUTATIONS[((index - 1) * 5 + 1) % PERMUTATIONS.length];
  const permutationB = PERMUTATIONS[((index - 1) * 2 + 3) % PERMUTATIONS.length];
  const clues = [];

  for (const personIndex of [0, 1]) {
    const targetA = permutationA[personIndex];
    const excludedA = [0, 1, 2].filter((itemIndex) => itemIndex !== targetA);
    const targetB = permutationB[personIndex];
    const excludedB = [0, 1, 2].filter((itemIndex) => itemIndex !== targetB);
    for (const excluded of excludedA) {
      clues.push(people[personIndex] + "的" + theme.labelA + "不是「" + theme.itemsA[excluded] + "」。");
    }
    for (const excluded of excludedB) {
      clues.push(people[personIndex] + "的" + theme.labelB + "不是「" + theme.itemsB[excluded] + "」。");
    }
  }

  const question = [
    "情境：" + people.join("、") + theme.intro + "。",
    "每個人的" + theme.labelA + "不同，" + theme.labelB + "也不同；每個項目恰好使用一次。",
    "已知：",
    ...clues.map((clue, clueIndex) => String(clueIndex + 1) + ". " + clue),
    "請找出三人的完整配對。",
  ].join("\n");

  const answer = people
    .map((person, personIndex) => {
      return (
        person +
        "：" +
        theme.labelA +
        "＝" +
        theme.itemsA[permutationA[personIndex]] +
        "；" +
        theme.labelB +
        "＝" +
        theme.itemsB[permutationB[personIndex]]
      );
    })
    .join("\n");

  return {
    title: theme.title + "（唯一解）",
    type: "邏輯題",
    question,
    answer: "唯一答案：\n" + answer,
    solutionCount: countMondaySolutions(permutationA, permutationB),
  };
}

function countMondaySolutions(targetA, targetB) {
  let count = 0;
  for (const candidateA of PERMUTATIONS) {
    for (const candidateB of PERMUTATIONS) {
      const valid = [0, 1].every((personIndex) => {
        const excludedA = [0, 1, 2].filter((itemIndex) => itemIndex !== targetA[personIndex]);
        const excludedB = [0, 1, 2].filter((itemIndex) => itemIndex !== targetB[personIndex]);
        return !excludedA.includes(candidateA[personIndex]) && !excludedB.includes(candidateB[personIndex]);
      });
      if (valid) {
        count += 1;
      }
    }
  }
  return count;
}

function buildTuesday(index) {
  const family = (index - 1) % 12;
  const bank = ABSTRACT_SHAPE_BANKS[Math.floor((index - 1) / 12) % ABSTRACT_SHAPE_BANKS.length];
  let title;
  let question;
  let correct;
  let decoys;

  if (family === 0) {
    const base = rotate(bank.slice(0, 3), index % 3);
    const next = rotate(base, 1);
    const nextNext = rotate(base, 2);
    correct = formatGroup(next);
    title = "三符號循環";
    question = "符號序列：\n" + formatGroup(next) + " → " + formatGroup(nextNext) + " → " + formatGroup(base) + " → ？\n每一步都把最左邊的符號移到最右邊。";
    decoys = [
      formatGroup(base),
      formatGroup(nextNext),
      formatGroup([base[0], base[2], base[1]]),
    ];
  } else if (family === 1) {
    const directions = ["↑", "→", "↓", "←"];
    const start = index % 4;
    const sequence = [0, 1, 2, 3].map((step) => directions[(start + step) % 4]);
    correct = directions[start];
    title = "方向旋轉";
    question = "方向序列：\n" + sequence.join("、") + "、？\n方向每次順時針轉九十度。";
    decoys = directions.filter((direction) => direction !== correct);
  } else if (family === 2) {
    const firstPair = FILLABLE_SHAPE_PAIRS[index % FILLABLE_SHAPE_PAIRS.length];
    const secondPair = FILLABLE_SHAPE_PAIRS[(index + 1) % FILLABLE_SHAPE_PAIRS.length];
    const thirdPair = FILLABLE_SHAPE_PAIRS[(index + 2) % FILLABLE_SHAPE_PAIRS.length];
    const shape = firstPair[0];
    const filled = firstPair[1];
    const nextShape = secondPair[0];
    const thirdShape = thirdPair[0];
    correct = thirdPair[1];
    title = "空心與實心交替";
    question = "圖形序列：\n" + shape + "、" + filled + "、" + nextShape + "、" + secondPair[1] + "、" + thirdShape + "、？\n先換圖形，再交替空心與實心。";
    decoys = unique(FILLABLE_SHAPE_PAIRS.flat()).filter((value) => value !== correct).slice(0, 3);
  } else if (family === 3) {
    const shape = bank[(index + 1) % bank.length];
    const count = 2 + (index % 4);
    correct = shape.repeat(count + 2);
    title = "數量遞增";
    question = "圖形數量：\n" + shape.repeat(count - 1) + " → " + shape.repeat(count) + " → " + shape.repeat(count + 1) + " → ？\n每一步增加一個相同圖形。";
    decoys = [shape.repeat(count - 1), shape.repeat(count), shape.repeat(count + 1)];
  } else if (family === 4) {
    const first = [bank[0], bank[1]];
    const second = [bank[2], bank[3]];
    const third = [bank[4], bank[0]];
    correct = formatGroup(third.slice().reverse());
    title = "成對交換";
    question = "符號序列：\n" + formatGroup(first) + "、" + formatGroup(first.slice().reverse()) + "、" + formatGroup(second) + "、" + formatGroup(second.slice().reverse()) + "、" + formatGroup(third) + "、？\n每一對都會交換左右位置。";
    decoys = [formatGroup(third), formatGroup(second), formatGroup(first)];
  } else if (family === 5) {
    const start = index % bank.length;
    const row1 = [bank[start], bank[(start + 1) % bank.length]];
    const row2 = [bank[(start + 1) % bank.length], bank[(start + 2) % bank.length]];
    const row3 = [bank[(start + 2) % bank.length], bank[(start + 3) % bank.length]];
    correct = formatGroup([bank[(start + 3) % bank.length], bank[(start + 4) % bank.length]]);
    title = "矩陣平移";
    question = "抽象矩陣（每列由左到右向前移一格）：\n" + formatGroup(row1) + "\n" + formatGroup(row2) + "\n" + formatGroup(row3) + "\n下一列應為？";
    decoys = [
      formatGroup(row3),
      formatGroup(row1.slice().reverse()),
      formatGroup([bank[(start + 4) % bank.length], bank[(start + 3) % bank.length]]),
    ];
  } else if (family === 6) {
    const base = [bank[0], bank[1], bank[2], bank[3]];
    const groups = [0, 1, 2].map((step) => formatGroup(rotate(base, step)));
    correct = formatGroup(rotate(base, 3));
    title = "四格循環";
    question = "四格符號：\n" + groups.join(" → ") + " → ？\n每次向左循環移動一格。";
    decoys = [formatGroup(base), formatGroup(rotate(base, 1)), formatGroup(rotate(base, 2))];
  } else if (family === 7) {
    const arrows = ["↑", "↗", "→", "↘", "↓", "↙", "←", "↖"];
    const start = index % 8;
    const sequence = [0, 1, 2, 3, 4].map((step) => arrows[(start + step) % 8]);
    correct = arrows[(start + 5) % 8];
    title = "八方向轉動";
    question = "箭頭序列：\n" + sequence.join("、") + "、？\n每次順時針轉四十五度。";
    decoys = arrows.filter((arrow) => arrow !== correct).slice(0, 3);
  } else if (family === 8) {
    const pairA = [bank[0], bank[1]];
    const pairB = [bank[2], bank[3]];
    const pairC = [bank[1], bank[4]];
    correct = formatGroup(pairC.slice().reverse());
    title = "鏡像配對";
    question = "鏡像序列：\n" + formatGroup(pairA) + "、" + formatGroup(pairA.slice().reverse()) + "、" + formatGroup(pairB) + "、" + formatGroup(pairB.slice().reverse()) + "、" + formatGroup(pairC) + "、？";
    decoys = [formatGroup(pairC), formatGroup(pairA), formatGroup(pairB)];
  } else if (family === 9) {
    const start = index % bank.length;
    const values = [0, 1, 2, 3].map((offset) => bank[(start + offset) % bank.length]);
    correct = values.join("");
    title = "圖形嵌套";
    question = "嵌套序列：\n" + values.slice(0, 1).join("") + " → " + values.slice(0, 2).join("") + " → " + values.slice(0, 3).join("") + " → " + values.join("") + " → ？\n每一步再加入下一個圖形。";
    const next = bank[(start + 4) % bank.length];
    correct = values.join("") + next;
    decoys = [values.slice(0, 3).join(""), next + values.join(""), values.join("")];
  } else if (family === 10) {
    const start = index % bank.length;
    const odd = bank[start];
    const even = bank[(start + 1) % bank.length];
    const third = bank[(start + 2) % bank.length];
    correct = bank[(start + 3) % bank.length];
    title = "奇偶位置";
    question = "交錯序列：\n" + odd + "、" + even + "、" + odd + "、" + third + "、" + odd + "、？\n奇數位置固定同一符號，偶數位置依序前進。";
    decoys = [odd, even, third];
  } else {
    const start = index % bank.length;
    const values = [0, 1, 2, 1, 0, 1].map((offset) => bank[(start + offset) % bank.length]);
    correct = bank[(start + 2) % bank.length];
    title = "往返鏡像";
    question = "往返序列：\n" + values.join(" → ") + " → ？\n序列先向前，再沿相同路徑折返。";
    decoys = [bank[start], bank[(start + 1) % bank.length], bank[(start + 3) % bank.length]];
  }

  const choiceData = optionsWithAnswer(correct, decoys, index);
  const questionWithChoices = [
    question,
    "選項：",
    ...choiceData.options.map((option, optionIndex) => String.fromCharCode(65 + optionIndex) + ". " + option),
  ].join("\n");
  return {
    title,
    type: "抽象題",
    question: questionWithChoices,
    answer: choiceData.answer,
    optionCount: choiceData.options.length,
  };
}

function buildWednesday(index) {
  const item = ANALOGIES[(index - 1) % ANALOGIES.length];
  const choiceData = optionsWithAnswer(item.d, item.distractors, index + 1);
  const question = [
    item.a + "：" + item.b + " ＝ " + item.c + "：？",
    "選項：",
    ...choiceData.options.map((option, optionIndex) => String.fromCharCode(65 + optionIndex) + ". " + option),
  ].join("\n");
  return {
    title: item.title,
    type: "類比題",
    question,
    answer: choiceData.answer,
    optionCount: choiceData.options.length,
  };
}

function buildThursday(index) {
  const length = 4 + ((index - 1) % 4);
  const sequence = Array.from({ length }, (_, offset) => String((index * 7 + offset * 3 + 1) % 10));
  return {
    title: "倒背數字序列",
    type: "工作記憶（倒背）",
    question: "工作記憶（倒背）\n請記住並從最後一個開始倒背：" + formatSequence(sequence),
    answer: formatSequence(sequence.slice().reverse()),
  };
}

function buildFriday(index) {
  const zeroBased = index - 1;
  const a = 10 + ((zeroBased * 37 + 11) % 90);
  const b = 10 + ((zeroBased * 53 + 23) % 90);
  const c = 10 + ((zeroBased * 71 + 47) % 90);
  return {
    title: "三個兩位數相加",
    type: "心算",
    question: "請計算：" + a + " + " + b + " + " + c + " ＝？",
    answer: String(a + b + c),
    operands: [a, b, c],
  };
}

function validate(entriesByDeck) {
  for (const deck of DECKS) {
    const entries = entriesByDeck[deck.name];
    if (entries.length !== COUNT) {
      throw new Error(deck.name + " 題數不是 " + COUNT + "，實際為 " + entries.length);
    }
    for (const [index, entry] of entries.entries()) {
      if (!entry.question || !entry.answer) {
        throw new Error(deck.name + " Q" + pad(index + 1) + " 缺少題目或答案");
      }
    }
  }

  for (const entry of entriesByDeck.Monday) {
    if (entry.solutionCount !== 1) {
      throw new Error("Monday 存在非唯一解題目：" + entry.title);
    }
  }

  for (const entry of entriesByDeck.Tuesday.concat(entriesByDeck.Wednesday)) {
    if (entry.optionCount !== 4) {
      throw new Error("選擇題不是四選一：" + entry.title);
    }
  }

  for (const entry of entriesByDeck.Friday) {
    const matches = entry.question.match(/(\d{2}) \+ (\d{2}) \+ (\d{2})/);
    if (!matches) {
      throw new Error("Friday 題目不是三個兩位數相加：" + entry.question);
    }
    const expected = Number(matches[1]) + Number(matches[2]) + Number(matches[3]);
    if (entry.answer !== String(expected)) {
      throw new Error("Friday 答案錯誤：" + entry.question);
    }
  }
}

function buildMarkdown(entriesByDeck) {
  const lines = [
    "---",
    "title: BrainQuiz 2027",
    "year: 2027",
    "format: markdown",
    "schedule: Monday-Friday",
    "entries_per_weekday: 365",
    "answer_policy: Monday 題目均由題面線索唯一決定",
    "---",
    "",
    "# BrainQuiz 2027 題庫",
    "",
    "本檔以 Markdown 保存題庫，沿用原題庫 Monday 到 Friday 各 365 題的結構。",
    "每一題都有固定編號、題型、題目與答案，方便人工閱讀、版本控制與後續轉檔。",
    "",
    "## 題型規則",
    "",
    "- Monday：邏輯題。故事情境可變化，線索設計為唯一解。",
    "- Tuesday：抽象題。以符號、方向、循環、鏡像與矩陣規律為主。",
    "- Wednesday：類比題。從詞語、數字、字母或圖形關係找出對應答案。",
    "- Thursday：工作記憶（倒背）。記住 4 到 7 個數字並反向作答。",
    "- Friday：心算。每題固定為兩位數＋兩位數＋兩位數。",
    "",
  ];

  for (const deck of DECKS) {
    lines.push("## " + deck.name + "｜" + deck.type);
    lines.push("");
    for (const entry of entriesByDeck[deck.name]) {
      lines.push(entry.markdown);
    }
  }
  return lines.join("\n");
}

const entriesByDeck = {
  Monday: Array.from({ length: COUNT }, (_, index) => {
    const entry = buildMonday(index + 1);
    return { ...entry, markdown: formatEntry(index + 1, entry.title, entry.type, entry.question, entry.answer) };
  }),
  Tuesday: Array.from({ length: COUNT }, (_, index) => {
    const entry = buildTuesday(index + 1);
    return { ...entry, markdown: formatEntry(index + 1, entry.title, entry.type, entry.question, entry.answer) };
  }),
  Wednesday: Array.from({ length: COUNT }, (_, index) => {
    const entry = buildWednesday(index + 1);
    return { ...entry, markdown: formatEntry(index + 1, entry.title, entry.type, entry.question, entry.answer) };
  }),
  Thursday: Array.from({ length: COUNT }, (_, index) => {
    const entry = buildThursday(index + 1);
    return { ...entry, markdown: formatEntry(index + 1, entry.title, entry.type, entry.question, entry.answer) };
  }),
  Friday: Array.from({ length: COUNT }, (_, index) => {
    const entry = buildFriday(index + 1);
    return { ...entry, markdown: formatEntry(index + 1, entry.title, entry.type, entry.question, entry.answer) };
  }),
};

validate(entriesByDeck);
await fs.writeFile(OUTPUT, buildMarkdown(entriesByDeck), "utf8");

console.log(
  JSON.stringify(
    {
      output: OUTPUT,
      counts: Object.fromEntries(DECKS.map((deck) => [deck.name, entriesByDeck[deck.name].length])),
      total: DECKS.reduce((sum, deck) => sum + entriesByDeck[deck.name].length, 0),
      mondayUniqueSolutions: entriesByDeck.Monday.every((entry) => entry.solutionCount === 1),
      fridayTwoDigitAdds: entriesByDeck.Friday.every((entry) => entry.operands.every((value) => value >= 10 && value <= 99)),
    },
    null,
    2,
  ),
);
