## Step 7 Orchestrator 字段映射规范（草案）

### 概述

本规范用于描述在 Onboarding Flow **Step 7 – Forms Orchestration** 中，如何：

- 将多个表格（银行开户、EDD、CRS、W‑8/W‑9、Wolfsberg）的重复信息统一为一个 **主数据模型（Unified Profile）**；
- 再将 **统一字段** 映射回各个表格，最大程度减少用户重复填写；
- 让 AI Agent 可以“自动填 + 给出 reasoning + 用户只需确认”。

> 表格样本路径：`/Product/Sample/Forms`  
> 包括：**Account Opening Form, CRS Entity Self-Certification, EDD Form, W‑8BEN‑E, W‑9, Wolfsberg Questionnaire**。

---

## 一、统一字段清单（Unified Profile）

以下字段是所有表格共享的“主字段池”，由前序步骤（Step 1–6）和文档解析生成，在 Step 7 进行统一查看和确认。

### 1. 实体基本信息（Entity Basic Profile）

| 字段 ID | 中文名称 | 英文 Label | 字段说明 | 主要来源步骤/文档 | 示例值 | 典型使用表单 |
|--------|----------|-----------|---------|-------------------|--------|-------------|
| `entity.legalName` | 法定公司名称 | Legal Entity Name | 在注册证书/商业登记证上的正式公司名称 | Step 2 文档 OCR（BR/COI）、Step 5 公司信息 | VeriBit Limited | Account Opening, CRS Entity, W‑8, W‑9, Wolfsberg, EDD |
| `entity.registrationNumber` | 公司注册编号 | Company Registration / Business Registration No. | 注册机关颁发的唯一编号 | BR、NNC1、Step 2 提取 | 12345678-000-01-23-A | Account Opening, CRS Entity, Wolfsberg, EDD |
| `entity.jurisdiction` | 注册司法管辖区 | Country / Jurisdiction of Incorporation | 公司注册所在国家/地区 | Step 1 司法管辖区选择 + BR | Hong Kong | Account Opening, CRS Entity, W‑8, Wolfsberg, EDD |
| `entity.legalForm` | 法律形式 | Legal Form / Entity Type | 如 Limited Company, Corporation, Partnership 等 | Step 2 文档 + Step 5 业务信息 | Private Limited Company | Account Opening, CRS Entity, W‑8, W‑9, Wolfsberg |
| `entity.registeredAddress` | 注册地址 | Registered Address | 注册证书上的注册办公地址 | BR、NNC1、Step 2 提取 | 123 Business Street, Central, Hong Kong | Account Opening, CRS Entity, W‑8, Wolfsberg, EDD |
| `entity.businessAddress` | 营业地址 | Business / Mailing Address | 实际经营地址，可能与注册地址不同 | Step 5 业务资料、合同/发票 | Unit 1203, XXX Tower, Central, Hong Kong | Account Opening, CRS Entity, Wolfsberg, EDD |
| `entity.countryOfOperation` | 主要经营国家/地区 | Country of Operation | 主要进行业务活动的国家/地区 | Step 5 业务资料 | Hong Kong, Singapore | Account Opening, EDD, Wolfsberg |

### 2. 业务与账户用途（Business & Account Purpose）

| 字段 ID | 中文名称 | 英文 Label | 字段说明 | 来源 | 示例值 | 使用表单 |
|--------|----------|-----------|---------|------|--------|---------|
| `business.natureOfBusiness` | 业务性质 | Nature of Business | 高层级描述公司主要业务 | Step 5 Business Profile | Fintech platform providing digital asset services | Account Opening, EDD, Wolfsberg |
| `business.detailedDescription` | 业务详细描述 | Detailed Business Description | 对产品/服务、客户群体的更多描述 | Step 5、官网/宣传材料 | Provides B2B SaaS tools for compliance screening | EDD, Wolfsberg |
| `business.website` | 公司网站 | Company Website | 官方网站或登陆页 | Step 5 | https://veribit.com | Account Opening, Wolfsberg |
| `account.purpose` | 账户用途 | Purpose of Account | 开户的主要目的 | Step 5 提示 + Step 7 问卷 | Settlement of client transactions | Account Opening, EDD |
| `account.expectedVolume` | 预期交易量 | Expected Transaction Volume | 月/年预估交易金额 & 笔数 | Step 7 问卷 | USD 5–10M per year | Account Opening, EDD |
| `account.currencies` | 预期币种 | Expected Currencies | 账户主要使用币种 | Step 7 | HKD, USD | Account Opening |

