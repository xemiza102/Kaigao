# Kaigao

开封高中东校区三维校园纪念漫游，以及独立的游戏实验版本。

## 网页

- `index.html` 项目主入口
- `album/index.html` 校园纪念漫游
- `courtyard/index.html` 更新后的纪念漫游。楼梯可上下，左侧教学楼一至三层相通
- `l4d/index.html` 独立的丧尸生存游戏原型。含近战和非战斗校园探索模式
- `l4d/echo/index.html` 游戏早期独立版本
- `summer/` 校园相关视觉项目

## 本地构建

安装 Node.js 后，执行 `npm ci`，再运行 `npm run build`。

## 素材和隐私

本公开仓库省略了原始校园照片、视频和提问附件。它们在 `.gitignore` 中排除。网页预览只包含三维模型截图。

## 游戏

`l4d` 目录为独立的虚构生存游戏玩法实验。使用 `node l4d/build.mjs` 构建，使用 `node l4d/check.mjs` 运行流程验证。游戏背景中的校园由项目模型素材构成。
