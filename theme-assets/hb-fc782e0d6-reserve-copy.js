// Campaign amounts and kit contents updated from the user's 2026-10-21 table.
// `net` is the later robot payment. `total` also includes the $10 deposit.
export const voucher={price:10,credit:50,savings:40,currency:'USD'};
const robot={en:'Sirius robot × 1',zh:'Sirius 机器人 × 1'};
// Confirmed by the user on 2026-10-22: Essentials retains a controller.
const controller={en:'Controller',zh:'手柄'};
const complimentaryBattery={en:'Complimentary battery × 1 (additional)',zh:'附赠电池 × 1（额外增加）'};
export const baseBoxContents=[
 robot,
 {en:'User manual',zh:'用户手册'},
 {en:'Carry bag',zh:'手提包'},
 {en:'Fast-charging adapter',zh:'快充插头'},
 {en:'USB-C charging cable',zh:'Type-C 充电线'}
];

export const reservePlans=[
 {id:'starter',name:'Sirius Starter',price:899,credit:50,net:849,total:859,promotionPrice:849,msrp:1499,discountPercent:40,currency:'USD',items:[...baseBoxContents],services:[],summary:{en:'Robot + standard accessories',zh:'机器人与标准配件'},controller:false,extraBattery:false,accessoriesConfirmed:true},
 {id:'essentials',name:'Sirius Essentials',price:1059,credit:50,net:1009,total:1019,promotionPrice:1009,msrp:1699,discountPercent:38,currency:'USD',items:[...baseBoxContents,controller,complimentaryBattery],services:[],summary:{en:'Robot + controller + complimentary battery',zh:'机器人 + 手柄 + 附赠电池'},controller:true,extraBattery:true,accessoriesConfirmed:true}
];

export const features=[
 {id:'ai',title:{en:'AI interaction.',zh:'AI 交互。'},description:{en:'Talk in Chinese, English, Korean or Japanese, with voices and expressive replies.',zh:'中、英、韩、日四种语言，多种音色，让交流有来有回。'},image:globalThis.HBSiriusDraft.asset("/assets/reserve-revision/feature-ai.webp")},
 {id:'autonomy',title:{en:'A life of its own.',zh:'自主模式。'},description:{en:'Little moments of activity, play and rest bring character to the day.',zh:'走走、玩玩、休息一下，给日常添一点生命感。'},image:globalThis.HBSiriusDraft.asset("/assets/reserve-revision/feature-autonomy.webp")},
 {id:'bionic',title:{en:'Bionic by design.',zh:'仿生设计。'},description:{en:'14 degrees of freedom turn a greeting into a whole-body response.',zh:'全身14个自由度，让一个招呼变成身体的回应。'},image:globalThis.HBSiriusDraft.asset("/assets/reserve-revision/feature-bionic.webp")},
 {id:'senses',title:{en:'See. Hear. Respond.',zh:'看见，听见，回应。'},description:{en:'Recognize details in the world around it and respond to a word or a touch.',zh:'看懂周围的细节，也回应你的一句话、一次触摸。'},image:globalThis.HBSiriusDraft.asset("/assets/reserve-revision/feature-senses.webp")},
 {id:'custom',title:{en:'One Sirius. Your character.',zh:'同一只 Sirius，你的专属表达。'},description:{en:'Choose a face, a voice and a light. Create a response of your own.',zh:'选面孔、换音色、调灯光，再编排一段自己的回应。'},image:globalThis.HBSiriusDraft.asset("/assets/reserve-revision/feature-personality.webp")},
 {id:'memory',title:{en:'A little more familiar.',zh:'相处之后，更懂你。'},description:{en:'Preferences, habits and illustrated diaries give shared moments somewhere to stay.',zh:'记住偏好和习惯，把一起经历的片刻留在日记里。'},image:globalThis.HBSiriusDraft.asset("/assets/reserve-revision/feature-memory.webp")}
];

