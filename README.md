# Profile Header

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
![Version](https://img.shields.io/badge/version-0.0.2-blue)
![Manifest](https://img.shields.io/badge/Manifest-V3-green)

A lightweight, open-source Chrome extension that sends profile-specific HTTP headers to authorized websites.

## Features

- Profile-specific HTTP headers.
- Custom profile identifiers.
- Secure 256-bit secret key generation.
- Website allowlist.
- HTTPS-only communication.
- Local secret key storage.
- Profile settings synchronization.
- Light and dark theme support.
- No external dependencies.
- No analytics or tracking.

## HTTP Headers

The extension sends the following headers to authorized websites:

```http
X-Profile-ID: 1
X-Profile-Key: <secret-key>
```

## Installation

1. Download or clone this repository.
2. Open `chrome://extensions/`.
3. Enable Developer mode.
4. Click Load unpacked.
5. Select the extension directory.

## Configuration

1. Open the extension settings.
2. Enter or generate a Profile ID.
3. Enter or generate a Profile Key.
4. Add authorized domains.
5. Save settings.

## Security

- Headers are sent only to explicitly authorized HTTPS websites.
- Secret keys are generated using the Web Crypto API.
- Secret keys are stored locally and are not synchronized.
- Local storage is not encrypted.
- Websites must validate both the profile identifier and secret key.
- Only authorize trusted websites.

## Privacy

Profile Header does not collect analytics or track browsing activity.

Profile identifiers and authorized domains may be synchronized through Chrome. Secret keys are stored locally.

## License

Released under the [MIT License](LICENSE).

Copyright (c) 2026 Soft-Go.
