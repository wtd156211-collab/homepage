const projects = [
  {
    id: "yunlan",
    featured: true,
    meta: "2026.01 - 2026.06",
    image: "/assets/stitch/work-featured.jpg",
    hero: "/assets/stitch/detail-hero.jpg",
    title: "云岚到家家政服务平台",
    role: "Java 后端开发",
    summary: "面向家政 O2O 场景的一站式服务平台，覆盖搜索、预约、支付、优惠券、派单抢单和订单查询。",
    desc: "参与订单、搜索、支付、优惠券和超时取消等核心业务。",
    tags: ["Java 后端", "Spring Cloud Alibaba", "Redis", "RabbitMQ", "Elasticsearch"],
    problem: "订单链路长，涉及预约下单、支付、取消、超时处理和服务搜索，接口稳定性要求高。",
    solution: "围绕订单状态流转拆分接口，配合 Redis 缓存、RabbitMQ 异步处理和 Elasticsearch 搜索优化。",
    contribution: "参与订单模块开发，完成服务搜索、预约下单、订单支付、取消订单和超时自动取消等业务。",
    result: "形成完整后端业务闭环，提升了我对真实业务状态、数据库设计和接口联调的理解。",
    background: "系统分为运营端、用户端、家政机构端和个人服务端，通过微服务架构承载服务搜索、预约下单、微信支付、优惠券领取、抢单派单、订单取消退款、订单查询和数据统计等业务。",
    functions: [
      { title: "订单流程", text: "服务搜索、预约下单、支付、取消订单、超时订单自动取消。" },
      { title: "搜索同步", text: "使用 Canal + RabbitMQ 同步 MySQL 数据到 Elasticsearch。" },
      { title: "高并发抢券", text: "使用 Redis + Lua 完成库存扣减与抢券记录写入。" },
      { title: "重复提交控制", text: "使用 Redisson 分布式锁降低重复创建订单风险。" }
    ],
    responsibilities: [
      "参与订单模块开发，实现服务搜索、预约下单、订单支付、取消订单和超时自动取消流程。",
      "使用 RabbitMQ 延迟消息处理超时未支付订单和超时未指派订单自动取消。",
      "基于联合索引、覆盖索引和 Redis 缓存优化小程序端订单列表滚动查询性能。"
    ],
    challenge: "订单、抢券和搜索链路同时涉及并发、数据一致性和查询效率，容易出现重复提交、库存超卖和搜索数据滞后。",
    outcomes: [
      { value: "O2O", label: "业务场景" },
      { value: "4端", label: "系统角色" },
      { value: "6+", label: "核心模块" }
    ],
    sourceUrl: "https://github.com/",
    demoUrl: "",
    sourceModules: ["订单模块", "搜索同步", "优惠券链路", "Redis 缓存", "RabbitMQ 延迟队列"]
  },
  {
    id: "jiuzhou",
    meta: "2025.09 - 2026.01",
    image: "/assets/stitch/work-lumina.jpg",
    hero: "/assets/stitch/work-lumina.jpg",
    title: "九州养老系统",
    role: "全栈开发",
    summary: "面向养老院业务场景的管理平台，覆盖管理后台与家属端完整业务流程。",
    desc: "覆盖来访、入住、退住、服务记录、缴费和家属端等养老院业务流程。",
    tags: ["全栈", "Vue3", "Spring Boot", "Spring Security", "MySQL", "Redis"],
    problem: "养老院业务角色多、表单链路多，后台页面需要同时兼顾录入效率和数据准确性。",
    solution: "使用 Vue3 与 Element Plus 构建后台页面，后端通过 Spring Boot 提供业务接口与权限校验。",
    contribution: "参与后台页面、表格、表单、接口联调和基础权限流程开发，整理业务字段和交互状态。",
    result: "沉淀了前后端联调、后台管理系统开发和业务表单设计经验。",
    background: "平台支持来访管理、入住管理、退住管理、在住老人管理、服务记录、缴费管理等功能，管理后台服务养老院员工，家属端服务老人家属。",
    functions: [
      { title: "入住退住", text: "梳理并开发入住登记、退住办理、在住老人管理流程。" },
      { title: "权限控制", text: "配置角色权限、菜单权限和接口权限。" },
      { title: "数据查询", text: "完成分页查询、条件筛选、多表关联和业务数据封装。" },
      { title: "文件存储", text: "集成 OSS 管理老人头像和相关证明材料。" }
    ],
    responsibilities: [
      "参与需求分析与数据库设计，梳理来访、入住、退住、缴费等核心业务。",
      "基于若依框架完成后台管理端老人信息、服务记录和订单管理模块。",
      "使用 Redis 缓存验证码、登录状态和高频访问数据，减少数据库重复查询。"
    ],
    challenge: "养老业务流程长、角色多，后台管理端需要同时兼顾权限控制、数据查询效率和操作可理解性。",
    outcomes: [
      { value: "2端", label: "管理/家属" },
      { value: "6类", label: "业务模块" },
      { value: "全栈", label: "开发职责" }
    ],
    sourceUrl: "https://github.com/",
    demoUrl: "",
    sourceModules: ["老人信息", "入住退住", "缴费管理", "权限配置", "家属端接口"]
  },
  {
    id: "contest",
    meta: "2026.01 - 2026.04",
    image: "/assets/stitch/work-titan.jpg",
    hero: "/assets/stitch/work-titan.jpg",
    title: "竞赛与奖状信息管理系统",
    role: "后端 / 小程序开发",
    summary: "基于 Flask 的高校竞赛与奖项信息管理系统，支持证书识别、结构化抽取和成果统计。",
    desc: "支持 OCR 识别、LLM 结构化抽取、成果管理和统计分析。",
    tags: ["小程序", "AI", "OCR", "Flask", "LLM"],
    problem: "证书和奖状信息来源不统一，手工录入效率低，统计分析难以标准化。",
    solution: "引入 OCR 做图片识别，再结合 LLM 将识别结果整理为结构化字段。",
    contribution: "参与后端接口、识别流程、字段抽取和小程序页面对接，完成基础成果管理能力。",
    result: "积累了 AI 能力接入业务系统、小程序联调和数据结构化处理经验。",
    background: "系统面向管理员、教师和学生三类角色，支持竞赛报名、奖项证书管理、专利/软著记录管理、数据统计分析，以及 PDF/图片证书的 OCR 识别。",
    functions: [
      { title: "文档识别", text: "支持 PDF/图片证书上传后的 OCR 文本提取。" },
      { title: "类型判断", text: "识别奖状、专利、软件著作权等多类成果文件。" },
      { title: "结构化抽取", text: "结合模板匹配与 LLM 抽取获奖信息。" },
      { title: "规则校验", text: "将非结构化内容转换为可查询、可统计的数据。" }
    ],
    responsibilities: [
      "参与智能文档识别模块开发，完成 OCR、文档类型识别、模板匹配和规则校验。",
      "使用 PyMuPDF、Pillow 和 LLM 信息抽取能力减少人工录入成本。",
      "使用 Pytest 与 Flask test_client 对核心接口进行基础测试。"
    ],
    challenge: "证书格式差异大，图片/PDF 内容质量不稳定，直接人工录入成本高且容易出错。",
    outcomes: [
      { value: "3类", label: "用户角色" },
      { value: "OCR", label: "识别能力" },
      { value: "LLM", label: "抽取辅助" }
    ],
    sourceUrl: "https://github.com/",
    demoUrl: "",
    sourceModules: ["OCR 识别", "LLM 抽取", "成果统计", "Flask 接口", "小程序联调"]
  }
];

const reportSections = [
  { key: "problem", label: "01 问题" },
  { key: "solution", label: "02 方案" },
  { key: "contribution", label: "03 贡献" },
  { key: "result", label: "04 结果" }
];

function withReportSections(project) {
  return {
    ...project,
    reportSections: reportSections.map((section) => ({
      label: section.label,
      body: project[section.key]
    }))
  };
}

function getProjects() {
  return projects.map(withReportSections);
}

function findProjectById(id) {
  return getProjects().find((project) => project.id === id) || null;
}

function getProjectById(id) {
  return findProjectById(id) || getProjects()[0];
}

module.exports = {
  getProjects,
  getProjectById,
  findProjectById,
  reportSections
};
