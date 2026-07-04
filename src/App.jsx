import { useMemo, useState } from "react";
import {
  IconArrowRight,
  IconAward,
  IconBrandGithub,
  IconBrandVue,
  IconBriefcase,
  IconBuildingStore,
  IconChevronDown,
  IconClipboardCheck,
  IconCloud,
  IconCode,
  IconCopy,
  IconDatabase,
  IconDownload,
  IconExternalLink,
  IconFileCode,
  IconHeartHandshake,
  IconHome,
  IconMail,
  IconMapPin,
  IconMessageCircle,
  IconPhone,
  IconRocket,
  IconSchool,
  IconSearch,
  IconShieldCheck,
  IconSparkles,
  IconStack2,
  IconTerminal2,
} from "@tabler/icons-react";

const navItems = [
  ["home", "首页"],
  ["projects", "项目"],
  ["skills", "技能栈"],
  ["experience", "经历"],
  ["honors", "荣誉"],
  ["about", "关于我"],
  ["contact", "联系我"],
];

const techTags = [
  "Spring Boot",
  "Spring Cloud Alibaba",
  "MySQL",
  "Redis",
  "RabbitMQ",
  "Elasticsearch",
  "Vue3",
];

const highlights = [
  {
    icon: IconFileCode,
    title: "接口落地",
    text: "熟悉 RESTful 规范, 高内聚低耦合设计",
  },
  {
    icon: IconDatabase,
    title: "数据与缓存",
    text: "MySQL + Redis, 保障数据一致与性能",
  },
  {
    icon: IconMessageCircle,
    title: "消息与搜索",
    text: "RabbitMQ 异步解耦, Elasticsearch 提升检索",
  },
  {
    icon: IconRocket,
    title: "工程化部署",
    text: "Nginx 部署, 熟悉上线与联调流程",
  },
  {
    icon: IconSchool,
    title: "持续学习",
    text: "关注业务与技术趋势, 不断沉淀成长",
  },
];

const projects = [
  {
    id: "yunlan",
    icon: IconHome,
    title: "云岚到家家政服务平台",
    role: "Java 后端开发",
    time: "2026.01 - 2026.06",
    stack: ["Spring Cloud Alibaba", "Spring Boot", "MyBatis-Plus", "MySQL", "Redis", "RabbitMQ", "Elasticsearch", "Nginx"],
    summary:
      "面向家政服务场景的一站式 O2O 平台, 覆盖服务搜索、预约下单、微信支付、优惠券、抢单派单、订单查询和数据统计。",
    modules: [
      ["订单支付与超时取消", "基于时间状态机 + 延迟队列, 自动取消超时未支付订单。"],
      ["Redis + Lua 抢券", "原子扣减库存并写入抢券记录, 降低高并发超卖风险。"],
      ["Elasticsearch 服务搜索", "支持关键词检索与服务筛选, 提升服务查找效率。"],
      ["Redisson 防重复提交", "预约下单流程加分布式锁, 避免短时间重复创建订单。"],
    ],
    detail:
      "参与订单核心链路开发, 完成搜索、下单、支付、取消、查询和性能优化。通过 Canal + RabbitMQ 同步 MySQL 数据到 ES, 并使用联合索引、覆盖索引和 Redis 缓存优化订单列表滚动查询。",
  },
  {
    id: "jiuzhou",
    icon: IconHeartHandshake,
    title: "九州养老系统",
    role: "全栈开发",
    time: "2025.09 - 2026.01",
    stack: ["Vue3", "Element Plus", "Java", "Spring Boot", "Spring Security", "若依", "MySQL", "Redis", "OSS"],
    summary:
      "养老院业务管理平台, 包含管理后台与家属端, 覆盖来访、入住、退住、老人管理、服务记录和缴费。",
    modules: [
      ["若依权限体系", "配置角色、菜单和接口权限, 满足不同岗位操作控制。"],
      ["多表业务查询", "使用 MyBatis / MyBatis-Plus 完成分页、筛选和数据封装。"],
      ["OSS 文件上传", "管理老人头像、证明材料等文件上传与访问。"],
      ["Redis 高频缓存", "缓存验证码、登录状态和高频访问数据。"],
    ],
    detail:
      "参与需求分析与数据库设计, 梳理养老院从参观来访到退住办理的完整业务流程, 并完成后台管理端核心模块和家属端联调。",
  },
  {
    id: "awards",
    icon: IconAward,
    title: "竞赛与奖状信息管理系统",
    role: "后端工程师 / 小程序开发",
    time: "2026.01 - 2026.04",
    stack: ["Python", "Flask", "SQLite", "PyMuPDF", "Pillow", "OCR", "LLM", "Pytest"],
    summary:
      "高校竞赛成果管理系统, 支持竞赛报名、证书管理、成果统计和证书文件智能识别。",
    modules: [
      ["OCR/LLM 证书抽取", "从 PDF/图片中提取文本并结构化入库。"],
      ["文档类型识别", "识别奖状、专利、软著等多类成果文件。"],
      ["规则校验", "对抽取结果进行字段校验与模板匹配。"],
      ["测试覆盖", "使用 Pytest 和 Flask test_client 验证核心接口。"],
    ],
    detail:
      "开发智能文档识别模块, 将非结构化证书内容转换为可查询、可统计的数据, 减少人工录入成本, 提升成果管理效率。",
  },
];

