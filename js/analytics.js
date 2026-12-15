function initAnalyticsPage() {
  const chartEl = document.getElementById("analyticsChart");
  if (!chartEl) {
    return;
  }

  if (!initProtectedLayout()) {
    return;
  }

  const filterButtons = document.querySelectorAll(".filter-btn[data-period]");
  const titleEl = document.getElementById("analyticsChartTitle");
  const subtitleEl = document.getElementById("analyticsChartSubtitle");
  const totalEl = document.getElementById("statTotal");
  const averageEl = document.getElementById("statAverage");
  const highestEl = document.getElementById("statHighest");
  const highestLabelEl = document.getElementById("statHighestLabel");
  const lowestEl = document.getElementById("statLowest");
  const lowestLabelEl = document.getElementById("statLowestLabel");
  const tableBody = document.getElementById("reportTableBody");
  const suggestionList = document.getElementById("suggestionList");
  const currentLabelEl = document.getElementById("compareCurrentLabel");
  const currentValueEl = document.getElementById("compareCurrentValue");
  const currentBarEl = document.getElementById("compareCurrentBar");
  const previousLabelEl = document.getElementById("comparePreviousLabel");
  const previousValueEl = document.getElementById("comparePreviousValue");
  const previousBarEl = document.getElementById("comparePreviousBar");
  const changeEl = document.getElementById("compareChange");

  let currentPeriod = "weekly";
  let currentDataset = null;
  let currentStats = null;
  let currentComparison = null;

  function periodDisplayName(period) {
    if (period === "daily") return "Today";
    if (period === "monthly") return "This year";
    return "This week";
  }

  function renderAnalytics(period) {
    currentPeriod = period;
    currentDataset = getDataset(period);
    currentStats = computeStats(currentDataset.labels, currentDataset.values);
    currentComparison = comparePeriods(currentDataset.values, currentDataset.previousValues);

    filterButtons.forEach(function (button) {
      button.classList.toggle("active", button.dataset.period === period);
    });

    titleEl.textContent = currentDataset.title;
    subtitleEl.textContent = currentDataset.subtitle;
    chartEl.className = "bar-chart" + (currentDataset.labels.length > 7 ? " dense" : "");
    chartEl.innerHTML = buildBarChartHTML(currentDataset.labels, currentDataset.values);

    totalEl.innerHTML = formatNumber(currentStats.total) + " <small>kWh</small>";
    averageEl.innerHTML = currentStats.average + " <small>kWh</small>";
    highestEl.innerHTML = currentStats.highest.value + " <small>kWh</small>";
    highestLabelEl.textContent = "on " + currentStats.highest.label;
    lowestEl.innerHTML = currentStats.lowest.value + " <small>kWh</small>";
    lowestLabelEl.textContent = "on " + currentStats.lowest.label;

    const comparison = currentComparison;
    currentLabelEl.textContent = periodDisplayName(period);
    currentValueEl.textContent = formatNumber(comparison.currentTotal) + " kWh";
    previousLabelEl.textContent = currentDataset.previousLabel;
    previousValueEl.textContent = formatNumber(comparison.previousTotal) + " kWh";
    const maxTotal = Math.max(comparison.currentTotal, comparison.previousTotal, 1);
    currentBarEl.style.width = Math.round((comparison.currentTotal / maxTotal) * 100) + "%";
    previousBarEl.style.width = Math.round((comparison.previousTotal / maxTotal) * 100) + "%";

    const change = comparison.changePercent;
    changeEl.textContent = (comparison.isSaving ? "" : "+") + change + "% vs " + currentDataset.previousLabel;
    changeEl.className = "trend " + (comparison.isSaving ? "down" : "up");

    const stats = currentStats;
    tableBody.innerHTML = currentDataset.labels.map(function (label, index) {
      const value = currentDataset.values[index];
      const percent = stats.total > 0 ? round2((value / stats.total) * 100) : 0;
      return "<tr><td>" + escapeHtml(label) + "</td><td>" + value + " kWh</td>" +
        '<td><span class="table-bar-track"><span class="table-bar-fill" style="width:' + percent + '%"></span></span> ' + percent + "%</td></tr>";
    }).join("");

    const suggestions = getAnalyticsSuggestions(period, currentDataset, currentStats, getApplianceSummary(getDevices()));
    suggestionList.innerHTML = suggestions.map(function (suggestion) {
      return "<li><span class=\"tip-icon\">" + deviceIconSvg("Other") + "</span><span><p>" + escapeHtml(suggestion) + "</p></span></li>";
    }).join("");
  }

  filterButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      renderAnalytics(button.dataset.period);
    });
  });

  const downloadButton = document.getElementById("downloadCsvBtn");
  if (downloadButton) {
    downloadButton.addEventListener("click", function () {
      const csv = buildCSV(currentPeriod, currentDataset, currentStats, currentComparison);
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "energy-report-" + currentPeriod + ".csv";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    });
  }

  renderAnalytics("weekly");
}

document.addEventListener("DOMContentLoaded", function () {
  initAnalyticsPage();
});
