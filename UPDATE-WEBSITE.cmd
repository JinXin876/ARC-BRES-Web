@echo off
setlocal
pushd "%~dp0"
set "WEBSITE_PYTHON="
set "WEBSITE_PY_ARGS="
call :check_python "%~dp0.venv\Scripts\python.exe"
if not defined WEBSITE_PYTHON call :check_python "%USERPROFILE%\.cache\codex-runtimes\codex-primary-runtime\dependencies\python\python.exe"
if not defined WEBSITE_PYTHON call :check_python "python"
if not defined WEBSITE_PYTHON (
    py -3 -c "import sys; assert sys.version_info >= (3, 10)" >nul 2>&1
    if not errorlevel 1 (
        set "WEBSITE_PYTHON=py"
        set "WEBSITE_PY_ARGS=-3"
    )
)
if not defined WEBSITE_PYTHON (
    echo Python 3.10 or newer was not found.
    echo Install Python from https://www.python.org/downloads/ and enable Add Python to PATH.
    set "WEBSITE_EXIT=1"
    goto finish
)
echo Using Python: "%WEBSITE_PYTHON%"
"%WEBSITE_PYTHON%" %WEBSITE_PY_ARGS% -B "%~dp0scripts\update_website.py" %*
set "WEBSITE_EXIT=%errorlevel%"
if "%WEBSITE_EXIT%"=="0" if "%~1"=="" start "" "%~dp0website\index.html"
:finish
if not "%~1"=="--no-pause" pause
popd
exit /b %WEBSITE_EXIT%

:check_python
if defined WEBSITE_PYTHON exit /b
"%~1" -c "import sys; assert sys.version_info >= (3, 10)" >nul 2>&1
if not errorlevel 1 set "WEBSITE_PYTHON=%~1"
exit /b
