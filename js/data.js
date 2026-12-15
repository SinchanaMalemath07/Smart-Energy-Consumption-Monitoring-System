const DEVICES_KEY = "smartEnergyDevices";

const DEVICE_TYPES = ["Lights", "Fan", "AC", "Refrigerator", "Television", "Washing Machine", "Other"];

const DEFAULT_WATTAGE = {
  "Lights": 120,
  "Fan": 75,
  "AC": 1500,
  "Refrigerator": 150,
  "Television": 100,
  "Washing Machine": 500,
  "Other": 100
};

const DEFAULT_DEVICES = [
  { id: "d1", name: "Living Room Lights", type: "Lights", room: "Living Room", status: "ON", wattage: 120, monthlyUsage: 142 },
  { id: "d2", name: "Ceiling Fan", type: "Fan", room: "Bedroom", status: "ON", wattage: 75, monthlyUsage: 118 },
  { id: "d3", name: "Air Conditioner", type: "AC", room: "Living Room", status: "ON", wattage: 1500, monthlyUsage: 386 },
  { id: "d4", name: "Refrigerator", type: "Refrigerator", room: "Kitchen", status: "ON", wattage: 150, monthlyUsage: 164 },
  { id: "d5", name: "Television", type: "Television", room: "Living Room", status: "OFF", wattage: 100, monthlyUsage: 86 },
  { id: "d6", name: "Washing Machine", type: "Washing Machine", room: "Laundry", status: "OFF", wattage: 500, monthlyUsage: 64 }
];

const TOTAL_ENERGY_KWH = 12480;
const TODAY_ENERGY_KWH = 38.6;
const MONTHLY_ENERGY_KWH = 946;

const ENERGY_DATA = {
  daily: {
    title: "Daily Energy Consumption",
    subtitle: "Electricity used every hour today (kWh)",
    unit: "kWh",
    labels: ["12 AM", "1 AM", "2 AM", "3 AM", "4 AM", "5 AM", "6 AM", "7 AM", "8 AM", "9 AM", "10 AM", "11 AM", "12 PM", "1 PM", "2 PM", "3 PM", "4 PM", "5 PM", "6 PM", "7 PM", "8 PM", "9 PM", "10 PM", "11 PM"],
    values: [0.9, 0.8, 0.8, 0.9, 1.2, 1.8, 2.6, 3.1, 2.4, 1.9, 1.7, 2.0, 2.3, 2.1, 1.9, 2.2, 2.8, 3.4, 3.8, 3.5, 3.0, 2.4, 1.8, 1.2],
    previousLabel: "Yesterday",
    previousValues: [1.0, 0.9, 0.9, 1.0, 1.4, 2.0, 2.9, 3.3, 2.6, 2.1, 1.9, 2.2, 2.5, 2.3, 2.0, 2.4, 3.0, 3.6, 4.0, 3.7, 3.2, 2.6, 2.0, 1.4]
  },
  weekly: {
    title: "Weekly Energy Consumption",
    subtitle: "Electricity used per day this week (kWh)",
    unit: "kWh",
    labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    values: [42, 36, 48, 31, 44, 39, 35],
    previousLabel: "Last week",
    previousValues: [45, 38, 44, 34, 41, 42, 37]
  },
  monthly: {
    title: "Monthly Energy Consumption",
    subtitle: "Electricity used every month this year (kWh)",
    unit: "kWh",
    labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
    values: [912, 864, 938, 905, 1024, 1108, 1086, 1042, 968, 934, 896, 946],
    previousLabel: "Last year",
    previousValues: [948, 892, 905, 933, 996, 1054, 1098, 1076, 1012, 978, 921, 978]
  }
};

function getDevices() {
  try {
    const stored = localStorage.getItem(DEVICES_KEY);
    if (stored === null) {
      saveDevices(DEFAULT_DEVICES);
      return JSON.parse(JSON.stringify(DEFAULT_DEVICES));
    }
    const parsed = JSON.parse(stored);
    return Array.isArray(parsed) ? parsed : JSON.parse(JSON.stringify(DEFAULT_DEVICES));
  } catch (error) {
    return JSON.parse(JSON.stringify(DEFAULT_DEVICES));
  }
}

function saveDevices(devices) {
  try {
    localStorage.setItem(DEVICES_KEY, JSON.stringify(devices));
  } catch (error) {
    return false;
  }
  return true;
}

function getNextDeviceId(devices) {
  let maxNumber = 0;
  devices.forEach(function (device) {
    const match = /^d(\d+)$/.exec(device.id || "");
    if (match) {
      const number = parseInt(match[1], 10);
      if (number > maxNumber) {
        maxNumber = number;
      }
    }
  });
  return "d" + (maxNumber + 1);
}