### 3. 股权与控制权（Ownership & Control / UBO）

| 字段 ID | 中文名称 | 英文 Label | 字段说明 | 来源 | 示例值 | 使用表单 |
|--------|----------|-----------|---------|------|--------|---------|
| `ownership.shareholderList` | 股东列表 | Shareholders | 第一层股东（个人/公司）列表 | Step 4 Ownership Structure | 数组 | Account Opening, EDD, Wolfsberg |
| `ownership.uboList` | 最终受益人列表 | Ultimate Beneficial Owners | UBO 列表，含持股比例、居住国 | Step 3/4/6 识别 | 数组 | CRS Entity, W‑8, Wolfsberg, EDD |
| `ownership.ubo.name` | UBO 姓名 | UBO Name | 单个 UBO 的姓名 | Step 3/6 | John Doe | CRS Entity, W‑8, W‑9（如适用）, Wolfsberg |
| `ownership.ubo.percentage` | UBO 持股比例 | UBO Ownership % | 对实体的最终持股比例 | Step 4 | 45% | CRS Entity, EDD, Wolfsberg |
| `ownership.ubo.countryOfResidence` | UBO 居住国家 | Country of Residence | UBO 的个人税务居住国 | Step 5/护照/地址证明 | United States | CRS Entity, W‑8, EDD |
| `control.controllingPersons` | 控制人列表 | Controlling Persons | CRS 被动 NFE 时要求的控制人 | 由 UBO 列表 + 规则推导 | 数组 | CRS Entity |

### 4. 税务身份与 CRS/FATCA（Tax / CRS / FATCA）

| 字段 ID | 中文名称 | 英文 Label | 字段说明 | 来源 | 示例值 | 使用表单 |
|--------|----------|-----------|---------|------|--------|---------|
| `tax.isUSTaxPerson` | 是否美国纳税人 | U.S. Tax Person | 公司是否为美国税务居民 | Step 1 + Step 5 + 法律形态 | false | W‑8, W‑9 |
| `tax.usTin` | 美国 TIN | U.S. TIN (EIN/SSN) | 若为美国人士，则需要 | 美国注册文档/IRS 文件 | 12-3456789 | W‑9 |
| `tax.residences` | 税务居民地列表 | Tax Residency Jurisdictions | 实体在 CRS/FATCA 下的税务居民列表 | Step 5 + 文档 | [Hong Kong] | CRS Entity, W‑8 |
| `tax.tins` | 各国 TIN | TINs per Jurisdiction | 对应各税务居民地的 TIN | 税局信件/BR | ["1234567"] | CRS Entity, W‑8 |
| `tax.crsEntityType` | CRS 实体类型 | CRS Entity Type | FI / Active NFE / Passive NFE 等 | 规则 + 业务信息 + 国家 | Active NFE | CRS Entity |
| `tax.fatcaStatus` | FATCA 状态 | FATCA Status | FATCA 分类，如 Participating FFI 等 | 规则 + Step 5 | Active NFFE (Non-Financial Foreign Entity) | W‑8, Wolfsberg |
| `tax.treatyBenefitClaimed` | 是否申请税收协定优惠 | Treaty Claim | 是否在 W‑8 中申请协定优惠 | Step 7 问卷 | true | W‑8 |
| `tax.treatyArticle` | 协定条款 | Treaty Article | 申请的具体税收协定条款 | 法律规则 + AI 建议 | Article 7 | W‑8 |

### 5. AML / KYC / 风险与监控（AML / KYC / Risk）

