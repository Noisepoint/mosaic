import React, { useState, useEffect } from 'react';
import {
  exportGateConfig,
  verifyUnlockPassword,
  markExportUnlocked,
} from '../../config/exportGate';

const ExportModal = ({
  isOpen,
  onClose,
  onExportClean,
  onExportWatermarked,
  isExporting,
}) => {
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [copied, setCopied] = useState(false);
  const [countdown, setCountdown] = useState(exportGateConfig.softSkipSeconds);

  const mode = exportGateConfig.mode;

  // 打开弹窗时重置输入与倒计时
  useEffect(() => {
    if (!isOpen) return;
    setPassword('');
    setErrorMsg('');
    setCopied(false);
    setCountdown(exportGateConfig.softSkipSeconds);
  }, [isOpen]);

  // 仅在 soft 模式下启动轻量倒计时
  useEffect(() => {
    if (!isOpen || mode !== 'soft' || countdown <= 0) return;
    const timer = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [isOpen, mode, countdown]);

  // 支持 ESC 关闭弹窗
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !isExporting) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isExporting, onClose]);

  if (!isOpen) return null;

  const handleCopyWechat = async () => {
    const text = exportGateConfig.wechatName;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const input = document.createElement('textarea');
        input.value = text;
        input.setAttribute('readonly', '');
        input.style.position = 'fixed';
        input.style.opacity = '0';
        document.body.appendChild(input);
        input.select();
        document.execCommand('copy');
        document.body.removeChild(input);
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleUnlockSubmit = async (e) => {
    e.preventDefault();
    if (isExporting) return;

    if (!password.trim()) {
      setErrorMsg(`请先输入公众号回复「${exportGateConfig.keyword}」获取的解锁口令`);
      return;
    }

    if (!verifyUnlockPassword(password)) {
      setErrorMsg(
        `口令不正确，请在公众号「${exportGateConfig.wechatName}」回复「${exportGateConfig.keyword}」获取`
      );
      return;
    }

    setErrorMsg('');
    markExportUnlocked();
    await onExportClean({ justUnlocked: true });
  };

  const handleDirectDownload = async () => {
    if (isExporting) return;
    if (mode === 'watermark') {
      await onExportWatermarked();
    } else if (mode === 'soft' && countdown <= 0) {
      await onExportClean({ justUnlocked: false });
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-[1px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="export-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isExporting) onClose();
      }}
    >
      <div className="bg-white rounded-xl shadow-xl border border-gray-200 w-full max-w-md overflow-hidden">
        {/* 头部 */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <div>
            <h3 id="export-modal-title" className="text-base font-semibold text-gray-900">
              导出高清无水印原图
            </h3>
            <p className="text-xs text-gray-500 mt-0.5">
              免费工具维护不易，解锁一次后本浏览器永久免提示
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isExporting}
            aria-label="关闭弹窗"
            className="text-gray-400 hover:text-gray-600 p-1 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* 主体：公众号扫码与口令解锁 */}
        <div className="p-5 space-y-4">
          <div className="bg-blue-50/70 border border-blue-100 rounded-xl p-4">
            <div className="flex flex-col sm:flex-row items-center gap-4">
              {/* 二维码 */}
              <div className="flex-shrink-0 bg-white p-2 rounded-lg border border-gray-200 shadow-sm">
                <img
                  src={exportGateConfig.qrCodeUrl}
                  alt={`公众号 ${exportGateConfig.wechatName} 二维码`}
                  className="w-32 h-32 object-contain"
                />
              </div>

              {/* 引导步骤 */}
              <div className="flex-1 text-center sm:text-left space-y-2.5">
                <span className="inline-block text-xs font-medium text-blue-700 bg-blue-100 px-2.5 py-0.5 rounded-full">
                  免费 · 一次解锁永久无水印
                </span>

                <ol className="text-sm text-gray-700 space-y-1.5 text-left">
                  <li className="flex items-start gap-1.5">
                    <span className="font-semibold text-blue-600">1.</span>
                    <span>
                      微信扫码关注公众号{' '}
                      <strong className="text-gray-900">{exportGateConfig.wechatName}</strong>
                      <span className="block text-xs text-gray-500 mt-0.5">
                        分享实用 AI 教程与 AI 工具
                      </span>
                    </span>
                  </li>
                  <li className="flex items-start gap-1.5">
                    <span className="font-semibold text-blue-600">2.</span>
                    <span>
                      回复关键词{' '}
                      <code className="px-1.5 py-0.5 bg-white border border-blue-200 rounded text-blue-700 font-semibold">
                        {exportGateConfig.keyword}
                      </code>{' '}
                      获取口令
                    </span>
                  </li>
                </ol>

                {/* 手机端便捷复制公众号名 */}
                <button
                  type="button"
                  onClick={handleCopyWechat}
                  className="inline-flex items-center gap-1.5 text-xs text-blue-700 hover:text-blue-800 bg-white hover:bg-blue-50 border border-blue-200 rounded-md px-2.5 py-1 transition-colors"
                >
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
                    />
                  </svg>
                  <span>{copied ? '已复制公众号名，去微信搜索即可' : `手机端点此复制「${exportGateConfig.wechatName}」`}</span>
                </button>
              </div>
            </div>
          </div>

          {/* 口令输入表单 */}
          <form onSubmit={handleUnlockSubmit} className="space-y-3">
            <div>
              <label htmlFor="unlock-password-input" className="block text-xs font-medium text-gray-600 mb-1.5">
                输入解锁口令
              </label>
              <div className="flex gap-2">
                <input
                  id="unlock-password-input"
                  type="text"
                  inputMode="text"
                  autoComplete="off"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errorMsg) setErrorMsg('');
                  }}
                  placeholder={`回复「${exportGateConfig.keyword}」后获取的口令`}
                  className="flex-1 px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <button
                  type="submit"
                  disabled={isExporting}
                  className="btn-primary text-sm whitespace-nowrap disabled:opacity-50"
                >
                  {isExporting ? '导出中...' : '解锁并导出'}
                </button>
              </div>
              {errorMsg && (
                <p className="text-xs text-red-600 mt-1.5">{errorMsg}</p>
              )}
            </div>
          </form>

          {/* 次要直下通道（双轨水印模式 / 礼貌软锁模式） */}
          {mode === 'watermark' && (
            <div className="pt-2 border-t border-gray-100 text-center">
              <button
                type="button"
                onClick={handleDirectDownload}
                disabled={isExporting}
                className="text-xs text-gray-500 hover:text-gray-700 underline underline-offset-2 transition-colors disabled:opacity-50"
              >
                暂不关注，直接下载（右下角含极小角标水印）
              </button>
            </div>
          )}

          {mode === 'soft' && (
            <div className="pt-2 border-t border-gray-100 text-center">
              <button
                type="button"
                onClick={handleDirectDownload}
                disabled={isExporting || countdown > 0}
                className="text-xs text-gray-500 hover:text-gray-700 underline underline-offset-2 transition-colors disabled:no-underline disabled:text-gray-400 disabled:cursor-not-allowed"
              >
                {countdown > 0
                  ? `暂不关注，直接下载（${countdown}s）`
                  : '暂不关注，继续直接下载'}
              </button>
            </div>
          )}

          <p className="text-[11px] text-center text-gray-400">
            所有图片均在您的浏览器本地处理，绝不上传至任何服务器
          </p>
        </div>
      </div>
    </div>
  );
};

export default ExportModal;
