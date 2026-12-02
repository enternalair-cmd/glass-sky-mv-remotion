# 《玻璃の空》× ヰ世界情緒 — Code-Driven Full PV (`Remotion` + `Blender 5.2` + `Gemini 4 Neon`)

> **制作署名**：`Amiens伊甸 / Gemini 4 Neon (Extra High) @ Antigravity · B站 EpiscopalChurch`  
> **成片规格**：`1920×1080 · 30fps · 04:25.40`（7,962 帧，含 5.0s 片头观看须知，实测 0 闪白、EBU R128 真峰值 `-1.3 dBTP`）

一个融合**静止系 MAD / 仿青空美学**、**Remotion 程序化动效**、**Blender 5.2 实景赛璐璐 3D**、**多屏交互 UI 演出（Galgame 4 屏连卷 & VTuber 演播室）**与**生成式视觉/视频模型**的全曲 4 分 25 秒二次创作 PV 开源代码工程。

![Glass Sky Full PV Cover](docs/previews/cover_bilibili_16x9.jpg)
![3D & Transparent HUD Showcase](docs/previews/preview_sheet1_3d_hud.jpg)
![Mini-Theaters & Credits Showcase](docs/previews/preview_sheet2_theaters_credits.jpg)

---

## 核心技术与视觉亮点

- **零漂移全曲编排架构（`src/GlassSkyFullMV.tsx`）**：通过 `<Sequence from={150}>` 将 5 秒观前须知与 260.4 秒正片隔离，所有节拍（`beats.json`）、三频能量包络（`env.json`）与逐词歌词（`fullMvLyrics.ts`）保持 0ms 漂移。
- **纯代码程序化美学**：
  - `S00_CodeButterflyIntro.tsx`：代码终端逐行打字绘制荧光蓝闪蝶，7.20s 铃音唤醒后 C1 连续起飞衔接开篇主标题。
  - `CodeStoryWorld.tsx`：100% 纯 SVG 植物学银莲花生长绽放、点阵变幻与鸟群轨迹。
  - `JizuraLyricEngine.tsx`：字面动力学引擎（紧贴双/三滚动条、空心缩放回响、运镜跟随、打字机独白等，严格遵守大拍切换规则）。
- **高密度交互 UI 演出**：
  - `GalgameUISuite.tsx`：7680×1080 四屏连续长卷，`+1/3` 镜头聚焦放大、从左到右扫色切换、多圆环/扇形好感度动态飙升、4 级横向分支路径光点追踪与死路画叉。
  - `VTuberStudioUI.tsx`：统一浅色设计语言的前台直播间（4 表情像素对齐 `普遍体·Sunflower` 立绘、双轨弹幕、歌单打卡）与后台导播监控台。
  - `AmbientScienceHUD.tsx`：全透明角标折线引导监测面板（浅底群青 `#04479B` / 深底纯白 `#FFFFFF`，含银莲花三花单线简笔画与声学共振双预设）。
- **Blender 5.2.2 LTS 原创赛璐璐 3D（`scripts/blender_*.py`）**：
  - 纸飞机编队、去光柱纯蓝白水晶三连环（`blender_rebuild_crystal_v11.py`）、昼夜实景内舱飞艇（`7680×256` 精确 `30:1` 1:1 无压扁 3D 环绕歌词丝带，`make_v11_ribbon.py`）。
- **尾声番外小剧场与防干涉片尾（`EndingMiniTheaters.tsx` & `EndingCreditsRoll.tsx`）**：
  - 3 段喜剧/胜利结算番外小剧场 ＋ 低透明瓷白磨砂右侧滚动致谢窗体（与底部及左对齐歌词零干涉）。
- **影院级自动化质检管线（`scripts/finalize_and_verify_v11.py`）**：
  - 无损封装 + EBU R128 真峰值限幅（`<= -1.0 dBTP`）+ 全片 7,962 帧 `signalstats.YAVG` 闪白自动扫描。

---

## 目录结构

