# Privacy Policy

**Extension:** Profile Header  
**Developer:** Soft-Go  
**Last updated:** November 30, 2026

## Data Collection

Profile Header does not collect, sell, or share user data
with the developer or third-party analytics services.

The extension does not track browsing activity.

## Data Storage

The extension stores the following user-defined settings:

- Profile identifier.
- Profile secret key.
- List of authorized domains.

Profile identifiers and authorized domains may be
synchronized through Chrome Sync.

Secret keys are stored locally using chrome.storage.local
and are not synchronized.

Local storage is not encrypted.

## Data Transmission

The extension sends the following HTTP headers:

- X-Profile-ID
- X-Profile-Key

These headers are transmitted only to HTTPS websites
explicitly authorized by the user.

The extension does not send data to developer-operated
servers.

## Permissions

- storage: stores extension settings.
- declarativeNetRequestWithHostAccess: modifies HTTP
  request headers for authorized websites.
- Optional host permissions: allow access only to
  websites explicitly approved by the user.

## User Control

Users can modify or delete their settings, revoke website
permissions, and uninstall the extension at any time.

Users should authorize only trusted websites.

## Third-Party Services

The extension does not include analytics, advertising,
tracking services, or external dependencies.

## Contact

Questions regarding this privacy policy can be submitted
through the project's GitHub repository:

https://github.com/soft-go-ru/profile-header/issues

## License

Profile Header is open-source software released under
the MIT License.

Copyright (c) 2026 Soft-Go.
