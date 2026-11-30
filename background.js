// background.js

async function updateRules() {
  const { profileId, domains } = await chrome.storage.sync.get({
    profileId: "",
    domains: []
  });

  const { profileKey } = await chrome.storage.local.get({
    profileKey: ""
  });

  const existingRules =
    await chrome.declarativeNetRequest.getDynamicRules();

  const removeRuleIds = existingRules.map(rule => rule.id);
  const addRules = [];

  const isValidId = /^[a-zA-Z0-9_-]{1,128}$/.test(profileId);
  const isValidKey = /^[a-fA-F0-9]{64}$/.test(profileKey);

  if (isValidId && isValidKey) {
    for (const domain of new Set(domains)) {
      if (!/^[a-zA-Z0-9.-]+$/.test(domain)) {
        continue;
      }

      const hasPermission = await chrome.permissions.contains({
        origins: [`https://${domain}/*`]
      });

      if (!hasPermission) {
        continue;
      }

      addRules.push({
        id: addRules.length + 1,
        priority: 1,
        action: {
          type: "modifyHeaders",
          requestHeaders: [
            {
              header: "X-Profile-ID",
              operation: "set",
              value: profileId
            },
            {
              header: "X-Profile-Key",
              operation: "set",
              value: profileKey
            }
          ]
        },
        condition: {
          urlFilter: `|https://${domain}/`,
          resourceTypes: [
            "main_frame",
            "xmlhttprequest"
          ]
        }
      });
    }
  }

  await chrome.declarativeNetRequest.updateDynamicRules({
    removeRuleIds,
    addRules
  });
}

let updateQueue = Promise.resolve();

function refreshRules() {
  updateQueue = updateQueue
    .then(updateRules)
    .catch(() => {
      console.error("Failed to update profile header rules.");
    });
}

chrome.runtime.onInstalled.addListener(refreshRules);
chrome.runtime.onStartup.addListener(refreshRules);

chrome.storage.onChanged.addListener((changes, areaName) => {
  if (
    (areaName === "sync" && (changes.profileId || changes.domains)) ||
    (areaName === "local" && changes.profileKey)
  ) {
    refreshRules();
  }
});

chrome.permissions.onAdded.addListener(refreshRules);
chrome.permissions.onRemoved.addListener(refreshRules);