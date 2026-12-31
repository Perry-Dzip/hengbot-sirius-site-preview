/* BLOG 007 lives inside the shared desk. Only a short choice and note are kept locally. */
(()=>{
'use strict';
const rows=[["canine robots","A","主词","标题","以家庭和工厂的真实任务说明谁决定、谁执行。","K",[49000,26,0.46,"信息"]],["ai dog","B","主词","标题","英文首句限定看得见、摸得着的机器狗，排除图片和虚拟聊天。","12/14",null],["robotic pet","C","主词","标题","把猫、软毛狗和落地机器狗放在同样的三个日常场景里。","12/14",null],["quadruped robots","A","关联","导语","一句话解释四条腿的机器人，原理另见 002。","12/14",null],["ai robot dog","AB","关联","开篇","限定实体狗。产品规格和购买意图仍归产品页。","12/14",null],["ai dog robot","B","关联","正文","与 ai robot dog 同组，不照搬倒装词序，也不重复计量。","12/14",null],["robot dog ai","B","关联","正文","和上一组同看。说明语音识别和动作程序各管哪一步。","12/14",null],["ai companion robot","C","关联","场景 3","有陪伴感可以来自反馈、动作或对话，分别举例。","12/14",null],["interactive robot dog","BC","关联","场景 2","摸一下会动和听口令做动作分开写。保留互动功能页归属。","12/14",null],["ai robot pet","C","关联","场景 3","对比能聊天和用动作回应的两种互动。","12/14",null],["robot pet dog","C","关联","场景 1","比较狗形陪伴宠物和猫形陪伴宠物的反馈。","12/14",null],["robot dog companion","C","关联","场景 2","只描述互动过程。成人选购仍交给 003。","12/14",null],["dancing robot dog","AB","长尾","案例","App 点选跳舞，能辨认出是谁发起的。","12/17",null],["robot dog commands","AB","长尾","动作对照","原主问题改做解释。005 已有展示，编辑动作回到 005。","12/17",null],["robot dog voice commands","B","长尾","口令示例","核对机型和语言，只列官方支持的说法。","12/17",null],["what does a robot dog do","A","长尾","引入","用途已有 002 答案。007 深挖一件事里人和机器如何分工。","12/17",null],["what do robot dogs do","A","长尾","引入","同一用途问题，不新增重复标题。","12/17",null],["what are robot dogs used for","A","长尾","引入","有本站展示。借巡检场景解释任务从哪来。","G",null],["what can robot dogs do","A","长尾","正文","与用途问句同组，对照任务和必要硬件。","12/17",null],["how do you control a robot dog?","AB","长尾","操作示例","只作线索。展示只有一次，不能据此判断市场规模。","G",null],["robot dog that does tricks","B","长尾","排查","记录读者说法，不用在主标题。难度未返回。","12/17",null],["hey sirius","B","品牌","唤醒","有其他同名意图。唤醒灯只说明进入聆听。","G",null],["sony aibo","AB","品牌","示例","美版 ERS-1000 有官方短语表。新版门槛下可用。","12/03",null],["aibo robot dog","AB","品牌","示例","同一品牌意图，不与 Sony aibo 相加。","12/03",null],["unitree go2","A","品牌","示例","核实 App 点选和指定路径两种用法，按配置说明。","12/03",null],["petoi bittle robot dog","B","品牌","对照","兼容的语音模块能直接识别固定词，按模块和版本核实。","12/17",null],["joy for all companion pet","BC","品牌","示例","说话时会回应和识别指定词分开讲。","12/03",null],["sirius robot dog","ABC","品牌","结尾","同一手柄按键切换主题后，动作可以不同。只链一次官方产品。","12/17",null],["hengbot sirius","ABC","品牌","结尾","正文用完整品牌名，查阅设备说明。","12/17",null],["robot dog","-","分流","大词","同一词两家工具结果不同。按此来源恰为 35，不通过。","K",[55000,35,0.46,"信息 / 商调"]],["robot dog","-","分流","同词复核","旧估值较高、竞争分数较低，购物和品牌意图混杂，暂不当标题。","12/14",null],["robotic dog","-","分流","近义组","和 robot dog 历史量、KD 与广告估价完全相同，不重复计量。","12/14",null],["robot dog for sale","-","分流","产品页","直接找购买渠道。","12/14",null],["robot dog for adults","-","分流","003","成人购买指南已有展示，交给旧文复盘。","12/14",null],["best robot dog for adults","-","分流","003","有排名无点击，暂不新建竞争页。","12/14",null],["robotic dog for adults","-","分流","003","同组成人选购需求。","G",null],["robot pet for adults","-","分流","003","C 只对比体验，选购建议内链到 003。","G",null],["how much is a robot dog","-","分流","004","价格交给成本指南。","12/14",null],["programmable robot dog","-","分流","005","程序编辑和演示转给 005。","12/17",null],["loona robot","-","分流","品牌导航","搜索者多在找这台机器本身，品牌月量不计入本文机会。","12/03",null],["robot dog dance","-","分流","超出门槛","语序相近但难度超标，优先写自然表达。","12/17",null],["robot toy","-","分流","缺难度","有月量、缺 KD，不能列为合格主词。","K",[22000,null,0.83,"未返回"]],["robotics projects","-","分流","超出门槛","制作项目与 006 接近，难度也超标。","K",[9700,42,2.5,"信息"]],["dog with robot","-","分流","超出门槛","可能是宠物和机器人同框，语义不明确。","K",[49000,51,0.46,"信息"]],["humanoid robot","-","分流","超出门槛","人形机器人和四足产品不属于同一搜索目标。","K",[33000,78,2.04,"信息"]]], packet="5EMGo2Q2_UpncxjMFVDnohXbkAqDa9cw4-iNL3lpshm8edv5bWs2O-xBd_BBf0RWwwVws17SCuyU6WqIARtnZnWS-A5eOx1z2o7ZYqlLxbvdQ-w0sK9wulvZj9vF6ra0ewhtEeiwrn0F4RjZ_mF8YPyqAhKcWWotkhyCMZI7XTtIDU76Pd3lSDZbh0p1BHHVSLfpzaTop9vSh_IMLQatztepVg35pODNYfAGtcLchoiE3GF0Jd_tbfvvlnKxag5SmTMdnukJtVTdEMj6UUS1AWrU3eWQPnXTjURG2C0pnhxUC6COiey2S89T8Fbcjc8drtQ6vqsfMl1Fswnea6LWJP6ZEy1OXuS0A8__NniI4a2eWwbGWelLslZBW9rbgtgPz60gwQ1V9d_UNUgKe5eAmKc6QhYsSHVFf_xMIQmNwY9XzttvknaTv6xk4R9kMIrp_PKdf2ZSOXwlD5HClRnAHLqXaASfGwI27AmGxPI-vVLsXZnkfIUmBURnW_db8p56cDh-8LooWrdYsxdQhEE-iMLPY6KRZ-KHUXE08BVMaTPJVDq-37iN3mLtZ5fZiujV9jcdmfi7d7yBxmfFZgCUf94a92_9-bFG_GPHYI3_cdVztX-EhiF1u0OfSj8uV-ythRz8xRtOq0QP3iddqqBlpNKnXBSt91WNlnnYBqs00M5cBIxzE1k3j0thqiV44V1T66sjeW0WgD7QcaofF_0e8TaGHrUgdD4NPSqHM-hhE0nqyUqQnOmmS2n1B_1KlyRHOD4rNQlbBbdAs56RWUVN2sw6n5kSyyJk2NUpnfzLRZtnBgqsRsIuyrePRrm4rRO2ER6Jdycp6i4D-gBe2zXZnVD4EQ0OrOylloZxcZotMiuwE2n1JDu_2jFSP9oUuQDMeyWqd_offgdc-Idgcdea2nlBYrg1P7KjDrXritx-ivSAHgB7gk9EjD3qZEQk0fUVhLdKOz3feO0pK7Gc5PwsCiGvNpS97-Uo0_wQNpG0KdormzUh0iPPO-ibnSbK5MQORZ1ov90Lx6HtAWE61rnwrsL9_jPAgCAxMz83yeFUZJHN9cQH9anVKRuSYHxnGPlQfIA96MmM88eo_EiWVIOXFMhQN6i6kvczX_jKhYxmrBPEL6Lv1q7-u853-WhWwZAeXy97Bx2lQrLR1uKA-zTeFW1kipfVKx1GRac0E1F2uNAqjoNntjn_utPTc5QWCHQF-y0cwZxgduOw5I5g_qykHOdu4u0V1ROVRAcgKZFj1b3dFYl1FMZUsiTlah5nuVCf8gwznd4cOcxUDiDrZUmxYhM4Lje8nyybwgufJnZAl3rK-5i_lpHXrgDSj75sETzltNlUidlxkT2DR-uvr9j9-6XNsClfy8ExdMadgxDmD95pBVEl97fL8axqseICGZsHidX5xAd0ZpkrXdg5o235nyGPpEq-3MEtZXysob4Kej0qjaz0hMEp9QnsGKjV4v6KO_sTgnkXI4a7UBnZw07FJ4WAVoWtW1EemoZKQQ1c5ykD9HiGo-vCpALzsVRfjtKkMoreSmW-9Efn1-XpVkbLyMvVbN6soS1dTKSeZDxYFQlUlUqzKBktS3JN9jNlCtQ_sQ6HISomgvlXVEA41zhppDqMYaHroK6CyWW4OUYwqzH_CoIyONYZtiUiwXGppq17Axr5VpP1YetG3NyFAdjugSaixcnmoNWGer9tpWEKvwwVVMZpDf_gRErd2ev49obzDFwbGEV0vPel5n4TCfqXLkTIe9GimYVVKthpftB_o3AKh5oCmYFFKrvQxSXcVQoUFkEJH2GJd_ghKZaxoiWxDlMC3baoUr_tcKYTSy_Ch954le8vZC7ik8qR0qOdBp3TijYD0SdjHLbl1-GtHU5LSKSguAuTpB7-v1o1x0Zl4tgG8BWFsAsC3nARBZqB0xKv6X6IY-GWZtN1BqkmiBeoxeR6H5nIMBnDX4WlojXP2q1fXm2LmJ_ozs16RGMTVqNpYLZkWrU3L2QQlvD1Sk0mYTS0mIWrqPvrcTFpk2KcvHCEJ1zuxbsOyd7pOxZb87kx9Ho6gt5qfciTgdQl-aaPSkW1uDZGJzIheuMuHcZqiF9BQOl9raTVYQVZcHzWsmKhxdhGLEqfo6Uz4jw47NRk3IrlBaASvBP68X6hzx9WVo5ncMqDPCbvUGYNJJ-N_RUnbl95XabmpTAMwVjs7PYV8vI-b4AJ_2NDGIhrBjyy2j2qXwItJjwmsNyyVuzYVzlyvlI1DRhKhCiJFsDhicbwtdgt4IqSxQ0YZ3OXl9gOrr2RBjJq3RSg-mPkVvGvXtHseOSYUxucdVuZeQPo676EStJOYVwc3WBbu7PUE3OkRggwq-PGWuwtDfFns-FBEIqHkQVebxinEUefIcyQTljRbv96kuODQSvms-gSnK-S0tVpLZVbqf4xbVt7tY-bbUFZQsphpng_STLrpEfA5Tv_CGjFkUjEVYdYQeOmp8qDRiOGT7KAmWERqA5sPAt5Sb40DRlZuksqHLCbwpIM2MaVsDQBq30QqcFDLSs6mKy16PCoHYgVmcFRnNxLW7MjtG9r7qpQlga2iy4LkjGYEv-lZxXedyKEwU3KwXNwUfah5jHHZl9Gw4AKK_tdnvpRJ-qfQ_kHuHsSZlv9NtIQlujHeVdRH5JhX6g1OUz_k12vvJvLn_-B_010GwlHK09HXpyLZymne6wM_sv4th-jnEYiXwmKhFydZTa0puj5EPwNUgbjEa7pS8AMBbH68q94RT0kXjTQlJdfkP5l1ni1euAXUIAO3bUo27EyhQxxA4HCHHoDFvHU4jM4Bmq4g_99C8f9sUcuLHD8Av6BTImJnuAtFxLE_X6idH58YTm991rpiTnODa54esCSLZB3YM0uLnSMIgzjVyYC14nEWmixKkYl5_PeELY3l-E4s90LZzob-EbJcN41aAjIrwRf6VMLK7r2NaS5ahK9xrtnuRMrmfilucC7Aj6mzj3XHodUJwSMeAx2H6rJ3LIIzMswQ0QjBvFlLhMV8WIqam4mNZMF--d6_OWFrj3kREaEamcsn5AXakjBl2fUkISUkRkKxwP-olq34vi90EBM-5eixrfP_QQgq7USh4hb-cZJVwoGpoucWLAbrIjPIF1L7O_r88e0LZg8Pes7L5H7E9WeiWcHOM3vXgjVf3D4J8DSDbSf2FLvqFdr1DgQoXXUsh6y10jRkevvO41LSQl7vHVlPOfFBL1D0pHVAYD9aLMFuFQ7zce0VIf4uo_GKzeoASJbYPA1RWmtes4oyVP66JE-Ve6kJYFG4u9veE-yFDXN3VqVMvzpDgEWj-zbLRdoTvneop0plK2xogXvjLRXLt8MiGKD9yd3yNpLzcatTZbHzAmHCrWofYztbzuz2bkpe3rZzVuaQGM4AZdctwGRteVaIGyvnvjubIPsSrvcXAtbfR-NhmJKExtZQDe_bfOU4foJgLKUF3X3PwSMSNY-eOS4Huo0ueuTRnAdKxM0Ai8KSBoOAk2J7o68tOR1oUbeQuYRn0RVD9wwhiXRgYLLIe51-wB6F9R2QmzwmgWyntVkdGeUDIzEvWLbF9Z12mc4ELZ5c_KsiTxaJz4Up8uuyshJmXdH3wN8bCRp2PQbgvSmMokqMGNDReARcm21juyS1mkF-lg3EAKU07Vz4jD8dSINryjViFgXuwdtaGHRIBMfW7qPyTXXgD0OUgI915kFhaMIn6rNNP3T2c_RRJ2qROFpMmnusu9shrRtKp5C_ZKKMoo8g6pmd2_9L13_dLcWqJAsaQA1vxx02M9tYTCmIijcUcHrI-Sqk-wnqSZPAxjSAxEhPx0wYYTaHG-o3VzzVPWmTAq11RzG_ZksnGXJ8OB9DJRmqvXJX0PFZSsCG_xfw8YCM2Rf7_wdaGHcD6p_Hd7eqpUMILRQz1PA45NIQokj_Ore41iWgrxhCnIPtmdwONhiRfvCyXTLWkA8r_kEmP11VtlVpsmvn_qzfAZR9_awq6xle-Hl9SotWhW59PZlahwx4-4t_DrrQozLva483BBxV3wP8lWW8EH5_WrDuyGyP8UNMQOO6fW1LYL3Kpb7zX9FpuQMKzP_nTZTISm1NKZqDRhGD_Ahzy7niyNRnItS1ImM4t3GXryhYbxzbsmqNTkxuyuN51wB6z6isTWSb8fmTE60jdO2pWBwLHHLbVDiCXcBSKPAeJOiWRBNmQCNectqOuDMETzxavqZZQ24USCX3JGUtgUe2Gnz2OAo6iZikNcz7nx9JszTRJnnVKHnrKEhBf3xul55yCbXJ7BvngJwT78bQ0gH-0U2iscKHsPt2HWR-qOvdXJ182QhlLQ3vr2tLLdJ-gC-PlauXSTF9sZpgiLAhxezuo0F6JvyPIR13wzSyDdII6s66Jk3t8gFjJmU3OO0qtUHI_LqaxmVFLwauDvr_F610f4pEFjNnpaBaT_Ln7JxHPG6fdoxZJ881p-RnNTw0ZWrl2Lme4lEwA71A_DUn9nkdc-MHKCa8tWnCre0_aRshMZi4m0-P52q1nxSWZ4n1EFpvDhAFeX1odghbtlU3X8uuH25-L15jPubB0Ap2-c-ccDmmFc9VPwYGYSRfs8tDoqO0f0ihgpnky0YyultqclBIgz6dwvbPUTF4ejKfwoUFl-qkhIbc2m2BsngpgWt5JJZpUCZ_OrdQWqZUHRBvXdhObMzblYEC0t1c7MG0zJRZSXoftSmu6kzSaAI_XPbHaCbJgeJpzFsRPXIttv7aIb-rD37DZb3Edblf7BGjeV71YDOegkasnErJGlVdRcyMOU_tKryaHvMUaJja8C-ykKs88JonPbtw4twRRvVws9C8A_FGje341FqKSbcqvZTgxQVixqu48GBTsxSlq3kgADoMW--QFgCTSjvljlPfBrHxvAZMr7UGiX7ivklfhtH83v7esBMQV6Y7vavhqNHtiBTPxskiL1Ex7DLmuM0o5ZZAt3be__yOY-ygfXuFvNQqSUXV__wclxMVp2qsNIvdY8FVITOGlJDP6TmgvzNt_r5SHpvz0ICQawrppXhamVqbN49gZkkm6s305evsG8nkl1dkrWI2AjZlNH1vA1JBdbLx9OQ_m7JtXOv960d4lQlWDcodpnLnrqfWsoRmu8wzPTdOXTlG05SIJlIKk2idSMsQ1XYr2itgEMJq3p2gF1vmic0WUrfaYm_0NjFgba9a-ajrMcuZ5Apy78um9e-Ov-nE38vB3SkJK8im3bnj52vM_cByaWjQV-2gbjwicFx4zyF4Px-pDPPRiETh_vErYbr-4y2C5YdxQswqHU4icqrODx938p1FPKnplzXkWM2Gv8PA3_abTUdHkkRmL9W_3XxLgGCc-7AmCLIkaUrkM_rvdfCd_7t9JmkwsTbSw04EKIz8zgYvfWSu0kFpi5mAdZO3pzgbqibrSwBNF5oS11wZ9djFKKvaRc-BuWlBvQENdmDM8tElKuLwImbcSxFVpZ94SeucA-i89k7wqOSCIgo5AegFaI9olljblCHH1qQw9BVqKGPpYT2BFjHCAo8nhhESIv8dSOQ79j0T9yfYQC9GwRf8ZSCPhE9rDQEoZ2wq32Z9CWC7Ic2Dely6x-nWi9X2CMHa5DgQwV6EClH8M2Baslw3Vt3GnBeLKtqXtbZfOL54ZoykVkEnagMwrwnIaI7R138LB6ph3-sqgC-AFWSOI6735FyND2OrOrKzyVB_x4qaehEsqthU0ERMx9oms3ATm0GVHzIGueCMiyIuB2qrMRQPjcT_Op8syc_tT2s7tSZbfYRhOMcxbSdMA_NLHi_TGAB1KZ8dhMck3IwTNt6wD2kHLqPwl-Q9XDOVO_Y7fZsSz6I3n05eDsH0lTEw5bvCsERk2nlE1sJ6RtHvy310IiGlfvkl6pbPHJBeav00YyDBKH4z_P0F6dQ0Jpv3zJRiBi-yeM3q_9ADG-HNgPE5yz17iDULVrYgVlWBqykKAZF7b3LLn4sTu841btGJZBOqzSQ1ET5ToSSf9O3_1CD1T31wBFnS7TtgjYs2YkG9xOpL5IQCtuvcgdfe7Amadu-gwwkA-kTyrin_CtAvEyzWjHTYDvhFe5nuwNJfgz95N3YsVjVuaS1kCUWTEG6W8-5ewJbbGfHvzNqYEnEflhLURJDStEhDtrcTKBXOtp-5sEKhHHDjx-J4T0fhro5OEmSF84_yo70qb2SxrHJAVOc48hzIE3JnFn1Sk2xI_maHcEDjUAD0To7kEmYo-_tBUyVzI9He7rDfYhwi7ylbyX5dsP1E3hLAzKLyKvzggMwZhDV9ilZ47F3f6pj_VUcjuDAueBH5gM30tTl78hpTOoyVfTtYJ8mY9xtDVzmtGNacoxrCDBk2qghmA9ghJSDRgJ9ft1h28y2157dpDtnLTtzjO-Xj0HFVpcx3tfsRilfA3GJetM6LqHhh8ipOCmUgl8oIf4DG0-GZ94kn2WJt7_VhuBomP3iwDD8AYybHmtIunBnFw_HU8eSr4WCD9xTvoB2h12nPtPa9ka2N3iFTqk3CmQc8GFwoHh0gIwr0vdbbRorFl7p6Y_89N2Ec0BoW58ET9_i3__eXtf3hbsxKDVwpihfsc7RHneUEJEf9OPSPvNvISmVb1kZkjpFmenYYxW3M_ESc_iEPojTdzxM3HLd8RvjFVSx2S1P_ryKeMACk0hm8fKoEoMvT0Hjl8wKDr-lobUKXJW2QZdRGIunI9VYDjTOT5QxRPxKULSq5dD46-5H6JPQGs3QdbcHsMZvDCUmzLLiEv1JrxyI9TECngH3do2A-mhuKDbWriLw54xZ-pAMVmgGhUS1Q4WQbou2LLfSjYaS9pTwZ4M_4CgoIw06goPpIcNgjuTYzaOUut0z6EfdO7DItU9jEpHvQQWiRe1BOcOo3xasVV0n5M7CkGG5tM4eRBABRmRWIL1YgOiir5uxUfzA28kbEqeemGKTo7mdleYEUyIX6MbH4KVW7pZkrcLGzsf0sw6YPWZjDkQ4qkhgF2DJNGUFPoQTc93HK6gu0Mx3a66ylncgi7ygs7T4JiL8uYa9_7FbtXOeJOOkM5Yd4ZS_HYV6VNhIfXByqMHH_An9Oohr3ohxYldHQO4YxHY1lf8bKPwfZL8-hxqNHZgRC7FS04XRiLP8CLsv_8dzoEi4QgNNg2NbZFFxJELfrRQbCQkFw1SGRZbn0J0rZPlP2yiWpfssdPdY-rbgAWtZb2vRRFK2cmMPfZCbj3nu1EgNYTNv9DKFjJmimgEy_m2ZPhIQmwpP-CdSjUR2WirGvu-vmHTczfIZfu0fstMnrFkm-r6FRR8wy5BmYhDcLKVzBjs2Ts8HYxo6P1Yzb2CijEhZZgHswVrWOaE1WCxsSskSlEbfK-JCLbMMY7YmUgpSFldM7wdvJ81cotnrkFsphgzHiwnUqYo2diDhw1hANWl4_ngk7KGCcY46FwDRKxnAoRLzsE3qkKkVoZyruoBVXxDxQkfUz04AD3IHjTfzAcY3Bl_kxsaHltEz3jpJo1ZRCa73SC_-mRkZ207U09iLbiQWJppqlLegNHke79GXZ9hqUSehU_NgJJV1azKutanOMFeIX5humIVZRQQbSd0i3jdiAdUjanZ291nx2VVkutnZvMJvBuENYjbapi5V8pEwWEiVjYPFJspJBfBJrDjbIYGijeRqlMYJ0u_sJiATCa8n4FpznB9qHH8Rd_5HXgNMFXR2B5NE7OLAvNmTQ1A6YS2PFq3MAamsuok1MbFtM_VY0kV5wst5O96rj0zY-V9onbyuQKRRAI-X6Buk3t8DDSxlxO2DcE5bwFu3oFJ07hpuKWMLdPgp75LwSwmGsksa5WxexrjNSsyiFp5yZy3nmMq2tApEa566mPN91ZEADypgVIIypIb9WlQfmmF3w3DEJl0irkyaHQRT61HQ6QTqYbjT7SRYAwvJy14jVlfnKIcpYrtZHza7MBsmKqGrc9Cw6dMecXoz54eqyGInz-o9IGGMFCSh7nNtUeZL8f3WrPD_cjbOp9E6TyDjawX8ENGqZNDdVY5JdUV1bJt5KSdFp4Pe__3MUNHmmF__8diuSXVCGRRuSideEVyTTwnY5ZQgrOwzks1rZT5p5jj4_JEEkcNXAdIZRcsDeLe461caYsl2iMruGKh0qz8aYd8QUATND2KBGdCEKTaShC_ugx70Y9w0BAkSLU0Hdf9VAjh8VqMTQC0M7VQquxq-of3AgLm_pmUwQERdB7iGzSJAsDg2pva1XToowRx2X-VskxpQaTC3qXqc-uWPPhd-U4oXnqNvFr8X9umFAr3-EKfeq_zA4kL53rcAvys1r5KbJ_90ViIUj9u8wTpCQ4pRGzwwKvtpOLONSH95qJ5kxDYFM2jn6_IPvFZx0jbS79qhmYUKk9PJy2zxBQGqfkL7o3WoB7EvjzyH1uNogudDdBlgJHN69XWKTrECLQvx";
const links={
 us:['美国市场估算 · KWS Trends','https://www.kwstrends.com/keywords/us/robot'],
 method:['估算方法','https://www.kwstrends.com/methodology'],
 go:['Unitree Go2','https://www.unitree.com/go2/'],
 app:['Go2 App','https://www.unitree.com/app/go2/'],
 shop:['RobotShop','https://www.robotshop.com/collections/professional-robot-dogs'],
 field:['西门子巡检案例','https://www.siemens.com/en-us/company/insights/anybotics-autonomous-mobile-robot-ai/'],
 spot:['Spot Arm','https://bostondynamics.com/products/spot/arm/'],
 any:['ANYmal','https://www.anybotics.com/robotics/anymal/'],
 sony:['aibo 美版口令表','https://helpguide.sony.net/aibo/ers1000/v1/en-us/contents/TP0001970101.html'],
 petoi:['Petoi 语音模块','https://docs.petoi.com/extensible-modules/voice-command-module'],
 pup:['Joy for All Pup','https://joyforall.com/products/companion-pet-pup'],
 cat:['Elephant Robotics metaCat','https://shop.elephantrobotics.com/products/metacat-robotic-companion-pet'],
 man:['Sirius 使用手册','https://user.hengbot.com/en/heng-docs/user-manual/sirius-usage-temperature'],
 sir:['Hengbot Sirius','https://hengbot.com/products/sirius-ai-robot-dog'],
 ai:['AI 生图结果示例','https://www.insmind.com/ai-image-generator/dog'],
 p2:['002 工作原理','https://hengbot.com/blogs/news/how-robot-dogs-work'],
 p3:['003 成人选购','https://hengbot.com/blogs/news/robot-dogs-for-adults'],
 p4:['004 价格','https://hengbot.com/blogs/news/how-much-is-a-robot-dog'],
 p5:['005 编辑动作','https://hengbot.com/blogs/news/how-to-program-a-robot-dog']
};
const ideas=[
 {name:'机器狗能自己做什么？',en:'What Can Canine Robots Do on Their Own?',slug:'what-can-robot-dogs-do-on-their-own',kind:'看懂演示视频',tag:'首选',
 lead:'视频里，一只机器狗径直走向门口，抬起机械臂，压下门把手。是谁选了这扇门？又是谁控制机械爪的力度？',
 short:'把一个动作拆开看。人可以选定目标，机器负责走稳、调整位置或完成抓取。每一步的控制方式都可能不同。',
 why:'美国 Google 前十条自然结果里，前两条是 Go2 官网和专业机器狗商城，第六条是西门子的巡检案例。读者能看到它们做了什么，却不容易看出哪一步由人决定。用三个真实任务说清这件事。',
 edge:'保留 002 对传感器和避障的解释。007 只教读者判断一段演示里，人做了哪一步，机器又做了哪一步。想了解价格再转 004。',
 risk:'canine robots 是偏正式的说法。正文以更自然的 robot dogs 为主，49,000 是工具给类别词的估值，完整标题的需求未知。',
 signal:'与本站最相关的用途问句已经由 002 回答。用它们验证读者有疑问，避免另写一篇用途清单。',
 queries:['canine robots','what does a robot dog do','what do robot dogs do','what are robot dogs used for','how do you control a robot dog?'],
 source:['us','go','shop','field','p2','p4'],
 steps:[
 ['握手时，谁发了指令？','Who asked for the paw?','先看两只狗抬爪。美版 aibo 的口令表列有 “Shake hands”。Sirius 的 Two-eyed Dog 主题下可按手柄 Y 键握手。只看爪子，看不出是谁发的指令。叫醒、识别某句话、做出动作，是三个可以分开验证的步骤。',['sony','man']],
 ['自己走，等于自己选路吗？','Who picked the route?','Go2 在相应配置下能沿 App 指定的路线前进。把“人先画好路线”和“机器自己迈步”在同一张示意图上标出来。',['go','app']],
 ['开门和巡检分别需要什么？','What changes when the job gets harder?','回到门口。装有 Spot Arm 的机器狗可以抓取和开门，操作员可以指定任务，机械臂也能自动完成部分步骤。视频若没有拍到控制端，就不能断定它自己选了这扇门。再看 ANYmal 沿巡检路线采集泵温，测到温度和决定如何检修是两件事。',['spot','any','field']],
 ['下一次看视频，要看哪三处？','What should I look for in a demo?','停在动作前、动作中和完成后。先找触发信号，再看遇到变化时有没有调整，最后看任务是否完成。镜头外有没有人在操控，证据不足就记为未知。',['sir']]
 ]},
 {name:'叫它握手，为什么只回话？',en:'Can an AI Dog Understand You?',slug:'can-an-ai-dog-understand-you',kind:'语音与动作排查',tag:'原题',
 lead:'假如叫完 “Hey Sirius”，灯亮了。说“握手”后，它回了话，爪子却没抬起来。究竟是哪一步还没发生？',
 short:'灯亮可以说明它在听。要判断它是否认出了某条口令，得先查这款机器支持哪些说法。最后再看动作有没有做完。',
 why:'把原来很窄的语音口令问题放到更大的 AI 机器狗话题里。开篇明确讨论真实硬件，用同一个握手动作讲清三个环节，读者可以对照自己的机器逐步排查。',
 edge:'这篇讲指令如何触发动作。005 继续解释如何修改动作的节奏。产品配置和下单问题都交给产品页。',
 risk:'ai dog 还可能指 AI 生成的狗照片、虚拟宠物或聊天工具。不能把全部需求算给实体机器狗。标题下第一句就点明实体产品。',
 signal:'本站出现过 ai dog robot 和 ai robot dog。hey sirius 的展示来自首页，不能据此认定访客都想查动作口令。',
 queries:['ai dog','ai dog robot','ai robot dog','hey sirius','robot dog commands','robot dog voice commands'],
 source:['ai','sony','petoi','man','p5'],
 steps:[
 ['先叫名字，让它开始听','Is it listening?','像先喊朋友一声。Sirius 手册写明，说 “Hey Sirius” 后等黄灯再讲话。黄灯说明进入聆听，握手这个任务还没有提出。有些语音模块可以跳过唤醒。',['man','petoi']],
 ['再看它认不认这句口令','Does it know those words?','听到声音有反应，和把一句话对应到“握手”是两回事。美版 aibo 列出 “Shake hands”。别直接把这句当作 Sirius 支持的语音指令。',['pup','sony']],
 ['最后看动作有没有发生','Did the paw actually move?','手柄也能让狗抬爪。按 Sirius 手册，Y 键在 Two-eyed Dog 主题下是握手，在 Husky 下是 Dance 2。拍摄时把按键和狗放进同一个镜头。',['man','sir']],
 ['只回话，先检查哪里？','What should I check first?','先核对机型、语言和官方口令，再用说明书中确切支持的控制方式试一次。即使手柄能触发，也只能确认这段动作可以播放。',['app','p5']]
 ]},
 {name:'和机器宠物相处一天',en:'What’s It Like to Live With a Robotic Pet?',slug:'living-with-a-robotic-pet',kind:'比较日常体验',tag:'跨类',
 lead:'回家坐下，伸手摸一摸，想听见一声回应，还是想看它走过来？这两个期待需要的功能完全不同。',
 short:'用同样三个日常情境比较软毛小狗、机器猫和能在地上活动的机器狗。先看它怎样回应，再看相处时需要多少空间和操作。',
 why:'英语搜索中常见商店和单一型号介绍。读者更难比较摸一下、说句话、放到地上这三件小事各有什么结果。跨猫狗的场景对照能补这个空白。',
 edge:'不做成人购买排行榜，也不列套装价格。003 做人群和产品匹配，004 讲成本。这里只比较互动方式和使用条件。',
 risk:'这个词里有直接购买需求。缺少同场实拍时只能按厂商说明对照，不能写成亲测一天的体验日记。',
 signal:'可见的成人宠物搜索主要由 003 承接。要靠猫狗互动差异打开新话题，不能把旧文展示预记给 007。',
 queries:['robotic pet','robot pet for adults','robot pets for adults','ai robot pet','interactive robot dog'],
 source:['cat','pup','sir','p3','p4'],
 steps:[
 ['坐在沙发上，摸它一下','What happens when you pet it?','Joy for All Pup 会回应抚摸。metaCat 的说明列出了触摸互动和眼、头、尾的动作。先写手摸到什么，再写看得见的反馈。',['pup','cat']],
 ['隔着房间，说一句话','Does it respond to sound or to words?','对着声音作出回应、听懂特定词和进行对话，是不同的体验。把各型号的官方依据放在同一行，没写明的留空。',['pup','sony']],
 ['腾出一块地面，玩一会儿','How much room does play take?','如果乐趣来自看它转身、鞠躬或换动作，就要考虑地面、空间和控制方式。用 Sirius 的动作示范说明，避免承诺会主动跟随。',['sir','p5']],
 ['选一件每天愿意重复的小事','What will still feel fun next week?','读者从抱着摸、说话互动、看它表演中选出最常做的一件，再去核对型号。把“我想要陪伴”变成一个能判断的动作。',['p3']]
 ]}
];
const esc=v=>String(v??'').replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]));
const num=n=>n==null?'—':n.toLocaleString('en-US');
const src=ids=>'<span class="sev-src">'+ids.map(k=>'<a target="_blank" rel="noopener noreferrer" href="'+links[k][1]+'">'+links[k][0]+' ↗</a>').join('')+'</span>';
const decode=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),x=>x.charCodeAt(0));
const fmt=v=>v?num(v[0])+' 展示 · '+v[1]+' 点击 · '+(100*v[1]/v[0]).toFixed(2)+'% · 第 '+v[2].toFixed(1)+' 位':'无可见行';
const pct=v=>v?(100*v[1]/v[0]).toFixed(2)+'%':'—';
const time=code=>code==='G'?'仅查本站':code==='K'?'KWS Trends · 2026/11/14':'OpenSEO 词库 · 2026/'+code;
let which=null,tab=0,term='',filter='相关词',cut=false,docKey=null,priv=null;
const label=['选题与写法','关键词数据','本站表现','依据与分工'];
const slug=k=>'ABC'[k];
const id=r=>r[0]+'-'+r[5], data=r=>priv?.[id(r)]?.[0]||r[6]||[null,null,null,'—'],perf=r=>priv?.[id(r)]?.[1]||{};
const metric=r=>{const [v,k]=data(r);return v==null&&k==null?'内部数据':num(v)+'　KD '+num(k)};
const evidence=p=>p.pages?.map(t=>{const route={'/':'首页','/pages/hengbot-sirius-ai-dog-robot':'产品介绍','/products/sirius-ai-robot-dog':'产品页','/blogs/news/how-robot-dogs-work':'002','/blogs/news/robot-dogs-for-adults':'003','/blogs/news/how-much-is-a-robot-dog':'004','/blogs/news/how-to-program-a-robot-dog':'005'}[t[0]]||t[0];return '<a href="https://hengbot.com'+esc(t[0])+'" target="_blank" rel="noopener noreferrer">'+esc(route)+' · '+t[1]+' 展示 ↗</a>'}).join('　')||'无可见页面行';
const notice='<p class="sev-lock">公开预览仅显示公开来源的数值。请用本轮内部选稿链接打开同一工作台，查看词库、本站展示及点击。</p>';
window.hb7desk=async (v,access,state)=>{
 const page=document.createElement('article');page.className='sev';page.lang='zh-CN';v.replaceChildren(page);
 let saved=state.read();if(which===null)which=saved.vote??0;
 let key;try{
   key=await access;
   if(key!==docKey){priv=null;docKey=key}
   if(key&&!priv){const bytes=decode(packet);priv=JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes.slice(0,12),additionalData:new TextEncoder().encode('blog007')},key,bytes.slice(12))))}
 }catch{priv=null}
 if(!page.isConnected)return;
 const $=sel=>page.querySelector(sel);
 const vote=()=>saved.vote==null?'待选择':'已选 '+slug(saved.vote);
 const head=()=>`<div class="sev-by"><span><b>BLOG-007</b>　美国 · 英语　/　选题审核</span><span>2027.01.01</span></div>
 <div class="sev-h"><h1>下一篇，读者最想看懂什么？</h1><span id="sev-state">${vote()}</span></div>
 <p class="sev-sub">建议选 A。从握手、走路和开门的视频看起，弄清人在控制哪一步。点卡片看方案，按「选用」才会记录选择。</p>
 ${priv?'':notice}
 <div class="sev-options" role="group" aria-label="切换选题，浏览不会选定">${ideas.map((a,n)=>{
 const [m,k]=data(rows[n]);return `<button type="button" data-topic="${n}" aria-pressed="${n===which}"><span class="sev-name"><b>${slug(n)}</b>${a.tag}<span>${a.kind}</span></span><strong>${a.name}</strong><span lang="en" class="sev-kw">${rows[n][0]}</span><span class="sev-m"><b>${num(m)}</b><small>月搜估算</small><span>KD <b>${num(k)}</b></span></span><span class="sev-bar"><i style="width:${100*(m||0)/49000}%"></i></span><small>${time(rows[n][5])}</small></button>`}).join('')}</div>
 <p class="sev-quiet">数字是美国月搜估算，不等于标题搜索量或预计访问量。KD 是自然排名难度，只选低于 35 的词。<span class="sev-mdate"> A 数据来自 11/14，B、C 来自 12/14。</span></p>
 <div class="sev-tabs" role="group" aria-label="选稿视图">${label.map((x,i)=>`<button type="button" data-section="${i}" aria-pressed="${tab===i}">${x}</button>`).join('')}</div>`;
 const intro=()=>`<div class="sev-title"><span>方案 ${slug(which)}　/　${ideas[which].kind}</span><h2 lang="en">${ideas[which].en}</h2><p>${ideas[which].name}</p></div>`;
 function narrative(a){
   return `${intro()}<div class="sev-cols">
    <div><div class="sev-answer"><small>开头怎么讲</small><p>${a.lead}</p><p>${a.short}</p></div>
    <h3>读者跟着这四步看</h3><ol>${a.steps.map(([t,h,txt,ss])=>`<li><h4>${t}</h4><span lang="en">${h}</span><p>${txt}</p>${src(ss)}</li>`).join('')}</ol></div>
    <aside><h3>为什么值得写</h3><p>${a.why}</p><h3>哪些人可能在找别的东西</h3><p>${a.risk}</p><h3>和旧文怎么分工</h3><p>${a.edge}</p>
    <div class="sev-minilist"><h3>正文可用的词</h3><small>月搜估算　/　KD</small>${rows.filter(r=>r[1].includes(slug(which))&&r[2]==='关联').slice(0,4).map(r=>`<div><span>${r[0]}</span><strong>${metric(r)}</strong></div>`).join('')}</div>
    <button class="sev-more" data-section="1">看关键词明细 →</button></aside>
   </div>`;
 }
 const keyed=r=>r[1].includes(slug(which));
 function allRows(){
   const parts=term.trim().toLowerCase();
   let rr=rows.filter(r=>(filter==='全部'||filter==='相关词'&&keyed(r)||filter===r[2])&&(!parts||r.slice(0,5).join(' ').toLowerCase().includes(parts))&&(!cut||(data(r)[0]>1000&&data(r)[1]!=null&&data(r)[1]<35)));
   rr=rr.sort((a,b)=>Number(b===rows[which])-Number(a===rows[which])||Number(b[2]==='主词')-Number(a[2]==='主词')||(data(b)[0]||0)-(data(a)[0]||0));
   $('#sev-n').textContent=new Set(rr.map(r=>r[0])).size+' 词 · '+rr.length+' 行';
   $('#sev-rows').innerHTML=(rr.map(r=>{
     const [w,t,g,pos,usage,from]=r,[m,k,c,int]=data(r),p=perf(r),good=k!=null&&k<35,lead=r[2]==='主词';
     return `<details class="sev-line ${lead?'sev-pick':''}"><summary>
     <span><b>${w}</b><small>${t==='-'?'旁证':t} · ${g} · ${pos}</small></span><b>${num(m)}</b><span class="${good?'':k==null?'':'sev-out'}">${num(k)}</span>
     <span>${c==null?'—':'$'+c.toFixed(2)}</span><span>${int}</span><span class="sev-us">${p.us?p.us[0]+' / '+p.us[1]:'—'}</span><span class="sev-plus" aria-hidden="true"></span></summary>
     <div class="sev-detail"><p><b>${pos}</b>　${usage}</p><small>意图 ${int} · CPC ${c==null?"—":"$"+c.toFixed(2)}　/　${time(from)}${good?(k>=30?'　·　按新门槛纳入':'　·　难度合格'):k==null?'　·　缺 KD，暂不入选':'　·　达到或超过 35'}</small>${priv?`<div class="sev-facts">${[['美国近 28 日',p.us],['美国前 28 日',p.pre],['美国近 90 日',p.us90],['全球近 28 日',p.ww]].map(([n,v])=>'<span>'+n+'</span><span>'+fmt(v)+'</span>').join('')}</div><div class="sev-src">美国落地页　${evidence(p)}</div>`:''}</div></details>`
   }).join('')||'<p class="sev-empty">没有符合当前条件的词。试试切换「全部」或清空搜索框。</p>');
 }
 function research(){return `<div class="sev-panel"><h2>${slug(which)} · ${ideas[which].name}</h2>
   <p>默认只看此方案。点开一行看来源、用法、美国前后两期、全球表现和落地页。切换「全部」可查 44 个词，robot dog 有两条来源。</p>
   <div class="sev-tools"><select aria-label="关键词范围" id="sev-filter">${['相关词','全部','主词','关联','长尾','品牌','分流'].map(x=>'<option '+(x===filter?'selected':'')+' value="'+x+'">'+(x==='相关词'?'方案 '+slug(which)+' 相关词':x)+'</option>').join('')}</select><input id="sev-search" aria-label="搜索本表" type="search" value="${esc(term)}" placeholder="搜索词或用途"><label><input id="sev-cut" type="checkbox" ${cut?'checked':''}> 月搜 &gt; 1,000 · KD &lt; 35</label><b id="sev-n"></b></div>
   <div class="sev-th"><span>关键词 / 位置</span><span>美国月搜</span><span>KD</span><span>CPC</span><span>意图</span><span>美展 / 点</span><span></span></div><div id="sev-rows"></div>
   <p class="sev-quiet">CPC 为美元广告点击估价。商调指比较产品，交易指有购买倾向。美展 / 点为本站美国 Google 网页展示和点击。— 表示未取得数据，数字 0 才是真正的零。</p></div>`}
 function signals(a){
   if(!priv)return '<div class="sev-panel">'+notice+'</div>';
   const obs=a.queries.map(k=>rows.find(r=>r[0]===k));
   return `<div class="sev-panel"><h2>本站已经被哪些问题找到？</h2><p>${a.signal}</p>
    <div class="sev-note">Google Search Console · 美国网页 · 美西 2026/12/02–12/29 定稿，对比 11/04–12/01。点击词条可看当前页面和全球数据。</div>
    <div class="sev-g-head"><span>美国查询</span><span>前期展示</span><span>本期展示</span><span>点击</span><span>点击率</span><span>平均排名</span><span></span></div>
    ${obs.map(r=>{const p=perf(r),v=p.us;return `<details class="sev-g"><summary><b>${r[0]}</b><span>${num(p.pre?.[0])}</span><b>${num(v?.[0])}</b><span>${num(v?.[1])}</span><span>${pct(v)}</span><span>${v?v[2].toFixed(1):'—'}</span><span class="sev-plus"></span></summary>
      <div class="sev-detail"><p>美国本期　${fmt(p.us)}</p><p>美国前期　${fmt(p.pre)}</p><p>美国　${evidence(p)}</p><p>全球　${fmt(p.ww)}</p><p>美国近 90 日　${fmt(p.us90)}</p></div></details>`}).join('')}
    <p class="sev-quiet">未返回可见查询行时显示 —。低频查询可能被隐去。网站级与页面级展示的统计方式不同，不能把页面数相加还原总量。</p>
    ${priv.editorNotes.command}
    ${priv.editorNotes.adult}
    <p>${src(['p2','p3','p5'])}</p></div>`
 }
 function method(a){return `<div class="sev-panel">
   <h2>如何判断方案 ${slug(which)}</h2><p>${a.why}</p><p>${a.risk}</p>${src(a.source)}
   <h3>先查读者看到了什么</h3><p>美国桌面 Google 检索 canine robots，前十条自然结果包括 Go2、RobotShop 和西门子，还有视频和多机型比较。相关提问包括逼真程度和价格。文章从可观察的行为切入，价格转到已有指南。B、C 用英文公开搜索抽样看结果类型，不标成美国固定排名。</p>${src(['go','shop','field','p4'])}
   <h3>为什么几万次月搜不能直接算作流量</h3><p>市场估值描述一个词或近义词组，并不对应每一个完整问题。比如 canine robots 和 dog with robot 都显示 49,000，难度和含义却不同。不同写法不相加。推荐的三个完整英文标题均没有独立月量。</p>
   ${priv?priv.editorNotes.reach:''}
   <h3>数据时间和限制</h3><p>KWS Trends 美国 robot 相关词表，更新于 2026/11/14。OpenSEO 美国词库来自 2026/12/03、12/14、12/17。此次点数不足以整批刷新，历史估算均标注日期，无法核实的难度不作筛选依据。</p>${src(['us','method'])}
   ${priv?priv.editorNotes.interval:''}
   <h3>正文写作边界</h3><p>${a.edge} 示例使用厂家资料，尚未同场实测。Sirius 手册的主题编号前后不一致，暂用名称。手册直连复测不稳定，发稿前再查说明与实机版本。</p><p>建议路径　<code>/blogs/news/${a.slug}</code></p>
   </div>`}
 function footer(){return `<div class="sev-ballot"><div><h3>本次选题</h3><p id="sev-vote" aria-live="polite">${saved.vote==null?'还没选定。浏览方案不会提交。':'已选 '+slug(saved.vote)+' · '+ideas[saved.vote].name}</p></div>
   <div class="sev-buttons"><button id="sev-reset" ${saved.vote==null?'hidden':''}>撤销选择</button><button class="sev-choice" id="sev-choose">选用方案 ${slug(which)}</button></div>
   <label for="sev-comment">给网站 SEO 的修改意见</label><textarea maxlength="3500" id="sev-comment" rows="3" placeholder="可以写想保留的例子、需要改的用词或想再查的数据。">${esc(saved.note)}</textarea>
   <div class="sev-foot"><small id="sev-saved" role="status">只在本机保存选择和备注。导出后可复制到对话。</small><button id="sev-out">导出 007 意见 ↗</button></div></div>`}
 function persist(){let ok=state.save(saved);$('#sev-saved').textContent=ok?'选择和备注已保存在本机。':'暂时无法保存，请导出后复制。'}
 function draw(focus){
  page.innerHTML=head()+[narrative,research,signals,method][tab](ideas[which])+footer();
  if(tab===1){
    allRows();$('#sev-search').oninput=e=>{term=e.target.value;allRows()};$('#sev-filter').onchange=e=>{filter=e.target.value;allRows()};$('#sev-cut').onchange=e=>{cut=e.target.checked;allRows()}
  }
  $('#sev-comment').oninput=e=>{saved=state.read();saved.note=e.target.value;persist()};
  if(focus)$(focus)?.focus({preventScroll:true})
 }
 page.onclick=e=>{
   const btn=e.target.closest('button');if(!btn||!page.contains(btn))return;
   if(btn.hasAttribute('data-topic')){which=Number(btn.dataset.topic);filter='相关词';cut=false;term='';draw('[data-topic="'+which+'"]');return}
   if(btn.hasAttribute('data-section')){let scroll=btn.classList.contains('sev-more');tab=Number(btn.dataset.section);draw('[data-section="'+tab+'"]');if(scroll) $('.sev-tabs').scrollIntoView({block:'start'});return}
   if(btn.id==='sev-out'){state.export();return}
   if(btn.id==='sev-choose'||btn.id==='sev-reset'){
     saved=state.read();saved.vote=btn.id==='sev-reset'?null:which;persist();
     $('#sev-state').textContent=vote();$('#sev-vote').textContent=saved.vote==null?'还没选定。浏览方案不会提交。':'已选 '+slug(saved.vote)+' · '+ideas[saved.vote].name;
     $('#sev-reset').hidden=saved.vote==null;
     if(saved.vote==null)$('#sev-choose').focus({preventScroll:true});
   }
 };
 draw();
};
})();
