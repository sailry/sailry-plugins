# Changes

## 0.1.8

- Raise `replay_bytes` from 112 KiB to 768 KiB to avoid premature compaction when resuming sessions after a disconnect or cancel.

## 0.1.7

- Query and display Antigravity account usage directly from the plugin in Models settings and the conversation footer.

## 0.1.6

- The model now requests tools listed by the host even though its built-in tools are disabled.

## 0.1.5

- A malformed tool call is repaired where possible or asked for again in the same session, up to twice, before the reply fails.

## 0.1.4

- One agy process serves up to eight requests at once, each conversation in its own agy session; parallel delegations beyond that wait instead of failing.

## 0.1.3

- Resume the agy session after a restart and compact it with /compact where offered; compaction follows the model’s context window.

## 0.1.2

- Group reported xhigh variants under their model’s reasoning levels.

## 0.1.1

- Ask to accept the account risk before adding the channel

## 0.1.0

- Use Antigravity models through the installed, signed-in agy CLI
