/* ============================================================
 * data.js —— 数据层（循证临床简报版）
 * 集中存放：8 篇 2020 年后权威文献、Stanford A/B 型说明、
 * 两幅 Canvas 图表数据、健康风险自测题库，以及 2027 年
 * 升级《心血管危重症循证科普网》的扩展预留说明。
 * 本文件不操作 DOM，只提供只读数据常量。
 * ============================================================ */

/* ---------- 文献档案（8 篇，2020 年之后） ----------
 * kind: "center" 顶级医疗中心 | "journal" 国际权威期刊
 */
const PAPERS = [
  {
    id: 1, year: 2025, kind: "center", org: "Mayo Clinic",
    title: "Aortic dissection - Symptoms and causes",
    cite: "Mayo Clinic Staff",
    gist: "梅奥诊所公众教育页：系统介绍主动脉夹层的典型症状（突发剧烈撕裂样胸背痛）、病因与高危因素，并强调出现症状应立即呼叫急救。",
    url: "https://www.mayoclinic.org/diseases-conditions/aortic-dissection/symptoms-causes/syc-20369496"
  },
  {
    id: 2, year: 2025, kind: "center", org: "Mayo Clinic",
    title: "Aortic dissection - Diagnosis and treatment",
    cite: "Mayo Clinic Staff",
    gist: "梅奥诊所诊疗页：介绍增强 CT、经食道超声与磁共振等确诊手段，以及药物控制、外科手术、腔内修复的治疗原则与长期随访要求。",
    url: "https://www.mayoclinic.org/diseases-conditions/aortic-dissection/diagnosis-treatment/drc-20369499"
  },
  {
    id: 3, year: 2024, kind: "center", org: "Cleveland Clinic",
    title: "Aortic Dissection: Symptoms & Treatment",
    cite: "Cleveland Clinic",
    gist: "克利夫兰医学中心专题页：用通俗语言梳理夹层的分型、症状识别、急诊评估与手术 / 介入治疗选择，提醒公众及时就医的重要性。",
    url: "https://my.clevelandclinic.org/health/diseases/16743-aortic-dissection"
  },
  {
    id: 4, year: 2024, kind: "journal", org: "European Heart Journal",
    title: "2024 ESC Guidelines for the management of peripheral arterial and aortic diseases",
    cite: "Mazzolai L, Teixido-Tura G, et al. · Vol. 45, Issue 36, pp. 3538–3700",
    gist: "欧洲心脏病学会 2024 版外周动脉与主动脉疾病管理指南：给出主动脉夹层等急性主动脉综合征的诊断流程、危险分层与治疗推荐，是本站内容的重要依据。",
    url: "https://academic.oup.com/eurheartj/article/45/36/3538/7738955"
  },
  {
    id: 5, year: 2023, kind: "center", org: "Mass General Brigham",
    title: "Thoracic Aortic Program: Aortic Dissection & Multidisciplinary Care",
    cite: "Mass General Brigham",
    gist: "麻省总医院布里格姆胸主动脉中心介绍：心外科、血管外科、影像与麻醉等多学科团队协作救治主动脉夹层的诊疗模式。",
    url: "https://www.massgeneralbrigham.org/en/services/thoracic-aortic"
  },
  {
    id: 6, year: 2022, kind: "journal", org: "The Lancet / eClinicalMedicine",
    title: "Preoperative and intraoperative risk factors of postoperative stroke in total aortic arch replacement and stent elephant trunk implantation",
    cite: "Lai H, Li J, Wang C, Sun Y, et al. · Vol. 47, 101416",
    gist: "全主动脉弓置换联合支架象鼻手术的围术期研究：分析术后脑卒中的术前与术中危险因素，为复杂 A 型夹层的手术决策提供循证参考。",
    url: "https://doi.org/10.1016/j.eclinm.2022.101416"
  },
  {
    id: 7, year: 2021, kind: "journal", org: "Nature Reviews Cardiology",
    title: "Epidemiology and management of aortic disease: aortic aneurysms and acute aortic syndromes",
    cite: "Bossone E, Eagle KA · Vol. 18, pp. 331–348",
    gist: "权威综述：系统总结主动脉瘤与急性主动脉综合征（含夹层）的流行病学、危险因素分布与全程管理策略，本站图表科普口径主要参考此类综述。",
    url: "https://doi.org/10.1038/s41569-020-00472-6"
  },
  {
    id: 8, year: 2020, kind: "center", org: "Massachusetts General Hospital",
    title: "Frozen Elephant Trunk Procedure for Acute Type B Aortic Dissection",
    cite: "Axtell A, Jassar A, et al. · Mass General Advances in Motion",
    gist: "麻省总医院临床进展报道：介绍冷冻象鼻支架技术在急性 B 型主动脉夹层中的应用，展示复杂夹层的外科与腔内杂交治疗思路。",
    url: "https://advances.massgeneral.org/cardiovascular/journal.aspx?id=1612"
  }
];