```text
glass-sky-mv-remotion/
├── src/
│   ├── GlassSkyFullMV.tsx           # 全曲主合成入口（5s片头 + 正片 + 片尾滚动）
│   ├── scenes/                      # S_PreRollNotice / S00_CodeButterflyIntro 等场景
│   ├── components/                  # 歌词引擎、Galgame/VTuber UI、透明HUD、番外小剧场、片尾致谢
│   ├── data/                        # v2ShotList.ts / fullMvLyrics.ts / beats.json / env.json / assets.ts
│   └── lib/                         # 音频能量读取、缓动曲线与统一 UI 主题工具
├── scripts/
│   ├── analyze_song.py              # librosa 节拍能量 + faster-whisper 歌词时间轴提取
│   ├── make_v11_ribbon.py           # 3D 飞艇 7680x256 (30:1) 环绕歌词丝带生成
│   ├── blender_rebuild_crystal_v11.py  # Blender 5.2 纯蓝白水晶三连环脚本
│   ├── blender_rebuild_airship_v11.py  # Blender 5.2 实景内舱飞艇脚本
│   ├── render_v11_sheets.py         # 18 帧双九宫格 QA 质检图渲染脚本
│   ├── finalize_and_verify_v11.py   # True-Peak 限幅 + 全帧闪白校验脚本
│   └── check_assets.py              # 本地音视频素材自检脚本
├── docs/previews/                   # 精选质检预览图与 3D 渲染预览
├── SECURITY_AUDIT.md                # 开源前安全、隐私与版权合规审查报告
└── LICENSE                          # MIT 代码开源协议 + 原作权利归属声明
```

---

## 快速开始

### 1. 安装依赖

```bash
npm install
npm run typecheck
```

### 2. 准备本地音频与素材（版权原因未包含在仓库中）

为遵守音乐与角色版权规范，本仓库**不包含**原曲 `song.mp3` 及参考图/视频二进制素材。请先运行自检查看路径清单：

```bash
python scripts/check_assets.py
```

- 将您合法获取的原曲音频放入 `public/assets/song.mp3`（或通过 `python scripts/analyze_song.py <your_song.mp3>` 适配任意新歌）。
- 如需本地重渲 3D 资产，可在 **Blender 5.2 LTS** 中运行 `scripts/blender_rebuild_crystal_v11.py` 与 `scripts/blender_rebuild_airship_v11.py`（先运行 `python scripts/make_v11_ribbon.py` 生成歌词丝带贴图）。

### 3. 启动可视化预览与渲染

```bash
# 打开 Remotion Studio 实时预览与逐帧调试
npm run studio

# 渲染全片 1080p 30fps 视频
npm run render:full

# 执行真峰值限幅封装 + 全片闪白校验
python scripts/finalize_and_verify_v11.py
```

---

## 致谢与参考

- **原曲与角色**：《玻璃の空》（歌：小清水亜美 / 制作：Sound Online）；核心角色「ヰ世界情緒」（`普遍体·Nemophila` / `普遍体·Sunflower`）；友情客串致敬：理芽 RIM、花譜 KAF、存流 ARU（2024 毕业纪念）、明透 ASU。
- **视觉与技术参考**：
  - 歌词动效与节拍参考：《残光》（B站 `BV1P7aJ6LEJ1`）
  - 镜头聚焦与引导线参考：`mexicat/pdoom-video`（B站 `BV18ta86EEHb`）
  - 程序动效美学参考：`HuJK/world-execute-me-mv`
  - 主播界面概念致敬：`ARIA - ISEKAIJOUCHO / 拡声の会`
- **协同平台与工具链**：`Gemini 4 Neon (Extra High)` @ `Antigravity` · `Remotion 4` · `Blender 5.2.2 LTS` · `FFmpeg` · `Google Vertex AI (Gemini Image / Omni 1.2 Flash)`。

---

## 版权与免责声明

本项目源码采用 **MIT License** 开源，仅供非商业学习、技术交流与粉丝致敬。原曲音乐、角色设定及世界观相关知识产权最终归属 **Sound Online / KAMITSUBAKI STUDIO / THINKR** 及原著作权方。严禁用于任何商业用途；如原权利方有任何权益疑虑，请通过 B站（`EpiscopalChurch`）或小红书（`Amiens伊甸`）联系，作者将第一时间配合处理。
