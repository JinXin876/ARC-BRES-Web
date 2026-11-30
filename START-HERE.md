# 网站维护：统一更新入口

本文说明本地 Excel 维护方式。GitHub 交接、Google 表格与 GAS 接口的当前状态请查看 [README.md](README.md)。`UPDATE-WEBSITE.cmd` 仍然读取 Excel，并会覆盖网页新闻数据。学校服务器的 Google 表格定时同步尚未接入。

日常维护只需两步：

1. 双击 **EDIT-MASTERLIST.cmd**，修改总表，然后**保存 Excel**。
2. 双击 **UPDATE-WEBSITE.cmd**，统一更新全部已接入内容，并自动打开首页。出现 `All connected website sections updated successfully` 表示更新成功。

**OPEN-WEBSITE.cmd** 只用于单独查看网页，不需要每次再点一次。已打开的旧浏览器标签页可按 `Ctrl+F5` 刷新。

目前接入的是 `News` 分页，一次更新会同时用于首页最新三条、活动侧栏和完整 News 页面（日文／英文共用）。成员和研究成果以后接入，届时仍然只使用 **UPDATE-WEBSITE.cmd**，不增加单独的更新入口。

Excel 中不再保留 Instructions 分页，操作说明统一放在本文件。

## Research 页面

首页的四张研究卡片会分别打开 Research 页对应的研究方向。导航中的 Research、页脚 Research program 和 Mission 页的研究入口也会打开同一页面。

`website/research.html` 是页面入口，`website/research.js` 保存日英介绍和研究课题，`website/research.css` 保存页面样式。它目前是研究方向的静态介绍；本次未将研究成果数据接入 Excel。

## 文件放在哪里

| 位置 | 用途 | 平时需要修改吗 |
| --- | --- | --- |
| `content/News.xlsx` | 本地更新工作簿，程序读取 News 分页 | 是，修改数据行 |
| `website/` | 完整网页，含首页、Mission、News、图片和生成的数据 | 一般不需要 |
| `scripts/update_website.py` | 统一执行全部已接入模块的更新 | 不需要 |
| `scripts/update_news.py` | 新闻读取、输入检查和数据生成 | 不需要 |
| `archive/` | 历史说明、原始资料、制作过程文件、上一次更新的数据备份 | 不需要 |

以后新增成员或研究成果时，需同时接入相应分页的转换和网页读取代码。仅在 Excel 增加空分页不会自动产生新的网页功能。

## 表格怎么填

本地更新以 `News.xlsx` 的 `News` 分页为准。用于正式发布的工作簿应先删除测试行。

| 字段 | 含义 |
| --- | --- |
| `startDate` | 新闻／活动日期，必填。活动填写开始日期；一般新闻填写该新闻的日期，不需要填写上传时间 |
| `endDate` | 多天活动的结束日期，可选；不填则按当天活动处理 |
| `titleEn` / `titleJa` | 英文／日文标题，至少填写一种 |
| `summaryEn` / `summaryJa` | 英文／日文简介，可选 |
| `url` | 可选。可以填写网上地址、本地附件完整路径，或 `files/seminar.pdf`。留空时正常显示新闻，但不提供详情跳转 |

日期用 Excel 日期或 `YYYY-MM-DD` 填写，不要使用公式。一个语言的标题或简介留空时，使用另一种语言的内容。每行网址指向原公告或详情，作为该行的信息来源。

表格只有上述 7 列。所有填好的条目都会显示，编号由程序内部自动生成。需要删除某条新闻时，删除对应行，再保存和更新即可。

新增活动时可以复制现有行并修改内容。程序会读取全部数据行，不限于当前 Excel 表格框内。不要更改第一行的列名。空行会自动跳过，内容未填完整的行会提示错误。

## 添加 PDF 和其他附件

- 网上文件：在 `url` 填写完整的 `https://.../program.pdf`。
- 电脑文件：在 `url` 填写本地完整路径，例如 `C:\Documents\program.pdf`。更新程序会将文件复制到 `website/files`，并自动生成网页可访问的相对链接。文件名带有内容标识，可避免同名文件互相覆盖。Excel 的原路径不被修改。
- 推荐长期维护方式：先把文件放入 `website/files`，然后在 `url` 填 `files/program.pdf`。路径相对于 website 文件夹，不是相对于 Excel 所在文件夹。
- 支持 PDF、Word、Excel、PowerPoint、TXT、CSV、ZIP 和常见图片。文件名可以有空格，程序会转换为可访问的 URL。附件必须存在，否则更新会提示所在行。
- 保存 Excel 后，仍然只运行 `UPDATE-WEBSITE.cmd`。本地附件和新闻数据会一起更新。
- 部署到服务器时上传**整个 `website` 文件夹，包含 files 子目录**。网站使用相对链接，不依赖你电脑上的 C 盘路径。若更新程序也迁移到另一台电脑或服务器，建议使用上述相对路径，或重新指定该机器上的源文件路径。

## 网页如何更新

`content/News.xlsx` → `UPDATE-WEBSITE.cmd` → 更新全部已接入模块 → 自动打开首页。

新闻模块生成 `website/data/news.json` 和 `website/news-data.js`，首页和 News 页面读取同一批数据。

- 网站通过 HTTP/HTTPS 访问时读取 JSON；双击本地 HTML 时读取自动生成的 JS 兼容快照。二者由同一份表格生成，不需要分别编辑。
- 首页左侧自动显示 startDate 最新的 3 条，日期由新到旧排列；同一天按表格中的行顺序排列。不再记录或显示上传时间、发布日期。
- 活动侧栏选择最近的未来活动；如果没有，则显示日期最近的活动。
- News 页面始终先显示 Upcoming。条目在日本时间的结束日期当天仍算 Upcoming，之后自动归入 Past activities。
- 更新程序会检查日期、重复条目、必填项和网址。出错时会显示 Excel 行号，并保留上一次有效网页数据。
- `archive/backups/news-latest/` 保存上一次生成的数据；它不是 Excel 的备份。需要保留表格历史时，请另行备份工作簿。
- Python 3.10 及以上即可，不需要安装额外 Python 包。启动器优先检查项目虚拟环境及本机可用的 Codex Python，之后尝试系统 Python。

当前更新针对**本地文件**，不会自动爬取官网、连接 Google 表格或发布到线上网站。部署时上传完整 `website` 文件夹。以后维护内容发生变化，重新生成并上传网页数据文件。

## 后续迁移 Google 表格

保留 `News` 分页名称和字段名，将工作簿导入 Google 表格后，可用 Apps Script 或 Google Sheets API 替换读取 Excel 的部分，继续输出同一结构的 JSON，网页展示代码可继续使用。

## 代码参考

本地 `lgpr-main/main.gs` 的 News 导出和 `lgpr-main/index.html` 的 loadLabData 提供了“表格导出 JSON，再由网页读取”的参考。

- [Google Sheets API：读取指定范围](https://developers.google.com/workspace/sheets/api/reference/rest/v4/spreadsheets.values/get)
- [MDN：Fetch 读取 JSON 与响应检查](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch)

修改仅限当前 V5 文件夹；旧版 V4 和原在线网站保留。
