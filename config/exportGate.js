// 导出引导与公众号解锁配置文件
// 如需调整模式、关键词、密码或水印文案，只需修改这里即可
export const exportGateConfig = {
  // 导出拦截模式：
  // 'watermark' - 双轨模式（默认）：免费直接下带极小角标水印，关注输一次密码永久高清无水印
  // 'soft'      - 礼貌软锁：不加水印，弹窗主推关注解锁，底部等待几秒后可直接下载
  // 'hard'      - 纯硬锁：必须关注输入密码才能下载（一次输入永久免拦）
  // 'off'       - 关闭弹窗：所有用户直接导出高清无水印原图
  mode: 'watermark',

  // 公众号信息
  wechatName: '噪点noisepoint',
  keyword: '打码',
  qrCodeUrl: '/qr-default.png',

  // 有效解锁密码列表（支持填多个方便日后平滑更换，不区分大小写，自动忽略前后空格）
  passwords: ['6688'],

  // 免费直接下载时的极小角标水印文字
  watermarkText: 'mosaic.noisepoint.cn',

  // 仅在 mode === 'soft' 时生效的跳过等待秒数
  softSkipSeconds: 3,

  // 持久化存储键名（固定不变，确保老用户一次解锁后永久有效）
  storageKey: 'noisepoint_mosaic_unlocked_v1',
  cookieName: 'np_mosaic_unlocked',
};

const TEN_YEARS_SECONDS = 60 * 60 * 24 * 365 * 10;

const readUnlockCookie = () => {
  if (typeof document === 'undefined') return false;
  try {
    const prefix = `${exportGateConfig.cookieName}=`;
    return document.cookie
      .split(';')
      .some((part) => part.trim().startsWith(`${prefix}1`));
  } catch {
    return false;
  }
};

const writeUnlockCookie = () => {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  try {
    const host = window.location.hostname || '';
    const isNoisepoint = host === 'noisepoint.cn' || host.endsWith('.noisepoint.cn');
    const domainPart = isNoisepoint ? '; domain=.noisepoint.cn' : '';
    const securePart = window.location.protocol === 'https:' ? '; Secure' : '';
    document.cookie = `${exportGateConfig.cookieName}=1; max-age=${TEN_YEARS_SECONDS}; path=/${domainPart}; SameSite=Lax${securePart}`;
  } catch {
    // 忽略受限环境下的 Cookie 写入失败
  }
};

/**
 * 检查当前浏览器是否已完成永久解锁
 */
export const isExportUnlocked = () => {
  if (typeof window === 'undefined') return false;

  try {
    const stored = window.localStorage.getItem(exportGateConfig.storageKey);
    if (stored) {
      if (stored === '1' || stored === 'true') {
        writeUnlockCookie();
        return true;
      }
      const parsed = JSON.parse(stored);
      if (parsed && parsed.unlocked === true) {
        writeUnlockCookie();
        return true;
      }
    }
  } catch {
    // localStorage 不可用时继续回退检查 Cookie
  }

  if (readUnlockCookie()) {
    try {
      window.localStorage.setItem(
        exportGateConfig.storageKey,
        JSON.stringify({ unlocked: true, syncedAt: Date.now() })
      );
    } catch {
      // 忽略写入失败
    }
    return true;
  }

  return false;
};

/**
 * 标记当前浏览器为永久已解锁状态
 */
export const markExportUnlocked = () => {
  if (typeof window === 'undefined') return;

  try {
    window.localStorage.setItem(
      exportGateConfig.storageKey,
      JSON.stringify({ unlocked: true, unlockedAt: Date.now() })
    );
  } catch {
    // 忽略隐私模式下 localStorage 异常
  }
  writeUnlockCookie();
};

/**
 * 校验用户输入的解锁口令
 */
export const verifyUnlockPassword = (rawInput) => {
  const normalized = String(rawInput || '').trim().toLowerCase();
  if (!normalized) return false;
  return exportGateConfig.passwords.some(
    (pwd) => String(pwd).trim().toLowerCase() === normalized
  );
};
