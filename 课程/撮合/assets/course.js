/* ==========================================================================
   撮合课程 · 全站通用组件
   --------------------------------------------------------------------------
   1. 明暗主题切换（记忆在 localStorage 的 course-theme）
   2. 统一的主题解析（与各页 <head> 里的内联脚本配合，避免首屏闪白）

   为什么放在外部文件而不是每页内联：
     12 个页面需要完全一致的行为，内联就是复制粘贴 12 份，改一次要改 12 处。

   用法：<script src="../assets/course.js"></script>（放在 </body> 前）
   ========================================================================== */

(function () {
  'use strict';

  var KEY = 'course-theme';

  function currentTheme() {
    return document.documentElement.getAttribute('data-theme') === 'dark'
      ? 'dark' : 'light';
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    try { localStorage.setItem(KEY, theme); } catch (_) {}
    var btn = document.querySelector('.theme-toggle');
    if (btn) {
      btn.textContent = theme === 'dark' ? '明' : '暗';
      btn.setAttribute('aria-label',
        theme === 'dark' ? '切换到浅色模式' : '切换到深色模式');
      btn.setAttribute('title',
        theme === 'dark' ? '切换到浅色模式' : '切换到深色模式');
    }
  }

  function buildToggle() {
    var btn = document.createElement('button');
    btn.className = 'theme-toggle';
    btn.type = 'button';
    btn.textContent = currentTheme() === 'dark' ? '明' : '暗';
    btn.addEventListener('click', function () {
      applyTheme(currentTheme() === 'dark' ? 'light' : 'dark');
    });
    document.body.appendChild(btn);
    // 初始化一次，把 label 补齐
    applyTheme(currentTheme());
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', buildToggle);
  } else {
    buildToggle();
  }
})();