| 字段 ID | 中文名称 | 英文 Label | 字段说明 | 来源 | 示例值 | 使用表单 |
|--------|----------|-----------|---------|------|--------|---------|
| `aml.sanctionsScreeningResult` | 制裁筛查结果 | Sanctions Screening Result | 是否存在制裁命中 | Step 3/6 Screening | No hits found | EDD, Wolfsberg |
| `aml.pepScreeningResult` | PEP 筛查结果 | PEP Screening Result | 是否存在 PEP 命中 | Step 3/6 | No PEPs detected | EDD, Wolfsberg |
| `aml.overallRiskRating` | 综合风险评级 | Overall Risk Rating | Low / Medium / High | Step 7 规则引擎 + AI | Medium | EDD, Wolfsberg |
| `aml.sourceOfFunds` | 资金来源说明 | Source of Funds | 账户资金来源（如业务收入、投资收益等） | Step 5 + 用户补充 | Operating revenue from B2B SaaS clients | EDD, Wolfsberg |
| `aml.sourceOfWealth` | 财富来源说明 | Source of Wealth | 实体/UBO 财富来源 | Step 7 问卷 | Proceeds from prior business sale | EDD |
| `aml.hasWrittenAMLPolicy` | 是否有书面 AML 政策 | Written AML/CTF Policy | 是否有书面化 AML/CTF 政策 | Step 7 问卷 | Yes | Wolfsberg |
| `aml.trainingAndAuditSummary` | 培训与审计情况 | Training & Audit Summary | 是否定期培训与独立审计 | Step 7 问卷/内部文件 | Annual external audit performed | Wolfsberg |

### 6. 授权人 / 签署人（Signatories & Approvers）

| 字段 ID | 中文名称 | 英文 Label | 字段说明 | 来源 | 示例值 | 使用表单 |
|--------|----------|-----------|---------|------|--------|---------|
| `signatory.list` | 授权签署人列表 | Authorized Signatories | 具有签字权的人 | Step 5 + 董事决议/授权书 | 数组 | Account Opening, W‑8, W‑9, CRS, Wolfsberg, EDD |
| `signatory.name` | 签署人姓名 | Signatory Name | 签字人姓名 | 授权文件 | Jane Smith | All |
| `signatory.title` | 职位 | Title | 如 Director, CEO, MLRO 等 | 公司组织架构 | Director | All |
| `signatory.capacity` | 签字身份 | Capacity | 如 On behalf of entity | 表格签字处说明 | Authorized representative | W‑8, W‑9 |
| `approver.complianceOfficerName` | 合规官姓名 | Compliance Officer | 内部审批签署人（EDD/Wolfsberg） | 内部信息 | Alex Chan | EDD, Wolfsberg |
| `approver.mlroName` | 反洗钱负责人姓名 | MLRO Name | 反洗钱负责人的姓名 | 内部信息 | Michael Liu | Wolfsberg |

---

## 二、各表映射草稿（高层级）

本节描述“各表字段如何指向 Unified Profile 字段”，用于指导后续 TypeScript 配置实现。

### 1. Account Opening Form

目标：尽量从 Unified Profile 填充银行开户表，仅保留少量真正银行专属问题让用户填写。

| 表字段名称（简化） | 字段用途 | 是否必填 | 映射到统一字段 / 来源 | AI 填充策略 | 用户交互 |
|--------------------|----------|----------|------------------------|-------------|----------|
| Legal Entity Name | 银行识别客户 | 是 | `entity.legalName` | 直接从 Unified 填，高置信度 | 默认已确认，可编辑 |
| Country of Incorporation | 注册国家 | 是 | `entity.jurisdiction` | 直接填入 | 默认确认 |
| Registration Number | 注册编号 | 是 | `entity.registrationNumber` | 直接填入 | 默认确认 |
| Registered Address | 注册地址 | 是 | `entity.registeredAddress` | 直接填入 | 默认确认 |
| Business / Correspondence Address | 通讯/营业地址 | 否 | `entity.businessAddress` | 有则填，无则建议使用注册地址 | 标为“需确认”，Pending Items 展示 |
| Nature of Business | 业务性质（高层） | 是 | `business.natureOfBusiness` | 从 Step 5 生成简短 summary | 必须显式“确认/编辑” |
| Detailed Business Description | 详细业务描述 | 否 | `business.detailedDescription` | 用 Step 5 + 官网生成 | 建议 AI 文案，用户可编辑 |
| Purpose of Account | 开户目的 | 是 | `account.purpose` | 从 Step 7 问卷/预设选项生成 | 必须确认 |
| Expected Annual Turnover | 预计年交易额 | 否 | `account.expectedVolume` | 从 Step 7 问卷 | 中置信度，Pending Item 里确认 |
| Main Currencies | 主要币种 | 否 | `account.currencies` | 从问卷选择或交易历史（未来） | 需确认 |
| UBO List Attachment | UBO 信息 | 是 | `ownership.uboList` | 用统一 UBO 数据生成表格附页 | 用户整体确认 |
| KYC / Sanctions Completed | KYC 完成情况 | 是 | `aml.sanctionsScreeningResult` + `aml.pepScreeningResult` | 从 Step 3/6 结果生成 summary | 必须确认 |

