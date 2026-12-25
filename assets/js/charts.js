/**
 * Chart.js Visualizations – The Moon Devs (Blue Ocean Theme)
 */

(function () {
  'use strict';

  const COLORS = {
    primary: '#2878E8',
    primaryFill: 'rgba(40, 120, 232, 0.14)',
    secondary: '#54B8F5',
    soft: '#91B9DF',
    success: '#39B980',
    warning: '#E9AE59',
    text: '#9AAFC8',
    grid: 'rgba(38, 59, 83, 0.65)',
    border: '#263B53',
  };

  if (typeof Chart === 'undefined') {
    return;
  }

  Chart.defaults.font.family = "'Inter', -apple-system, BlinkMacSystemFont, sans-serif";
  Chart.defaults.color = COLORS.text;

  const baseScaleOptions = {
    grid: {
      color: COLORS.grid,
      drawBorder: false,
    },
    ticks: {
      color: COLORS.text,
      font: { size: 11 },
    },
  };

  const tooltipOptions = {
    backgroundColor: '#152942',
    borderColor: '#263B53',
    borderWidth: 1,
    titleColor: '#F5F7FC',
    bodyColor: '#9AAFC8',
    padding: 10,
    cornerRadius: 8,
  };

  const streamDatasets = {
    '7d': {
      labels: ['Dec 19', 'Dec 20', 'Dec 21', 'Dec 22', 'Dec 23', 'Dec 24', 'Dec 25'],
      streams: [8240, 9120, 8650, 9840, 10420, 11180, 10960],
      listeners: [3120, 3410, 3290, 3680, 3920, 4190, 4110],
      avg: '9.8K',
    },
    '30d': {
      labels: ['Nov 26', 'Nov 30', 'Dec 04', 'Dec 08', 'Dec 12', 'Dec 16', 'Dec 20', 'Dec 25'],
      streams: [5800, 6420, 6950, 7610, 8450, 8920, 9840, 11180],
      listeners: [2240, 2490, 2680, 2910, 3190, 3420, 3760, 4210],
      avg: '8.2K',
    },
    '90d': {
      labels: ['Oct W1', 'Oct W3', 'Nov W1', 'Nov W2', 'Nov W4', 'Dec W1', 'Dec W2', 'Dec W4'],
      streams: [41200, 46800, 52400, 58900, 64200, 71500, 79300, 88600],
      listeners: [16400, 18200, 20100, 22400, 24800, 27600, 30400, 33800],
      avg: '7.4K',
    },
  };

  let dashboardChart = null;
  let analyticsTrendChart = null;
  let analyticsDailyChart = null;

  // Screen 01 – Dashboard Streaming Performance Chart
  const dashCanvas = document.getElementById('dashboardStreamChart');
  if (dashCanvas) {
    dashboardChart = new Chart(dashCanvas, {
      type: 'line',
      data: {
        labels: streamDatasets['30d'].labels,
        datasets: [
          {
            label: 'Streams',
            data: streamDatasets['30d'].streams,
            borderColor: COLORS.primary,
            backgroundColor: COLORS.primaryFill,
            borderWidth: 2,
            fill: true,
            tension: 0.35,
            pointRadius: 3,
            pointBackgroundColor: COLORS.secondary,
            pointBorderColor: '#101F35',
            pointBorderWidth: 1.5,
          },
          {
            label: 'Listeners',
            data: streamDatasets['30d'].listeners,
            borderColor: COLORS.secondary,
            backgroundColor: 'transparent',
            borderWidth: 2,
            borderDash: [4, 4],
            tension: 0.35,
            pointRadius: 0,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: {
            position: 'top',
            align: 'end',
            labels: { boxWidth: 10, boxHeight: 10, usePointStyle: true, color: COLORS.text },
          },
          tooltip: tooltipOptions,
        },
        scales: {
          x: { ...baseScaleOptions, grid: { display: false } },
          y: baseScaleOptions,
        },
      },
    });

    window.updateDashboardChart = function (range) {
      const ds = streamDatasets[range] || streamDatasets['30d'];
      dashboardChart.data.labels = ds.labels;
      dashboardChart.data.datasets[0].data = ds.streams;
      dashboardChart.data.datasets[1].data = ds.listeners;
      dashboardChart.update();
    };
  }

  // Screen 03 – Release Detail Chart
  const detailCanvas = document.getElementById('releaseDetailChart');
  if (detailCanvas) {
    const totalStreams = parseInt(detailCanvas.getAttribute('data-streams') || '0', 10);
    const scale = totalStreams > 0 ? totalStreams / 84200 : 0;
    const baseData = [1650, 2140, 2680, 3120, 3490, 3820, 4210, 4560];
    new Chart(detailCanvas, {
      type: 'line',
      data: {
        labels: ['D1', 'D5', 'D9', 'D13', 'D17', 'D21', 'D25', 'D30'],
        datasets: [
          {
            label: 'Daily Streams',
            data: baseData.map((v) => Math.round(v * scale)),
            borderColor: COLORS.secondary,
            backgroundColor: COLORS.primaryFill,
            borderWidth: 2,
            fill: true,
            tension: 0.35,
            pointRadius: 3,
            pointBackgroundColor: COLORS.primary,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false }, tooltip: tooltipOptions },
        scales: {
          x: { ...baseScaleOptions, grid: { display: false } },
          y: baseScaleOptions,
        },
      },
    });
  }

  // Screen 04 – Analytics Trend + Platform + Daily Bar
  const trendCanvas = document.getElementById('analyticsTrendChart');
  if (trendCanvas) {
    analyticsTrendChart = new Chart(trendCanvas, {
      type: 'line',
      data: {
        labels: streamDatasets['30d'].labels,
        datasets: [
          {
            label: 'Total Streams',
            data: streamDatasets['30d'].streams,
            borderColor: COLORS.primary,
            backgroundColor: COLORS.primaryFill,
            borderWidth: 2,
            fill: true,
            tension: 0.35,
          },
          {
            label: 'Unique Listeners',
            data: streamDatasets['30d'].listeners,
            borderColor: COLORS.success,
            borderWidth: 2,
            fill: false,
            tension: 0.35,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: { legend: { position: 'top', align: 'end' }, tooltip: tooltipOptions },
        scales: {
          x: { ...baseScaleOptions, grid: { display: false } },
          y: baseScaleOptions,
        },
      },
    });
  }

  const platCanvas = document.getElementById('analyticsPlatformChart');
  if (platCanvas) {
    new Chart(platCanvas, {
      type: 'doughnut',
      data: {
        labels: ['Spotify', 'Apple Music', 'YouTube Music', 'Amazon Music', 'Others'],
        datasets: [
          {
            data: [46, 24, 18, 8, 4],
            backgroundColor: ['#2878E8', '#54B8F5', '#39B980', '#E9AE59', '#91B9DF'],
            borderColor: '#101F35',
            borderWidth: 2,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '66%',
        plugins: {
          legend: {
            position: 'bottom',
            labels: { boxWidth: 10, padding: 14, color: COLORS.text, font: { size: 11 } },
          },
          tooltip: tooltipOptions,
        },
      },
    });
  }

  const dailyBarCanvas = document.getElementById('analyticsDailyBarChart');
  if (dailyBarCanvas) {
    analyticsDailyChart = new Chart(dailyBarCanvas, {
      type: 'bar',
      data: {
        labels: streamDatasets['30d'].labels,
        datasets: [
          {
            label: 'Streams',
            data: streamDatasets['30d'].streams,
            backgroundColor: COLORS.primary,
            borderRadius: 6,
            maxBarThickness: 32,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false }, tooltip: tooltipOptions },
        scales: {
          x: { ...baseScaleOptions, grid: { display: false } },
          y: baseScaleOptions,
        },
      },
    });
  }

  document.querySelectorAll('[data-analytics-range]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const range = btn.getAttribute('data-analytics-range');
      document.querySelectorAll('[data-analytics-range]').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const ds = streamDatasets[range] || streamDatasets['30d'];
      const avgEl = document.getElementById('avgDailyStreamsValue');
      if (avgEl) avgEl.textContent = ds.avg;
      if (analyticsTrendChart) {
        analyticsTrendChart.data.labels = ds.labels;
        analyticsTrendChart.data.datasets[0].data = ds.streams;
        analyticsTrendChart.data.datasets[1].data = ds.listeners;
        analyticsTrendChart.update();
      }
      if (analyticsDailyChart) {
        analyticsDailyChart.data.labels = ds.labels;
        analyticsDailyChart.data.datasets[0].data = ds.streams;
        analyticsDailyChart.update();
      }
    });
  });

  // Screen 05 – Audience Growth + Age Distribution
  const audGrowthCanvas = document.getElementById('audienceGrowthChart');
  if (audGrowthCanvas) {
    new Chart(audGrowthCanvas, {
      type: 'bar',
      data: {
        labels: ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
        datasets: [
          {
            label: 'Returning Listeners',
            data: [31200, 34800, 39100, 43400, 47900, 51480],
            backgroundColor: COLORS.primary,
            borderRadius: 5,
          },
          {
            label: 'New Listeners',
            data: [14100, 16200, 18900, 21400, 24100, 26520],
            backgroundColor: COLORS.secondary,
            borderRadius: 5,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { position: 'top', align: 'end' }, tooltip: tooltipOptions },
        scales: {
          x: { ...baseScaleOptions, stacked: true, grid: { display: false } },
          y: { ...baseScaleOptions, stacked: true },
        },
      },
    });
  }

  const audAgeCanvas = document.getElementById('audienceAgeChart');
  if (audAgeCanvas) {
    new Chart(audAgeCanvas, {
      type: 'bar',
      data: {
        labels: ['18–24', '25–34', '35–44', '45–54', '55+'],
        datasets: [
          {
            label: 'Share (%)',
            data: [32, 40, 18, 7, 3],
            backgroundColor: COLORS.secondary,
            borderRadius: 6,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        indexAxis: 'y',
        plugins: { legend: { display: false }, tooltip: tooltipOptions },
        scales: {
          x: { ...baseScaleOptions, max: 50 },
          y: { ...baseScaleOptions, grid: { display: false } },
        },
      },
    });
  }

  // Screen 07 – Earnings Monthly Revenue Chart
  const earningsCanvas = document.getElementById('earningsRevenueChart');
  if (earningsCanvas) {
    new Chart(earningsCanvas, {
      type: 'bar',
      data: {
        labels: ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
        datasets: [
          {
            label: 'Monthly Revenue (USD)',
            data: [1180.5, 1492.3, 1765.8, 2084.4, 2450.0, 2707.6],
            backgroundColor: COLORS.primary,
            hoverBackgroundColor: COLORS.secondary,
            borderRadius: 6,
            maxBarThickness: 40,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false }, tooltip: tooltipOptions },
        scales: {
          x: { ...baseScaleOptions, grid: { display: false } },
          y: {
            ...baseScaleOptions,
            ticks: {
              ...baseScaleOptions.ticks,
              callback: (val) => '$' + val,
            },
          },
        },
      },
    });
  }
})();