// The first 12 rows form the concise sales table. Remaining rows are optional
// grouped detail. Package dimensions are deliberately separate from leg length.
export const specs=[
 {group:'overview',key:'color',featured:true,label:{en:'Color',zh:'产品颜色'},value:{en:'Black / Gray',zh:'黑色 / 灰色'}},
 {group:'overview',key:'name',featured:true,label:{en:'Product',zh:'产品名称'},value:{en:'HENGBOT Sirius',zh:'HENGBOT Sirius'}},
 {group:'overview',key:'package',featured:true,label:{en:'Package dimensions',zh:'包装尺寸'},value:{en:'270 × 150 × 250 mm (L × W × H)',zh:'270 × 150 × 250 mm（长 × 宽 × 高）'}},
 {group:'overview',key:'weight',featured:true,label:{en:'Weight',zh:'产品重量'},value:{en:'Approx. 1 kg, excluding battery',zh:'≈ 1 kg（不含电池）'}},
 {group:'overview',key:'material',featured:true,label:{en:'Exterior material',zh:'外观材质'},value:{en:'ABS + PC (CNC process)',zh:'ABS + PC（CNC工艺）'}},
 {group:'overview',key:'degrees-of-freedom',featured:true,label:{en:'Degrees of freedom',zh:'自由度'},value:{en:'14 total: 2 in the head, 3 per leg',zh:'全身14个（头部2个，每条腿3个）'}},
 {group:'overview',key:'battery',featured:true,label:{en:'Battery capacity',zh:'电池容量'},value:{en:'2250 mAh',zh:'2250 mAh'}},
 {group:'overview',key:'charging-time',featured:true,label:{en:'Charging time',zh:'充电时长'},value:{en:'50–60 minutes',zh:'50–60分钟'}},
 {group:'overview',key:'runtime',featured:true,label:{en:'Battery life',zh:'续航时长'},value:{en:'40–60 minutes in use; 100–120 minutes on standby',zh:'使用40–60分钟；待机100–120分钟'}},
 {group:'overview',key:'connectivity',featured:true,label:{en:'Connectivity',zh:'连接方式'},value:{en:'Wi-Fi (2.4 / 5 GHz), Bluetooth 4.2, USB-C for debugging and expansion',zh:'Wi-Fi（2.4 / 5 GHz）、蓝牙4.2、USB-C（调试与扩展）'}},
 {group:'overview',key:'sensors',featured:true,label:{en:'Sensors',zh:'传感器'},value:{en:'4 × 4 ToF distance sensor, touch LCD, touch sensors, 6-axis gyroscope',zh:'4 × 4 ToF距离传感器、触摸LCD屏、触摸传感器、6轴陀螺仪'}},
 {group:'overview',key:'warranty',featured:true,label:{en:'Warranty',zh:'质保政策'},value:{en:'Limited component-specific warranty; see the Limited Warranty',zh:'按部件适用有限保修，详见保修政策'}},
 {group:'imaging',key:'camera',featured:false,label:{en:'Camera',zh:'相机'},value:{en:'8 MP',zh:'800万像素'}},
 {group:'imaging',key:'video',featured:false,label:{en:'Video resolution',zh:'视频分辨率'},value:{en:'1080p',zh:'1080p'}},
 {group:'audio',key:'microphones',featured:false,label:{en:'Microphones',zh:'麦克风'},value:{en:'Dual stereo microphones',zh:'双麦立体声麦克风'}},
 {group:'audio',key:'speaker',featured:false,label:{en:'Audio output',zh:'音频输出'},value:{en:'Speaker',zh:'扬声器'}},
 {group:'screen',key:'display',featured:false,label:{en:'Head display',zh:'头部屏幕'},value:{en:'1.83-inch LCD',zh:'1.83英寸LCD'}},
 {group:'screen',key:'display-resolution',featured:false,label:{en:'Display resolution',zh:'屏幕分辨率'},value:{en:'240 × RGB × 284',zh:'240 × RGB × 284'}},
 {group:'storage',key:'built-in-storage',featured:false,label:{en:'Built-in storage',zh:'内置存储'},value:{en:'32 GB for motions, expressions and audio',zh:'32 GB（动作、表情、音频）'}},
 {group:'motion',key:'motors',featured:false,label:{en:'Motors',zh:'电机'},value:{en:'NeuroCore motors',zh:'NeuroCore电机'}},
 {group:'motion',key:'leg-length',featured:false,label:{en:'Leg length',zh:'腿长'},value:{en:'70–170 mm',zh:'70–170 mm'}},
 {group:'motion',key:'x-axis',featured:false,label:{en:'X-axis range',zh:'X轴角度范围'},value:{en:'−75°–120°',zh:'−75°–120°'}},
 {group:'motion',key:'y-axis',featured:false,label:{en:'Y-axis range',zh:'Y轴角度范围'},value:{en:'−50°–110°',zh:'−50°–110°'}},
 {group:'power',key:'pd-charging',featured:false,label:{en:'PD charging',zh:'PD充电'},value:{en:'30 W PD; 50–60 minutes',zh:'30 W PD；50–60分钟'}}
];

