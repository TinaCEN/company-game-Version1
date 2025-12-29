
import { GameState, Employee, EmployeeType, GameEvent, LogEntry } from '../types';
import { PROFILE_DATABASE, KPI_MILESTONES } from '../constants';

// Helper to generate ID
const uid = () => Math.random().toString(36).substr(2, 9);

// --- Generator Functions ---

export const generateEmployee = (day: number, reputation: number): Employee => {
  // 1. Pick a random template from the database
  const template = PROFILE_DATABASE[Math.floor(Math.random() * PROFILE_DATABASE.length)];
  
  // 2. Determine Type mapping 
  let type = EmployeeType.WORKER;
  if (template.role.includes('技术') || template.role.includes('研发')) type = EmployeeType.GENIUS;
  else if (template.role.includes('摸鱼') || template.role.includes('杂项')) type = EmployeeType.SLACKER;
  else if (template.role.includes('行政') || template.role.includes('后勤')) type = EmployeeType.WORKER; // Stability roles
  else if (template.role.includes('公关') || template.role.includes('企划') || template.role.includes('资源')) type = EmployeeType.WORKER; // Charisma roles
  else type = EmployeeType.WORKER; // Default

  // 3. Stats calculation based on type
  const isGenius = type === EmployeeType.GENIUS;
  const isSlacker = type === EmployeeType.SLACKER;

  const baseAbility = isGenius ? 8 : (isSlacker ? 3 : 5);
  const ability = Math.min(10, Math.max(1, baseAbility + Math.floor(Math.random() * 3) - 1));
  
  // Higher reputation attracts better workers with lower salary demands
  const repFactor = (100 - reputation) / 100; 
  const salary = Math.floor((ability * 5) * (1 + (repFactor * 0.5)));

  return {
    id: uid(),
    name: template.name, 
    type,
    avatarId: template.avatarId, // Use the specific avatar
    ability,
    morale: 50 + Math.floor(Math.random() * 20),
    salary,
    idleness: isSlacker ? 40 : 10,
    isFounder: false,
    profile: {
        mbti: template.mbti,
        hobby: template.hobby,
        rule: template.rule,
        motto: template.motto
    }
  };
};

