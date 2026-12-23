@echo off
setlocal
cd /d "%~dp0"
set PYTHONUTF8=1
set LLM_PROVIDER=fallback
set DISABLE_UPLOAD=1
set EMBEDDING_PROVIDER=scikit
set DEBUG=False
if not exist "venv\Scripts\python.exe" (
  if exist "%USERPROFILE%\ai-tutor\venv\Scripts\python.exe" (
    set "PY=%USERPROFILE%\ai-tutor\venv\Scripts\python.exe"
  ) else (
    py -3.12 -m venv venv || goto failure
    set "PY=%CD%\venv\Scripts\python.exe"
  )
) else (
  set "PY=%CD%\venv\Scripts\python.exe"
)
"%PY%" -c "import fastapi,uvicorn,httpx,sklearn,numpy,scipy,psutil,dotenv,pydantic,pytest; assert pydantic.__version__.startswith('2.')" >nul 2>&1
if errorlevel 1 (
  echo Creating a private environment in this extracted folder...
  if not exist venv\Scripts\python.exe py -3.12 -m venv venv || goto failure
  venv\Scripts\python.exe -m pip install -r backend\requirements.txt || goto failure
  set "PY=%CD%\venv\Scripts\python.exe"
)
echo Starting the tutor at http://127.0.0.1:8010/studio/
echo Leave this window open. Stop with Ctrl+C.
if /I "%~1"=="--prompt-key" (
  "%PY%" launch_demo.py --google-lab --prompt-key
) else (
  "%PY%" launch_demo.py --google-lab
)
if errorlevel 1 goto failure
exit /b 0
:failure
echo Setup failed. Check Python 3.12 and the first error above.
pause
exit /b 1
