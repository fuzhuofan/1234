import { EnterpriseData, DataStats } from '../types';
import { db } from '../firebase';
import { collection, getDocs, doc, setDoc, writeBatch, deleteDoc, query, where, orderBy } from 'firebase/firestore';

const COLLECTION_NAME = 'enterprises';
const STATS_KEY = 'lingxiu_data_stats';

const INDUSTRIES = ['房地产', '金融', '互联网', '科技', '能源', '消费', '医药', '制造业'];

// Helper to generate a random number between min and max
const randomInt = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;

// Generate 136 mock companies
const generatePresetData = (): EnterpriseData[] => {
  const data: EnterpriseData[] = [];
  const prefixes = ['中国', '华夏', '东方', '南方', '北方', '中信', '保利', '万科', '恒大', '碧桂园', '融创', '绿地', '华润', '招商', '平安', '腾讯', '阿里', '百度', '京东', '美团', '字节', '华为', '小米', '比亚迪', '宁德', '隆基', '通威', '茅台', '五粮液', '伊利', '蒙牛', '恒瑞', '迈瑞', '药明', '复星', '美的', '格力', '海尔', '三一', '徐工', '中联', '中石油', '中石化', '中海油', '国家电网', '南方电网', '工商银行', '建设银行', '农业银行', '中国银行', '交通银行', '招商银行', '浦发银行', '兴业银行', '民生银行', '中信银行', '光大银行', '华夏银行', '广发银行', '平安银行', '北京银行', '上海银行', '江苏银行', '宁波银行', '南京银行', '杭州银行', '徽商银行', '重庆银行', '哈尔滨银行', '贵阳银行', '郑州银行', '青岛银行', '苏州银行', '成都银行', '长沙银行', '无锡银行', '常熟银行', '张家港行', '江阴银行', '吴江银行', '紫金银行', '青农商行', '渝农商行', '瑞丰银行', '沪农商行', '齐鲁银行', '兰州银行', '厦门银行', '西安银行', '邮储银行', '浙商银行', '渤海银行', '恒丰银行', '微众银行', '网商银行', '百信银行', '新网银行', '苏宁银行', '中关村银行', '富民银行', '三湘银行', '蓝海银行', '华通银行', '众邦银行', '客商银行', '振兴银行', '新安银行', '华瑞银行', '金城银行', '民商银行', '锡商银行', '裕民银行'];
  const suffixes = ['集团', '控股', '实业', '科技', '发展', '投资', '建设', '股份', '有限', '公司', '银行', '人寿', '财险', '信托', '证券', '基金', '期货', '资产', '租赁', '担保', '小贷', '保理', '典当', '消费金融', '汽车金融', '金融租赁', '财务公司', '理财', '财富', '资本', '创投', '风投', '私募', '公募', '资管', '金控', '金服', '支付', '征信', '评级', '清算', '交易', '结算', '登记', '托管', '代理', '经纪', '咨询', '顾问', '研究', '数据', '信息', '网络', '软件', '硬件', '设备', '制造', '生产', '加工', '装配', '测试', '检验', '认证', '标准', '专利', '商标', '版权', '知识产权', '法律', '财务', '审计', '税务', '评估', '拍卖', '招标', '采购', '物流', '仓储', '运输', '配送', '快递', '冷链', '供应链', '商贸', '贸易', '进出口', '跨境', '电商', '零售', '批发', '经销', '代理', '加盟', '连锁', '专卖', '体验', '展示', '展览', '会议', '活动', '公关', '广告', '传媒', '影视', '娱乐', '游戏', '动漫', '音乐', '体育', '赛事', '场馆', '俱乐部', '健身', '美容', '美发', '美甲', '摄影', '婚庆', '家政', '保洁', '维修', '搬家', '装修', '设计', '施工', '监理', '造价', '勘察', '测绘', '规划', '建筑', '建材', '装饰', '园林', '绿化', '环保', '环卫', '物业', '房产', '中介', '租赁', '评估', '测绘', '规划', '建筑', '建材', '装饰', '园林', '绿化', '环保', '环卫', '物业', '房产', '中介', '租赁', '评估'];

  for (let i = 0; i < 136; i++) {
    const industry = INDUSTRIES[i % INDUSTRIES.length];
    const name = `${prefixes[i % prefixes.length]}${suffixes[randomInt(0, suffixes.length - 1)]}`;
    const riskScore = randomInt(10, 95);
    
    let riskLevel: 'High' | 'Medium' | 'Low' = 'Low';
    if (riskScore > 60) riskLevel = 'High';
    else if (riskScore > 45) riskLevel = 'Medium';

    const trends: ('Rising' | 'Stable' | 'Declining')[] = ['Rising', 'Stable', 'Declining'];
    const riskTrend = trends[randomInt(0, 2)];

    data.push({
      id: `ENT-${1000 + i}`,
      name,
      industry,
      riskScore,
      riskLevel,
      riskTrend,
      creditRisk: randomInt(10, 90),
      marketRisk: randomInt(10, 90),
      operationalRisk: randomInt(10, 90),
      complianceRisk: randomInt(10, 90),
      brandRisk: randomInt(10, 90),
      employeeCount: randomInt(100, 50000),
      revenue: randomInt(1000, 100000),
      profit: randomInt(-1000, 20000),
      assets: randomInt(5000, 500000),
      liabilities: randomInt(2000, 400000),
      alertCount: randomInt(0, 50),
      newsCount: randomInt(0, 200),
      lastUpdate: new Date().toISOString(),
      source: 'System Preset',
      status: 'active'
    });
  }
  return data;
};

