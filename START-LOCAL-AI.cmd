@echo off
setlocal
cd /d "%~dp0"
echo Supervised local demonstration. No cloud API key is required.
where ollama >nul 2>nul || goto missing
ollama show qwen2.5:3b >nul 2>nul || goto missing
set LUMA_LOCAL_HELP=1
set "OLLAMA_BASE_URL=http://127.0.0.1:11434"
set "OLLAMA_MODEL=qwen2.5:3b"
call START-DEMO.cmd
exit /b %errorlevel%
:missing
echo Install and start Ollama, then run ollama pull qwen2.5:3b before launching this file.
echo Use START-DEMO.cmd for the built-in lessons without Ollama.
pause
exit /b 1
