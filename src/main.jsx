import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import './index.css';
import App from './App.jsx';

const rootEl = document.getElementById('root');
const app = (
  <StrictMode>
    <App />
  </StrictMode>
);

// 构建期静态预渲染后有真实元素子节点时走 hydrateRoot，开发模式下直接 createRoot
const hasPrerenderedContent = Array.from(rootEl.childNodes).some(
  (node) => node.nodeType === Node.ELEMENT_NODE
);

if (hasPrerenderedContent) {
  hydrateRoot(rootEl, app);
} else {
  createRoot(rootEl).render(app);
}