const skillGroups = [
  {
    id: "backend",
    label: "后端",
    skills: ["Java", "Spring Boot", "Spring Security", "MyBatis", "MyBatis-Plus", "若依框架", "RESTful API"],
  },
  {
    id: "middleware",
    label: "中间件",
    skills: ["Redis", "Redis + Lua", "Redisson", "RabbitMQ", "Elasticsearch", "Canal", "Nginx"],
  },
  {
    id: "database",
    label: "数据库",
    skills: ["MySQL", "SQL", "分页查询", "多表关联", "索引优化", "事务理解"],
  },
  {
    id: "frontend",
    label: "前端",
    skills: ["Vue3", "Element Plus", "Axios", "Vue Router", "表单校验", "接口联调"],
  },
  {
    id: "tools",
    label: "工具与其他",
    skills: ["OSS", "微信登录", "微信支付", "华为云 IoTDA", "Flask", "OCR", "LLM 接口"],
  },
];

const timeline = [
  {
    time: "2023.09 - 至今",
    title: "福州大学至诚学院",
    desc: "计算机科学与技术本科, 主修 Java 程序设计、数据库原理、Web 前端开发、软件工程、计算机网络等。",
  },
  {
    time: "专业排名",
    title: "成绩排名前 5%",
    desc: "多次获得校级 / 院级计算机专项奖学金, 参与省级 / 校级计算机设计大赛并负责核心开发与联调。",
  },
  {
    time: "项目积累",
    title: "从课程项目走向业务系统",
    desc: "完成家政平台、养老管理系统、对话式表单小程序和竞赛成果管理系统等项目。",
  },
];

const contactItems = [
  { id: "email", label: "邮箱", value: "2501472999@qq.com", icon: IconMail },
  { id: "phone", label: "电话", value: "17739133271", icon: IconPhone },
  { id: "city", label: "地点", value: "福州 - 可到岗", icon: IconMapPin },
];

function scrollToSection(id) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
}

