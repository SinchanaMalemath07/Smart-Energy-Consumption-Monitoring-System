function initDevicesPage() {
  const form = document.getElementById("deviceForm");
  if (!form) {
    return;
  }

  if (!initProtectedLayout()) {
    return;
  }

  const listEl = document.getElementById("deviceList");
  const emptyEl = document.getElementById("deviceEmpty");
  const alertBox = document.getElementById("deviceAlert");
  const formTitle = document.getElementById("deviceFormTitle");
  const submitButton = document.getElementById("deviceSubmitBtn");
  const cancelButton = document.getElementById("deviceCancelEdit");
  const nameInput = document.getElementById("deviceName");
  const typeInput = document.getElementById("deviceType");
  const roomInput = document.getElementById("deviceRoom");
  const wattageInput = document.getElementById("deviceWattage");
  const usageInput = document.getElementById("deviceUsage");
  const statusInput = document.getElementById("deviceStatus");

  let devices = getDevices();
  let editingId = null;

  setupLiveValidation(form);

  function showDeviceAlert(message, isSuccess) {
    alertBox.classList.remove("alert-error", "alert-success");
    alertBox.classList.add(isSuccess ? "alert-success" : "alert-error");
    showAlert(alertBox, message);
  }

  function renderSummary() {
    const onCount = devices.filter(function (d) { return d.status === "ON"; }).length;
    const totalEl = document.getElementById("statDeviceTotal");
    const onEl = document.getElementById("statDeviceOn");
    const offEl = document.getElementById("statDeviceOff");
    const powerEl = document.getElementById("statDevicePower");
    if (totalEl) totalEl.innerHTML = devices.length + " <small>devices</small>";
    if (onEl) onEl.innerHTML = onCount + " <small>ON</small>";
    if (offEl) offEl.innerHTML = (devices.length - onCount) + " <small>OFF</small>";
    if (powerEl) powerEl.innerHTML = formatNumber(getCurrentPower(devices)) + " <small>W</small>";
  }

  function renderDevices() {
    renderSummary();
    if (!devices.length) {
      listEl.innerHTML = "";
      emptyEl.classList.add("show");
      return;
    }
    emptyEl.classList.remove("show");
    listEl.innerHTML = devices.map(function (device) {
      const isOn = device.status === "ON";
      return '<article class="device-card device-manage-card">' +
        '<div class="device-manage-head"><span class="device-icon">' + deviceIconSvg(device.type) + "</span>" +
        '<span class="device-status' + (isOn ? "" : " off") + '">' + (isOn ? "On" : "Off") + "</span></div>" +
        "<h3>" + escapeHtml(device.name) + "</h3>" +
        '<p class="device-meta">' + escapeHtml(device.type) + " &bull; " + escapeHtml(device.room) + "</p>" +
        '<p class="usage">' + formatNumber(device.wattage) + " <small>W</small></p>" +
        '<p class="device-meta">' + formatNumber(device.monthlyUsage) + " kWh / month</p>" +
        '<div class="device-actions">' +
        '<label class="switch" title="Turn ' + escapeHtml(device.name) + ' ' + (isOn ? "off" : "on") + '">' +
        '<input type="checkbox" data-toggle-id="' + escapeHtml(device.id) + '"' + (isOn ? " checked" : "") + ">" +
        '<span class="slider"></span></label>' +
        '<button type="button" class="btn-small btn-edit" data-edit-id="' + escapeHtml(device.id) + '">Edit</button>' +
        '<button type="button" class="btn-small btn-delete" data-delete-id="' + escapeHtml(device.id) + '">Delete</button>' +
        "</div></article>";
    }).join("");
  }

  function resetForm() {
    editingId = null;
    form.reset();
    typeInput.value = "Lights";
    wattageInput.value = DEFAULT_WATTAGE["Lights"];
    statusInput.value = "ON";
    formTitle.textContent = "Add New Device";
    submitButton.textContent = "Add Device";
    cancelButton.classList.add("hidden");
    ["deviceNameError", "deviceRoomError", "deviceWattageError", "deviceUsageError"].forEach(function (id) {
      const el = document.getElementById(id);
      if (el) {
        el.textContent = "";
        el.classList.remove("show");
      }
    });
    [nameInput, roomInput, wattageInput, usageInput].forEach(function (input) {
      input.classList.remove("input-error");
    });
  }

  typeInput.addEventListener("change", function () {
    if (!editingId) {
      wattageInput.value = DEFAULT_WATTAGE[typeInput.value] || 0;
    }
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    let isValid = true;

    if (!nameInput.value.trim()) {
      setFieldError(nameInput, document.getElementById("deviceNameError"), "Please enter the device name.");
      isValid = false;
    } else {
      setFieldError(nameInput, document.getElementById("deviceNameError"), "");
    }

    if (!roomInput.value.trim()) {
      setFieldError(roomInput, document.getElementById("deviceRoomError"), "Please enter the room or location.");
      isValid = false;
    } else {
      setFieldError(roomInput, document.getElementById("deviceRoomError"), "");
    }

    if (wattageInput.value.trim() !== "" && Number(wattageInput.value) < 0) {
      setFieldError(wattageInput, document.getElementById("deviceWattageError"), "Wattage cannot be negative.");
      isValid = false;
    } else {
      setFieldError(wattageInput, document.getElementById("deviceWattageError"), "");
    }

    if (usageInput.value.trim() !== "" && Number(usageInput.value) < 0) {
      setFieldError(usageInput, document.getElementById("deviceUsageError"), "Monthly usage cannot be negative.");
      isValid = false;
    } else {
      setFieldError(usageInput, document.getElementById("deviceUsageError"), "");
    }

    if (!isValid) {
      hideAlert(alertBox);
      return;
    }

    const data = {
      name: nameInput.value.trim(),
      type: typeInput.value,
      room: roomInput.value.trim(),
      status: statusInput.value,
      wattage: wattageInput.value.trim() === "" ? (DEFAULT_WATTAGE[typeInput.value] || 0) : Number(wattageInput.value),
      monthlyUsage: usageInput.value.trim() === "" ? 0 : Number(usageInput.value)
    };

    if (editingId) {
      updateDevice(devices, editingId, data);
      saveDevices(devices);
      showDeviceAlert('Device "' + data.name + '" updated successfully.', true);
    } else {
      addDevice(devices, data);
      saveDevices(devices);
      showDeviceAlert('Device "' + data.name + '" added successfully.', true);
    }

    resetForm();
    keepAlertVisible();
    renderDevices();
  });

  function keepAlertVisible() {
    alertBox.classList.remove("alert-error");
    alertBox.classList.add("alert-success");
  }

  cancelButton.addEventListener("click", function () {
    resetForm();
    hideAlert(alertBox);
  });

  listEl.addEventListener("change", function (event) {
    const toggle = event.target.closest("[data-toggle-id]");
    if (!toggle) {
      return;
    }
    const device = toggleDevice(devices, toggle.dataset.toggleId);
    if (device) {
      saveDevices(devices);
      showDeviceAlert('"' + device.name + '" turned ' + (device.status === "ON" ? "ON" : "OFF") + ".", true);
      renderDevices();
    }
  });

  listEl.addEventListener("click", function (event) {
    const editButton = event.target.closest("[data-edit-id]");
    const deleteButton = event.target.closest("[data-delete-id]");

    if (editButton) {
      const device = findDevice(devices, editButton.dataset.editId);
      if (!device) {
        return;
      }
      editingId = device.id;
      nameInput.value = device.name;
      typeInput.value = device.type;
      roomInput.value = device.room;
      wattageInput.value = device.wattage;
      usageInput.value = device.monthlyUsage;
      statusInput.value = device.status;
      formTitle.textContent = "Edit Device";
      submitButton.textContent = "Update Device";
      cancelButton.classList.remove("hidden");
      hideAlert(alertBox);
      document.getElementById("deviceFormPanel").scrollIntoView({ behavior: "smooth", block: "start" });
      nameInput.focus();
      return;
    }

    if (deleteButton) {
      const device = findDevice(devices, deleteButton.dataset.deleteId);
      if (!device) {
        return;
      }
      if (!window.confirm('Delete device "' + device.name + '"? This cannot be undone.')) {
        return;
      }
      deleteDevice(devices, device.id);
      saveDevices(devices);
      if (editingId === device.id) {
        resetForm();
      }
      showDeviceAlert('Device "' + device.name + '" deleted.', true);
      renderDevices();
    }
  });

  resetForm();
  renderDevices();
}

document.addEventListener("DOMContentLoaded", function () {
  initDevicesPage();
});
