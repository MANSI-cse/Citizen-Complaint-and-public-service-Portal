"use strict";

const $ = (id) => document.getElementById(id);
const MAX_DESCRIPTION_LENGTH = 2000;

function showPage(page) {
  const target = $(page);
  if (
    !target ||
    !["home", "complaint", "tracker", "dashboard", "admin"].includes(page)
  ) {
    return;
  }

  document.querySelectorAll("main section").forEach((section) => {
    const active = section === target;
    section.classList.toggle("active", active);
    section.setAttribute("aria-hidden", String(!active));
  });
  document.querySelectorAll("[data-page]").forEach((button) => {
    if (button.dataset.page === page) {
      button.setAttribute("aria-current", "page");
    } else {
      button.removeAttribute("aria-current");
    }
  });
  if (page === "dashboard") loadStats();
  if (page === "admin") loadAdmin();
  if (window.location.hash !== `#${page}`) {
    window.history.replaceState(null, "", `#${page}`);
  }
}

function loadAreaCategories() {
  const categories = {
    Rural: [
      "Water Supply",
      "Village Road",
      "Agriculture",
      "Health Center",
      "Food Distribution",
      "Electricity",
      "Sanitation",
    ],
    Urban: [
      "Traffic",
      "Garbage Management",
      "Public Transport",
      "Hospital",
      "Food Safety",
      "Electricity",
      "Building Infrastructure",
    ],
  };
  const areaType = $("areaType").value;
  const category = $("category");
  category.replaceChildren(new Option("Select category", "", true, true));
  category.options[0].disabled = true;
  for (const value of categories[areaType] || []) {
    category.add(new Option(value, value));
  }
}

function setAssistMessage(message) {
  $("assistMessage").textContent = message;
}

function startVoice() {
  const SpeechRecognition =
    window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    setAssistMessage("Voice input is not supported by this browser.");
    return;
  }

  try {
    const recognition = new SpeechRecognition();
    recognition.lang = "en-IN";
    recognition.onresult = (event) => {
      $("complaintText").value = event.results[0][0].transcript.slice(
        0,
        MAX_DESCRIPTION_LENGTH,
      );
      setAssistMessage("Voice input added to the description.");
    };
    recognition.onerror = () => {
      setAssistMessage("Voice input could not start or was interrupted.");
    };
    recognition.start();
    setAssistMessage("Listening for your complaint...");
  } catch {
    setAssistMessage("Voice input could not start in this browser.");
  }
}

function generateComplaintDraft() {
  const category = $("category").value;
  const area = $("areaType").value;
  if (!category || !area) {
    setAssistMessage("Select an area and category before creating a draft.");
    return;
  }
  $("complaintText").value =
    `I would like to report an issue regarding ${category} in my ${area.toLowerCase()} area. ` +
    "This problem is affecting residents and needs attention from the concerned authorities. " +
    "Please investigate and take appropriate action.";
  setAssistMessage("A text template was added. Review and edit it before submitting.");
}

function getLocation() {
  if (!navigator.geolocation) {
    setAssistMessage("Location detection is not supported by this browser.");
    return;
  }
  $("locationButton").disabled = true;
  setAssistMessage("Requesting your location...");
  navigator.geolocation.getCurrentPosition(
    (position) => {
      $("location").value =
        `${position.coords.latitude.toFixed(6)}, ${position.coords.longitude.toFixed(6)}`;
      $("locationButton").disabled = false;
      setAssistMessage("Location added. Check it before submitting.");
    },
    (error) => {
      $("locationButton").disabled = false;
      const message =
        error.code === error.PERMISSION_DENIED
          ? "Location permission was denied."
          : error.code === error.POSITION_UNAVAILABLE
            ? "Your location is unavailable."
            : "Location detection timed out.";
      setAssistMessage(message);
    },
    { enableHighAccuracy: false, maximumAge: 60_000, timeout: 10_000 },
  );
}

