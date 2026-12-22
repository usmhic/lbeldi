# 4. Where to go next

You've run Lbeldi, followed an order through every layer and changed it safely. That's most of
what working on it involves. Some ways to keep going:

## Read

| If you want to…                                   | Read                                            |
| ------------------------------------------------- | ----------------------------------------------- |
| see the whole map: modules, data model, decisions | [Architecture](../architecture.md)              |
| know how it runs in production and grows          | [Scaling and hosting](../scaling.md)            |
| learn every script, test and debugging trick      | [Development](../development.md)                |
| understand CMI and add a payment gateway          | [Payments](../payments.md)                      |
| call the API from your own code                   | [API client example](../../examples/api-client) |

## Build

Ideas that touch one or two layers, good for a first pull request:

- **A translation pass.** Read the website in a language you speak and fix what sounds wrong
  (`packages/shared/src/messages/`).
- **An empty state.** Find a page that shows a blank area when there's nothing to list, and give
  it a friendly message.
- **A test.** Pick a function in `apps/web/src/lib/` or `packages/shared/src/` and cover a case
  nobody has tested.
- **Something from "Not done yet"** in the [README](../../README.md), such as password reset.
  Open an issue first to agree on the approach.

## Contribute

1. Read [CONTRIBUTING.md](../../CONTRIBUTING.md): branch from `main`, Conventional Commits,
   `pnpm check` before you push.
2. Using an AI coding assistant? Point it at [AGENTS.md](../../AGENTS.md), and review what it
   writes as carefully as your own code.
3. Open a pull request against `main` and fill in the template.

Thanks for learning your way around Lbeldi. The cooperatives will be glad you did. 🌿
