function initDashboardPage() {
  const welcomeName = document.getElementById("welcomeName");
  if (!welcomeName) {
    return;
  }

  const user = initProtectedLayout();
  if (!user) {
    return;
  }

  const firstName = (user.fullName || user.username).split(" ")[0];
  welcomeName.textContent = firstName;

  const dateElement = document.getElementById("currentDate");
  if (dateElement) {
    dateElement.textContent = new Date().toLocaleDateString("en-IN", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric"
    });
  }

  if (typeof TOTAL_ENERGY_KWH !== "undefined") {
    const totalEl = document.getElementById("totalEnergyValue");
    if (totalEl) {
      totalEl.innerHTML = formatNumber(TOTAL_ENERGY_KWH) + " <small>kWh</small>";
    }
    const todayEl = document.getElementById("todayEnergyValue");
    if (todayEl) {
      todayEl.innerHTML = TODAY_ENERGY_KWH + " <small>kWh</small>";
    }
    const monthlyEl = document.getElementById("monthlyEnergyValue");
    if (monthlyEl) {
      monthlyEl.innerHTML = formatNumber(MONTHLY_ENERGY_KWH) + " <small>kWh</small>";
    }
  }

  if (typeof getDataset === "function") {
    const weeklyChart = document.getElementById("weeklyChart");
    if (weeklyChart) {
      const weekly = getDataset("weekly");
      weeklyChart.innerHTML = buildBarChartHTML(weekly.labels, weekly.values);
    }
  }

  if (typeof getDevices === "function") {
    const devices = getDevices();

    const powerEl = document.getElementById("currentPowerValue");
    if (powerEl) {
      powerEl.innerHTML = formatNumber(getCurrentPower(devices)) + " <small>W</small>";
    }

    const grid = document.getElementById("applianceGrid");
    if (grid) {
      const summary = getApplianceSummary(devices);
      if (!summary.length) {
        grid.innerHTML = '<p class="muted-text">No devices yet. Add devices from the Devices page.</p>';
      } else {
        grid.innerHTML = summary.map(function (item) {
          const isOn = item.onCount > 0;
          return '<article class="device-card">' +
            '<span class="device-icon">' + deviceIconSvg(item.key) + "</span>" +
            "<h3>" + escapeHtml(item.label) + "</h3>" +
            '<p class="usage">' + formatNumber(item.monthlyUsage) + " <small>kWh / month</small></p>" +
            '<span class="device-status' + (isOn ? "" : " off") + '">' + (isOn ? "On" : "Off") + "</span>" +
            '<p class="device-meta">' + item.onCount + " of " + item.count + " devices on</p>" +
            "</article>";
        }).join("");
      }
    }
  }

  const readingsBody = document.getElementById("recentReadingsBody");
  if (readingsBody && typeof getRecentReadings === "function") {
    readingsBody.innerHTML = getRecentReadings().map(function (reading) {
      return "<tr><td>" + escapeHtml(reading.dateTime) + "</td><td>" +
        reading.consumption + " kWh</td><td>" + formatNumber(reading.power) +
        " W</td><td>" + escapeHtml(reading.note) + "</td></tr>";
    }).join("");
  }
}

document.addEventListener("DOMContentLoaded", function () {
  initDashboardPage();
});