export function App() {
  const [activeProject, setActiveProject] = useState(projects[0].id);
  const [expandedProject, setExpandedProject] = useState(projects[0].id);
  const [skillFilter, setSkillFilter] = useState("all");
  const [copied, setCopied] = useState("");

  const project = projects.find((item) => item.id === activeProject) ?? projects[0];
  const visibleSkillGroups = useMemo(() => {
    if (skillFilter === "all") return skillGroups;
    return skillGroups.filter((group) => group.id === skillFilter);
  }, [skillFilter]);

  async function copyText(label, value) {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(label);
      window.setTimeout(() => setCopied(""), 1600);
    } catch {
      setCopied("复制失败");
    }
  }

  return (
    <main className="site-shell">
      <aside className="progress-rail" aria-label="页面进度导航">
        {navItems.map(([id, label], index) => (
          <button key={id} onClick={() => scrollToSection(id)} className="rail-item">
            <span>{String(index + 1).padStart(2, "0")}</span>
            <small>{label}</small>
          </button>
        ))}
        <div className="rail-actions">
          <button aria-label="复制邮箱" onClick={() => copyText("邮箱", "2501472999@qq.com")}>
            <IconMail size={18} />
          </button>
          <button aria-label="复制电话" onClick={() => copyText("电话", "17739133271")}>
            <IconPhone size={18} />
          </button>
        </div>
      </aside>

      <header className="topbar">
        <button className="brand" onClick={() => scrollToSection("home")} aria-label="返回首页">
          <IconCode size={34} stroke={2.4} />
          <span>王提多</span>
        </button>
        <nav>
          {navItems.slice(0, 6).map(([id, label]) => (
            <button key={id} onClick={() => scrollToSection(id)}>
              {label}
            </button>
          ))}
        </nav>
        <div className="top-actions">
          <a className="primary-link" href="/wang-tiduo-resume.docx" download>
            <IconDownload size={18} />
            下载简历
          </a>
          <a className="icon-link" href="#contact" aria-label="联系我">
            <IconBrandGithub size={22} />
          </a>
        </div>
      </header>

      <section id="home" className="hero section-offset">
        <div className="hero-copy">
          <div className="eyebrow">
            <IconSparkles size={18} />
            你好, 我是
          </div>
          <h1>
            王提多<span />
          </h1>
          <h2>
            <strong>Java</strong> 后端 / 全栈开发者 · 实习求职
          </h2>
          <p className="hero-lede">
            能把需求落到<span>接口</span>、<span>数据库</span>和<span>上线流程</span>。
          </p>
          <div className="tag-row">
            {techTags.map((tag) => (
              <button key={tag} onClick={() => scrollToSection("skills")}>
                {tag}
              </button>
            ))}
          </div>
          <div className="cta-row">
            <button className="cta primary" onClick={() => scrollToSection("projects")}>
              <IconExternalLink size={19} />
              查看我的项目
            </button>
            <a className="cta secondary" href="/wang-tiduo-resume.docx" download>
              <IconDownload size={19} />
              下载简历
            </a>
            <button className="cta secondary" onClick={() => copyText("邮箱", "2501472999@qq.com")}>
              <IconMail size={19} />
              {copied === "邮箱" ? "已复制邮箱" : "复制邮箱"}
            </button>
            <button className="cta secondary" onClick={() => copyText("电话", "17739133271")}>
              <IconPhone size={19} />
              {copied === "电话" ? "已复制电话" : "复制电话"}
            </button>
          </div>
        </div>

        <div className="terminal-card" aria-label="开发者简介终端">
          <div className="terminal-top">
            <div className="traffic">
              <span />
              <span />
              <span />
            </div>
            <strong>~/wangtiduo</strong>
            <em>Online</em>
          </div>
          <div className="terminal-body">
            <p><span>$</span> whoami</p>
            <code>&gt; 王提多</code>
            <p><span>$</span> position</p>
            <code>&gt; Java 后端 / 全栈开发者 · 实习求职</code>
            <p><span>$</span> tech</p>
            <code>&gt; Spring Boot, Spring Cloud Alibaba, MySQL, Redis, RabbitMQ, Elasticsearch, Vue3...</code>
            <p><span>$</span> motto</p>
            <code>&gt; 把业务流程拆清楚, 再把系统稳定地跑起来。</code>
          </div>
          <div className="terminal-status">
            <span>Lines 12</span>
            <span>UTF-8</span>
            <span>Spaces: 2</span>
            <span>Java</span>
            <strong>READY</strong>
          </div>
        </div>
      </section>

      <section className="highlight-strip" aria-label="能力亮点">
        {highlights.map(({ icon: Icon, title, text }) => (
          <article key={title}>
            <Icon size={38} />
            <div>
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
          </article>
        ))}
      </section>

      <section id="projects" className="section section-offset">
        <div className="section-heading">
          <div>
            <span>Selected Work</span>
            <h2>精选项目</h2>
          </div>
          <p>用真实项目说明我怎么拆业务、写接口、做数据和完成联调。</p>
        </div>

        <div className="project-panel">
          <div className="project-tabs" role="tablist" aria-label="项目切换">
            {projects.map(({ id, icon: Icon, title }) => (
              <button
                key={id}
                className={activeProject === id ? "active" : ""}
                onClick={() => {
                  setActiveProject(id);
                  setExpandedProject(id);
                }}
              >
                <Icon size={22} />
                {title}
              </button>
            ))}
          </div>

          <div className="project-content">
            <div className="project-summary">
              <span>{project.time}</span>
              <h3>{project.title}</h3>
              <strong>{project.role}</strong>
              <p>{project.summary}</p>
              <button
                className="details-toggle"
                onClick={() => setExpandedProject(expandedProject === project.id ? "" : project.id)}
              >
                {expandedProject === project.id ? "收起详情" : "展开详情"}
                <IconChevronDown size={17} />
              </button>
            </div>

            <div className="module-grid">
              {project.modules.map(([title, text]) => (
                <article key={title}>
                  <IconClipboardCheck size={26} />
                  <h4>{title}</h4>
                  <p>{text}</p>
                </article>
              ))}
            </div>
          </div>

          {expandedProject === project.id && (
            <div className="project-detail">
              <p>{project.detail}</p>
              <div>
                {project.stack.map((item) => (
                  <span key={item}>{item}</span>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      <section id="skills" className="section section-offset">
        <div className="section-heading">
          <div>
            <span>Skill Stack</span>
            <h2>技能栈</h2>
          </div>
          <button className="ghost-button" onClick={() => setSkillFilter("all")}>
            查看全部技能
            <IconArrowRight size={18} />
          </button>
        </div>

        <div className="filter-row">
          <button className={skillFilter === "all" ? "active" : ""} onClick={() => setSkillFilter("all")}>
            全部
          </button>
          {skillGroups.map((group) => (
            <button
              key={group.id}
              className={skillFilter === group.id ? "active" : ""}
              onClick={() => setSkillFilter(group.id)}
            >
              {group.label}
            </button>
          ))}
        </div>

        <div className="skill-grid">
          {visibleSkillGroups.map((group) => (
            <article key={group.id}>
              <div className="skill-card-head">
                <IconStack2 size={22} />
                <h3>{group.label}</h3>
              </div>
              <div className="skill-tags">
                {group.skills.map((skill) => (
                  <span key={skill}>{skill}</span>
                ))}
              </div>
            </article>
          ))}
        </div>
      </section>

      <section id="experience" className="section section-offset two-column">
        <div className="section-heading compact">
          <div>
            <span>Experience</span>
            <h2>教育与成长</h2>
          </div>
          <p>从课程、竞赛到业务项目, 持续把知识落到能运行的系统里。</p>
        </div>
        <div className="timeline">
          {timeline.map((item) => (
            <article key={item.title}>
              <time>{item.time}</time>
              <div>
                <h3>{item.title}</h3>
                <p>{item.desc}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section id="honors" className="section section-offset honor-band">
        <IconAward size={46} />
        <div>
          <span>Honors</span>
          <h2>专业成绩前 5%, 多次获得计算机专项奖学金</h2>
          <p>
            参与省级 / 校级计算机设计大赛, 负责核心功能开发、接口联调与项目调试。对我来说, 荣誉不是终点, 而是继续把项目做完整的起点。
          </p>
        </div>
      </section>

      <section id="about" className="section section-offset about-grid">
        <div>
          <span className="mini-label">About Me</span>
          <h2>我适合什么样的团队？</h2>
          <p>
            我熟悉 Java 后端开发, 也能配合 Vue3 完成后台页面、表格、表单和接口联调。希望加入愿意给实习生真实业务问题的团队, 在需求分析、数据库设计、接口开发、性能优化和部署流程里继续成长。
          </p>
        </div>
        <div className="about-cards">
          <article>
            <IconShieldCheck size={24} />
            <h3>重视稳定性</h3>
            <p>关注重复提交、超时取消、权限控制和缓存一致性等业务细节。</p>
          </article>
          <article>
            <IconSearch size={24} />
            <h3>愿意排查问题</h3>
            <p>能从日志、接口返回、SQL、缓存和前后端联调中定位问题。</p>
          </article>
          <article>
            <IconBriefcase size={24} />
            <h3>理解业务流程</h3>
            <p>习惯先梳理角色、状态和流程, 再进入接口与表结构设计。</p>
          </article>
        </div>
      </section>

      <section id="contact" className="section section-offset contact-panel">
        <div>
          <span className="mini-label">Contact</span>
          <h2>一起聊聊实习机会</h2>
          <p>如果我的项目经历和技术方向匹配你的团队, 可以直接复制联系方式或下载简历。</p>
        </div>
        <div className="contact-list">
          {contactItems.map(({ id, label, value, icon: Icon }) => (
            <button key={id} onClick={() => copyText(label, value)}>
              <Icon size={22} />
              <span>
                <small>{label}</small>
                {copied === label ? "已复制" : value}
              </span>
              <IconCopy size={18} />
            </button>
          ))}
          <a href="/wang-tiduo-resume.docx" download>
            <IconDownload size={22} />
            <span>
              <small>简历</small>
              下载 Word 简历
            </span>
            <IconArrowRight size={18} />
          </a>
        </div>
      </section>
    </main>
  );
}