function createDevice(devices, data) {
  return {
    id: getNextDeviceId(devices),
    name: data.name,
    type: data.type,
    room: data.room,
    status: data.status === "ON" ? "ON" : "OFF",
    wattage: Number(data.wattage) || 0,
    monthlyUsage: Number(data.monthlyUsage) || 0
  };
}

function addDevice(devices, data) {
  const device = createDevice(devices, data);
  devices.push(device);
  return device;
}

function findDevice(devices, id) {
  for (let i = 0; i < devices.length; i++) {
    if (devices[i].id === id) {
      return devices[i];
    }
  }
  return null;
}

function updateDevice(devices, id, data) {
  const device = findDevice(devices, id);
  if (!device) {
    return null;
  }
  device.name = data.name;
  device.type = data.type;
  device.room = data.room;
  device.status = data.status === "ON" ? "ON" : "OFF";
  device.wattage = Number(data.wattage) || 0;
  device.monthlyUsage = Number(data.monthlyUsage) || 0;
  return device;
}

function deleteDevice(devices, id) {
  for (let i = 0; i < devices.length; i++) {
    if (devices[i].id === id) {
      devices.splice(i, 1);
      return true;
    }
  }
  return false;
}

function toggleDevice(devices, id) {
  const device = findDevice(devices, id);
  if (!device) {
    return null;
  }
  device.status = device.status === "ON" ? "OFF" : "ON";
  return device;
}

function getCurrentPower(devices) {
  let total = 0;
  devices.forEach(function (device) {
    if (device.status === "ON") {
      total += Number(device.wattage) || 0;
    }
  });
  return total;
}

function getApplianceSummary(devices) {
  const categories = [
    { key: "Lights", label: "Lighting", types: ["Lights"] },
    { key: "Fan", label: "Fans", types: ["Fan"] },
    { key: "AC", label: "Air Conditioner", types: ["AC"] },
    { key: "Refrigerator", label: "Refrigerator", types: ["Refrigerator"] },
    { key: "Television", label: "Television", types: ["Television"] },
    { key: "Washing Machine", label: "Washing Machine", types: ["Washing Machine"] },
    { key: "Other", label: "Other Devices", types: ["Other"] }
  ];
  const summary = [];
  categories.forEach(function (category) {
    let usage = 0;
    let onCount = 0;
    let count = 0;
    devices.forEach(function (device) {
      if (category.types.indexOf(device.type) !== -1) {
        count++;
        usage += Number(device.monthlyUsage) || 0;
        if (device.status === "ON") {
          onCount++;
        }
      }
    });
    if (count > 0) {
      summary.push({
        key: category.key,
        label: category.label,
        monthlyUsage: usage,
        onCount: onCount,
        count: count
      });
    }
  });
  return summary;
}

function getDataset(period) {
  return ENERGY_DATA[period] || ENERGY_DATA.weekly;
}

function computeStats(labels, values) {
  let total = 0;
  let highest = { label: labels[0], value: values[0] };
  let lowest = { label: labels[0], value: values[0] };
  values.forEach(function (value, index) {
    total += value;
    if (value > highest.value) {
      highest = { label: labels[index], value: value };
    }
    if (value < lowest.value) {
      lowest = { label: labels[index], value: value };
    }
  });
  return {
    total: round2(total),
    average: values.length ? round2(total / values.length) : 0,
    highest: highest,
    lowest: lowest,
    count: values.length
  };
}

function comparePeriods(currentValues, previousValues) {
  const currentTotal = round2(currentValues.reduce(function (sum, value) { return sum + value; }, 0));
  const previousTotal = round2(previousValues.reduce(function (sum, value) { return sum + value; }, 0));
  let changePercent = 0;
  if (previousTotal > 0) {
    changePercent = round2(((currentTotal - previousTotal) / previousTotal) * 100);
  }
  return {
    currentTotal: currentTotal,
    previousTotal: previousTotal,
    changePercent: changePercent,
    isSaving: changePercent < 0
  };
}

function buildBarChartHTML(labels, values) {
  if (!values.length) {
    return "";
  }
  const max = Math.max.apply(null, values);
  let html = "";
  labels.forEach(function (label, index) {
    const value = values[index];
    const height = max > 0 ? Math.max(6, Math.round((value / max) * 100)) : 6;
    html += '<div class="bar-col"><span class="bar-value">' + formatChartValue(value) + '</span>' +
      '<div class="bar" style="height:' + height + '%" title="' + label + ': ' + value + ' kWh"></div>' +
      "<span>" + label + "</span></div>";
  });
  return html;
}

