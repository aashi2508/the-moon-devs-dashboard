/**
 * Dashboard Overview Specific Scripts – The Moon Devs
 */

(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', () => {
    // Remember last selected chart range in localStorage
    const savedRange = localStorage.getItem('moondeves_chart_range') || '30d';
    const rangeButtons = document.querySelectorAll('[data-chart-range]');

    if (!rangeButtons.length) return;

    rangeButtons.forEach((btn) => {
      const range = btn.getAttribute('data-chart-range');
      if (range === savedRange) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }

      btn.addEventListener('click', () => {
        rangeButtons.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        localStorage.setItem('moondeves_chart_range', range);

        if (typeof window.updateDashboardChart === 'function') {
          window.updateDashboardChart(range);
        }
      });
    });

    if (typeof window.updateDashboardChart === 'function') {
      window.updateDashboardChart(savedRange);
    }
  });
})();