export const dataCenterService = {
  getAllData: async (): Promise<EnterpriseData[]> => {
    try {
      const querySnapshot = await getDocs(collection(db, COLLECTION_NAME));
      const data: EnterpriseData[] = [];
      querySnapshot.forEach((doc) => {
        data.push(doc.data() as EnterpriseData);
      });
      
      if (data.length === 0) {
        // If no data, initialize with preset
        const preset = generatePresetData();
        await dataCenterService.saveData(preset);
        return preset;
      }
      return data;
    } catch (e) {
      console.error('Failed to fetch enterprise data from Firestore', e);
      return [];
    }
  },

  saveData: async (data: EnterpriseData[]): Promise<void> => {
    try {
      // Use batch for multiple writes
      const batch = writeBatch(db);
      data.forEach(item => {
        const docRef = doc(db, COLLECTION_NAME, item.id);
        batch.set(docRef, item);
      });
      await batch.commit();
      localStorage.removeItem(STATS_KEY);
    } catch (e) {
      console.error('Failed to save enterprise data to Firestore', e);
      throw e;
    }
  },

  importData: async (data: EnterpriseData[], merge: boolean = true): Promise<EnterpriseData[]> => {
    const current = merge ? await dataCenterService.getAllData() : [];
    const currentMap = new Map(current.map(item => [item.id, item]));
    
    data.forEach(item => {
      if (!item.id) {
        item.id = `ENT-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`;
      }
      // Re-calculate risk level based on score
      if (item.riskScore !== undefined) {
        if (item.riskScore > 60) item.riskLevel = 'High';
        else if (item.riskScore > 45) item.riskLevel = 'Medium';
        else item.riskLevel = 'Low';
      }
      currentMap.set(item.id, item);
    });

    const newData = Array.from(currentMap.values());
    await dataCenterService.saveData(newData);
    return newData;
  },

  exportData: async (format: 'json' | 'csv'): Promise<string> => {
    const data = await dataCenterService.getAllData();
    if (format === 'json') {
      return JSON.stringify(data, null, 2);
    } else {
      if (data.length === 0) return '';
      const headers = Object.keys(data[0]).join(',');
      const rows = data.map(item => {
        return Object.values(item).map(val => {
          if (typeof val === 'string' && val.includes(',')) {
            return `"${val}"`;
          }
          return val;
        }).join(',');
      });
      return [headers, ...rows].join('\n');
    }
  },

  getStats: async (): Promise<DataStats> => {
    const cached = localStorage.getItem(STATS_KEY);
    if (cached) {
      try {
        return JSON.parse(cached);
      } catch (e) {
        console.error('Failed to parse stats cache', e);
      }
    }

    const data = await dataCenterService.getAllData();
    const stats: DataStats = {
      total: data.length,
      highRisk: 0,
      mediumRisk: 0,
      lowRisk: 0,
      avgScore: 0,
      industryDistribution: [],
      riskDistribution: [],
      trendData: []
    };

    if (data.length === 0) return stats;

    let totalScore = 0;
    const industryCount: Record<string, number> = {};

    data.forEach(item => {
      totalScore += item.riskScore;
      if (item.riskLevel === 'High') stats.highRisk++;
      else if (item.riskLevel === 'Medium') stats.mediumRisk++;
      else stats.lowRisk++;

      industryCount[item.industry] = (industryCount[item.industry] || 0) + 1;
    });

    stats.avgScore = Math.round(totalScore / data.length);
    
    stats.industryDistribution = Object.entries(industryCount)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);

    stats.riskDistribution = [
      { name: '高风险 (High)', value: stats.highRisk },
      { name: '重点关注 (Watch)', value: stats.mediumRisk },
      { name: '正常 (Normal)', value: stats.lowRisk }
    ];

    // Generate mock 12-month trend based on current avg
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const currentMonth = new Date().getMonth();
    let baseScore = stats.avgScore;
    
    for (let i = 11; i >= 0; i--) {
      const monthIdx = (currentMonth - i + 12) % 12;
      stats.trendData.push({
        time: months[monthIdx],
        score: Math.max(0, Math.min(100, baseScore + randomInt(-5, 5)))
      });
      baseScore = stats.trendData[stats.trendData.length - 1].score;
    }

    localStorage.setItem(STATS_KEY, JSON.stringify(stats));
    return stats;
  },

  refreshData: async (): Promise<EnterpriseData[]> => {
    const data = await dataCenterService.getAllData();
    // Randomly update ~30% of records
    const updatedData = data.map(item => {
      if (Math.random() < 0.3) {
        const scoreChange = randomInt(-15, 15);
        const newScore = Math.max(0, Math.min(100, item.riskScore + scoreChange));
        
        let newLevel: 'High' | 'Medium' | 'Low' = 'Low';
        if (newScore > 60) newLevel = 'High';
        else if (newScore > 45) newLevel = 'Medium';

        let newTrend: 'Rising' | 'Stable' | 'Declining' = 'Stable';
        if (scoreChange > 5) newTrend = 'Rising';
        else if (scoreChange < -5) newTrend = 'Declining';

        return {
          ...item,
          riskScore: newScore,
          riskLevel: newLevel,
          riskTrend: newTrend,
          lastUpdate: new Date().toISOString()
        };
      }
      return item;
    });

    await dataCenterService.saveData(updatedData);
    return updatedData;
  },

  searchCompany: async (queryStr: string): Promise<EnterpriseData[]> => {
    const data = await dataCenterService.getAllData();
    const lowerQuery = queryStr.toLowerCase();
    return data.filter(item => 
      item.name.toLowerCase().includes(lowerQuery) || 
      item.id.toLowerCase().includes(lowerQuery) ||
      item.industry.toLowerCase().includes(lowerQuery)
    );
  },

  getHighRiskCompanies: async (): Promise<EnterpriseData[]> => {
    const data = await dataCenterService.getAllData();
    return data.filter(item => item.riskLevel === 'High').sort((a, b) => b.riskScore - a.riskScore);
  },

  clearData: async (): Promise<void> => {
    try {
      const querySnapshot = await getDocs(collection(db, COLLECTION_NAME));
      const batch = writeBatch(db);
      querySnapshot.forEach((docSnapshot) => {
        batch.delete(docSnapshot.ref);
      });
      await batch.commit();
      localStorage.removeItem(STATS_KEY);
    } catch (e) {
      console.error('Failed to clear enterprise data from Firestore', e);
      throw e;
    }
  }
};
