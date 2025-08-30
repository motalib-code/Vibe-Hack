@echo off
echo Installing Devnovate Blog Platform...
echo.

echo Installing backend dependencies...
npm install
if %errorlevel% neq 0 (
    echo Error installing backend dependencies
    pause
    exit /b 1
)

echo.
echo Installing frontend dependencies...
cd client
npm install
if %errorlevel% neq 0 (
    echo Error installing frontend dependencies
    pause
    exit /b 1
)
cd ..

echo.
echo Installation completed successfully!
echo.
echo To start the development servers:
echo 1. Backend: npm run server
echo 2. Frontend: npm run client
echo 3. Both: npm run dev
echo.
echo Make sure to create a .env file with your configuration!
echo.
pause
