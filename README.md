# ivin-plugins

The plugins I use every day in [ivin](https://github.com/pchmn-labs/ivin) and that do not ship with it. They are personal plugins, shared as they are: use them, copy them, or read them as examples of what the plugin API can do. They come without support.

## Plugins

| Plugin | What it adds | Needs |
| --- | --- | --- |
| [`pr-status`](pr-status/README.md) | A card above the composer for each pull request of the session: checks, approvals, and buttons to fix the CI, fix the conflicts, merge, or delete the branch | |
| [`copilot-review`](copilot-review/README.md) | GitHub Copilot's review in that card: request it, read its open issues, and send them to the agent | `pr-status` |
| [`coderabbit-review`](coderabbit-review/README.md) | CodeRabbit's unresolved review threads in that card, and a button to send them to the agent | `pr-status` |
| [`macroscope-review`](macroscope-review/README.md) | Macroscope's verdict and unresolved review threads in that card, and a button to send them to the agent | `pr-status` |
| [`simulator`](simulator/README.md) | iOS simulators and Android emulators, shown and controlled beside the chat | Node.js, and Xcode or the Android SDK |

The three review plugins draw in a slot that `pr-status` declares: without it, they show nothing.

## Install

You need a version of ivin newer than 0.1.0-beta.8, and, for every plugin but `simulator`, the [GitHub CLI](https://cli.github.com) (`gh`), signed in.

```sh
ivin plugin install https://github.com/pchmn-labs/ivin-plugins --path pr-status
ivin plugin install https://github.com/pchmn-labs/ivin-plugins --path copilot-review
ivin plugin install https://github.com/pchmn-labs/ivin-plugins --path coderabbit-review
ivin plugin install https://github.com/pchmn-labs/ivin-plugins --path macroscope-review
ivin plugin install https://github.com/pchmn-labs/ivin-plugins --path simulator
```

A plugin runs once you trust it in ivin, which shows the permissions it asks for. `ivin plugin update <id>` gets its latest version, and asks for your trust again when its files changed.

## Work on a plugin

Clone this repository and link a plugin's folder into your plugins folder. ivin loads it again when you edit it, without asking for your trust.

```sh
git clone https://github.com/pchmn-labs/ivin-plugins
ln -s "$PWD/ivin-plugins/pr-status" ~/.ivin/plugins/pr-status
ivin plugin check pr-status   # type-checks it
ivin plugin logs pr-status    # its reloads, failures and console output
```

A linked plugin and an installed one cannot have the same id: uninstall the other one first.

## License

[MIT](LICENSE)