function formatChartValue(value) {
  return Number.isInteger(value) ? String(value) : value.toFixed(1);
}

function buildCSV(period, dataset, stats, comparison) {
  const lines = [];
  lines.push("Smart Energy Consumption Report");
  lines.push("Period," + period);
  lines.push("Generated On," + new Date().toLocaleString("en-IN"));
  lines.push("");
  lines.push("Label,Consumption (kWh)");
  dataset.labels.forEach(function (label, index) {
    lines.push(label + "," + dataset.values[index]);
  });
  lines.push("");
  lines.push("Summary,Value");
  lines.push("Total Consumption (kWh)," + stats.total);
  lines.push("Average Consumption (kWh)," + stats.average);
  lines.push("Highest Consumption," + stats.highest.label + " (" + stats.highest.value + " kWh)");
  lines.push("Lowest Consumption," + stats.lowest.label + " (" + stats.lowest.value + " kWh)");
  lines.push("Previous Period (" + dataset.previousLabel + ") Total (kWh)," + comparison.previousTotal);
  lines.push("Change vs Previous Period (%)," + comparison.changePercent);
  return lines.join("\n");
}

function getAnalyticsSuggestions(period, dataset, stats, appliances) {
  const suggestions = [];
  const dayNames = { Mon: "Monday", Tue: "Tuesday", Wed: "Wednesday", Thu: "Thursday", Fri: "Friday", Sat: "Saturday", Sun: "Sunday" };
  const peakLabel = dayNames[stats.highest.label] || stats.highest.label;
  const lowestLabel = dayNames[stats.lowest.label] || stats.lowest.label;
  suggestions.push(
    "Highest usage was on " + peakLabel + " (" + stats.highest.value + " kWh). " +
    "Try to shift heavy appliances like washing machines and heaters away from peak hours on such days."
  );

  let topAppliance = null;
  appliances.forEach(function (appliance) {
    if (!topAppliance || appliance.monthlyUsage > topAppliance.monthlyUsage) {
      topAppliance = appliance;
    }
  });
  if (topAppliance && topAppliance.monthlyUsage > 0) {
    if (topAppliance.key === "AC") {
      suggestions.push(
        topAppliance.label + " uses the most energy (" + topAppliance.monthlyUsage + " kWh/month). " +
        "Running the AC at 24°C and cleaning its filter regularly can reduce this significantly."
      );
    } else {
      suggestions.push(
        topAppliance.label + " uses the most energy (" + topAppliance.monthlyUsage + " kWh/month). " +
        "Check how this appliance is used daily — small habit changes here will save the most."
      );
    }
  }

  if (period === "daily") {
    suggestions.push("Evening hours (5 PM to 9 PM) show the highest usage. Turn off lights and fans in empty rooms during this time.");
  } else if (period === "weekly") {
    suggestions.push("Your daily average is " + stats.average + " kWh. Days below this average show that the saving habits are working — keep doing what you did on " + lowestLabel + ".");
  } else {
    suggestions.push("Summer months (May to August) use the most energy, mainly because of cooling. Fans with the AC at 24°C can cut AC load noticeably.");
  }

  suggestions.push("Switch off standby devices (TV, chargers, set-top boxes) at night — they silently consume power for hours every day.");

  return suggestions;
}

function getRecentReadings() {
  const samples = [
    { hoursAgo: 1, consumption: 2.4, power: 1450, note: "Normal" },
    { hoursAgo: 3, consumption: 1.8, power: 980, note: "Normal" },
    { hoursAgo: 6, consumption: 3.1, power: 1720, note: "Peak usage" },
    { hoursAgo: 12, consumption: 2.1, power: 1150, note: "Normal" },
    { hoursAgo: 20, consumption: 1.4, power: 760, note: "Low usage" },
    { hoursAgo: 28, consumption: 2.8, power: 1540, note: "Normal" },
    { hoursAgo: 40, consumption: 1.9, power: 1040, note: "Normal" },
    { hoursAgo: 54, consumption: 2.2, power: 1210, note: "Normal" }
  ];
  return samples.map(function (sample) {
    const date = new Date(Date.now() - sample.hoursAgo * 60 * 60 * 1000);
    return {
      dateTime: formatDateTime(date),
      consumption: sample.consumption,
      power: sample.power,
      note: sample.note
    };
  });
}

function formatDateTime(date) {
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = date.getFullYear();
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  return day + "/" + month + "/" + year + ", " + hours + ":" + minutes;
}

function formatNumber(value) {
  return Number(value).toLocaleString("en-IN");
}

function round2(value) {
  return Math.round(value * 100) / 100;
}
