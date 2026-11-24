// background.js

async function updateRules() {
  const { profileId = "", domains = [] } =
    await chrome.storage.sync.get({
      profileId: "",
      domains: []
    });

  const existingRules =
    await chrome.declarativeNetRequest.getDynamicRules();

  const removeRuleIds = existingRules.map(rule => rule.id);
  const addRules = [];

  if (profileId && /^[a-zA-Z0-9_-]{1,128}$/.test(profileId)) {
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

function refreshRules() {
  updateRules().catch(console.error);
}

chrome.runtime.onInstalled.addListener(refreshRules);
chrome.runtime.onStartup.addListener(refreshRules);

chrome.storage.onChanged.addListener((changes, areaName) => {
  if (areaName === "sync") {
    refreshRules();
  }
});

chrome.permissions.onAdded.addListener(refreshRules);
chrome.permissions.onRemoved.addListener(refreshRules);