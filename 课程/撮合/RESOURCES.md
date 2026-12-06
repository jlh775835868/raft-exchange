# 撮合（Matching）Resources

> 原则：一手优先。本仓库能自证的地方（源码、`learn/撮合/` 三篇分析）优先于外部文章；
> 外部资源只用来补**业务常识**与**业界对标**，不用来替代本仓库事实。

## Knowledge

- **本地分析（最高优先，一手反推）** `learn/撮合/01-整体概览/01-撮合系统.md`
  全套课程的地基：术语表、四段流水线、订单簿结构、事件链、R2 三分支。所有关于「本仓库怎么做」的结论以它为准。
- **本地分析** `learn/撮合/02-抽象模型/02-撮合抽象.md`
  纯函数、四层边界、数据契约、不变量。第 3 课的直接来源，也是判断「某个需求该落哪层」的判据。
- **本地分析** `learn/撮合/03-实现细节/03-候选集.md`
  候选序列、前缀消费、三种读法、并发三道闸。第 5、7 课的直接来源。
- **源码（事实终裁）** `exchange-core/src/main/java/exchange/core2/core/orderbook/OrderBookDirectImpl.java`
  用于核对：订单类型只有四条真实路径、`makerCompleted` 处的 `break`、`priceBucketTail` 跨档判断、`best*` 裸指针。
- **源码** `exchange-core/src/main/java/exchange/core2/core/common/MatcherTradeEvent.java`
  事件字段全集：`matchedOrderUid`、`bidderHoldPrice`、`nextEvent`。用来讲「结算需要什么，就得随事件带走什么」。
- **源码** `exchange-core/src/main/java/exchange/core2/core/processors/{MatchingEngineRouter,RiskEngine,R2Sync,GroupingProcessor}.java`
  两条分片路由 `(symbol & shardMask)` / `(uid & shardMask)`，以及 R2Sync 的三个维度。
- [Article: "The LMAX Architecture" by Martin Fowler](https://martinfowler.com/articles/lmax.html)
  单线程业务处理器 + Disruptor + 事件溯源。讲清「为什么把并发消掉比加锁更快」，是本科程第 7 课的业界对照。用于：并发模型取舍、事件溯源、mechanical sympathy。
- [Doc: LMAX Disruptor User Guide](https://lmax-exchange.github.io/disruptor/user-guide/)
  Ring Buffer、Sequence、SequenceBarrier、消费者依赖图。用于：解释本仓库四段管道为什么能组图而非线性队列。
- [Repo: exchange-core (上游开源项目)](https://github.com/exchange-core/exchange-core)
  本仓库的基座。用于：区分「上游原版怎么做」与「本项目改造了什么」（尤其 R2Sync）。
- [Book: _Trading and Exchanges: Market Microstructure for Practitioners_ — Larry Harris (OUP)](https://global.oup.com/academic/product/trading-and-exchanges-9780195144703)
  市场微观结构权威教材。用于：订单属性、指令驱动市场的撮合机制、做市商与买卖价差、为什么市场需要规则。这是本科程业务侧的「字典」，不必通读。
- [Article: "Understanding the Different Order Types" — Binance Academy](https://academy.binance.com/en/articles/understanding-the-different-order-types)
  市价单 / 限价单的业务差异。用于：第 2 课的入门对照。
- [Article: "How to Place a Time in Force Order?" — Binance Academy](https://academy.binance.com/en/articles/how-to-place-a-time-in-force-order)
  GTC / IOC / FOK 的交易所级定义。用于：核对术语与交易所实际口径是否一致。
- [FAQ: "What are Market Makers and Takers?" — Binance](https://www.binance.com/en/support/faq/what-are-market-makers-and-takers-360007720071)
  maker/taker 与手续费激励的官方口径。用于：第 2 课手续费为什么分两种。
- [Site: The Raft Consensus Algorithm (raft.github.io)](https://raft.github.io/)
  只读「What is Raft」与复制状态机那段。用于：理解「为什么撮合必须确定性」——同一份日志要在每个副本重放。

## Wisdom (Communities)

- [exchange-core GitHub Issues](https://github.com/exchange-core/exchange-core/issues)
  直接问「这个撮合内核为什么这么设计」的最佳场所，维护者回得比较实。用于：上游设计意图、边界争议。
- [r/algotrading](https://www.reddit.com/r/algotrading/)
  参与者多是策略/交易侧，能问到「交易所这个规则实际怎么影响下单」。用于：订单类型与执行质量的实际体感。
- [r/quant](https://www.reddit.com/r/quant/)
  偏机构与微观结构讨论。用于：价格优先/时间优先在真实市场的例外（如 pro-rata）。
- 中文侧：`learn/撮合/` 的作者分析、以及各交易所的公开撮合规则文档（OKX/Binance 的「撮合规则」帮助页）
  用于：把抽象规则对到真实交易所的条款上。

> 用户未表态是否愿意参与社区；如需，优先从 GitHub Issues 开始（问题具体、回复有据）。

## Gaps

- **没有中文权威的「撮合引擎设计」教材**。中文资料多为源码解读，缺设计取舍的系统论述。本课程用「业务 → 做法 → 代价」的写法补这一块。
- **加密交易所的订单类型细节分散在各所文档**，且各所口径不同（如 `FOK` 是否收手续费、`IOC_BUDGET` 是否存在）。本课程只在第 2 课做对照，不做全面横评。
- **R2Sync 这类「为确定性而加的同步」没有外部文献**，只能读本仓库源码与注释。这是本项目相对上游最有价值的改造，也是最难外部求证的。
- **撮合的性能基准**（每秒多少笔、P99 延迟）本课程刻意不讲：用户明确不需要性能测量，且缺乏可复现环境。