/* ---------- Stanford A / B 型交互数据 ---------- */
const STANFORD_TYPES = {
  a: {
    name: "Stanford A 型",
    range: "破口位于升主动脉，或夹层累及升主动脉（可同时波及主动脉弓与降主动脉）。",
    danger: "极高危",
    level: 96,
    plan: "确诊后应急诊外科开放手术：切除含破口的升主动脉段并置换人工血管，必要时同期处理主动脉瓣或行全弓置换加象鼻支架手术。",
    tip: "急性 A 型夹层未手术时病死率随时间迅速攀升，是必须争分夺秒的心血管外科急症。"
  },
  b: {
    name: "Stanford B 型",
    range: "破口位于左锁骨下动脉开口以远的降主动脉，夹层仅累及降主动脉，不波及升主动脉。",
    danger: "高危",
    level: 68,
    plan: "以严密内科治疗为基础；复杂性 B 型（破裂、器官缺血、疼痛或血压难控）需急诊 TEVAR 覆膜支架腔内修复，非复杂性 B 型先控压控率并择期评估。",
    tip: "同样需要住院监护：严格降压、控制心率并动态复查影像，警惕夹层进展或破裂。"
  }
};

/* ---------- Canvas 图表数据（科普示意口径，可重叠、和不为 100%） ---------- */
const RISK_FACTORS = {
  labels: ["高血压", "动脉粥样硬化", "既往心脏手术史", "二叶式主动脉瓣", "遗传性结缔组织病"],
  values: [80, 31, 15, 9, 6],
  colors: ["#D9383A", "#0F4C81", "#2E76AE", "#6BA5CE", "#A8CBE4"]
};

const AGE_FACTORS = {
  labels: ["40 岁以下", "40–59 岁", "60 岁及以上"],
  series: [
    { name: "高血压主导", color: "#D9383A", values: [25, 65, 82] },
    { name: "遗传 / 先天畸形主导", color: "#0F4C81", values: [60, 25, 8] },
    { name: "其他因素", color: "#A8CBE4", values: [15, 10, 10] }
  ]
};

/* ---------- 健康风险自测题库 ----------
 * emergency: true -> 选「是」直接触发红色急症预警
 * yesScore：其余题目选「是」时的累加分值
 */
const RISK_QUESTIONS = [
  { id: "pain",    emergency: true, yesScore: 0, text: "您现在是否正经历突发、剧烈的胸背部撕裂样或刀割样疼痛？" },
  { id: "bp",      yesScore: 2, text: "您是否患有高血压且长期未得到良好控制（如多次测量 ≥ 140/90 mmHg）？" },
  { id: "gene",    yesScore: 2, text: "您或直系亲属是否患有马凡综合征、Loeys-Dietz 综合征等遗传性结缔组织病？" },
  { id: "heart",   yesScore: 2, text: "您是否被诊断过二叶式主动脉瓣、主动脉缩窄或主动脉瘤等主动脉结构异常？" },
  { id: "family",  yesScore: 1, text: "您的直系亲属中是否有人发生过主动脉夹层或不明原因猝死？" },
  { id: "smoke",   yesScore: 1, text: "您是否长期吸烟（或已戒烟但烟龄超过 10 年）？" },
  { id: "age",     yesScore: 1, text: "您的年龄是否在 60 岁以上？" },
  { id: "strain",  yesScore: 1, text: "您是否经常进行剧烈负重、爆发性用力，或情绪激动时血压明显升高？" }
];

/* ---------- 2027 年扩展预留 ----------
 * 升级为《心血管危重症循证科普网》时：
 *   1) 在此追加 CHD_DATA（先心病分型、病因、诊疗与文献）；
 *   2) components.js 的 NAV_ITEMS 把「先心病专区」改为 href: "chd.html"；
 *   3) 新增 chd.html 并复用现有 css/ 与公共脚本即可。
 * 现有页面与样式变量无需改动。
 */
const CHD_PLAN = {
  page: "chd.html",
  modules: ["先心病分型图解", "高危因素与筛查", "诊疗与随访", "文献检索"]
};
