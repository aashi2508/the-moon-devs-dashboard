/**
 * Page Interactions – The Moon Devs Artist Dashboard
 * Release filters, Grid/List toggle, notification filtering, share copy, validation.
 */

(function () {
  'use strict';

  function initReleaseFilters() {
    const container = document.getElementById('releasesContainer');
    const searchInput = document.getElementById('releaseSearchInput');
    const statusSelect = document.getElementById('releaseStatusFilter');
    const genreSelect = document.getElementById('releaseGenreFilter');
    const emptyState = document.getElementById('releasesEmptyState');
    const countLabel = document.getElementById('releaseCountLabel');
    const gridBtn = document.getElementById('viewGridBtn');
    const listBtn = document.getElementById('viewListBtn');

    if (!container) return;

    // Grid / List view toggle with localStorage persistence
    const savedView = localStorage.getItem('moondeves_release_view') || 'grid';
    function applyView(mode) {
      if (mode === 'list') {
        container.classList.add('view-list');
        if (listBtn) listBtn.classList.add('active');
        if (gridBtn) gridBtn.classList.remove('active');
      } else {
        container.classList.remove('view-list');
        if (gridBtn) gridBtn.classList.add('active');
        if (listBtn) listBtn.classList.remove('active');
      }
      localStorage.setItem('moondeves_release_view', mode);
    }

    applyView(savedView);
    if (gridBtn) gridBtn.addEventListener('click', () => applyView('grid'));
    if (listBtn) listBtn.addEventListener('click', () => applyView('list'));

    // Filtering
    function filterReleases() {
      const q = (searchInput ? searchInput.value : '').trim().toLowerCase();
      const status = statusSelect ? statusSelect.value : '';
      const genre = genreSelect ? genreSelect.value : '';

      let visibleCount = 0;
      const seenGrid = new Set();

      container.querySelectorAll('[data-release-item]').forEach((item) => {
        const title = item.getAttribute('data-title') || '';
        const itemStatus = item.getAttribute('data-status') || '';
        const itemGenre = item.getAttribute('data-genre') || '';

        const matchQ = !q || title.includes(q) || itemGenre.toLowerCase().includes(q);
        const matchStatus = !status || itemStatus === status;
        const matchGenre = !genre || itemGenre === genre;
        const show = matchQ && matchStatus && matchGenre;

        item.style.display = show ? '' : 'none';
        if (show && item.tagName === 'ARTICLE') {
          seenGrid.add(title);
          visibleCount++;
        }
      });

      if (countLabel) {
        countLabel.textContent = visibleCount === 1 ? '1 release' : `${visibleCount} releases`;
      }

      if (emptyState) {
        emptyState.style.display = visibleCount === 0 ? 'block' : 'none';
      }
    }

    if (searchInput) searchInput.addEventListener('input', filterReleases);
    if (statusSelect) statusSelect.addEventListener('change', filterReleases);
    if (genreSelect) genreSelect.addEventListener('change', filterReleases);

    filterReleases();
  }

  function initNotificationFilters() {
    const buttons = document.querySelectorAll('[data-notif-filter]');
    const items = document.querySelectorAll('[data-notif-item]');
    if (!buttons.length || !items.length) return;

    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const filter = btn.getAttribute('data-notif-filter');
        buttons.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');

        items.forEach((item) => {
          const cat = item.getAttribute('data-category');
          const unread = item.getAttribute('data-unread') === '1';

          let show = true;
          if (filter === 'unread') show = unread;
          else if (filter !== 'all') show = cat === filter;

          item.style.display = show ? '' : 'none';
        });
      });
    });
  }

  function initShareButtons() {
    document.querySelectorAll('[data-copy-share]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const url = btn.getAttribute('data-copy-share') || window.location.href;
        try {
          await navigator.clipboard.writeText(url);
          window.MoonToast('Release share link copied to clipboard.', 'success');
        } catch {
          window.MoonToast('Share URL: ' + url, 'info');
        }
      });
    });
  }

  function initUploadValidation() {
    const form = document.getElementById('uploadTrackForm');
    if (!form) return;

    form.addEventListener('submit', (e) => {
      const titleInput = form.querySelector('#track_title');
      if (titleInput && titleInput.value.trim() === '') {
        e.preventDefault();
        titleInput.focus();
        window.MoonToast('Please enter a track title before saving.', 'error');
      }
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initReleaseFilters();
    initNotificationFilters();
    initShareButtons();
    initUploadValidation();
  });
})();

// Static preview enhancements for Vercel hosting (CSV export & graceful form feedback)
(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', () => {
    // Handle Download Statement CSV in-browser
    document.querySelectorAll('a[href="#export-csv"]').forEach((link) => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const rows = [
          ['Reference ID', 'Date', 'Description', 'Platform', 'Type', 'Amount (USD)', 'Status'],
          ['TX-2026-1209', '2026-12-20', 'December Streaming Royalties', 'Spotify', 'Royalty', '1218.40', 'Completed'],
          ['TX-2026-1205', '2026-12-16', 'December Streaming Royalties', 'Apple Music', 'Royalty', '814.10', 'Completed'],
          ['TX-2026-1201', '2026-12-12', 'Pending Video Content ID Pool', 'YouTube Music', 'Royalty', '428.30', 'Pending'],
          ['TX-2026-1128', '2026-11-30', 'Monthly Bank Payout - HDFC ****4821', 'Bank Transfer', 'Payout', '-2450.00', 'Completed'],
          ['TX-2026-1121', '2026-11-22', 'November Streaming Royalties', 'Spotify', 'Royalty', '1024.60', 'Completed'],
          ['TX-2026-1114', '2026-11-18', 'Amazon Music Royalty Settlement', 'Amazon Music', 'Royalty', '246.80', 'Processing'],
        ];
        const csv = rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'the-moon-devs-earnings-statement.csv';
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
        if (window.MoonToast) window.MoonToast('Earnings statement CSV downloaded.', 'success');
      });
    });

    // Prevent POST 405 errors on static Vercel forms and give friendly feedback
    document.querySelectorAll('form[method="post"]').forEach((form) => {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const modal = form.closest('.modal-backdrop');
        if (modal) {
          modal.classList.remove('open');
          modal.setAttribute('aria-hidden', 'true');
          document.body.style.overflow = '';
        }
        if (window.location.pathname.endsWith('login.html')) {
          window.location.href = 'dashboard.html';
          return;
        }
        if (window.MoonToast) {
          window.MoonToast('Saved in Live Preview mode.', 'success');
        }
      });
    });
  });
})();