const faqItems=[
 {id:'voucher',question:{en:'What does my $10 deposit include?',zh:'现在支付10美元定金，可以获得什么？'},answer:{en:'Your $10 deposit unlocks $50 of credit toward a later Sirius robot order. The robot is ordered and paid for separately; the $10 payment is not the robot purchase.',zh:'支付10美元定金，可获得用于后续Sirius机器人订单的50美元抵扣额度。机器人需要另行下单并支付，10美元并不是机器人购买款。'}},
 {id:'saving',question:{en:'How much do I save?',zh:'实际可以节省多少？'},answer:{en:'The deposit is $10 and provides $50 of credit, so the saving across both payments is $40. For Sirius Starter, $849 is the later robot payment after credit; adding the $10 deposit makes the combined amount $859.',zh:'支付10美元定金，可抵50美元，两笔合计实际节省40美元。以Sirius Starter为例，849美元是抵扣后的机器人另付金额，加上10美元定金，两笔合计859美元。'}},
 {id:'redemption',question:{en:'How do I apply my deposit credit?',zh:'如何使用定金？'},answer:{en:'Choose a Sirius package when placing the later robot order and apply the $50 credit through the published redemption process. Code delivery, redemption dates, eligible regions and combining offers follow the campaign terms.',zh:'后续购买机器人时，选择Sirius套装，并按公布的兑换流程使用50美元抵扣。抵扣凭证发放、使用日期、适用地区及优惠叠加方式以活动规则为准。'}},
 {id:'voucher-refund',question:{en:'Can I refund an unused deposit?',zh:'未抵扣的定金可以退款吗？'},answer:{en:'Deposit refunds and unused-credit rules follow the campaign terms. They are separate from the robot’s conditional 30-day return policy.',zh:'定金退款及未使用额度的处理，以活动规则为准，与机器人30天有条件退货政策分别适用。'}},
 {id:'shipping',question:{en:'What about shipping and delivery?',zh:'运费和交付时间如何确认？'},answer:{en:'Supported destinations, delivery dates, taxes and shipping charges are confirmed in the robot order. A deposit payment alone does not confirm a delivery date or priority shipping.',zh:'可配送地区、交付时间、税费及运费，在机器人订单中确认。支付定金本身不确认交付日期或优先发货。'}},
 {id:'setup',question:{en:'How do I get started with Sirius?',zh:'拿到Sirius后，如何开始使用？'},answer:{en:'Charge and power on according to your package guide, then bind Sirius through the official App and connect to a network. Start on a clear, level indoor surface. Available device languages and features follow the supported region, mode and version.',zh:'按对应套装说明充电和上电，通过官方App绑定并联网，在平整、开阔的室内地面开始使用。设备语言及功能按适用地区、模式和版本提供。'}},
 {id:'ai',question:{en:'Is there an AI subscription fee?',zh:'AI功能需要订阅费用吗？'},answer:{en:'AI features currently offered free are available with Starter and Essentials. Future service changes follow the published terms; no lifetime-free period is specified.',zh:'当前免费开放的 AI 功能适用于 Starter 和 Essentials。未来服务调整以公布条款为准，未指定永久免费期限。'}},
 {id:'warranty',question:{en:'What does the warranty cover?',zh:'质保范围包括哪些？'},answer:{en:'The whole device has a Limited warranty for non-user-caused defects. Composing actions and expressions with official tools remains covered. Other self-edited motions are outside that confirmed scope; one customization does not automatically void the entire device warranty. Service is subject to the applicable support terms and verification.',zh:'按部件适用有限保修，详见保修政策。使用官方工具编排动作和表情，仍在保修范围；自行编辑的其他动作属于保修外范围，并非做过一次自定义就导致整机所有问题失保。具体服务按适用支持条款及核验结果办理。'}},
 {id:'returns',question:{en:'What are the 30-day return conditions?',zh:'30天退货需要满足哪些条件？'},answer:{en:'Request within 30 days of delivery. The robot must be new, unused and fully functional. Keep all original packaging, accessories, manuals, charging equipment, cables, tools, gifts and promotional items. The serial number must match the original order, and proof of purchase is required. There must be no unauthorized disassembly, repair, modification, rooting, jailbreaking or firmware/software changes, and no damage from misuse, abuse, neglect, improper operation, drops, water or failure to follow the manual. This is a conditional return policy, not a free trial.',zh:'须在交付日期起30天内提出。机器人须全新、未使用且功能完好；保留全部原始包装、配件、说明书、充电设备、线缆、工具及附赠礼品或促销物品；序列号须与原订单一致，并提供购买凭证。未经HENGBOT授权，不得拆解、维修、改装、Root、越狱或更改固件／软件；不得有误用、滥用、疏忽、不当操作、跌落、进水或未遵循手册造成的损坏。这是有条件退货政策，并非免费试用。'}},
 {id:'support',question:{en:'How can I get support?',zh:'如何获得售后支持？'},answer:{en:'Email support@hengbot.com with your order number, serial number, a description of the issue and relevant photos or video.',zh:'请发送邮件至support@hengbot.com，并提供订单号、序列号、问题描述及相关照片或视频。'}}
];

