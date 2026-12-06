import React from 'react';

const USE_CASES = [
  {
    title: '微信与聊天记录截图打码',
    desc: '快速遮挡微信、QQ、钉钉聊天截图中的头像、昵称、微信号与敏感对话内容，发朋友圈或分享更放心。',
  },
  {
    title: '身份证、票据与证件隐私遮挡',
    desc: '对身份证号、手机号、银行卡号、快递单、发票及合同关键字段进行精准矩形马赛克处理。',
  },
  {
    title: '照片人脸与车牌模糊处理',
    desc: '支持像素马赛克与高斯模糊两种效果，自由调节颗粒粗细与模糊强度，适合街拍路人、车牌号打码。',
  },
  {
    title: '纯浏览器本地处理，绝不上传',
    desc: '全程基于浏览器本地 Canvas 完成图像打码，图片不会上传到任何服务器，从源头保护隐私数据安全。',
  },
];

const STEPS = [
  {
    step: '01',
    title: '上传或拖拽图片',
    desc: '支持 JPG、PNG、WebP 格式，电脑端拖拽即可打开，手机端可直接从相册选取。',
  },
  {
    step: '02',
    title: '框选或涂抹打码区域',
    desc: '支持矩形选区与画笔自由涂抹，实时切换像素马赛克或高斯模糊，支持撤销、恢复与双击删除选区。',
  },
  {
    step: '03',
    title: '一键导出高清图片',
    desc: '可按原图分辨率导出 PNG 无损图或自定义压缩质量的 JPG 图片，即刻保存使用。',
  },
];

const FAQS = [
  {
    q: '在线图片打码会把我的照片上传到服务器吗？',
    a: '不会。本图片打码工具 100% 在您的浏览器本地完成计算与导出，原图和打码后的图片都不会经过或存储在任何服务器，适合处理身份证、聊天截图等敏感隐私图片。',
  },
  {
    q: '支持哪些图片格式？手机浏览器可以直接打码吗？',
    a: '支持常见 JPG、PNG、WebP 图片（单张最大 10MB）。同时适配电脑桌面端与手机触屏操作，无需下载安装 App，打开网页即可给照片加马赛克或模糊。',
  },
  {
    q: '马赛克打歪了或者范围选错了怎么办？',
    a: '点击工具栏「撤销 / 恢复」（桌面端可用快捷键 Ctrl+Z / Ctrl+Y），或直接双击任意已绘制的马赛克选区即可单独删除，也可以一键清空重新标注。',
  },
  {
    q: '关注公众号解锁无水印原图后，以后每次都要输口令吗？',
    a: '不需要。在公众号「噪点noisepoint」回复「打码」获取口令并输入一次后，本浏览器会自动永久记住解锁状态，以后再来随时直接导出高清无水印原图。',
  },
];

const SeoContent = () => {
  return (
    <section
      aria-label="图片打码工具介绍与常见问题"
      className="w-full max-w-5xl mx-auto mt-16 space-y-12 text-left"
    >
      {/* 适用场景 */}
      <div>
        <h2 className="text-xl font-bold text-gray-900 text-center mb-6">
          为什么选择这款免费在线图片打码工具？
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {USE_CASES.map((item) => (
            <article
              key={item.title}
              className="bg-white/90 rounded-lg border border-gray-200 p-5 shadow-sm"
            >
              <h3 className="text-base font-semibold text-gray-900 mb-1.5">
                {item.title}
              </h3>
              <p className="text-sm text-gray-600 leading-relaxed">
                {item.desc}
              </p>
            </article>
          ))}
        </div>
      </div>

      {/* 三步操作 */}
      <div className="bg-white/90 rounded-xl border border-gray-200 p-6 shadow-sm">
        <h2 className="text-lg font-bold text-gray-900 text-center mb-6">
          三步完成图片马赛克与模糊处理
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {STEPS.map((item) => (
            <div key={item.step} className="space-y-1.5">
              <div className="text-xs font-bold text-blue-600 tracking-wider">
                STEP {item.step}
              </div>
              <h3 className="text-base font-semibold text-gray-900">
                {item.title}
              </h3>
              <p className="text-sm text-gray-600 leading-relaxed">
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* 常见问题 FAQ */}
      <div>
        <h2 className="text-lg font-bold text-gray-900 text-center mb-5">
          常见问题（FAQ）
        </h2>
        <dl className="space-y-3">
          {FAQS.map((item) => (
            <div
              key={item.q}
              className="bg-white/90 rounded-lg border border-gray-200 p-4 shadow-sm"
            >
              <dt className="text-sm font-semibold text-gray-900 mb-1">
                {item.q}
              </dt>
              <dd className="text-sm text-gray-600 leading-relaxed">
                {item.a}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
};

export default SeoContent;
