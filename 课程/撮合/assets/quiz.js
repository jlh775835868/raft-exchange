/* ==========================================================================
   撮合课程 · 测验组件（可复用）
   --------------------------------------------------------------------------
   设计目标：给用户即时、自动的反馈闭环——点选即判分，不依赖外部服务，
   不发网络请求，可直接 file:// 打开。

   用法（注意：不能用 type="module"，file:// 下会被 CORS 拦）：

     <script src="../assets/quiz.js"></script>

     <div class="quiz-set">
       <h3>自测</h3>

       <div class="quiz" data-answer="C">
         <p class="quiz-q">题干……</p>
         <ul class="quiz-options">
           <li data-opt="A" data-why="错的原因……"><span class="opt-mark">A</span><span>选项文字</span></li>
           <li data-opt="B" data-why="错的原因……"><span class="opt-mark">B</span><span>选项文字</span></li>
           <li data-opt="C" data-why="对的原因……"><span class="opt-mark">C</span><span>选项文字</span></li>
           <li data-opt="D" data-why="错的原因……"><span class="opt-mark">D</span><span>选项文字</span></li>
         </ul>
         <div class="quiz-feedback"><span class="verdict"></span><span class="why"></span></div>
       </div>

       <div class="quiz-progress"></div>
     </div>

   出题规范（写在 SKILL.md 里，这里再记一遍，防止手滑）：
   - 四个选项字数、字数尽量一致；
   - 正确项在不同题的 A/B/C/D 之间轮换；
   - 不给任何格式/顺序暗示。
   ========================================================================== */

(function () {
  'use strict';

  var VERDICT_OK = '答对了';
  var VERDICT_BAD = '再想想';

  function initQuizSet(set) {
    var quizzes = Array.prototype.slice.call(set.querySelectorAll('.quiz'));
    var progressEl = set.querySelector('.quiz-progress');
    var state = { answered: 0, correct: 0, total: quizzes.length };

    function renderProgress() {
      if (!progressEl) return;
      if (state.answered === 0) {
        progressEl.innerHTML =
          '<span>' + state.total + ' 题</span><span class="score">尚未作答</span>';
        return;
      }
      if (state.answered < state.total) {
        progressEl.innerHTML =
          '<span>已答 ' + state.answered + ' / ' + state.total + '</span>' +
          '<span class="score">' + state.correct + ' 题正确</span>';
        return;
      }
      var pct = Math.round((state.correct / state.total) * 100);
      var tail = pct === 100 ? '　全部正确，可以进下一课了。'
        : pct >= 66 ? '　基本到位，建议回头扫一眼答错的那题再前进。'
          : '　先别往下走——把这一课重读一遍，代价比后面卡住小得多。';
      progressEl.innerHTML =
        '<span>完成 ' + state.total + ' 题</span>' +
        '<span class="score">' + state.correct + '/' + state.total +
        '（' + pct + '%）' + tail + '</span>';
    }

    function answer(quiz, chosenLi) {
      if (quiz.classList.contains('answered')) return;

      var key = quiz.getAttribute('data-answer');
      var options = Array.prototype.slice.call(quiz.querySelectorAll('.quiz-options > li'));
      var correctLi = null;

      options.forEach(function (li) {
        li.classList.add('is-locked');
        li.setAttribute('tabindex', '-1');
        if (li.getAttribute('data-opt') === key) correctLi = li;
      });

      if (chosenLi.getAttribute('data-opt') === key) {
        chosenLi.classList.add('is-correct');
        state.correct += 1;
      } else {
        chosenLi.classList.add('is-wrong');
        if (correctLi) correctLi.classList.add('is-correct');
      }

      var fb = quiz.querySelector('.quiz-feedback');
      if (fb) {
        var verdict = fb.querySelector('.verdict');
        var why = fb.querySelector('.why');
        var isRight = chosenLi.getAttribute('data-opt') === key;
        var reason = isRight
          ? (correctLi && correctLi.getAttribute('data-why')) || ''
          : (chosenLi.getAttribute('data-why') || '') ||
            (correctLi && correctLi.getAttribute('data-why')) || '';
        if (verdict) verdict.textContent = isRight ? VERDICT_OK : VERDICT_BAD;
        if (why) why.textContent = reason;
        fb.classList.add(isRight ? 'is-correct' : 'is-wrong');
      }

      quiz.classList.add('answered');
      state.answered += 1;
      renderProgress();
    }

    quizzes.forEach(function (quiz) {
      var options = Array.prototype.slice.call(quiz.querySelectorAll('.quiz-options > li'));

      options.forEach(function (li, index) {
        li.setAttribute('role', 'radio');
        li.setAttribute('aria-checked', 'false');
        li.setAttribute('tabindex', '0');

        li.addEventListener('click', function () { answer(quiz, li); });

        li.addEventListener('keydown', function (ev) {
          if (ev.key === 'Enter' || ev.key === ' ' || ev.key === 'Spacebar') {
            ev.preventDefault();
            answer(quiz, li);
            return;
          }
          // 上下键在选项间移动，保证纯键盘可用
          var delta = ev.key === 'ArrowDown' ? 1 : ev.key === 'ArrowUp' ? -1 : 0;
          if (delta) {
            ev.preventDefault();
            var next = options[(index + delta + options.length) % options.length];
            if (next) next.focus();
          }
        });
      });
    });

    renderProgress();

    // 可选重置按钮：<button data-quiz-reset>重做</button>
    var resetBtn = set.querySelector('[data-quiz-reset]');
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        state.answered = 0;
        state.correct = 0;
        quizzes.forEach(function (quiz) {
          quiz.classList.remove('answered');
          var fb = quiz.querySelector('.quiz-feedback');
          if (fb) {
            fb.classList.remove('is-correct', 'is-wrong');
            var v = fb.querySelector('.verdict');
            var w = fb.querySelector('.why');
            if (v) v.textContent = '';
            if (w) w.textContent = '';
          }
          Array.prototype.slice
            .call(quiz.querySelectorAll('.quiz-options > li'))
            .forEach(function (li) {
              li.classList.remove('is-correct', 'is-wrong', 'is-locked');
              li.setAttribute('aria-checked', 'false');
              li.setAttribute('tabindex', '0');
            });
        });
        renderProgress();
      });
    }
  }

  function init() {
    Array.prototype.slice
      .call(document.querySelectorAll('.quiz-set'))
      .forEach(initQuizSet);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
