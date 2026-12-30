# 战机发展史 · 静态网站

**入口：** `index.html`（双击即可离线打开，不依赖后端/外部字体）

## 页面结构

```
网站/
├── index.html                 # 母页面：战机发展史
├── china/index.html           # 中国军用飞机（按类别分组）
├── world/index.html           # 世界总览
├── world/<country>/index.html # 国家/地区页
├── categories/index.html      # 分类总览
├── categories/<cat>.html      # 战斗机/轰炸机/…/无人机
├── aircraft/<id>/
│   ├── index.html             # 型号主页：概览 + 两个入口
│   ├── content.html           # 型号详解
│   └── gallery.html           # 高清大图
├── compare.html               # 对比系统（177 行）
├── gallery/index.html         # 总图包
├── methodology.html           # 研究方法与数据口径
├── teams.html                 # 著名飞行队（历史部队/表演队/现役中队）
├── 参考资料.md
└── assets/
    ├── css/style.css
    ├── js/site.js             # 导航、搜索、灯箱、移动端
    ├── js/compare.js          # 对比系统
    ├── data/aircraft.json     # 外部可用数据
    ├── data/aircraft.js       # 离线读取（file:// 兼容）
    ├── data/aircraft.csv      # 表格导出
    ├── favicon.svg
    └── images/                # 147 张公开资料图
```

## 每个型号的三个页面

1. `index.html`：一句话定位、关键数据、同类别/同国家推荐、详解与图库入口。
2. `content.html`：研制背景、结构与设计、长处/短处、关键数据表、型号与迭代、服役与实战、来源与置信度。
3. `gallery.html`：该型号图片/灯箱；无合适原图时显示「原图暂缺」。

## 著名飞行队

`teams.html` 收录 34 支队伍：15 支历史著名部队、15 支飞行表演队、4 支现役作战中队；支持按类型筛选，数据在 `工作文件/teams_data.py`。

## 对比系统

`compare.html` 支持：搜索型号/国家/关键词；按国家、类别筛选；点击表头排序；勾选 2–4 个型号，底部显示重量/速度/航程/升限/首飞年份对比条与参数表。

## 如何扩展

1. 在 `工作文件/aircraft.json`（或数据源）追加一条型号，字段参照现有条目。
2. 运行 `python3 工作文件/build_site.py` 重新生成全部页面。
3. 图片放到 `网站/assets/images/<id>.jpg`；没有合适图就留空。
4. 运行 `python3 工作文件/linkcheck.py` 与 `python3 工作文件/quicktest.py` 验证。

## 图片与数据

- 图片来源：Wikipedia / Wikimedia Commons 公开文件页。
- 图片规则：型号必须对、无水印；没有正确型号的原图就留「原图暂缺」。
- 数据口径与缺口见 `参考资料.md` 和 `工作文件/图片缺口清单.md`。
