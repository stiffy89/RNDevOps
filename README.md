# RNDevOps

A small generic Expo (React Native) app. It is built and shipped from GitHub Actions with EAS CLI.

The one screen shows what is running: app version, update channel, runtime version, and whether this is the bundle embedded in the build or an over-the-air (OTA) update. It also has a **Check for update** button. To see a deploy land on a phone, edit `RELEASE_NOTE` in [App.tsx](App.tsx) and push.

- Expo SDK 58 · React Native 0.88 · TypeScript
- `expo-updates` with `runtimeVersion: { policy: "fingerprint" }`
- EAS profiles: `development`, `preview`, `production` ([eas.json](eas.json))
- Workflows: [rn-ci.yml](.github/workflows/rn-ci.yml), [rn-deploy.yml](.github/workflows/rn-deploy.yml), [rn-e2e.yml](.github/workflows/rn-e2e.yml)

## Run it locally

```bash
npm install
npm start            # Expo dev server; scan the QR with Expo Go
npm run lint
npm run typecheck
npm run bundle:check # what CI runs: a production JS bundle for android + ios
npm run runtime:android  # print the fingerprint runtime version
```

## End-to-end test (Maestro)

[.maestro/smoke.yaml](.maestro/smoke.yaml) launches the app, checks the release screen renders every row, then taps **Check for update** and waits for a result. It drives an installed build, so install a preview APK on an emulator or device first (see "Trying the loop" below).

```bash
curl -fsSL "https://get.maestro.mobile.dev" | bash   # one-time install (needs Java 17+)
maestro test .maestro/ -e APP_ID=<app id>             # runs every flow in the folder
maestro studio                                        # optional: inspect elements and build steps interactively
```

`APP_ID` is the Android package or the iOS bundle identifier from [app.json](app.json), whichever platform you're testing. If you change `RELEASE_NOTE` in [App.tsx](App.tsx), update the matching line in the flow.

### In CI

[rn-e2e.yml](.github/workflows/rn-e2e.yml) has one job per platform. Neither needs secrets:

- **android** (`ubuntu-latest`): builds a release APK, boots an Android emulator, installs it and runs `maestro test .maestro/`. About 15–20 minutes.
- **ios** (`macos-latest`): builds a release `.app` for the simulator with `xcodebuild` (unsigned, so no Apple credentials), boots an iPhone simulator, installs it and runs the same flows. Expect 20–30 minutes. macOS runners are free for public repos but billed at a much higher rate for private ones.

Each job reads its app id from `app.json` and passes it as `APP_ID`. They're too slow to run on every PR, so they don't run in **rn-ci**. Instead **rn-deploy** runs them before every production build: on each push to `main`, and on manual runs with profile `production`. Only the platform being built is tested: an `android` build runs just the emulator job, an `ios` build just the simulator job, and `all` runs both in parallel. If a job fails, no build starts. Preview builds and OTA updates don't run them.

Because this happens after the merge, a failing test doesn't stop the code reaching `main`; it only stops the build. To catch a failure before merging, run rn-e2e by hand on the PR branch (**Run workflow** in the Actions tab, then pick the branch and the platform).

Each job uploads an artifact (`maestro-results-android`, `maestro-results-ios`) with the screenshots, a JUnit report and Maestro's logs. Download it from the run's summary page to see why a flow failed.

## How shipping works

```
PR ──► rn-ci ──► lint · typecheck · expo-doctor · bundle · runtime version summary
                └─► eas update --branch <pr-branch>   → QR code comment on the PR

push development ──► rn-ci ──► the same checks   (no deploy)
push main        ──► rn-deploy ──► rn-e2e: Maestro on Android emulator + iOS simulator
                                   └─► (if they pass) eas build --profile production --platform all

manual (Run workflow) ──► rn-deploy ──► eas update  --channel preview|production
                                    └─► eas build   --profile preview|production [--auto-submit]
                                                    (production runs rn-e2e first)
```

