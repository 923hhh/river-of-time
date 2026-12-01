<div align="center">

<br>

# 清明上河图 · 千年汴河时间长卷
### *RIVER OF TIME · 1104 — 2026*

**一条 420 米会呼吸的时间长河｜交互式 3D 东方手绘数字艺术装置**

<br>

[![在线展厅](https://img.shields.io/badge/🎨_在线数字展厅-923hhh.github.io/river--of--time-9e2e22?style=for-the-badge)](https://923hhh.github.io/river-of-time/)
[![Three.js](https://img.shields.io/badge/Three.js-r169-241c15?style=for-the-badge&logo=threedotjs&logoColor=f4ecda)](https://threejs.org/)
[![GLSL NPR](https://img.shields.io/badge/Shader-Kuwahara_笔触_%2B_实时倒影-3c665e?style=for-the-badge)](#核心渲染与声学技术)
[![Zero Build](https://img.shields.io/badge/Zero_Build-原生_ES_Modules-c49a45?style=for-the-badge)](#本地运行与一键部署)

<br>

> *「从北宋宣和无柱木拱虹桥出发，顺同一条汴河走过千年中国。」*  
> 自宣和汴京彩楼欢门，穿东水门入清末民国红砖骑楼与外滩钟楼，经八十年代人民百货与露天胶片银幕，直抵当代滨水天际线与夜空无人机星河。

<br>

[![清明上河图 · 千年汴河时间长卷](assets/cover.png)](https://923hhh.github.io/river-of-time/)

**[▶ 立即展卷入画（在线体验）](https://923hhh.github.io/river-of-time/)** · [展陈图录](#展陈图录--exhibition-gallery) · [四代时空矩阵](#四代时空长卷矩阵) · [交互手记](#观画交互手记) · [技术架构](#核心渲染与声学技术)

</div>

---

## 展陈图录 · Exhibition Gallery

<table>
  <tr>
    <td width="50%" align="center">
      <img src="assets/gallery/qinglv.jpg" alt="千里青绿 · Kuwahara 手绘笔触" width="100%"/>
      <br><sub><b>千里青绿 · Kuwahara 手绘笔触</b><br>石青、石绿与赭石泥金矿物色阶，叠加宣纸凹槽微扰与湿边沉淀</sub>
    </td>
    <td width="50%" align="center">
      <img src="assets/gallery/ink_snow.jpg" alt="淡墨宣纸 · 寒江墨雪" width="100%"/>
      <br><sub><b>淡墨宣纸 · 寒江飞雪（万墨一点朱砂）</b><br>法线积雪覆盖四代屋瓦与油纸伞，墨雪之间微燃一抹红灯朱砂</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="assets/gallery/time_lens.jpg" alt="千年时空之镜" width="100%"/>
      <br><sub><b>观念装置 ·「千年时空之镜」</b><br>滑动湿墨泥金圆镜，实时离屏透视同一汴河 920 年前后的平行时空</sub>
    </td>
    <td width="50%" align="center">
      <img src="assets/gallery/night_song.jpg" alt="北宋上元夜影" width="100%"/>
      <br><sub><b>北宋上元夜 · 暖金光池与实时水面倒影</b><br>冷靛夜影对比檐下暖金光池，临水茶坊、垂柳与红桥随碧波摇曳</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="assets/gallery/cinema_80s.jpg" alt="八十年代露天胶片电影放映场" width="100%"/>
      <br><sub><b>画中戏 · 八十年代露天胶片电影</b><br>双盘放映机投射暖白光柱，竹杆白幕循环放映带划痕的黑白老电影</sub>
    </td>
    <td width="50%" align="center">
      <img src="assets/gallery/fan_studio.jpg" alt="宋画取景暗房 · 个人签印团扇" width="100%"/>
      <br><sub><b>宋画取景暗房 · 个人签印版画</b><br>团扇 / 长卷 / 立轴 × 四大画派 × 自定义竖排题诗与专属朱砂私印</sub>
    </td>
  </tr>
</table>

---

## 四代时空长卷矩阵

整卷沿同一条 **420 米连续汴河** 无缝铺展，时间、建筑、人物、雨伞与声音随镜头坐标自然流转：

| 时代卷章 | 空间坐标与地标桥梁 | 核心建筑与街景 | 「画中戏」微剧情动画 | 雨雪专属雨伞 | 动态时空声景（含 2.8s 混响） |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **壹 · 北宋宣和** | `x: -200 .. -92`<br>无柱编木拱**虹桥** | 孙羊正店三层彩楼欢门、临水茶坊、十千脚店、东水门城楼、驼队花轿 | 虹桥抛缆救援大船 · 茶坊折扇评书与柳荫垂钓跃银鲤 · 彩楼前勾栏抛球杂耍 | 桐油黄 / 朱红 / 黛青**竹骨油纸伞** | 古琴五声泛音（吟猱滑音）+ 汴水微澜 |
| **贰 · 清末民国** | `x: -90 .. +10`<br>铆接**钢桁架大桥** | 红砖拱廊骑楼、青铜穹顶交通银行钟楼、永安绸缎庄、有轨电车与小火轮 | 钟楼四面大钟随时辰走针 + 8 只和平鸽绕穹顶 · 老式风箱相机镁光灯留影 + 奔跑报童 | 经典长柄**黑绸洋伞** | 有轨电车叮当双铃 + 外滩钟楼低沉青铜钟 |
| **叁 · 八十年代** | `x: +12 .. +108`<br>混凝土**人民大桥** | 水刷石人民百货大楼、红星电影院、邮电局、晾衣筒子楼、二八自行车潮与复古公车 | 红星露天胶片电影放映场（实播黑白老电影 + 投影光柱）· 梧桐树下象棋对弈与围观大爷 | 复古花色**折叠布伞** | 二八自行车清脆铃声 + 入夜胶片放映机嗒嗒声 |
| **肆 · 当代滨水** | `x: +110 .. +208`<br>白色双塔**斜拉云桥** | 香槟金柱廊雕塑塔楼、退台空中花园、滨水艺术馆、地铁站与发光观光游船 | 白日滨水放风筝 + 江畔书房民谣吉他弹唱飘音符 · 入夜 36 机无人机编队变幻飞虹与荷花 | 现代半透明 **PVC 清晰伞** | 滨水氛围合成器铺底 + 江畔木吉他分解琶音 |

---

## 核心渲染与声学技术

<details open>
<summary><b>点击展开 / 收起完整图形管线与模块架构</b></summary>

### 1. 实时着色器与后处理管线
- **Kuwahara 笔触与宣纸湿边着色器（`ScrollGradeShader`）**：在单次后处理 Pass 内实现 **2×2 四象限软最小权重 Kuwahara 笔触滤波**（直接复用四象限均值提取梯度，零额外 Sobel 采样开销）、冷压宣纸凹槽高度场 UV 微扰与水彩湿边颜料沉淀（Edge Darkening）。
- **四大东方画派实时平滑融合**：**绢本设色** · **千里青绿** · **淡墨宣纸（万墨一点朱砂留红）** · **乌金描金屏风**。
- **双离屏交错渲染（60 FPS 调优）**：
  - **偶数帧**：渲染 `512×288` 平面裁剪镜像贴图（`reflRT`），在汴河 GLSL 水体着色器中叠加波纹法线扰动、菲涅耳反射与散落雨滴涟漪；
  - **奇数帧（开启时空镜时）**：渲染 `768×432` 平行时空相机（`lensRT`），按四代桥梁中轴坐标精准偏移，以流动湿墨与泥金细线圆镜实时叠映 920 年前后同位时空。
- **法线积雪注入（`attachSnowHook`）**：通过 `onBeforeCompile` 向全部场景 PBR 材质注入世界法线 `vSnowWNormal.y` 积雪混合，一键切换「飞雪」时四代屋顶、树冠与雨伞顶自然落雪。
- **丁达尔体积光束 + 流动山水云岚**：随十二时辰太阳方位自动倾斜并调控光强，配合 16 道远山飘雾烟带。

### 2. 美术馆策展与声景系统
- **展厅自动大片 + 录像导出（`exhibition.js`）**：72 秒六幕循环巡展（*宣和晓雾 → 千里烟雨 → 民国夕照 → 岁华灯影 → 不夜星河 → 寒江墨雪*），自动编排镜头、昼夜、晴雨、画派与竖排宋词字幕，内置 `MediaRecorder` 直接导出 `.webm` 短片。
- **程序化混响声场（`audio.js`）**：零外部音频文件，纯 WebAudio 合成四代标志性声景与晴雨雪风声，统一送入 **2.8 秒立体声江面山谷卷积混响（`ConvolverNode`）**。

### 3. 零构建模块化结构
```text
river-of-time/
├── index.html          # 美术馆「一印一卷」极简留白界面、宣纸折页卷匣、暗房与展厅层
├── scene.js            # 主场景编排、十二时辰昼夜光影、双离屏交错渲染、多点触控与 GLB 插槽
├── materials.js        # 岁月包浆程序化纹理、国画点叶笔触材质、实时倒影水体、Kuwahara 与时空镜着色器
├── builders.js         # 北宋举折飞檐建筑、无柱编木拱虹桥、倒桅大漕船、宽袍宋人雕塑与笔触垂柳
├── eras.js             # 清末民国、八十年代与当代雕塑级建筑、桥梁、车流与人物
├── stories.js          # 四代八景「画中戏」微剧情动画系统与近景直达机位
├── audio.js            # 四代时空动态声景交响引擎（含立体声卷积混响）
├── exhibition.js       # 美术馆六幕自动策展导演与 WebM 动态短片录制器
└── assets/
    ├── cover.png       # 展陈主封面
    ├── gallery/        # README 展陈图录实景图
    ├── hdri/           # 环境光贴图
    ├── tex/            # CC0 开源 PBR 法线/粗糙度贴图
    └── models/         # 外部高精 .glb 雕塑模型热替换目录（manifest.json）
```

</details>

---

## 观画交互手记

| 交互场景 | 桌面端操作 | 移动端操作 |
| :--- | :--- | :--- |
| **环绕与漫游** | 左键拖拽环绕 · 右键或 `WASD`/方向键沿河漫游 | 单指拖拽环绕 · 双指捏合缩放与沿河平移 |
| **景别与穿行** | 滚轮缩放景别；在「卷匣」开启 **滚轮叙事穿行千年** 后拨动滚轮即可单手穿梭四代 | 点击底部四代章节条或开启「展厅」自动巡展 |
| **千年时空之镜** | 点击右上角 **「时空镜」** 后滑动鼠标，透视 920 年前后同位汴河 | 点击 **「时空镜」** 后滑动屏幕探索平行时空 |
| **诗意触碰画卷** | 点 **汴河水面** 放荷花河灯奏古琴 · 点 **树冠** 震落飞花寒雪 · 点 **高空** 放飞祈愿孔明灯 | 直接轻点水面、树冠或高空触发同等诗意互动 |
| **沉浸与创作** | `H` 键无界面禅境 · **「展厅」** 录制 `.webm` 短片 · **「卷匣 → 拍画」** 落个人私印导出 PNG | 全部支持一键直达 |

---

## 本地运行与一键部署

### 本地启动
- **Windows**：直接双击 `start.bat`（自动起本地服务并打开浏览器）。
- **macOS / Linux / 通用**：
  ```bash
  python -m http.server 8974
  # 浏览器访问 http://127.0.0.1:8974/
  ```

### 一键免费托管（纯静态零构建）
已内置 `.nojekyll` 与 `vercel.json`，零构建命令即可直接部署至 **GitHub Pages**、**Vercel** 或 **Cloudflare Pages**。

### 可选进阶：热替换高精 `.glb` 雕塑模型
若使用 Tripo3D / 混元 3D / Blender 生成了高精度 `.glb` 主角模型，放入 `assets/models/` 并在 `assets/models/manifest.json` 登记即可自动缩放对齐、继承冬雪着色与水面倒影：
```json
{
  "slots": {
    "hero_ship": { "file": "hero_ship.glb" },
    "rainbow_bridge": { "file": "rainbow_bridge.glb" },
    "sunyang_tavern": { "file": "sunyang_tavern.glb" }
  }
}
```

---

<div align="center">
  <sub>Crafted with Three.js · GLSL · WebAudio · 献给每一条流淌在时间里的东方长河</sub>
</div>
