# 国文信息科技 · 企业 AI 应用与软件定制

东莞市国文信息科技有限公司面向制造、外贸与专业服务团队，开发知识库、业务工作台和自动化流程。

[企业介绍](public/company.pdf) · [40 套行业应用](docs/applications.md) · [走访与试点手册](public/field-guide.pdf) · [摄影署名](docs/credits.md)

![国文信息科技官网首页](docs/home.png)

## 先试一笔

下载[物料版本差异台](https://github.com/zhugeliangzhugeliang95-lang/guowen-ai-engineering/raw/refs/heads/main/public/products/gw-22.html)，用浏览器打开文件，选择「操作说明」里的「试一笔」。用两份重新排过序的 BOM，检查换行、换料和增删的区别。切到「交接明细」查看原表行号，勾选「只列已核对」可以检查人工复核是否完成。

| 业务问题 | 阅读案例 | 下载程序 |
| --- | --- | --- |
| 图纸是 B 版，模型是 C 版，能交给加工人员吗？ | [图纸版次锁](public/briefs/gw-11.pdf) | [HTML](https://github.com/zhugeliangzhugeliang95-lang/guowen-ai-engineering/raw/refs/heads/main/public/products/gw-11.html) |
| 展品一件没少，回来的还是原件吗？ | [往返核销](public/briefs/gw-26.pdf) | [HTML](https://github.com/zhugeliangzhugeliang95-lang/guowen-ai-engineering/raw/refs/heads/main/public/products/gw-26.html) |
| 只改礼盒里的蓝卡，其他物料沿用哪版？ | [礼盒版本树](public/briefs/gw-36.pdf) | [HTML](https://github.com/zhugeliangzhugeliang95-lang/guowen-ai-engineering/raw/refs/heads/main/public/products/gw-36.html) |

程序支持 Excel、CSV 和本地进度文件。每个程序内置五条虚构样本，支持人工复核、退回、补正和明细导出。关闭前请保存进度。浏览器内处理的数据不会上传到企业系统。

## 启动官网

静态预览只需要 Node.js 22.13 或更高版本。开发验证使用 Node.js 24。

```sh
npm run preview
```

打开 [本机预览](http://127.0.0.1:4173/)。静态版可以查看案例、运行工具和复制咨询提纲。预约写入需要下方的本地服务。

### 完整开发环境

```sh
npm run install:ci
npm run check
npm run build
node --import ./scripts/sites-env.mjs ./node_modules/wrangler/bin/wrangler.js d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file drizzle/0001_consultations.sql
npm start -- --port 8746
```

访问 [本地服务](http://127.0.0.1:8746/)。另开终端运行 `node scripts/api-check.mjs`，使用本机测试库和合成数据验证预约回执。请勿在测试时填写真实联系方式。

### 维护与离线演示

- `public/src/solutions` 定义 40 套业务规则。`public/src/products` 负责批量检查、补正前后对比和交接明细。
- 修改规则后执行 `node scripts/products.mjs` 重新编译独立程序和样本明细，使用 `node scripts/flows.mjs` 更新流程图。修改演示相关内容时同步更新截图、短片和介绍文件。
- `node scripts/offline.mjs` 生成离线版。完整保留 `out/离线官网` 文件夹，用浏览器打开其中的 `index.html`。
- `app/api/requests/route.ts` 和 `drizzle` 提供预约接口与建表文件。公开仓库不含站点项目编号、生产配置、预约记录和走访数据库。

## 案例与资料的范围

40 家企业是公开业务研究对象。国文独立开发了这些应用，演示使用虚构数据，未接入相应企业的生产系统。案例不代表客户委托、验收、背书或经营业绩。现场试点需另行确认范围、权限及验收口径。

走访工作台与 GFD 工具箱属于内部自研项目，公开展示使用合成样本。第三方标杆栏目单列原始资料与引用范围。照片用于解释产品与工序，不作为企业现场实证。外部网页可能调整访问方式。

第三方作品的许可和来源见[素材清单](docs/credits.md)与站内「作品与来源」。项目公开供浏览，国文品牌标志及自有内容未随仓库另行授予开源许可。
