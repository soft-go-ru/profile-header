// options.js

const settingsForm = document.getElementById("settingsForm");
const profileIdInput = document.getElementById("profileId");
const domainsInput = document.getElementById("domains");
const generateIdButton = document.getElementById("generateId");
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

async function loadSettings() {
  try {
    const settings = await chrome.storage.sync.get({
      profileId: "",
      domains: []
    });

    profileIdInput.value = settings.profileId;
    domainsInput.value = settings.domains.join("\n");
  } catch (error) {
    showStatus(error.message, "error");
  }
}

generateIdButton.addEventListener("click", () => {
  profileIdInput.value = crypto.randomUUID();
  showStatus("New profile ID generated.");
});

settingsForm.addEventListener("submit", async event => {
  event.preventDefault();

  const profileId = profileIdInput.value.trim();
  const domains = normalizeDomains(domainsInput.value);

  showStatus("");

  if (!/^[a-zA-Z0-9_-]{1,128}$/.test(profileId)) {
    showStatus("Invalid profile ID.", "error");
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

    const permissions = await chrome.permissions.getAll();

    const unusedOrigins = (permissions.origins || [])
      .filter(origin => !origins.includes(origin));

    if (unusedOrigins.length > 0) {
      await chrome.permissions.remove({
        origins: unusedOrigins
      });
    }

    profileIdInput.value = profileId;
    domainsInput.value = domains.join("\n");

    showStatus("Settings saved successfully.", "success");
  } catch (error) {
    showStatus(error.message, "error");
  } finally {
    saveSettingsButton.disabled = false;
  }
});

loadSettings();