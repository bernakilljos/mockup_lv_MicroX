/**
 * MicroRisk-X Common Shell
 * 공통 TopBar, LeftSidebar, 모달, 라우팅
 */

window.MRX = window.MRX || {};

(function(MRX) {
  'use strict';

  // ============================================================
  // 1. Role Management
  // ============================================================
  MRX.role = {
    get: function() {
      return localStorage.getItem('mrx_role') || 'user';
    },
    set: function(role) {
      localStorage.setItem('mrx_role', role);
    }
  };

  // ============================================================
  // 2. TopBar & Sidebar Shell
  // ============================================================
  MRX.shell = {
    renderTopBar: function(role) {
      const header = document.querySelector('.rms-header');
      if (!header) return;

      const roleText = role === 'admin' ? '관리자' : '사용자';
      const roleSpan = header.querySelector('.logo .sub');
      if (roleSpan) {
        roleSpan.textContent = roleText;
      }
    },

    renderSidebar: function(currentLv, role) {
      const tabs = document.querySelectorAll('.risk-tab');
      tabs.forEach(tab => {
        const href = tab.getAttribute('href');
        if (href) {
          // user/admin 역할에 따라 URL 업데이트
          const basePath = href.split('/').slice(0, -1).join('/');
          tab.href = basePath + '/' + role + '.html';
        }
      });
    }
  };

  // ============================================================
  // 3. Modal Management
  // ============================================================
  MRX.modal = {
    open: function(config) {
      const { type, title, content } = config;
      const overlay = document.querySelector('.modal-overlay');
      const modalBox = document.querySelector('.modal-box');

      if (!overlay || !modalBox) return;

      const h3 = modalBox.querySelector('h3');
      if (h3) h3.textContent = title;

      const contentArea = modalBox.querySelector('.modal-content') || document.createElement('div');
      contentArea.className = 'modal-content';
      contentArea.innerHTML = content;

      if (!modalBox.querySelector('.modal-content')) {
        const closeBtn = modalBox.querySelector('.m-close');
        if (closeBtn) {
          closeBtn.parentNode.insertBefore(contentArea, closeBtn);
        }
      }

      overlay.classList.add('open');
    },

    close: function() {
      const overlay = document.querySelector('.modal-overlay');
      if (overlay) {
        overlay.classList.remove('open');
      }
    }
  };

  // ============================================================
  // 4. Glossary (용어 설명)
  // ============================================================
  MRX.glossary = {
    terms: [],

    init: function(glossaryData) {
      if (glossaryData && glossaryData.glossary) {
        this.terms = glossaryData.glossary;
      }
    },

    lookup: function(term) {
      const found = this.terms.find(t => t.term === term);
      if (found) {
        MRX.modal.open({
          type: 'glossary',
          title: '📚 ' + found.term,
          content: '<p style="color: #c8d8ef; line-height: 1.6;">' + found.definition + '</p>'
        });
      }
    },

    openGuide: function() {
      const overlay = document.getElementById('glossaryModal');
      if (!overlay) return;

      const content = document.getElementById('glossaryContent');
      if (!content) return;

      // 처음 10개 용어만 표시
      const limited = this.terms.slice(0, 10);
      let html = '';
      limited.forEach(term => {
        html += `
          <div style="padding: 10px; border-bottom: 1px solid rgba(139, 183, 231, 0.18); cursor: pointer; transition: background 0.2s ease;"
               onmouseover="this.style.background='rgba(124, 229, 255, 0.08)'"
               onmouseout="this.style.background='transparent'"
               onclick="MRX.glossary.lookup('${term.term.replace(/'/g, "\\'")}')">
            <div style="font-weight: 700; color: #7ce5ff; font-size: 0.9rem;">${term.term}</div>
            <div style="font-size: 0.82rem; color: #b9cee8; margin-top: 4px;">${term.definition.substring(0, 100)}...</div>
          </div>
        `;
      });

      content.innerHTML = html;
      overlay.classList.add('open');
    }
  };

  // ============================================================
  // 5. Search
  // ============================================================
  MRX.search = {
    activate: function() {
      // 글로벌 검색 (향후 구현)
      console.log('Search activated');
    }
  };

  // ============================================================
  // 6. Notification
  // ============================================================
  MRX.notif = {
    openDrawer: function() {
      // 알림 drawer (향후 구현)
      console.log('Notification drawer opened');
    }
  };

  // ============================================================
  // 7. Router
  // ============================================================
  MRX.router = {
    navigate: function(path, role) {
      window.location.href = path;
    }
  };

  // ============================================================
  // 8. Init
  // ============================================================
  MRX.init = function(glossaryData) {
    const role = MRX.role.get();

    // 로그인 페이지는 init 안 함
    if (window.location.pathname.includes('login.html')) {
      return;
    }

    // Shell 렌더
    MRX.shell.renderTopBar(role);
    MRX.shell.renderSidebar('lv1', role);

    // Glossary 초기화
    MRX.glossary.init(glossaryData);

    // 모달 닫기 클릭
    document.body.addEventListener('click', function(e) {
      if (e.target && e.target.classList && e.target.classList.contains('modal-overlay')) {
        MRX.modal.close();
      }
    });

    // Shortcut: / 키로 검색
    document.body.addEventListener('keydown', function(e) {
      if (e.key === '/' && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        MRX.search.activate();
      }
    });
  };
})(window.MRX);

// ============================================================
// Auto-Init on DOM Ready
// ============================================================
document.addEventListener('DOMContentLoaded', function() {
  // app.js 의 자기 위치 기준 동적 base (../assets/app.js · assets/app.js 양쪽 호환)
  var appScript = document.currentScript || document.querySelector('script[src*="/app.js"]');
  var base = appScript ? appScript.src.replace(/app\.js.*$/, '') : 'assets/';
  fetch(base + 'data/glossary.json')
    .then(r => r.ok ? r.json() : {})
    .then(data => MRX.init(data || {}))
    .catch(e => MRX.init({}));
});