export const generateDailyEvent = (state: GameState): GameEvent | null => {
  const roll = Math.random();
  if (roll > 0.5 && state.day > 2) return null;

  const events: GameEvent[] = [];

  // --- Negative Events ---
  events.push({
    id: 'resignation',
    title: '突发：辞职信',
    description: '一名员工收到了"鬣狗帮"的Offer，那边承诺包吃包住。',
    options: [
      {
        label: '批准 (省钱)',
        description: '声望+, 失去一名员工',
        action: (s) => {
          // Remove a random non-founder employee
          const nonFounders = s.employees.filter(e => !e.isFounder);
          if (nonFounders.length > 0) {
            const toRemove = nonFounders[Math.floor(Math.random() * nonFounders.length)];
            return {
              employees: s.employees.filter(e => e.id !== toRemove.id),
              resources: { 
                ...s.resources, 
                reputation: s.resources.reputation + 5 
              },
              logs: [
                { id: Math.random().toString(), day: s.day, message: `${toRemove.name} 离职去了鬣狗帮。`, type: 'warning' },
                ...s.logs
              ]
            };
          }
          return {
            resources: { ...s.resources, reputation: s.resources.reputation + 5 }
          };
        }
      },
      {
        label: '挽留 (50 废土币)',
        cost: { scrap: 50 },
        action: (s) => ({
           resources: { ...s.resources, scrap: s.resources.scrap - 50, reputation: s.resources.reputation + 2 },
           employees: s.employees.map(e => ({ ...e, morale: Math.min(100, e.morale + 10) }))
        })
      }
    ]
  });

  events.push({
    id: 'family_crisis',
    title: '人情危机：大表姐来了',
    description: '创始人的远房亲戚大表姐一家流离失所，想借宿在公司仓库。',
    options: [
      {
        label: '接受 (消耗资源)',
        description: '-20 废土币, 可能获得隐藏天赋',
        cost: { scrap: 20 },
        action: (s) => ({
           resources: { ...s.resources, scrap: s.resources.scrap - 20, reputation: s.resources.reputation + 5 }
        })
      },
      {
        label: '拒绝 (冷酷无情)',
        description: '-10 声望, -10 全员士气',
        action: (s) => ({
             employees: s.employees.map(e => ({...e, morale: Math.max(0, e.morale - 10)})),
             resources: { ...s.resources, reputation: Math.max(0, s.resources.reputation - 10) }
        })
      }
    ]
  });

  events.push({
    id: 'generator_fail',
    title: '资源危机：发电机故障',
    description: '主发电机冒烟了，咖啡机停摆！这可是大灾难。',
    options: [
      {
        label: '购买零件 (-100 废土币)',
        cost: { scrap: 100 },
        action: (s) => ({
           resources: { ...s.resources, scrap: s.resources.scrap - 100 }
        })
      },
      {
        label: '强制加班维修',
        description: '全员 -20 士气',
        action: (s) => ({
           employees: s.employees.map(e => ({...e, morale: Math.max(0, e.morale - 20)}))
        })
      }
    ]
  });

  // --- New Wasteland Events ---
  events.push({
    id: 'cockroach_invasion',
    title: '卫生危机：变异小强',
    description: '茶水间被一群拳头大小的变异蟑螂占领了！',
    options: [
      {
        label: '请专业除虫队',
        description: '-80 废土币, 声望 +2',
        cost: { scrap: 80 },
        action: (s) => ({
           resources: { ...s.resources, scrap: s.resources.scrap - 80, reputation: Math.min(100, s.resources.reputation + 2) }
        })
      },
      {
        label: '让员工自己解决',
        description: '全员士气 -15',
        action: (s) => ({
           employees: s.employees.map(e => ({...e, morale: Math.max(0, e.morale - 15)}))
        })
      }
    ]
  });

  events.push({
    id: 'rad_storm',
    title: '天气警报：辐射尘暴',
    description: '窗外刮起了绿色的辐射沙尘暴。盖革计数器在疯狂鸣叫。',
    options: [
      {
        label: '发放碘片继续干',
        description: '-60 废土币, 维持生产',
        cost: { scrap: 60 },
        action: (s) => ({
           resources: { ...s.resources, scrap: s.resources.scrap - 60 }
        })
      },
      {
        label: '全员停工躲避',
        description: '士气 +5, 咖啡 -5 (焦虑)',
        action: (s) => ({
           resources: { ...s.resources, caffeine: Math.max(0, s.resources.caffeine - 5) },
           employees: s.employees.map(e => ({...e, morale: Math.min(100, e.morale + 5)}))
        })
      }
    ]
  });

  events.push({
    id: 'mysterious_disk',
    title: '物品：神秘软盘',
    description: '在一个旧服务器里发现了一张标着“绝密”的软盘。要读取吗？',
    options: [
      {
        label: '读取数据 (赌运气)',
        description: '可能获得大量KPI，或中毒',
        action: (s) => {
           const success = Math.random() > 0.5;
           if (success) {
               return { resources: { ...s.resources, kpi: s.resources.kpi + 80 } };
           } else {
               return { resources: { ...s.resources, kpi: Math.max(0, s.resources.kpi - 40) } };
           }
        }
      },
      {
        label: '销毁',
        description: '安全第一',
        action: (s) => ({})
      }
    ]
  });

  const hasGenius = state.employees.some(e => e.type === EmployeeType.GENIUS);
  events.push({
    id: 'cyber_attack',
    title: '安全警报：黑客入侵',
    description: '有人锁死了我们的系统并索要赎金！',
    options: [
      {
        label: '支付赎金',
        description: '-120 废土币',
        cost: { scrap: 120 },
        action: (s) => ({
           resources: { ...s.resources, scrap: s.resources.scrap - 120 }
        })
      },
      {
        label: hasGenius ? '让技术大牛反击' : '尝试重启 (无技术人员)',
        description: hasGenius ? '成功率 100%' : '10% 成功率, 失败扣 KPI',
        action: (s) => {
            if (hasGenius) {
                return { resources: { ...s.resources, reputation: s.resources.reputation + 5 } };
            } else {
                const lucky = Math.random() > 0.9;
                if (lucky) return {};
                return { resources: { ...s.resources, kpi: Math.max(0, s.resources.kpi - 50) } };
            }
        }
      }
    ]
  });

  events.push({
    id: 'salesman',
    title: '访客：流浪推销员',
    description: '一个穿着破烂燕尾服的人在兜售“战前新鲜苹果”。',
    options: [
      {
        label: '全员购买',
        description: '-150 废土币, 全员士气 +30',
        cost: { scrap: 150 },
        action: (s) => ({
           resources: { ...s.resources, scrap: s.resources.scrap - 150 },
           employees: s.employees.map(e => ({...e, morale: Math.min(100, e.morale + 30)}))
        })
      },
      {
        label: '赶走他',
        description: '无事发生',
        action: (s) => ({})
      }
    ]
  });


  // --- Positive Events ---
  events.push({
    id: 'lucky_scrap',
    title: '意外之财',
    description: '你在巡视废墟时踢到了一个旧保险箱，里面竟然还有战前货币！',
    options: [
      {
        label: '私吞 (获得废土币)',
        description: '+150 废土币',
        action: (s) => ({
           resources: { ...s.resources, scrap: s.resources.scrap + 150 }
        })
      },
      {
        label: '充公 (提升声望)',
        description: '+10 声望',
        action: (s) => ({
           resources: { ...s.resources, reputation: Math.min(100, s.resources.reputation + 10) }
        })
      }
    ]
  });

  // 只有1个员工时，多次添加赚钱事件增加触发概率
  const employeeCount = state.employees.length;
  if (employeeCount === 1) {
    // 多次添加意外之财事件，大幅提高触发概率
    for (let i = 0; i < 3; i++) {
      events.push({
        id: 'lucky_scrap',
        title: '意外之财',
        description: '你在巡视废墟时踢到了一个旧保险箱，里面竟然还有战前货币！',
        options: [
          {
            label: '私吞 (获得废土币)',
            description: '+150 废土币',
            action: (s) => ({
               resources: { ...s.resources, scrap: s.resources.scrap + 150 }
            })
          },
          {
            label: '充公 (提升声望)',
            description: '+10 声望',
            action: (s) => ({
               resources: { ...s.resources, reputation: Math.min(100, s.resources.reputation + 10) }
            })
          }
        ]
      });
    }

    // 添加额外的赚钱事件
    events.push({
      id: 'scavenger_jackpot',
      title: '拾荒大丰收',
      description: '今天运气爆棚！你在废墟里发现了一批战前电子产品，可以卖个好价钱！',
      options: [
        {
          label: '全部出售',
          description: '+200 废土币',
          action: (s) => ({
             resources: { ...s.resources, scrap: s.resources.scrap + 200 }
          })
        }
      ]
    });

    events.push({
      id: 'solo_bounty',
      title: '赏金任务',
      description: '废土商会发布了一个简单的赏金任务，非常适合小团队接单。',
      options: [
        {
          label: '接受任务',
          description: '+180 废土币, +30 KPI',
          action: (s) => ({
             resources: { ...s.resources, scrap: s.resources.scrap + 180, kpi: s.resources.kpi + 30 }
          })
        }
      ]
    });

    events.push({
      id: 'wealthy_patron',
      title: '神秘赞助人',
      description: '一个蒙面人看中了你们小而精的团队，决定资助你们！',
      options: [
        {
          label: '接受资助',
          description: '+250 废土币',
          action: (s) => ({
             resources: { ...s.resources, scrap: s.resources.scrap + 250 }
          })
        }
      ]
    });
  }

  const luckyEmployee = state.employees.find(e => e.morale > 80);
  if (luckyEmployee) {
    events.push({
      id: 'employee_lottery',
      title: '锦鲤附体',
      description: `${luckyEmployee.name} 在废土彩票中刮出了一等奖！心情大好，决定回馈公司。`,
      options: [
        {
          label: '欣然接受',
          description: '+200 废土币',
          action: (s) => ({
             resources: { ...s.resources, scrap: s.resources.scrap + 200 }
          })
        },
        {
          label: '让大家都沾沾喜气',
          description: '全员士气 +20',
          action: (s) => ({
             employees: s.employees.map(e => ({...e, morale: Math.min(100, e.morale + 20)}))
          })
        }
      ]
    });
  }

  if (state.resources.kpi >= 50) {
    events.push({
      id: 'data_trade',
      title: '黑市交易',
      description: '神秘商人愿意高价收购你们的项目数据 (KPI)。',
      options: [
        {
          label: '成交 (卖出 KPI)',
          description: '-50 KPI, +150 废土币',
          action: (s) => ({
             resources: { ...s.resources, kpi: s.resources.kpi - 50, scrap: s.resources.scrap + 150 }
          })
        },
        {
          label: '拒绝',
          description: '无事发生',
          action: (s) => ({})
        }
      ]
    });
  }

  if (state.resources.kpi > 100) {
      events.push({
          id: 'investor_funding',
          title: '天使轮融资',
          description: '废土风险投资人被你们漂亮的 KPI 曲线打动了，决定注资！',
          options: [
            {
              label: '接受注资',
              description: '+300 废土币',
              action: (s) => ({
                  resources: { ...s.resources, scrap: s.resources.scrap + 300 }
              })
            }
          ]
      });
      
      // 只有1个员工时，增加投资事件触发概率
      if (employeeCount === 1) {
        events.push({
            id: 'investor_funding',
            title: '天使轮融资',
            description: '废土风险投资人被你们漂亮的 KPI 曲线打动了，决定注资！',
            options: [
              {
                label: '接受注资',
                description: '+300 废土币',
                action: (s) => ({
                    resources: { ...s.resources, scrap: s.resources.scrap + 300 }
                })
              }
            ]
        });
      }
  }

  // --- More Wasteland Events ---
  events.push({
    id: 'mutant_raid',
    title: '突发：变异人抢劫',
    description: '一群变异人冲进办公室抢走了饮水机！员工们吓坏了。',
    options: [
      {
        label: '雇佣保安',
        description: '-150 废土币, 全员士气 +15',
        cost: { scrap: 150 },
        action: (s) => ({
          resources: { ...s.resources, scrap: s.resources.scrap - 150 },
          employees: s.employees.map(e => ({ ...e, morale: Math.min(100, e.morale + 15) }))
        })
      },
      {
        label: '算了，忍一忍',
        description: '全员士气 -25',
        action: (s) => ({
          employees: s.employees.map(e => ({ ...e, morale: Math.max(0, e.morale - 25) }))
        })
      }
    ]
  });

  events.push({
    id: 'old_world_tech',
    title: '发现：旧世界芯片',
    description: '清理仓库时发现了一批战前高端芯片，可以卖掉或研究。',
    options: [
      {
        label: '卖给收藏家',
        description: '+200 废土币',
        action: (s) => ({
          resources: { ...s.resources, scrap: s.resources.scrap + 200 }
        })
      },
      {
        label: '自己研究',
        description: '+50 KPI, +5 声望',
        action: (s) => ({
          resources: { 
            ...s.resources, 
            kpi: s.resources.kpi + 50,
            reputation: Math.min(100, s.resources.reputation + 5)
          }
        })
      }
    ]
  });

  events.push({
    id: 'coffee_shortage',
    title: '供应链危机：咖啡豆断货',
    description: '废土商人告诉你，咖啡豆价格暴涨了300%！',
    options: [
      {
        label: '高价囤货',
        description: '-100 废土币, +10 咖啡',
        cost: { scrap: 100 },
        action: (s) => ({
          resources: { ...s.resources, scrap: s.resources.scrap - 100, caffeine: s.resources.caffeine + 10 }
        })
      },
      {
        label: '改喝辐射水',
        description: '全员士气 -20, +3 咖啡',
        action: (s) => ({
          resources: { ...s.resources, caffeine: s.resources.caffeine + 3 },
          employees: s.employees.map(e => ({ ...e, morale: Math.max(0, e.morale - 20) }))
        })
      }
    ]
  });

  events.push({
    id: 'employee_fight',
    title: '内部冲突：员工械斗',
    description: '两名员工因为抢最后一个罐头打起来了！',
    options: [
      {
        label: '开除一人以儆效尤',
        description: '失去一名员工, 声望 +3',
        action: (s) => {
          const nonFounders = s.employees.filter(e => !e.isFounder);
          if (nonFounders.length > 0) {
            const toRemove = nonFounders[Math.floor(Math.random() * nonFounders.length)];
            return {
              employees: s.employees.filter(e => e.id !== toRemove.id),
              resources: { ...s.resources, reputation: Math.min(100, s.resources.reputation + 3) },
              logs: [
                { id: Math.random().toString(), day: s.day, message: `${toRemove.name} 因打架被开除。`, type: 'warning' },
                ...s.logs
              ]
            };
          }
          return { resources: { ...s.resources, reputation: Math.min(100, s.resources.reputation + 3) } };
        }
      },
      {
        label: '请客吃饭和解',
        description: '-80 废土币, 全员士气 +10',
        cost: { scrap: 80 },
        action: (s) => ({
          resources: { ...s.resources, scrap: s.resources.scrap - 80 },
          employees: s.employees.map(e => ({ ...e, morale: Math.min(100, e.morale + 10) }))
        })
      }
    ]
  });

  events.push({
    id: 'zombie_horde',
    title: '僵尸危机：丧尸围城',
    description: '一群僵尸包围了大楼！必须决定是战是逃。',
    options: [
      {
        label: '武装防御',
        description: '-200 废土币, 声望 +10',
        cost: { scrap: 200 },
        action: (s) => ({
          resources: { ...s.resources, scrap: s.resources.scrap - 200, reputation: Math.min(100, s.resources.reputation + 10) }
        })
      },
      {
        label: '紧急撤离',
        description: '损失所有咖啡, -30 KPI',
        action: (s) => ({
          resources: { ...s.resources, caffeine: 0, kpi: Math.max(0, s.resources.kpi - 30) }
        })
      }
    ]
  });

  events.push({
    id: 'birthday_party',
    title: '社交活动：员工生日',
    description: '今天是某位员工的生日，大家期待着庆祝活动。',
    options: [
      {
        label: '举办派对',
        description: '-50 废土币, 全员士气 +20',
        cost: { scrap: 50 },
        action: (s) => ({
          resources: { ...s.resources, scrap: s.resources.scrap - 50 },
          employees: s.employees.map(e => ({ ...e, morale: Math.min(100, e.morale + 20) }))
        })
      },
      {
        label: '忽略',
        description: '全员士气 -10',
        action: (s) => ({
          employees: s.employees.map(e => ({ ...e, morale: Math.max(0, e.morale - 10) }))
        })
      }
    ]
  });

  events.push({
    id: 'scrap_dealer',
    title: '商机：废品商人来访',
    description: '一个神秘的废品商人愿意出高价收购你们的旧设备。',
    options: [
      {
        label: '出售设备',
        description: '+180 废土币, -10 KPI',
        action: (s) => ({
          resources: { ...s.resources, scrap: s.resources.scrap + 180, kpi: Math.max(0, s.resources.kpi - 10) }
        })
      },
      {
        label: '拒绝交易',
        description: '保持现状',
        action: (s) => ({})
      }
    ]
  });

  // --- Human vs KPI Dilemma Events ---
  events.push({
    id: 'sick_employee',
    title: '人情抉择：员工重病',
    description: '核心员工的孩子患上了辐射病，需要昂贵的药物。他请求预支三个月工资。',
    options: [
      {
        label: '批准预支（人情）',
        description: '-200 废土币, 该员工忠诚度爆表, 全员士气 +25',
        cost: { scrap: 200 },
        action: (s) => ({
          resources: { ...s.resources, scrap: s.resources.scrap - 200, reputation: Math.min(100, s.resources.reputation + 15) },
          employees: s.employees.map(e => ({ ...e, morale: Math.min(100, e.morale + 25) })),
          logs: [
            { id: Math.random().toString(), day: s.day, message: '你选择了人性，团队凝聚力大增。', type: 'success' },
            ...s.logs
          ]
        })
      },
      {
        label: '拒绝（KPI至上）',
        description: '该员工离职, +80 KPI (省下成本), 全员士气 -30',
        action: (s) => {
          const sickEmployee = s.employees.find(e => !e.isFounder);
          if (sickEmployee) {
            return {
              employees: s.employees.filter(e => e.id !== sickEmployee.id).map(e => ({ ...e, morale: Math.max(0, e.morale - 30) })),
              resources: { ...s.resources, kpi: s.resources.kpi + 80, reputation: Math.max(0, s.resources.reputation - 20) },
              logs: [
                { id: Math.random().toString(), day: s.day, message: `${sickEmployee.name} 心灰意冷地离开了公司。`, type: 'warning' },
                { id: Math.random().toString(), day: s.day, message: '其他员工对你的决定感到寒心。', type: 'warning' },
                ...s.logs
              ]
            };
          }
          return { resources: { ...s.resources, kpi: s.resources.kpi + 80 } };
        }
      }
    ]
  });

  events.push({
    id: 'elderly_parent',
    title: '人情抉择：养老问题',
    description: '一名员工的父母在废土流浪，想住进公司地下室。这会影响工作效率。',
    options: [
      {
        label: '允许（人情）',
        description: '-50 KPI, 该员工拼命工作, 全员士气 +15',
        action: (s) => ({
          resources: { ...s.resources, kpi: Math.max(0, s.resources.kpi - 50), reputation: Math.min(100, s.resources.reputation + 10) },
          employees: s.employees.map(e => ({ ...e, morale: Math.min(100, e.morale + 15) })),
          logs: [
            { id: Math.random().toString(), day: s.day, message: '你的善举让团队更有温度。', type: 'success' },
            ...s.logs
          ]
        })
      },
      {
        label: '拒绝（效率优先）',
        description: '+20 KPI, 该员工消极怠工, 全员士气 -20',
        action: (s) => ({
          resources: { ...s.resources, kpi: s.resources.kpi + 20 },
          employees: s.employees.map(e => ({ ...e, morale: Math.max(0, e.morale - 20), idleness: Math.min(100, e.idleness + 15) })),
          logs: [
            { id: Math.random().toString(), day: s.day, message: '冷酷的决定换来了短期效益。', type: 'warning' },
            ...s.logs
          ]
        })
      }
    ]
  });

  events.push({
    id: 'deadline_pressure',
    title: '残酷选择：赶工与生命',
    description: '客户要求72小时内完成项目，否则扣款。但员工们已经连续加班一周。',
    options: [
      {
        label: '强制赶工（KPI至上）',
        description: '+150 KPI, +100 废土币, 一名员工过劳倒下',
        action: (s) => {
          const victim = s.employees.filter(e => !e.isFounder)[0];
          if (victim) {
            return {
              employees: s.employees.filter(e => e.id !== victim.id).map(e => ({ ...e, morale: Math.max(0, e.morale - 35) })),
              resources: { 
                ...s.resources, 
                kpi: s.resources.kpi + 150, 
                scrap: s.resources.scrap + 100,
                reputation: Math.max(0, s.resources.reputation - 25)
              },
              logs: [
                { id: Math.random().toString(), day: s.day, message: `${victim.name} 因过劳晕倒，被送往医院。`, type: 'danger' },
                { id: Math.random().toString(), day: s.day, message: '你用生命换来了业绩。', type: 'warning' },
                ...s.logs
              ]
            };
          }
          return { 
            resources: { ...s.resources, kpi: s.resources.kpi + 150, scrap: s.resources.scrap + 100 }
          };
        }
      },
      {
        label: '延期交付（以人为本）',
        description: '-100 废土币 (违约金), +20 声望, 全员士气 +30',
        cost: { scrap: 100 },
        action: (s) => ({
          resources: { 
            ...s.resources, 
            scrap: s.resources.scrap - 100,
            reputation: Math.min(100, s.resources.reputation + 20)
          },
          employees: s.employees.map(e => ({ ...e, morale: Math.min(100, e.morale + 30) })),
          logs: [
            { id: Math.random().toString(), day: s.day, message: '你选择了员工的健康，团队感激不已。', type: 'success' },
            ...s.logs
          ]
        })
      }
    ]
  });

  events.push({
    id: 'whistleblower',
    title: '道德困境：举报黑心客户',
    description: '你发现客户在用你们的技术做违法勾当。举报会失去大客户，沉默则背负罪恶。',
    options: [
      {
        label: '举报（正义）',
        description: '-150 KPI, +30 声望, 全员士气 +20',
        action: (s) => ({
          resources: { 
            ...s.resources, 
            kpi: Math.max(0, s.resources.kpi - 150),
            reputation: Math.min(100, s.resources.reputation + 30)
          },
          employees: s.employees.map(e => ({ ...e, morale: Math.min(100, e.morale + 20) })),
          logs: [
            { id: Math.random().toString(), day: s.day, message: '你站在了正义的一边，即使代价惨重。', type: 'success' },
            ...s.logs
          ]
        })
      },
      {
        label: '沉默（利益）',
        description: '+200 KPI, +150 废土币, -20 声望, 全员士气 -15',
        action: (s) => ({
          resources: { 
            ...s.resources, 
            kpi: s.resources.kpi + 200,
            scrap: s.resources.scrap + 150,
            reputation: Math.max(0, s.resources.reputation - 20)
          },
          employees: s.employees.map(e => ({ ...e, morale: Math.max(0, e.morale - 15) })),
          logs: [
            { id: Math.random().toString(), day: s.day, message: '金钱换来了良心的代价。', type: 'warning' },
            ...s.logs
          ]
        })
      }
    ]
  });

  events.push({
    id: 'refugee_workers',
    title: '人道主义：难民求职',
    description: '十几个废土难民请求工作机会，他们技能不足但愿意学习。招募会拖慢效率。',
    options: [
      {
        label: '招募难民（人道）',
        description: '-80 KPI, +25 声望, +2 随机员工, 全员士气 +15',
        action: (s) => {
          const newEmployee1 = generateEmployee(s.day, s.resources.reputation);
          const newEmployee2 = generateEmployee(s.day, s.resources.reputation);
          return {
            employees: [...s.employees, newEmployee1, newEmployee2],
            resources: { 
              ...s.resources, 
              kpi: Math.max(0, s.resources.kpi - 80),
              reputation: Math.min(100, s.resources.reputation + 25)
            },
            logs: [
              { id: Math.random().toString(), day: s.day, message: '你给了难民一个机会，善意终将回报。', type: 'success' },
              ...s.logs
            ]
          };
        }
      },
      {
        label: '拒绝（效率优先）',
        description: '+50 KPI, -10 声望',
        action: (s) => ({
          resources: { 
            ...s.resources, 
            kpi: s.resources.kpi + 50,
            reputation: Math.max(0, s.resources.reputation - 10)
          },
          logs: [
            { id: Math.random().toString(), day: s.day, message: '你选择了效率，但失去了一些东西。', type: 'info' },
            ...s.logs
          ]
        })
      }
    ]
  });

  events.push({
    id: 'big_cousin',
    title: '亲戚来访：大表姐',
    description: '你的大表姐突然出现，说要来公司"体验生活"。她不是正式员工，但每天要喝掉大量咖啡。拒绝她可能会影响家族关系...',
    options: [
      {
        label: '欢迎大表姐（人情）',
        description: '每日咖啡产量从3降至1, -10 声望',
        action: (s) => ({
          hasBigCousin: true,
          resources: { 
            ...s.resources, 
            reputation: Math.max(0, s.resources.reputation - 10)
          },
          logs: [
            { id: Math.random().toString(), day: s.day, message: '大表姐入驻公司，咖啡消耗量暴增！每日咖啡产量降至1。', type: 'warning' },
            ...s.logs
          ]
        })
      },
      {
        label: '婉拒大表姐（效率）',
        description: '+20 KPI, -15 声望, 全员士气 +10',
        action: (s) => ({
          resources: { 
            ...s.resources, 
            kpi: s.resources.kpi + 20,
            reputation: Math.max(0, s.resources.reputation - 15)
          },
          employees: s.employees.map(e => ({ ...e, morale: Math.min(100, e.morale + 10) })),
          logs: [
            { id: Math.random().toString(), day: s.day, message: '你拒绝了大表姐，员工们松了一口气。', type: 'success' },
            ...s.logs
          ]
        })
      }
    ]
  });

  return events[Math.floor(Math.random() * events.length)];
};