async function api(route, options = {}) {
  const baseUrl = new URL(API_URL);
  if (!["http:", "https:"].includes(baseUrl.protocol)) {
    throw new Error("The API address must use HTTP or HTTPS.");
  }
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 10_000);
  let response;
  try {
    response = await fetch(new URL(route.replace(/^\//, ""), `${baseUrl.href.replace(/\/?$/, "/")}`), {
      ...options,
      signal: controller.signal,
      credentials: "include",
      headers: {
        ...(options.body ? { "Content-Type": "application/json" } : {}),
        ...options.headers,
      },
    });
  } catch (error) {
    if (error.name === "AbortError") {
      throw new Error("The server took too long to respond.");
    }
    throw new Error("Could not reach the server. Check that the backend is running.");
  } finally {
    window.clearTimeout(timeout);
  }

  let data;
  try {
    data = await response.json();
  } catch {
    throw new Error("The server returned an invalid response.");
  }
  if (!response.ok) {
    const error = new Error(data.error || "Request failed.");
    error.status = response.status;
    error.data = data;
    throw error;
  }
  return data;
}

async function submitComplaint(event) {
  event.preventDefault();
  const submitButton = $("complaintForm").querySelector('[type="submit"]');
  submitButton.disabled = true;
  $("submitMessage").textContent = "Submitting...";
  try {
    const data = await api("/api/complaints", {
      method: "POST",
      body: JSON.stringify({
        name: $("name").value.trim(),
        anonymous: $("anonymous").checked,
        areaType: $("areaType").value,
        category: $("category").value,
        level: $("department").value,
        description: $("complaintText").value.trim(),
        location: $("location").value.trim(),
      }),
    });
    $("submitMessage").textContent = `Submitted. Your complaint ID is ${data.id}. Save it to check the status later.`;
    $("complaintForm").reset();
    $("name").required = true;
    loadAreaCategories();
  } catch (error) {
    $("submitMessage").textContent = `Could not submit: ${error.message}`;
  } finally {
    submitButton.disabled = false;
  }
}

async function trackComplaint() {
  const complaintId = $("trackId").value.trim();
  const steps = [...document.querySelectorAll(".step")];
  steps.forEach((step) => step.classList.remove("activeStep"));
  if (!complaintId) {
    $("trackMessage").textContent = "Enter a complaint ID.";
    return;
  }
  $("trackMessage").textContent = "Checking status...";
  try {
    const data = await api(`/api/complaints/${encodeURIComponent(complaintId)}`);
    const currentStep = steps.findIndex(
      (step) => step.dataset.status === data.status,
    );
    steps.forEach((step, index) =>
      step.classList.toggle("activeStep", currentStep >= 0 && index <= currentStep),
    );
    $("trackMessage").textContent = `Status: ${data.status}`;
  } catch (error) {
    $("trackMessage").textContent = error.message;
  }
}

async function loadStats() {
  $("statsMessage").textContent = "Loading dashboard...";
  try {
    const data = await api("/api/stats");
    for (const key of ["total", "resolved", "pending", "common"]) {
      $(key).textContent = data[key];
    }
    $("statsMessage").textContent = "";
  } catch (error) {
    $("statsMessage").textContent = `Could not load dashboard: ${error.message}`;
  }
}

async function loadVotes() {
  try {
    const data = await api("/api/votes");
    $("voteCount").textContent = `Votes: ${data.votes}`;
    $("voteButton").disabled = data.hasVoted;
    $("voteMessage").textContent = data.hasVoted
      ? "You have already voted from this browser."
      : "";
  } catch (error) {
    $("voteMessage").textContent = `Could not load votes: ${error.message}`;
  }
}

async function vote() {
  if ($("voteButton").disabled) return;
  $("voteButton").disabled = true;
  $("voteMessage").textContent = "Saving vote...";
  try {
    const data = await api("/api/votes", { method: "POST" });
    $("voteCount").textContent = `Votes: ${data.votes}`;
    $("voteMessage").textContent = "Your vote has been recorded.";
  } catch (error) {
    if (error.status === 409) {
      $("voteCount").textContent = `Votes: ${error.data.votes}`;
      $("voteMessage").textContent = error.message;
    } else {
      $("voteMessage").textContent = `Could not save vote: ${error.message}`;
      $("voteButton").disabled = false;
    }
  }
}

function setAdminAuthenticated(authenticated) {
  $("adminLoginForm").hidden = authenticated;
  $("adminPanel").hidden = !authenticated;
}

function addTableCell(row, value) {
  const cell = document.createElement("td");
  cell.textContent = value;
  row.append(cell);
  return cell;
}

