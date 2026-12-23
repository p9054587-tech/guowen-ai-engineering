# 国文信息科技 · 企业 AI 工程与 FDE 驻场交付

**官网第 12 版**　[15 个专题与 40 个案例](docs/applications.md) · [下载互动介绍](https://github.com/zhugeliangzhugeliang95-lang/guowen-ai-engineering/raw/refs/heads/main/public/company.html) · [九页企业介绍](public/company.pdf) · [65 秒看四个案例](https://github.com/zhugeliangzhugeliang95-lang/guowen-ai-engineering/raw/refs/heads/main/public/assets/brand/field-demo.mp4)

东莞市国文信息科技有限公司为企业开发工程模型、服务网站和业务工具。驻场工程师和经办人一起看工单，选出最容易出错的一步，做成可以操作的原型，再用同一批样本核对错误率和处理时间。

![国文信息科技第 12 版官网首页](docs/home.png)

## 先试一个业务问题

六件器材发出，六件回来。仓库为什么还不能销单？用浏览器打开下载的 **[巡展器材回箱核对](https://github.com/zhugeliangzhugeliang95-lang/guowen-ai-engineering/raw/refs/heads/main/public/showroom/gw-26.html)**，选「同数换机身」。回程记录里多了 CM-48，原来发出的 CM-41 却没有回来。再点「核回原件」，看箱位和复扫记录能否一一对应。

| 形式 | 现场问题 | 下载互动作品 | 资料 |
|---|---|---|---|
| 三维模型 | 外盒比样品宽 6 毫米，为什么还装不下？ | [抽拉盒结构设计台](https://github.com/zhugeliangzhugeliang95-lang/guowen-ai-engineering/raw/refs/heads/main/public/showroom/gw-01.html) | [案例册](public/briefs/gw-01.pdf) · [短片](https://github.com/zhugeliangzhugeliang95-lang/guowen-ai-engineering/raw/refs/heads/main/public/assets/reel/gw-01.mp4) |
| 工程图台 | 从电路板上找回漏掉的 R3 | [电路板上的漏料定位](https://github.com/zhugeliangzhugeliang95-lang/guowen-ai-engineering/raw/refs/heads/main/public/showroom/gw-02.html) | [案例册](public/briefs/gw-02.pdf) · [短片](https://github.com/zhugeliangzhugeliang95-lang/guowen-ai-engineering/raw/refs/heads/main/public/assets/reel/gw-02.mp4) |
| 服务网站 | 客户来找蓝牙驱动，客服先要了一张照片 | [打印机连接向导](https://github.com/zhugeliangzhugeliang95-lang/guowen-ai-engineering/raw/refs/heads/main/public/showroom/gw-08.html) | [案例册](public/briefs/gw-08.pdf) · [短片](https://github.com/zhugeliangzhugeliang95-lang/guowen-ai-engineering/raw/refs/heads/main/public/assets/reel/gw-08.mp4) |
| 业务工具 | 六件器材全回来了，怎么还少了一台相机？ | [巡展器材回箱核对](https://github.com/zhugeliangzhugeliang95-lang/guowen-ai-engineering/raw/refs/heads/main/public/showroom/gw-26.html) | [案例册](public/briefs/gw-26.pdf) · [短片](https://github.com/zhugeliangzhugeliang95-lang/guowen-ai-engineering/raw/refs/heads/main/public/assets/reel/gw-26.mp4) |

完整的[案例目录](docs/applications.md)收录 8 套三维模型、14 套工程图台、10 个服务网站和 8 套业务工具。每例另有可导入文件的配套程序、Excel 样表和流程图。也可以查阅[行业应用与试点手册](public/field-guide.pdf)。

## 转发与试用

- **给业务负责人**　下载[独立互动介绍](https://github.com/zhugeliangzhugeliang95-lang/guowen-ai-engineering/raw/refs/heads/main/public/company.html)，保存为 HTML 后用桌面浏览器打开。文件内含 40 件作品、40 个配套程序和初诊估价，离线使用时不会提交预约。
- **给现场团队**　例如[演出与展运专题](https://github.com/zhugeliangzhugeliang95-lang/guowen-ai-engineering/raw/refs/heads/main/public/series/s09.html)，可以依次检查光束覆盖、灯具地址冲突和撤场器材。另有[手机阅读版](public/series/s09.pdf)。
- **给采购与工程团队**　[初诊单交接实验](https://github.com/zhugeliangzhugeliang95-lang/guowen-ai-engineering/raw/refs/heads/main/public/intake.html)用四份模拟预约，分别改变联系人和交付范围，核对工程师收到的文件与预算。附[两页对照说明](public/intake.pdf)。

行业案例由国文独立开发，使用企业公开资料和虚构工单。样本结果不代表客户上线业绩。五项 AI 工程能力的估价按首期范围计算，正式报价需核实数据、接口与验收标准。

## 启动官网

静态预览只需要 Node.js 22.13 或更高版本。开发验证使用 Node.js 24。

```sh
npm run preview
```

打开 [本机预览](http://127.0.0.1:4173/)。静态版可以查看案例、运行工具和复制咨询提纲。预约写入需要下方的本地服务。

### 完整开发环境

下面的步骤适用于全新的本地 D1 数据库。已有数据库只应用尚未执行的迁移。

```sh
npm run install:ci
npm run check
npm run build
node --import ./scripts/sites-env.mjs ./node_modules/wrangler/bin/wrangler.js d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file drizzle/0001_consultations.sql
node --import ./scripts/sites-env.mjs ./node_modules/wrangler/bin/wrangler.js d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file drizzle/0002_ai_assessments.sql
npm start -- --port 8746
```

访问 [本地服务](http://127.0.0.1:8746/)。另开终端运行 `node scripts/api-check.mjs`，使用本机测试库和合成数据验证预约回执。请勿在测试时填写真实联系方式。

### 维护与离线演示

- [案例故事](public/data/field-stories.js)、[互动作品](public/src/studio/catalog.js)和[专题顺序](public/data/series.js)使用相同的案例编号。修改后分别运行 `node scripts/studio-check.mjs` 和 `node scripts/series-check.mjs`。更新独立作品可运行 `node scripts/studio.mjs`。
- 初诊单对照演示使用四份模拟样本。运行 `node scripts/intake-check.mjs` 验证文件与预算，`node scripts/build-intake.mjs` 可生成独立演示。请只使用合成测试数据。

- `public/src/show` 是三段自动播放的演示，分别讲核心能力、40 件作品和 72 小时试点。画面由程序按时间实时绘制，没有录制视频。作品动画直接驱动互动作品的计算，修改作品或字幕后运行 `node scripts/show-check.mjs`，核对画面、数字与结论是否一致。
- `public/src/solutions` 定义 40 套业务规则。`public/src/products` 负责批量检查、补正前后对比和交接明细。
- 修改规则后执行 `node scripts/products.mjs` 重新编译独立程序和样本明细，使用 `node scripts/flows.mjs` 更新流程图。修改演示相关内容时同步更新截图、短片和介绍文件。
- `node scripts/offline.mjs` 生成离线版。完整保留 `out/离线官网` 文件夹，用浏览器打开其中的 `index.html`。
- `public/data/discovery.js` 和 `public/data/global.js` 分别存放企业研究与第三方对标资料。`public/src/recommend.js` 和 `public/data/offers.js` 负责本地匹配与规则估价。预算只针对首期场景，实际采购条件另行确认。
- `app/api/assessments/route.ts`、`app/api/requests/route.ts` 和 `drizzle` 提供初诊、预约和建表逻辑。公开仓库不含生产项目编号、访问凭据、真实预约记录和走访数据库。

## 案例与资料的范围

40 家企业是公开业务研究对象。国文独立开发了这些应用，演示使用虚构数据，未接入相应企业的生产系统。案例不代表客户委托、验收、背书或经营业绩。现场试点需另行确认范围、权限及验收口径。

初诊单交接、走访工作台和 GFD 工具箱是国文自研项目，公开演示使用合成样本。第三方标杆栏目单列原始资料与引用范围。照片用于解释产品与工序，不作为企业现场实证。外部网页可能调整访问方式。

第三方作品的许可和来源见[素材清单](docs/credits.md)与站内「作品与来源」。项目公开供浏览，国文品牌标志及自有内容未随仓库另行授予开源许可。
