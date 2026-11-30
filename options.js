// options.js

const settingsForm = document.getElementById("settingsForm");
const profileIdInput = document.getElementById("profileId");
const profileKeyInput = document.getElementById("profileKey");
const domainsInput = document.getElementById("domains");

const generateIdButton = document.getElementById("generateId");
const generateKeyButton = document.getElementById("generateKey");
const toggleKeyButton = document.getElementById("toggleKey");
const saveSettingsButton = document.getElementById("saveSettings");

const statusElement = document.getElementById("status");

function showStatus(message, type = "") {
  statusElement.textContent = message;
  statusElement.className = type;
}

function normalizeDomains(value) {
  const domains = value
    .split(/\r?\n/)
    .map(domain => domain.trim().toLowerCase())
    .filter(Boolean);

  return [...new Set(domains)];
}

function isValidDomain(domain) {
  return domain.length <= 253 &&
    /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(domain);
}

function generateProfileKey() {
  const bytes = new Uint8Array(32);

  crypto.getRandomValues(bytes);

  return Array.from(bytes, byte =>
    byte.toString(16).padStart(2, "0")
  ).join("");
}

function hideProfileKey() {
  profileKeyInput.type = "password";
  toggleKeyButton.textContent = "Show";
}

async function loadSettings() {
  try {
    const syncSettings = await chrome.storage.sync.get({
      profileId: "",
      domains: []
    });

    const localSettings = await chrome.storage.local.get({
      profileKey: ""
    });

    profileIdInput.value = syncSettings.profileId;
    profileKeyInput.value = localSettings.profileKey;
    domainsInput.value = syncSettings.domains.join("\n");

    hideProfileKey();
  } catch {
    showStatus("Failed to load settings.", "error");
  }
}

generateIdButton.addEventListener("click", () => {
  profileIdInput.value = crypto.randomUUID();

  showStatus("New profile ID generated.");
});

generateKeyButton.addEventListener("click", () => {
  profileKeyInput.value = generateProfileKey();

  hideProfileKey();

  showStatus("New secret key generated.");
});

toggleKeyButton.addEventListener("click", () => {
  const isHidden = profileKeyInput.type === "password";

  profileKeyInput.type = isHidden ? "text" : "password";
  toggleKeyButton.textContent = isHidden ? "Hide" : "Show";
});

settingsForm.addEventListener("submit", async event => {
  event.preventDefault();

  const profileId = profileIdInput.value.trim();
  const profileKey = profileKeyInput.value.trim();
  const domains = normalizeDomains(domainsInput.value);

  showStatus("");

  if (!/^[a-zA-Z0-9_-]{1,128}$/.test(profileId)) {
    showStatus("Invalid profile ID.", "error");
    return;
  }

  if (!/^[a-fA-F0-9]{64}$/.test(profileKey)) {
    showStatus("Invalid secret key. Expected 64 hexadecimal characters.", "error");
    return;
  }

  for (const domain of domains) {
    if (!isValidDomain(domain)) {
      showStatus(`Invalid domain: ${domain}`, "error");
      return;
    }
  }

  saveSettingsButton.disabled = true;

  try {
    const origins = domains.map(domain => `https://${domain}/*`);

    if (origins.length > 0) {
      const granted = await chrome.permissions.request({
        origins
      });

      if (!granted) {
        showStatus("Website access was not granted.", "error");
        return;
      }
    }

    await chrome.storage.sync.set({
      profileId,
      domains
    });

    await chrome.storage.local.set({
      profileKey
    });

    const permissions = await chrome.permissions.getAll();

    const unusedOrigins = (permissions.origins || [])
      .filter(origin => !origins.includes(origin));

    if (unusedOrigins.length > 0) {
      await chrome.permissions.remove({
        origins: unusedOrigins
      });
    }

    profileIdInput.value = profileId;
    profileKeyInput.value = profileKey;
    domainsInput.value = domains.join("\n");

    hideProfileKey();

    showStatus("Settings saved successfully.", "success");
  } catch {
    showStatus("Failed to save settings.", "error");
  } finally {
    saveSettingsButton.disabled = false;
  }
});

loadSettings();