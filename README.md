# 斯卡蒙德 · Scarmonde 简体中文补丁

**[下载汉化补丁](https://github.com/TianGetsuKin/scarmonde-zh/releases)**　选附件里文件名带 `Simplified_Chinese` 的 ZIP。下方的 Source code 是仓库快照。

适用于 [Scarmonde](https://store.steampowered.com/app/2769210/) 的 **Steam Windows 版**，对应 [2025 年 9 月 18 日更新](https://steamcommunity.com/app/2769210/allnews/)（Build 20024408）。

这份民间汉化翻译了剧情、城镇对话、职业、技能、道具、装备、商店、战斗和设置。部分技能说明和宝箱提示按实际效果修订，保留原有战斗数值与掉落。标题标志和片尾署名沿用原版。

## 安装

1. 退出游戏。在 Steam 库右键 Scarmonde，选「管理」→「浏览本地文件」。
2. 备份 `www/index.html`。已有进度的话，建议一并备份 `www/save`。
3. 解压补丁，把「覆盖到游戏目录」里的 `www` 文件夹复制到 `Game.exe` 旁边，合并并替换同名文件。

从 Steam 启动，标题菜单出现「开始游戏」就装好了。

## 给队员取名

开局和找 NPC 改名都能用拼音。比如想叫「灵梦」，依次按 `ling` → `1` → `meng` → `1` → 回车。

- **键盘**　逐字拼写，ü 用 v。数字键选第一排的字，也可以用方向键和空格。按 `-` 或 `=` 翻页，Tab 切换中英文。
- **手柄**　方向键移动，A 选择，B 删除，X 跳到候选区或「确定」，Y 切换中英文，LB 和 RB 翻页。输入声母后可以直接选下方的完整拼音。
- **鼠标**　直接点击字母和候选字。改名时点「恢复原名」可以撤回本次改动。

## 画面对照

左边是英文原版，右边是简中 r2 测试版。点击图片可以放大。

### 设置

英文原版 | 简体中文
--- | ---
![原版设置](images/01-original.png) | ![中文设置](images/01-zh.png)

### 选择职业

英文原版 | 简体中文
--- | ---
![原版选择职业](images/02-original.png) | ![中文选择职业](images/02-zh.png)

### 拼音取名

英文原版 | 简体中文
--- | ---
![原版拼音取名](images/03-original.png) | ![中文拼音取名](images/03-zh.png)

### 技能学习

英文原版 | 简体中文
--- | ---
![原版技能学习](images/05-original.png) | ![中文技能学习](images/05-zh.png)

### 商店与装备

英文原版 | 简体中文
--- | ---
![原版商店与装备](images/06-original.png) | ![中文商店与装备](images/06-zh.png)

### 战斗结算

英文原版 | 简体中文
--- | ---
![原版战斗结算](images/09-original.png) | ![中文战斗结算](images/09-zh.png)

## 常见问题

**可以接着玩旧档吗？** 可以。补丁不含存档。卸载后原版字体可能显示不出中文队员名。

**装完还是英文怎么办？** 确认没有多套一层 `www`，正确路径是 `www/js/scarmonde-text.js`。如果覆盖后出现异常，先在 Steam 的「属性」→「已安装文件」中验证游戏文件完整性，核对版本后再覆盖一次。

**怎么还原？** 退出游戏，恢复备份的 `www/index.html`，或用 Steam 验证游戏文件。再移除补丁添加的 `www/js/scarmonde-text.js`、`www/js/plugins/ScarmondeZH.js`、`www/fonts/scarmonde-pixel.ttf` 和 `www/fonts/scarmonde-license/`。保留 `www/save`。

**测试到哪了？** Windows 版用游戏自带程序测过开局、选职、拼音取名和本地存读档。另在隔离环境抽测了四人组队、改名、剧情、买卖、技能学习和战斗结算。手柄按键用模拟输入验证。尚未通关，未测实体手柄、Steam Deck、云存档和成就。

**有错字或显示问题？** 请到 [Issues](https://github.com/TianGetsuKin/scarmonde-zh/issues) 留下完整截图、所在地点和触发步骤。对白问题如果能附上前一句就更好了。

中文使用 TakWolf 的缝合像素字体，字体许可随补丁附在 `www/fonts/scarmonde-license/`。拼音字表取自 Unicode Unihan 17.0，许可附在 `ScarmondeZH.js` 末尾。

[参与校对 · 汉化译稿与构建方法](maintenance/README.md)
