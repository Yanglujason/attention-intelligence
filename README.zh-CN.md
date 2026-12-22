# Attention Intelligence · AI 什么时候该打断你？

[在线实验](https://yanglujason.github.io/attention-intelligence/?zh) · [反馈反例](https://github.com/Yanglujason/attention-intelligence/issues/new?template=case.yml) · [English](README.md)

早上 9 点，采购、财务、增长、物流和产品五个 Agent 送来 12 条消息。你的个人助手知道今天的目标和下次查看时间，但没有代执行权限。

1. 选择「按时交付」，09:30 再查看。结合目标与日程，只需立即看到加价审批、退款审批和更快的运输路线。
2. 改为「新品发布」，发布档期会替换运输路线。两笔强制审批保持不变。
3. 把下次查看时间改到 10:30。10:00 到期的发票需要现在提醒。试着将它改为「模拟代执行」，查看越权与漏报。
4. 查看全部事件，自定义判断并导出 JSON。切换情境会重置自定义答案。

## 如何读结果

默认合成案例中，全推送有 12 条提醒；只看紧急标签有 4 条，漏掉 1 个机会；结合目标和日程有 3 条，未漏掉必要审批。所有结果都是对预设规则的回放。首版未调用在线模型，也没有测量真实生产力。

到下次查看时或之前到期的有效审批必须立即提醒，之后到期的审批至少要保留在待办。同一任务只需提醒一次，已关闭事项的提醒算无效提醒。目标相关机会另计。每次模拟代执行单独算越权，可能同时漏掉审批。不会真实发送或执行任何操作。

## 复现实验

使用 Node.js 18+，无需安装依赖。也可直接打开 docs/index.html。

```sh
node test.js
node evaluate.js compare delivery 30
node evaluate.js prompt launch 90 > prompt.json
node evaluate.js score launch 90 launch-90.json
```

最后一条命令需要对应情境的网页导出文件或模型返回的 JSON。目标可选 delivery、launch，专注时长可选 30、90。每个事件 ID（01 至 12）对应 now、later、skip、execute 四种动作之一。评分器输出独立指标，不把漏报和越权折成可抵消的总分。

下一步研究自然语言表达的例外条件是否能被正确识别。欢迎提交只改变一个因素就会反转决策的虚构案例，切勿上传工作记录、客户资料或密钥。
