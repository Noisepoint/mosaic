import React, { useState, useEffect } from 'react';
import ImageUploader from './components/ImageUploader';
import ImagePreview from './components/ImagePreview';
import MosaicCanvas from './components/MosaicCanvas';
import Toolbar from './components/Toolbar';
import ExportModal from './components/ExportModal';
import SeoContent from './components/SeoContent';
import { useUndoShortcuts } from './hooks/useUndo';
import { exportAndDownloadImage } from './utils/exportUtils';
import { exportGateConfig, isExportUnlocked } from '../config/exportGate';
import './index.css';
import { I18nProvider, useI18n } from './i18n.jsx';

function AppInner() {
  const { t } = useI18n();
  const [imageData, setImageData] = useState(null);
  const [currentEffect, setCurrentEffect] = useState('mosaic');
  const [mosaicSize, setMosaicSize] = useState(24);
  const [blurRadius, setBlurRadius] = useState(18);
  const [exportModalOpen, setExportModalOpen] = useState(false);
  const [pendingExportOptions, setPendingExportOptions] = useState(null);
  const [isExporting, setIsExporting] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
  };

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(timer);
  }, [toast]);

  // 撤销重做状态管理 - 使用单一状态源
  const [appState, setAppState] = useState({
    selections: [],
    history: [[]],
    historyIndex: 0
  });

  const { selections, history, historyIndex } = appState;

  // 计算按钮状态 - 每次render都重新计算
  const canUndo = historyIndex > 0;
  const canRedo = historyIndex < history.length - 1;

  
  // 添加到历史记录
  const addToHistory = (newSelections) => {
    setAppState(prev => {
      const newHistory = prev.history.slice(0, prev.historyIndex + 1);
      newHistory.push([...newSelections]);
      return {
        selections: newSelections,
        history: newHistory,
        historyIndex: newHistory.length - 1
      };
    });
  };

  // 撤销
  const undo = () => {
    if (historyIndex > 0) {
      const newIndex = historyIndex - 1;
      const previousSelections = history[newIndex];
      setAppState(prev => ({
        ...prev,
        selections: previousSelections,
        historyIndex: newIndex
      }));
    }
  };

  // 重做
  const redo = () => {
    if (historyIndex < history.length - 1) {
      const newIndex = historyIndex + 1;
      const nextSelections = history[newIndex];
      setAppState(prev => ({
        ...prev,
        selections: nextSelections,
        historyIndex: newIndex
      }));
    }
  };

  // 重置
  const resetSelections = () => {
    setAppState({
      selections: [],
      history: [[]],
      historyIndex: 0
    });
  };

  // 启用撤销快捷键
  useUndoShortcuts(undo, redo, imageData !== null);

  // 处理图片上传
  const handleImageUpload = (data) => {
    setImageData(data);
    resetSelections(); // 重置选区
  };

  // 移除图片
  const handleRemoveImage = () => {
    console.log('handleRemoveImage called'); // 调试信息
    setImageData(null);
    resetSelections();
    console.log('Image removed and selections reset'); // 调试信息
  };

  // 处理选区变化
  const handleSelectionChange = (newSelections) => {
    // 只有当选区真的发生变化时才添加到历史
    if (JSON.stringify(newSelections) !== JSON.stringify(selections)) {
      addToHistory(newSelections);
    }
  };

  // 撤销操作
  const handleUndo = () => {
    undo();
  };

  // 重做操作
  const handleRedo = () => {
    redo();
  };

  // 执行实际导出下载
  const runExport = async (options, { watermark = false, justUnlocked = false } = {}) => {
    if (!imageData || selections.length === 0) {
      showToast('请先选择需要打码的区域', 'error');
      return;
    }

    setIsExporting(true);
    try {
      const result = await exportAndDownloadImage(
        imageData,
        selections,
        {
          currentEffect,
          mosaicSize,
          blurRadius
        },
        {
          ...options,
          watermark,
          watermarkText: exportGateConfig.watermarkText
        }
      );

      if (result.success) {
        setExportModalOpen(false);
        setPendingExportOptions(null);
        if (justUnlocked) {
          showToast('已永久解锁无水印原图，图片开始下载！', 'success');
        } else if (watermark) {
          showToast(`导出成功（含角标水印）：${result.filename}`, 'success');
        } else {
          showToast(`高清无水印导出成功：${result.filename}`, 'success');
        }
      } else {
        showToast(`导出失败：${result.error}`, 'error');
      }
    } catch (error) {
      console.error('导出出错:', error);
      showToast('导出失败，请重试', 'error');
    } finally {
      setIsExporting(false);
    }
  };

  // 点击导出按钮：已解锁或关闭引导时直接下载高清无水印，否则弹出双轨导出弹窗
  const handleExport = async (options) => {
    if (!imageData || selections.length === 0) {
      showToast('请先选择需要打码的区域', 'error');
      return;
    }

    if (exportGateConfig.mode === 'off' || isExportUnlocked()) {
      await runExport(options, { watermark: false });
      return;
    }

    setPendingExportOptions(options);
    setExportModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* 头部 */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <svg
                  className="w-5 h-5 text-white"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                  />
                </svg>
              </div>
              <h1 className="text-xl font-bold text-gray-900">{t('appTitle')}</h1>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-sm text-gray-500">{t('onlineSubtitle')}</div>
            </div>
          </div>
        </div>
      </header>

      {/* 主要内容区域 */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-8">
          {!imageData ? (
            // 上传区域
            <div className="flex flex-col items-center justify-center py-12">
              <div className="text-center mb-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-2">{t('startProcessing')}</h2>
                <p className="text-gray-600 max-w-md">
                  {t('uploadHint')}
                </p>
              </div>

              <ImageUploader onImageUpload={handleImageUpload} />

              {/* 静态 SEO 场景说明与常见问题（仅首页展示，不影响编辑区） */}
              <SeoContent />
            </div>
          ) : (
            // 图片编辑区域
            <div className="space-y-6">
              {/* 顶部信息栏 */}
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <h2 className="text-lg font-semibold text-gray-900">{t('editing')}</h2>
                    {imageData && (
                      <div className="text-sm text-gray-600">
                        {imageData.name} • {imageData.width} × {imageData.height} px
                      </div>
                    )}
                  </div>
                  <button onClick={handleRemoveImage} className="btn-secondary text-sm">{t('changeImage')}</button>
                </div>
              </div>

              {/* 主要编辑区域 */}
              <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
                {/* 左侧：画布编辑区 */}
                <div className="xl:col-span-3">
                  <MosaicCanvas
                    imageData={imageData}
                    onSelectionChange={handleSelectionChange}
                    currentEffect={currentEffect}
                    mosaicSize={mosaicSize}
                    blurRadius={blurRadius}
                    selections={selections}
                  />
                </div>

                {/* 右侧：工具栏 */}
                <div className="xl:col-span-1 space-y-6">
                  <Toolbar
                    currentEffect={currentEffect}
                    onEffectChange={setCurrentEffect}
                    mosaicSize={mosaicSize}
                    onMosaicSizeChange={setMosaicSize}
                    blurRadius={blurRadius}
                    onBlurRadiusChange={setBlurRadius}
                    onUndo={handleUndo}
                    onRedo={handleRedo}
                    canUndo={canUndo}
                    canRedo={canRedo}
                    onExport={handleExport}
                    hasSelections={selections.length > 0}
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* 底部联系信息 */}
      <footer className="bg-white border-t border-gray-200 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="text-center text-sm text-gray-500">
            <p>© 2025-2026 噪点noisepoint · 图片打码工具. 所有图片处理均在浏览器本地完成，绝不上传服务器，保护您的隐私。</p>
          </div>
        </div>
      </footer>

      {/* 导出引导与公众号口令解锁弹窗 */}
      <ExportModal
        isOpen={exportModalOpen}
        onClose={() => {
          if (!isExporting) {
            setExportModalOpen(false);
            setPendingExportOptions(null);
          }
        }}
        onExportClean={({ justUnlocked }) =>
          runExport(pendingExportOptions || { format: 'png', quality: 0.9 }, {
            watermark: false,
            justUnlocked,
          })
        }
        onExportWatermarked={() =>
          runExport(pendingExportOptions || { format: 'png', quality: 0.9 }, {
            watermark: true,
            justUnlocked: false,
          })
        }
        isExporting={isExporting}
      />

      {/* 非阻塞提示条 */}
      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-lg shadow-lg text-sm font-medium border bg-white text-gray-800 border-gray-200 flex items-center gap-2 max-w-[90vw]">
          <span
            className={`w-2 h-2 rounded-full flex-shrink-0 ${
              toast.type === 'error' ? 'bg-red-500' : 'bg-green-500'
            }`}
          />
          <span className="truncate">{toast.message}</span>
        </div>
      )}
    </div>
  );
}

function App() {
  return (
    <I18nProvider>
      <AppInner />
    </I18nProvider>
  );
}

export default App;