### 2. CRS Entity Self-Certification

| 表字段名称 | 字段用途 | 是否必填 | 映射/来源 | AI 策略 | 用户交互 |
|------------|----------|----------|-----------|---------|----------|
| Name of Entity | 实体名称 | 是 | `entity.legalName` | 直接填入 | 默认确认 |
| Country of Incorporation | 注册国家 | 是 | `entity.jurisdiction` | 直接填入 | 默认确认 |
| Address (Registered / Mailing) | 地址 | 是 | `entity.registeredAddress` + `entity.businessAddress` | 优先营业地址，无则注册地址 | 需确认 |
| CRS Entity Type | 实体类型 | 是 | `tax.crsEntityType` | 通过业务类型 + 国家 + FATCA 状态由规则 + AI 选出 | 必须确认（高敏感） |
| Tax Residence(s) | 税务居民地 | 是 | `tax.residences` | 从 Step 5 及文档汇总 | 必须确认 |
| TIN(s) | TIN 列表 | 是 | `tax.tins` | 若缺失，AI 提示需要补充或说明 reason | 未完成则阻止继续 |
| Controlling Persons | 控制人列表（被动 NFE） | 条件必填 | `control.controllingPersons` | 从 `ownership.uboList` 派生（>25%/控制权） | 用户只确认列表 |
| Declaration & Signature | 声明与签字 | 是 | `signatory.list` + `signatory.capacity` | 提前选好建议签字人 | 用户最终选择 + 签名 |

### 3. EDD Form（增强尽职调查）

| 表字段名称 | 字段用途 | 是否必填 | 映射/来源 | AI 策略 | 用户交互 |
|------------|----------|----------|-----------|---------|----------|
| Client Name | 客户名称 | 是 | `entity.legalName` | 直接填入 | 默认确认 |
| Risk Rating | 风险评分 | 是 | `aml.overallRiskRating` | 规则引擎 + AI 生成（Low/Medium/High） | 必须确认，可点“View reasoning” |
| Countries of Operation | 业务国家 | 否 | `entity.countryOfOperation` | 聚合 Step 5 数据 | 确认 |
| Source of Funds | 资金来源 | 是 | `aml.sourceOfFunds` | 基于业务模式 + 交易目的生成草稿说明 | 必须编辑/确认，AI 仅建议 |
| Source of Wealth | 财富来源 | 是 | `aml.sourceOfWealth` | 从问卷中用户输入/AI 提问 | 通常人工输入 |
| UBO List | 受益人列表 | 是 | `ownership.uboList` | 引用统一模型 | 一键确认所有 UBO 信息 |
| Supporting Documents | 支持文件 | 否 | Step2/Step5 上传的合同、发票等 | 列出已上传清单 | 用户勾选“已足够/需补充” |
| Approval by Compliance Officer | 合规官审批 | 是 | `approver.complianceOfficerName` | 从内部资料预填姓名 | 合规官手工签署 |

### 4. W‑8BEN‑E

| 表字段名称 | 字段用途 | 是否必填 | 映射/来源 | AI 策略 | 用户交互 |
|------------|----------|----------|-----------|---------|----------|
| Name of Organization | 实体名称 | 是 | `entity.legalName` | 直接填入 | 默认确认 |
| Country of Incorporation/Organization | 注册国家 | 是 | `entity.jurisdiction` | 直接填入 | 默认确认 |
| Chapter 3 Status | 美国税法下实体类别 | 是 | `tax.fatcaStatus` | 根据业务类型/国家/是否 US person 推导 | 必须确认 |
| Chapter 4 (FATCA) Status | FATCA 状态 | 是 | `tax.fatcaStatus` | 同上，细分到具体选项 | 必须确认，提供 reasoning |
| Claim of Tax Treaty Benefits | 协定优惠条款 | 条件必填 | `tax.treatyBenefitClaimed` + `tax.treatyArticle` | 若国家有协定且勾选申请，AI 给条款建议 | 高敏感，必须人工确认 |
| GIIN / Global Intermediary ID | GIIN | 条件必填 | 手动/内部信息 | AI 仅提示是否适用，不自造 | 多数需人工填 |
| U.S. TIN | 美国 TIN（如适用） | 条件必填 | `tax.usTin` | 若为 US tax person，则要求 | 人工提供 |
| Capacity in Which Acting | 签字身份 | 是 | `signatory.capacity` | 建议“Authorized representative” | 用户最终确认 |