There are two kinds of release:

| | `eas update` (OTA) | `eas build` (binary) |
|---|---|---|
| Ships | JS bundle + assets | New .apk/.aab/.ipa |
| When | Any JS/TS/asset change | A native change: new native module, `app.json` change, SDK bump |
| Speed | About 1 minute; users get it on the next launch | 10–30 min on EAS servers, then install or store review |
| Trigger here | Manual `workflow_dispatch` | Automatic on push to `main` (production), or manual |

### Runtime version (why the fingerprint matters)

A build only accepts updates with the **same runtime version**. The `fingerprint` policy hashes everything native: installed native packages, `app.json`, assets referenced by config, and even `package.json` scripts. If a commit changes the fingerprint, `eas update` still publishes, but no existing install will take it. That commit needs a new `eas build`.

`rn-ci` writes the android/ios runtime versions to the job summary, so a PR shows when it needs a new build.

### Profiles, channels and environments

| Profile | Distribution | Channel | EAS env | GitHub env |
|---|---|---|---|---|
| `development` | internal (dev client) | — | development | — |
| `preview` | internal (Android APK) | `preview` | preview | `rn-preview` |
| `production` | store | `production` | production | `rn-production` |

A build made with profile X listens on channel X. `eas update --channel X` reaches only those builds.

## One-time setup

1. **Pick real app identifiers.** In [app.json](app.json), replace `com.example.rndevops` (`ios.bundleIdentifier` and `android.package`) with one you own. They can't easily change after the first store upload.
2. **Link the project to Expo.** This writes `extra.eas.projectId` and `updates.url` into `app.json`:
   ```bash
   npx eas-cli@latest login
   npx eas-cli@latest init
   npx eas-cli@latest update:configure
   ```
3. **Do one interactive build locally.** This creates and stores signing credentials on EAS, so CI can build non-interactively afterwards:
   ```bash
   npx eas-cli@latest build --profile preview --platform android
   ```
   iOS needs a paid Apple Developer account. Run the same command with `--platform ios` and let EAS manage the certificates.
4. **Give GitHub an Expo token.** Create one at expo.dev → Account settings → Access tokens (a robot user token is best), then:
   ```bash
   gh secret set EXPO_TOKEN
   ```
5. **GitHub environments.** The deploy jobs use `rn-preview` and `rn-production`. GitHub creates them on first use. Add *required reviewers* to `rn-production` so production OTA updates and builds need approval.
6. **Protect the branches.** In the repo's Settings → Branches (or Rules), protect `development` and `main` and require the status check **`checks`**. It only appears in the list after rn-ci has run once on a PR. The Maestro tests aren't a PR check; they run in rn-deploy before production builds.
7. **(Optional) Runtime env vars.** Put them in EAS, not GitHub, so builds and updates read the same values:
   ```bash
   npx eas-cli@latest env:create --environment preview --name EXPO_PUBLIC_API_URL --value https://...
   ```
8. **(Optional) Store submit.** `build-and-submit` uses the `production` submit profile. Android: upload the first AAB to Play Console by hand once, then add a Google service account key to EAS. iOS: add `ascAppId` under `submit.production.ios` in `eas.json`.

## Trying the loop

1. Run **rn-deploy** → action `build`, profile `preview`, platform `android`. Install the APK from the link on expo.dev.
2. Change `RELEASE_NOTE` in `App.tsx`, open a PR to `development`, and merge it. rn-ci runs the checks again on `development`.
3. Run **rn-deploy** → action `update`, profile `preview` (choose `development` in "Use workflow from") to publish to the `preview` channel. Close and reopen the app twice (the first launch downloads, the second runs it), or tap **Check for update**. The **Running** row switches from "Embedded bundle" to "OTA update …".
4. To roll back, republish an earlier update from expo.dev → Updates (or `npx eas-cli@latest update:republish`, see `--help`).
