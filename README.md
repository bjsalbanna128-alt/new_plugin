# travel-client 游客端

游客端在 DSH 中通过侧栏底部的「游客端」开关打开。通过 DSH 侧栏切换旅行总览、推荐、路书、预订、实时行程、订单、客服和个人中心。关闭游客模式后恢复 DSH 的会话导航。

## 业务来源

| 功能 | 来源 |
| --- | --- |
| 登录、注册、登录态恢复 | 原插件的旅行服务鉴权 |
| 小游对话、攻略解析、规划进度、确认与调整 | 原插件的聊天接口和 SSE |
| 已创建行程、详情与版本、重命名、删除、AI 调整、回滚 | 原插件的行程接口。工作台从所选账号行程的 ID 读取路书 |
| 个人中心 | 原插件的偏好、收藏及账户操作 |
| 推荐浏览、预订、实时行程、订单与支付、客服 | 工作台展示。推荐可将样例内容带入现有规划对话 |

旅游后端默认地址为 `http://127.0.0.1:8000`。按现有 DSH profile 安装 `travel-client`，在 profile 的 `dsh.profile.bundles` 中确保有 `travel-client` 项，再重启或重新加载 DSH。

## 维护新版工作台

`src/workbench.js` 管理页面和导航，`src/workbench-preview.js` 保存业务展示样例，`src/workbench.css` 与 `src/workbench-sidebar.css` 分别管理主面板及 DSH 侧栏样式。仓库已有的 `client.js` 同时包含此前发布的服务、界面和 DSH 生命周期代码。修改工作台源文件后执行：

```powershell
npm run build
npm run verify
```

构建脚本在原运行包的加载闭包内更新工作台区段并检查原入口锚点。DSH 仍从 `client.js` 加载运行代码。
