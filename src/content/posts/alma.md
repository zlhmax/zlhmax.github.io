---
title: "Alma：把 AI 聊天和编码 Agent 收到一块屏幕里"
pubDate: 2026-12-26T09:00:00.000Z
description: "Alma 既是自成一体的 AI Agent 客户端（多模型、Skills/MCP、浏览器、可读的记忆），也是 herdr 的桌面与手机图形客户端：把 Claude Code、Codex、pi 等终端 Agent 变成能读能答的对话，手机还能远程看屏幕。"
tags: ["AI", "Tools", "Software"]
---

最近注意到一个叫 **Alma** 的桌面客户端（[alma.now](https://alma.now/)）。看了一下官网和文档，它最吸引我的一点是：把「和 AI 聊天」和「在终端里跑编码 Agent」这两件本来分开的事，收到了同一块屏幕里。

![Alma 桌面端：左边是会话列表，右边是带格式的回答](/images/blog/alma/desk-chat.webp)
*Alma 桌面端界面：左边是按项目分的会话，右边是回答*

## 它其实有两个身份

一个是自己就是一套完整的 agent harness。模型可以接 OpenAI、Anthropic、Gemini、DeepSeek、OpenRouter 或者任意兼容的 API，同一个线程里还能中途换模型；Skills 和 MCP 可以按需加上，答案能直接渲染成能交互的文档、图表或小应用（Artifacts）；它还会把跨对话的记忆存下来，并且全部摊开给你看，可以改也可以删。官网特别强调 **local-first**：对话存在本机数据库里，API 密钥直接连到服务商，不经过第三方的中转。

另一个身份是 **herdr 的图形客户端**。herdr 是给编码 Agent 用的运行时，Claude Code、Codex、pi 这些 Agent 跑在它的 pane 里，关掉终端也还在继续跑。Alma 会自动找到本机的 herdr，把一个个 pane 变成可以阅读、可以回答的对话：工具调用、子 agent、文件改动按顺序折进聊天里，需要你拍板的问题直接变成按钮。左边栏按状态分成「需要你输入 / 正在干活 / 已完成」三组，等你的排在最上面；快到限额了，侧栏底部还能看到各家账号还剩多少。

![Alma 的 herdr 视图：按状态分组的 Agent 列表，一个 Claude Code Agent 正在提问](/images/blog/alma/desk-herdr.webp)
*herdr 视图：按「需要你输入 / 正在干活 / 已完成」分组，Agent 的问题变成了按钮*

## 把电脑装进口袋

让我真正想记一笔的是手机端。iPhone（TestFlight 公测）和 Android（APK）都能和电脑配对，把同样的 Agent 列表带过去：哪台机器上的哪个 Agent 停下来等你，手机推送会提醒，点一下选项就能把话接上。有个叫 **Remote Screen** 的功能更直接——把电脑的整块屏幕实时投到手机上，横过来能铺满，单击当点击、长按当右键，还能带键盘和语音输入。晚上出门在外，临时想看一眼电脑上的编译结果，或者让 Agent 停一下，掏出手机就够。

![Alma 手机端 Agents 首页：跨电脑汇总需要你处理和已完成的 Agent](/images/blog/alma/ios-agents.webp)
*手机上的 Agents 首页：几台电脑上的 Agent 都在一个列表里，等你处理的排在前面*

![手机上的 Agent 提问，选项直接变成按钮](/images/blog/alma/ios-agent-ask.webp)
*Agent 的提问到了手机上就是几个可点的选项，不用敲终端命令*

![Remote Screen：手机上横屏看并操控电脑桌面](/images/blog/alma/ios-remote-screen.webp)
*Remote Screen：横过来把电脑整块屏幕铺满，触控当鼠标用*

连接方式有两种：同一个 Wi-Fi 下直连；不在同一个网络就走 Alma 的 relay，端到端加密。另外，电脑端也可以添加别的电脑（配对链接或 ssh），把几台机器上的 Agent 汇总到一个列表里，每台都标了名字，回复也会回到对应那台。

## 下载安装

官网首页的下载区列了这些客户端，都是免费（Free on every platform），桌面端安装包都指向同一个 GitHub Releases 页面：

- **macOS**：Apple Silicon 版和 Intel 版，`.dmg` — [下载最新版](https://github.com/yetone/alma-releases/releases/latest)
- **Windows**：x64，`.exe` — [下载最新版](https://github.com/yetone/alma-releases/releases/latest)
- **Linux**：AppImage / `.deb` / `.rpm`（x64）— [下载最新版](https://github.com/yetone/alma-releases/releases/latest)
- **服务端（没有桌面环境，Linux 或 Docker）**：`alma-server` — [安装说明](https://alma.now/docs/guide/server)
- **iPhone（BETA）**：与电脑上的 Alma 配对使用 — [通过 TestFlight 安装](https://testflight.apple.com/join/rSzrhtBH)
- **Android（BETA）**：与电脑上的 Alma 配对使用 — [下载 APK（v10.51）](https://github.com/yetone/alma-releases/releases/download/android-v10.51/Alma-10.51.apk)，或去 [Releases 页面](https://github.com/yetone/alma-releases/releases/latest) 看最新版

源码在 GitHub 上（[yetone/alma](https://github.com/yetone/alma)，MIT 许可）；也可以在 [alma.now](https://alma.now/#download) 首页的下载区按平台点选。文中截图均来自 alma.now 官网首页。

## 几点想法

我平时主要用 Hermes 这类跑在本机的 Agent，白天查资料写东西，偶尔让它帮忙跑脚本。看着 Alma 的思路，感觉大家对「Agent 客户端」的想象越来越一致了：模型不是绑死的，随便换；Skills、MCP、浏览器、记忆、对话都放在自己手里，本机优先；而交互不再是一个聊天框，而是能让人快速「接住」Agent 提问的界面——推送、选项按钮、手机远程，都是在减少「它卡在这儿等你」的时间。

桌面端装好之后，在设置里开远程访问，手机扫个码就配上了。更细的说明在 [官方文档](https://alma.now/docs/) 里，herdr 客户端、记忆、Artifacts、MCP 这些功能各有专门的介绍。