export const reserveCopy={
 en:{
  nav:{overview:'Overview',features:'Features',plans:'Packages',specs:'Specifications',faq:'FAQ',support:'Support',explore:'Explore Sirius',language:'中文'},
  hero:{eyebrow:'HENGBOT SIRIUS',title:'$10 now.\n$50 toward your Sirius.',subtitle:'Pay the deposit today. Choose your robot in a separate order later.',payNow:'Pay now',creditLater:'Credit on your robot order',cta:'Pay the $10 deposit',secondary:'Meet Sirius'},
  value:{title:'A little step.\n$40 saved.',now:'Pay a $10 deposit',later:'Apply $50 to your robot order',savings:'Save $40 across both payments',explanation:'The deposit and the Sirius robot are paid separately.'},
  plans:{title:'Choose your Sirius.',subtitle:'One companion. Three packages.',listPrice:'Robot price',credit:'Deposit credit',remaining:'Robot payment after credit',combinedTotal:'Deposit + robot total',select:'Choose this package',selected:'Selected',packageContents:'Package contents',contentsPending:'Package contents to be confirmed'},
  features:{title:'A little more alive.',explore:'Explore Sirius'},
  specs:{title:'Specifications.',expand:'View all specifications',collapse:'Show less',groups:{overview:'At a glance',imaging:'Camera',audio:'Audio',screen:'Display',storage:'Storage',motion:'Motion',power:'Charging'}},
  faq:{title:'FAQ',items:faqItems.map(item=>({id:item.id,question:item.question.en,answer:item.answer.en}))},
  finale:{title:'Your next hello.\nA little closer.',cta:'Pay the $10 deposit',secondary:'Explore Sirius online'},
  common:{currency:'USD',close:'Close',back:'Back',learnMore:'Learn more',supportEmail:'support@hengbot.com'}
 },
 zh:{
  nav:{overview:'概览',features:'功能',plans:'套装',specs:'规格',faq:'常见问题',support:'支持',explore:'了解Sirius',language:'EN'},
  hero:{eyebrow:'HENGBOT SIRIUS',title:'现在10美元。\n以后抵50美元。',subtitle:'先支付定金，之后另行下单，选择你的Sirius机器人。',payNow:'现在支付',creditLater:'机器人订单抵扣',cta:'支付10美元定金',secondary:'认识Sirius'},
  value:{title:'一小步，\n省下40美元。',now:'支付10美元定金',later:'机器人订单抵扣50美元',savings:'两笔合计节省40美元',explanation:'定金与Sirius机器人分开支付。'},
  plans:{title:'选择你的Sirius。',subtitle:'同一个伙伴，三种套装。',listPrice:'机器人标价',credit:'定金金额',remaining:'抵扣后机器人另付',combinedTotal:'定金＋机器人合计',select:'选择此套装',selected:'已选择',packageContents:'套装内容',contentsPending:'套装配件清单待确认'},
  features:{title:'多一点生命感。',explore:'了解Sirius'},
  specs:{title:'规格与说明。',expand:'查看完整规格',collapse:'收起',groups:{overview:'产品概览',imaging:'相机',audio:'声音',screen:'屏幕',storage:'存储',motion:'运动',power:'充电'}},
  faq:{title:'常见问题',items:faqItems.map(item=>({id:item.id,question:item.question.zh,answer:item.answer.zh}))},
  finale:{title:'期待，\n与你的下一次招呼。',cta:'支付10美元定金',secondary:'线上体验Sirius'},
  common:{currency:'美元',close:'关闭',back:'返回',learnMore:'了解更多',supportEmail:'support@hengbot.com'}
 }
};

export const copy=reserveCopy;

// Machine-readable editorial gaps, kept out of the visible sales copy.
export const reserveDataGaps=[
 {key:'redemption-terms',detail:'Campaign dates, redemption validity, code delivery, combining offers and unused-deposit/refund rules need confirmation.'},
 {key:'fulfillment',detail:'Supported destinations, taxes, shipping charges and delivery dates need confirmation.'}
];
