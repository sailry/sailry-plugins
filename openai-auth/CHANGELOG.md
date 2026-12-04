## 0.1.8

- Rename display label to ChatGPT OAuth and clarify subscription model description

## 0.1.7

- Declare ChatGPT OAuth and ChatGPT SIWC model provider presets directly in the plugin

## 0.1.6

- Normalize SIWC refresh timestamps to milliseconds without changing token lifetimes

## 0.1.5

- Use a new plugin icon

## 0.1.4

- Add browser sign-in with PKCE and the fixed local callback
- Support pasted callback addresses when the local port is unavailable
- Replace device-code sign-in with browser authorization

## 0.1.3

- Keep OAuth and SIWC names in their original form and clarify model sign-in descriptions

## 0.1.2

- Allow explicit sign-in to replace the account while preserving strict refresh identity checks
- Expose an optional account email

## 0.1.1

- Read Codex device-token account metadata without imposing SIWC OIDC verification
- Preserve SIWC identity verification and existing credential bindings

## 0.1.0

- Provide existing account authorization through the shared private authentication services