// --- State Reducers ---

export const processDay = (state: GameState): GameState => {
  let newScrap = state.resources.scrap;
  let newKpi = state.resources.kpi;
  let newReputation = state.resources.reputation;
  let newCaffeine = state.resources.caffeine;
  const newLogs: LogEntry[] = [];
  let nextMilestones = state.milestonesUnlocked || [];
  let nextActiveNews = state.activeNews;

  // 0. Daily Supply (大表姐在的话咖啡产量降低)
  const dailyCoffeeSupply = state.hasBigCousin ? 1 : 3;
  newCaffeine += dailyCoffeeSupply;
  
  // 1. Pay Salaries
  const totalSalary = state.employees.reduce((acc, emp) => acc + emp.salary, 0);
  newScrap -= totalSalary;
  const coffeeMsg = state.hasBigCousin 
    ? `支付薪水 -${totalSalary}，每日咖啡补给 +${dailyCoffeeSupply}（大表姐喝掉了大部分）。`
    : `支付薪水 -${totalSalary}，每日咖啡补给 +${dailyCoffeeSupply}。`;
  newLogs.push({ id: uid(), day: state.day, message: coffeeMsg, type: 'info' });

  // 2. Consume Caffeine
  const caffeineNeeded = Math.ceil(state.employees.length / 3);
  if (newCaffeine >= caffeineNeeded) {
    newCaffeine -= caffeineNeeded;
  } else {
    newLogs.push({ id: uid(), day: state.day, message: `咖啡耗尽！士气正在暴跌！`, type: 'warning' });
  }

  // 3. Calculate Work
  let dailyKpi = 0;
  const newEmployees = state.employees.map(emp => {
    let empKpi = 0;
    let empMorale = emp.morale;
    const isIdle = Math.random() * 100 < emp.idleness;
    if (newCaffeine < caffeineNeeded) empMorale -= 10;
    empMorale -= 2;

    if (!isIdle) {
      const productivity = (emp.ability * (empMorale / 100)) + (Math.random() * 2);
      empKpi = Math.max(0, productivity);
    } else {
       newLogs.push({ id: uid(), day: state.day, message: `${emp.name} 被发现在摸鱼。`, type: 'warning' });
    }
    dailyKpi += empKpi;
    return { ...emp, morale: Math.max(0, Math.min(100, empMorale)) };
  });

  newKpi += Math.floor(dailyKpi);
  newLogs.push({ id: uid(), day: state.day, message: `团队产出了 ${Math.floor(dailyKpi)} KPI。`, type: 'success' });

  // Check Milestones
  for (const milestone of KPI_MILESTONES) {
      if (newKpi >= milestone.kpi && !nextMilestones.includes(milestone.kpi)) {
          nextMilestones = [...nextMilestones, milestone.kpi];
          nextActiveNews = {
              id: uid(),
              title: milestone.title,
              content: milestone.content,
              kpiRequirement: milestone.kpi
          };
      }
  }

  // 4. Bankruptcy Check
  if (newScrap < 0) {
    newLogs.push({ id: uid(), day: state.day, message: `资金链断裂边缘！声望下降。`, type: 'danger' });
    newReputation -= 5;
  }

  // 5. Game End
  let phase = state.phase;
  let endingType: GameState['endingType'] = 'NONE';

  if (state.day >= state.maxDays) {
    phase = 'GAME_OVER';
    if (newKpi > (state.maxDays * 10) && newScrap > 0) {
      endingType = newReputation > 70 ? 'GOOD_GUY' : 'BLACK_HEART';
    } else {
      endingType = 'FIRED';
    }
  } else if (newReputation <= 0) {
    phase = 'GAME_OVER';
    endingType = 'FIRED';
  } else if (newScrap <= -500) {
    phase = 'GAME_OVER';
    endingType = 'BANKRUPT';
  }

  return {
    ...state,
    phase,
    day: state.day + 1,
    resources: {
      scrap: newScrap,
      kpi: newKpi,
      caffeine: newCaffeine,
      reputation: Math.max(0, Math.min(100, newReputation)),
    },
    employees: newEmployees,
    logs: [...newLogs, ...state.logs].slice(0, 50),
    endingType,
    milestonesUnlocked: nextMilestones,
    activeNews: nextActiveNews
  };
};
