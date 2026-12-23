# Team handover

Project 26PB73 • Riyaz M, Syed Owais, Naveen M

The working folder was an extracted archive without .git. The teammate repository was left untouched. A pre-edit checkpoint remains at E:\Luma-Final\Luma-v11-checkpoint. Keep the checkpoint private. The handover ZIP is a complete application snapshot including the built frontend and source, excluding credentials, virtual environments, node_modules and test screenshots.

## Run and rebuild

1. Extract the ZIP to a fresh folder. Use Python 3.12 on Windows. Launch START-DEMO.cmd. The script uses an existing compatible virtual environment or installs backend/requirements.txt in a new one. Allow time for installation on a new computer.
2. For development install Node and npm. From the root run the following with the project Python environment activated.

```powershell
npm.cmd --prefix frontend ci
python frontend/bundle-studio.py
npm.cmd --prefix frontend run build
python -m pytest backend/tests -q
Get-ChildItem frontend/test-*.mjs | ForEach-Object { node $_.FullName }
python audit_letters.py
```

3. With the offline server running, use installed Chrome for the optional browser checks. Install playwright-core separately to avoid changing the application lockfile.

```powershell
npm.cmd install --prefix ../Luma-check-tools playwright-core
$env:NODE_PATH=(Resolve-Path ../Luma-check-tools/node_modules).Path
node frontend/smoke.cjs
node frontend/check-playback.cjs
```

## Integrate under version control

Clone https://github.com/syedowais24/ai-tutor to a new folder. Create a branch with `git switch -c handover/luma-26pb73`. Compare the extracted project with that checkout using VS Code folder comparison. Merge the baseline v11 assets and changed source files, preserving any newer teammate work. Do not replace the .git folder. Include the dictionary attribution, licence files and model provenance. Rebuild the frontend, run the checks, then review `git status --short` and `git diff --stat`. Stage reviewed source and required assets individually. Exclude secrets, test recordings, environments, node_modules and build caches. Check hosting limits for media before publishing a branch for review. Do not push to main.

## Maintenance map

- Startup, credentials and isolation live in launch_demo.py, google_lab.py and backend/app/api/school.py.
- Active sources live in frontend/public/studio. Change demo.js for prepared examples and canvas templates, reader.js for routing, school.js for chapter retrieval, follow10.js for sign playback and sign.mjs for camera composition.
- frontend/bundle-studio.py regenerates classroom11.js and scene-player.js. Edit the original modules and frontend/src/legacy-player.jsx. classroom9.js and classroom10.js are historical bundles.
- See [architecture](ARCHITECTURE.md), [deployment](DEPLOYMENT.md), [evaluation](MODEL-EVALUATION.md) and [tests](TEST-RESULTS.md).
