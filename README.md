# 奶蛙酷跑 3D · 雪山大冒险

[开始游戏](https://shawnkentt.github.io/naiwa-snow-rush-3d/)

独立 3D 版，基于 [原版 eea8617](https://github.com/shawnkentt/naiwa-snow-rush/commit/eea8617d4694c0ad390f3e1891cb2832e4c4d725)。保留原版物理、音频及存档键。同域名的 GitHub Pages 页面会共用浏览器存档。

用 Three.js r149 的 WebGL 渲染器绘制雪场、角色和道具。雪山远景、界面、部分天气和 Boss 特效保留原版平面素材。浏览器无法创建 WebGL 上下文时，自动用 CPU 绘制同一套 3D 场景。

穿过三条雪道，躲开横跳的肥嘟嘟。可选经典模式或雪崩追逐，每种玩法都提供轻松、标准和极限三档难度。

| 动作 | 手机 | 键盘 |
| --- | --- | --- |
| 换道 | 左右滑动 | ← → 或 A / D |
| 跳跃 | 上滑或轻点 | ↑、W 或空格 |
| 下蹲、快速落地 | 下滑 | ↓ 或 S |
| 暂停与继续 | 点击暂停、继续 | P 或 Esc |

跳台起飞后再跳一次可以双翻。沿路收集奶币解锁装扮，骑上不同伙伴可以触发合体。每局结束后可以查看最后 5 秒回放。

游戏使用 HTML Canvas 和 Web Audio，无需安装依赖。在项目目录运行 `python -m http.server 8000` 后，打开 <http://localhost:8000/>。直接用文件管理器打开 HTML 时，部分浏览器会限制音频加载。

纪录、奶币和衣橱保存在当前浏览器的本地存储中，同一浏览器下，同源的 2D 与 3D 版共用存档。不同设备之间不会自动同步。

## 素材来源

- 奶蛙、伙伴与肥嘟嘟来自游戏制作时提供的角色参考图。
- 动作笑声来自 [yugh6/Naiwa](https://github.com/yugh6/Naiwa)，随附 [PolyForm Noncommercial 1.0.0](LICENCE-audio.txt)。
- 飞行与碰撞语音见 [BUWANNAB/naiwa 素材说明](https://github.com/BUWANNAB/naiwa/blob/main/ASSETS_NOTICE.md)。
- 肥嘟嘟登场配音来自 [XIANG5556/fat-dudu-effect-extension](https://github.com/XIANG5556/fat-dudu-effect-extension)，去除尾部静音并转为 WAV。

- 牛来拾取语音来自 [kizzhang/niulai](https://github.com/kizzhang/niulai/blob/HEAD/ASSET-NOTICE.md)，角色图来自玩家提供的参考图。

本项目用于非商业游戏体验。各项第三方素材的权利归原权利人所有。

渲染依赖 [Three.js r149](https://github.com/mrdoob/three.js/tree/r149)，随附 [MIT 许可](THREE-LICENSE.txt)。
