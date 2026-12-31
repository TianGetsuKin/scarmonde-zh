# Scarmonde 中文文本工程

适用 Steam Build 20024408，汉化 r2 测试版。直接游玩请用[发布页](https://github.com/TianGetsuKin/scarmonde-zh/releases)的补丁。

## 修改译文

编辑 [译稿](translations/译稿.tsv) 的第三列即可。前两列为分组键和原文 SHA-256，同一键的多个位置共用译文。保留原文的 61 组只记录键名，需要改译时将对应键从 `unchanged.json` 移出，按原表格式添加译文。

## 构建

准备 Python 3.10 或更高版本、可使用 `node` 命令的 Node.js，以及能看到 `www` 文件夹的原版游戏目录。在本目录运行以下命令，将示例路径换成本机路径。输出目录需尚未创建。

```sh
python tools/build.py "原版游戏目录" "输出目录"
```

脚本先核对原版资源，按文本分组生成页面入口、中文词表和运行时插件。将这三个文件按目录放到 r2 补丁副本里，沿用补丁所带的字体和字体许可。本次用未改动的译稿重建，这三个文件与发布包逐字节一致。

拼音输入使用 Unihan 17.0 数据，见 [Unicode 数据许可](translations/Unicode-Data-License.txt)。