### 5. W‑9

| 表字段名称 | 字段用途 | 是否必填 | 映射/来源 | AI 策略 | 用户交互 |
|------------|----------|----------|-----------|---------|----------|
| Name | 名称（税务） | 是 | `entity.legalName` | 直接填 | 默认确认 |
| Business Name (if different) | 商业名称 | 否 | Step 5（DBA 信息） | 有则填，无则留空 | 用户确认 |
| Federal Tax Classification | 联邦税分类 | 是 | `entity.legalForm` 映射 | 通过法律形式映射为 C Corp / Partnership 等 | 必须确认 |
| Exempt Payee Code | 豁免备扣代码 | 否 | 规则 + 问卷 | 若匹配豁免情形，AI 给出建议代码 | 高敏感，必须人工确认 |
| Exemption from FATCA reporting code | FATCA 豁免代码 | 否 | `tax.fatcaStatus` 映射 | 同上 | 必须确认 |
| Address | 地址 | 是 | `entity.businessAddress` | 优先营业地址 | 确认 |
| Taxpayer Identification Number (TIN) | 纳税人识别号 | 是 | `tax.usTin` | 必须人工提供或从记录中拉取 | 不允许 AI 自造 |
| Signature of U.S. Person | 签名 | 是 | `signatory.list` | 只预选建议的签字人 | 人工签字（数字/实体） |

### 6. Wolfsberg Questionnaire

| 表字段名称 | 字段用途 | 是否必填 | 映射/来源 | AI 策略 | 用户交互 |
|------------|----------|----------|-----------|---------|----------|
| Legal Name of Entity | 实体名称 | 是 | `entity.legalName` | 直接填 | 默认确认 |
| Country of Incorporation | 注册国 | 是 | `entity.jurisdiction` | 直接填 | 默认确认 |
| Primary Business Activities | 主要业务活动 | 是 | `business.natureOfBusiness` + `business.detailedDescription` | AI 生成简版回答，参考 Step 5 | 必须确认/可编辑 |
| Countries where the entity operates | 业务运营国家 | 否 | `entity.countryOfOperation` | 列表形式 | 确认 |
| AML / CTF Policies in place | 是否有 AML/CTF 政策 | 是 | `aml.hasWrittenAMLPolicy` | 是/否 | 必须确认 |
| Independent AML/CTF Audit | 是否有独立审计 | 否 | `aml.trainingAndAuditSummary` | 从问卷生成一句 summary（如：Yes, annually...） | 必须确认 |
| Sanctions & PEP screening | 制裁/PEP 筛查 | 是 | `aml.sanctionsScreeningResult` + `aml.pepScreeningResult` | 汇总成一句：“All clients and UBOs are screened...” | 必须确认 |
| Correspondent Banking Relationships | 代理行关系 | 否 | 手动/内部信息 | AI 不自造，仅基于已有记录描述 | 建议默认留空，由合规填 |
| Name & Title of MLRO | MLRO 姓名及职务 | 是 | `approver.mlroName` | 从内部资料预填 | MLRO 本人确认 |
| Signature of Global Head / MLRO | 签名 | 是 | `approver.mlroName` + `signatory.list` | 建议签字人 | 人工签署 |

---

## 三、后续工程化实现建议

1. 在 `lib/onboard/step7FieldMappings.ts` 中定义：
   - `UnifiedFieldDef` / `UnifiedSectionDef`；
   - `FormId` 联合类型；
   - `FormFieldMapping` 结构；
   - 每个表的映射配置（AccountOpeningMappings, CrsEntityMappings, ...）。
2. Step 7 Orchestrator 页面：
   - 从 `UnifiedFieldDef[]` 生成左侧 Unified Profile；
   - 从 `FormFieldMapping[]` 计算各表的“Auto-filled / Total / criticalPending”；
   - 从 `FormFieldMapping[]` + 当前数据状态，生成 `PendingItem[]`。

本文件作为产品/合规/工程之间的“共享真相来源（source of truth）”，TypeScript 配置文件应严格遵守本表述，并在字段/表结构变更时同步更新。


