import React, { useState, useEffect, useRef } from 'react';
import { dataCenterService } from '../services/dataCenterService';
import { DataStats, EnterpriseData } from '../types';

interface ImportExportProps {
  username?: string;
  onImportComplete?: (count: number) => void;
}

export const ImportExport: React.FC<ImportExportProps> = ({ username, onImportComplete }) => {
  const [stats, setStats] = useState<DataStats | null>(null);
  const [loading, setLoading] = useState(false);
  const [notification, setNotification] = useState<{ type: 'success' | 'error' | 'info', message: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const loadStats = async () => {
    const currentStats = await dataCenterService.getStats();
    setStats(currentStats);
  };

  useEffect(() => {
    loadStats();
  }, []);

  const showNotification = (type: 'success' | 'error' | 'info', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 5000);
  };

  const handleClearData = async () => {
    if (window.confirm('警告：此操作将清空所有企业数据，且不可恢复。确定要继续吗？')) {
      setLoading(true);
      try {
        await dataCenterService.clearData();
        await loadStats();
        showNotification('success', '所有数据已成功清空');
      } catch (e) {
        showNotification('error', '清空数据失败');
      } finally {
        setLoading(false);
      }
    }
  };

  const handleExport = async (format: 'json' | 'csv') => {
    setLoading(true);
    try {
      const dataStr = await dataCenterService.exportData(format);
      if (!dataStr) {
        showNotification('info', '没有可导出的数据');
        return;
      }
      
      const blob = new Blob([dataStr], { type: format === 'json' ? 'application/json' : 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `lingxiu_enterprise_data_${new Date().toISOString().slice(0, 10)}.${format}`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      showNotification('success', `成功导出 ${format.toUpperCase()} 格式数据`);
    } catch (error: any) {
      showNotification('error', `导出失败: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setLoading(true);
    const reader = new FileReader();
    
    reader.onload = async (event) => {
      try {
        const content = event.target?.result as string;
        let parsedData: EnterpriseData[] = [];

        if (file.name.endsWith('.json')) {
          parsedData = JSON.parse(content);
        } else if (file.name.endsWith('.csv')) {
          const lines = content.split('\n');
          if (lines.length > 1) {
            const headers = lines[0].split(',');
            for (let i = 1; i < lines.length; i++) {
              if (!lines[i].trim()) continue;
              const values = lines[i].split(',');
              const obj: any = {};
              headers.forEach((header, index) => {
                let val = values[index]?.trim();
                if (val && val.startsWith('"') && val.endsWith('"')) {
                  val = val.slice(1, -1);
                }
                obj[header.trim()] = val;
              });
              
              // Basic type conversion
              if (obj.riskScore) obj.riskScore = Number(obj.riskScore);
              if (obj.creditRisk) obj.creditRisk = Number(obj.creditRisk);
              if (obj.marketRisk) obj.marketRisk = Number(obj.marketRisk);
              if (obj.operationalRisk) obj.operationalRisk = Number(obj.operationalRisk);
              if (obj.complianceRisk) obj.complianceRisk = Number(obj.complianceRisk);
              
              parsedData.push(obj as EnterpriseData);
            }
          }
        } else {
          throw new Error('不支持的文件格式，请上传 JSON 或 CSV 文件');
        }

        if (parsedData.length === 0) {
          throw new Error('未在文件中找到有效数据');
        }

        if (window.confirm(`检测到 ${parsedData.length} 条数据，是否确认导入？\n(相同 ID 的数据将被覆盖)`)) {
          await dataCenterService.importData(parsedData, true);
          await loadStats();
          showNotification('success', `成功导入 ${parsedData.length} 条企业数据`);
          if (onImportComplete) {
            onImportComplete(parsedData.length);
          }
        }
      } catch (error: any) {
        showNotification('error', `导入失败: ${error.message}`);
      } finally {
        setLoading(false);
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
      }
    };

    reader.onerror = () => {
      showNotification('error', '读取文件失败');
      setLoading(false);
    };

    reader.readAsText(file);
  };

  return (
    <div className="h-full w-full bg-base overflow-y-auto p-8 animate-fade-in flex flex-col items-center">
      <div className="max-w-5xl w-full space-y-8">
        
        <div className="flex justify-between items-end">
          <div>
            <h2 className="text-3xl font-bold text-main mb-2 flex items-center gap-3">
              <i className="fa-solid fa-database text-primary"></i>
              数据中心 (Data Center)
            </h2>
            <p className="text-muted">管理企业基础数据，支持批量导入导出与统计分析</p>
          </div>
          {username && (
            <div className="text-sm text-muted bg-surface px-4 py-2 rounded-lg border border-border">
              操作员: <span className="font-bold text-main">{username}</span>
            </div>
          )}
        </div>

        {notification && (
          <div className={`p-4 rounded-lg border flex items-center gap-3 animate-slide-up ${
            notification.type === 'success' ? 'bg-success/10 text-success border-success/20' :
            notification.type === 'error' ? 'bg-danger/10 text-danger border-danger/20' :
            'bg-primary/10 text-primary border-primary/20'
          }`}>
            <i className={`fa-solid ${
              notification.type === 'success' ? 'fa-check-circle' :
              notification.type === 'error' ? 'fa-triangle-exclamation' :
              'fa-circle-info'
            } text-xl`}></i>
            <span className="font-medium">{notification.message}</span>
          </div>
        )}

        {/* Stats Overview */}
        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-surface rounded-xl p-6 border border-border shadow-sm flex flex-col items-center justify-center">
              <div className="text-muted text-sm mb-2">企业总数</div>
              <div className="text-3xl font-bold text-main">{stats.total}</div>
            </div>
            <div className="bg-surface rounded-xl p-6 border border-border shadow-sm flex flex-col items-center justify-center">
              <div className="text-muted text-sm mb-2">高风险企业</div>
              <div className="text-3xl font-bold text-danger">{stats.highRisk}</div>
            </div>
            <div className="bg-surface rounded-xl p-6 border border-border shadow-sm flex flex-col items-center justify-center">
              <div className="text-muted text-sm mb-2">平均风险分</div>
              <div className="text-3xl font-bold text-warning">{stats.avgScore}</div>
            </div>
            <div className="bg-surface rounded-xl p-6 border border-border shadow-sm flex flex-col items-center justify-center">
              <div className="text-muted text-sm mb-2">覆盖行业</div>
              <div className="text-3xl font-bold text-primary">{stats.industryDistribution.length}</div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Import Section */}
          <div className="bg-surface rounded-xl border border-border p-8 shadow-sm">
            <h3 className="text-xl font-bold text-main mb-6 flex items-center gap-2">
              <i className="fa-solid fa-file-import text-primary"></i>
              批量导入数据
            </h3>
            
            <div className="space-y-6">
              <div className="bg-elevated p-6 rounded-lg border border-dashed border-border text-center">
                <i className="fa-solid fa-cloud-arrow-up text-4xl text-muted mb-4"></i>
                <p className="text-main font-medium mb-2">点击或拖拽文件到此处</p>
                <p className="text-xs text-muted mb-4">支持 .json 或 .csv 格式，最大 10MB</p>
                
                <input 
                  type="file" 
                  accept=".json,.csv" 
                  className="hidden" 
                  ref={fileInputRef}
                  onChange={handleFileChange}
                />
                
                <button 
                  onClick={() => fileInputRef.current?.click()}
                  disabled={loading}
                  className="bg-primary hover:bg-primary-hover text-white px-6 py-2 rounded-lg text-sm font-bold transition-all shadow-md flex items-center gap-2 mx-auto disabled:opacity-50"
                >
                  {loading ? <i className="fa-solid fa-circle-notch fa-spin"></i> : <i className="fa-solid fa-folder-open"></i>}
                  {loading ? '处理中...' : '选择文件'}
                </button>
              </div>

              <div className="bg-primary/5 p-4 rounded-lg border border-primary/10">
                <h4 className="text-sm font-bold text-primary mb-2">导入说明</h4>
                <ul className="text-xs text-body space-y-1 list-disc list-inside">
                  <li>导入数据将与现有数据基于 ID 进行合并</li>
                  <li>风险等级 (riskLevel) 将根据风险分 (riskScore) 自动重新计算</li>
                  <li>请确保 CSV 文件包含正确的表头字段</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Export & Manage Section */}
          <div className="bg-surface rounded-xl border border-border p-8 shadow-sm flex flex-col">
            <h3 className="text-xl font-bold text-main mb-6 flex items-center gap-2">
              <i className="fa-solid fa-file-export text-success"></i>
              数据导出与管理
            </h3>
            
            <div className="space-y-4 flex-1">
              <div className="p-4 border border-border rounded-lg flex items-center justify-between hover:bg-elevated transition-colors">
                <div>
                  <div className="font-bold text-main text-sm">导出为 JSON</div>
                  <div className="text-xs text-muted mt-1">包含完整字段的结构化数据，适合系统迁移</div>
                </div>
                <button 
                  onClick={() => handleExport('json')}
                  disabled={loading}
                  className="bg-surface border border-border hover:border-success hover:text-success text-body px-4 py-2 rounded text-sm font-medium transition-colors disabled:opacity-50"
                >
                  <i className="fa-solid fa-download mr-2"></i>导出 JSON
                </button>
              </div>

              <div className="p-4 border border-border rounded-lg flex items-center justify-between hover:bg-elevated transition-colors">
                <div>
                  <div className="font-bold text-main text-sm">导出为 CSV</div>
                  <div className="text-xs text-muted mt-1">扁平化表格数据，适合 Excel 查看与分析</div>
                </div>
                <button 
                  onClick={() => handleExport('csv')}
                  disabled={loading}
                  className="bg-surface border border-border hover:border-success hover:text-success text-body px-4 py-2 rounded text-sm font-medium transition-colors disabled:opacity-50"
                >
                  <i className="fa-solid fa-download mr-2"></i>导出 CSV
                </button>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-border">
              <h4 className="text-sm font-bold text-danger mb-4 flex items-center gap-2">
                <i className="fa-solid fa-triangle-exclamation"></i>
                危险操作
              </h4>
              <button 
                onClick={handleClearData}
                disabled={loading}
                className="w-full bg-danger/10 hover:bg-danger text-danger hover:text-white border border-danger/20 px-4 py-3 rounded-lg text-sm font-bold transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <i className="fa-solid fa-trash-can"></i>
                清空所有企业数据
              </button>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