async function loadAdminComplaints() {
  $("adminMessage").textContent = "Loading complaints...";
  try {
    const data = await api("/api/admin/complaints");
    const body = $("adminComplaints");
    body.replaceChildren();
    for (const complaint of data.complaints) {
      const row = document.createElement("tr");
      addTableCell(row, complaint.id);
      addTableCell(row, `${complaint.areaType} / ${complaint.category}`);
      addTableCell(row, complaint.description);
      const statusCell = addTableCell(row, "");
      const statusSelect = document.createElement("select");
      statusSelect.setAttribute("aria-label", `Status for complaint ${complaint.id}`);
      for (const status of ["Submitted", "Under Review", "In Process", "Resolved"]) {
        statusSelect.add(new Option(status, status, false, status === complaint.status));
      }
      statusCell.append(statusSelect);
      const actionCell = document.createElement("td");
      const updateButton = document.createElement("button");
      updateButton.type = "button";
      updateButton.textContent = "Update";
      updateButton.addEventListener("click", () =>
        updateComplaintStatus(complaint.id, statusSelect.value, updateButton),
      );
      actionCell.append(updateButton);
      row.append(actionCell);
      body.append(row);
    }
    $("adminMessage").textContent = data.complaints.length
      ? ""
      : "No complaints have been submitted.";
  } catch (error) {
    $("adminMessage").textContent = error.message;
    if (error.status === 401) setAdminAuthenticated(false);
  }
}

async function loadAdmin() {
  $("adminLoginMessage").textContent = "";
  try {
    const data = await api("/api/admin/session");
    setAdminAuthenticated(data.authenticated);
    if (data.authenticated) await loadAdminComplaints();
  } catch (error) {
    setAdminAuthenticated(false);
    $("adminLoginMessage").textContent = `Could not check login: ${error.message}`;
  }
}

async function submitAdminLogin(event) {
  event.preventDefault();
  const submitButton = $("adminLoginForm").querySelector('[type="submit"]');
  submitButton.disabled = true;
  $("adminLoginMessage").textContent = "Signing in...";
  try {
    await api("/api/admin/login", {
      method: "POST",
      body: JSON.stringify({
        username: $("adminUsername").value,
        password: $("adminPassword").value,
      }),
    });
    $("adminPassword").value = "";
    setAdminAuthenticated(true);
    await loadAdminComplaints();
  } catch (error) {
    $("adminLoginMessage").textContent = error.message;
  } finally {
    submitButton.disabled = false;
  }
}

async function updateComplaintStatus(id, status, button) {
  button.disabled = true;
  $("adminMessage").textContent = "Updating complaint...";
  try {
    await api(`/api/admin/complaints/${encodeURIComponent(id)}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
    await loadAdminComplaints();
  } catch (error) {
    $("adminMessage").textContent = `Could not update status: ${error.message}`;
    if (error.status === 401) setAdminAuthenticated(false);
    button.disabled = false;
  }
}

async function logoutAdmin() {
  try {
    await api("/api/admin/logout", { method: "POST" });
    setAdminAuthenticated(false);
    $("adminComplaints").replaceChildren();
  } catch (error) {
    $("adminMessage").textContent = `Could not sign out: ${error.message}`;
  }
}

document.querySelectorAll("[data-page]").forEach((button) => {
  button.addEventListener("click", () => showPage(button.dataset.page));
});
window.addEventListener("hashchange", () => {
  showPage(window.location.hash.slice(1) || "home");
});
$("areaType").addEventListener("change", loadAreaCategories);
$("anonymous").addEventListener("change", () => {
  $("name").required = !$("anonymous").checked;
});
$("voiceButton").addEventListener("click", startVoice);
$("draftButton").addEventListener("click", generateComplaintDraft);
$("locationButton").addEventListener("click", getLocation);
$("complaintForm").addEventListener("submit", submitComplaint);
$("trackButton").addEventListener("click", trackComplaint);
$("voteButton").addEventListener("click", vote);
$("adminLoginForm").addEventListener("submit", submitAdminLogin);
$("adminLogoutButton").addEventListener("click", logoutAdmin);
loadAreaCategories();
loadVotes();
const initialPage = window.location.hash.slice(1);
if (["home", "complaint", "tracker", "dashboard", "admin"].includes(initialPage)) {
  showPage(initialPage);
}
