# Working on Pathora

## Branches

| Branch | What lives there |
|---|---|
| `master` | Released code. Tags `v*` are cut here and build the APK. |
| `develop` | The next version. Feature branches start here and merge back. |
| `release/x.y` | Fixes for a version that is already out. |

Name branches `feature/…`, `fix/…` or `docs/…`, open a pull request into `develop`, and merge once CI is green.

## Commits

Title only, [Conventional Commits](https://www.conventionalcommits.org): `feat(ui): add stepper`.

## Imports

One alias per layer, no relative paths. A layer imports only the ones below it, and a test enforces it.

| Alias | Holds | May import |
|---|---|---|
| `@domain` | route planning, file formats (pure TypeScript) | nothing else |
| `@data` | online sources, encrypted database | `@domain` |
| `@i18n` | translations | `@domain` |
| `@ui` | design system | `@i18n` |
| `@hooks` | shared React hooks | `@data` `@domain` `@i18n` |
| `@features` | screens | all of the above |

## Before a pull request

```bash
npm run typecheck
```

```bash
npm test
```
