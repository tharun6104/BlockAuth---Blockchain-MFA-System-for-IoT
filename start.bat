@echo off
echo.
echo  =============================================
echo   BlockAuth System Startup
echo  =============================================
echo.
echo  Starting Hardhat blockchain node...
start "Hardhat Node" cmd /k "cd blockchain && npx hardhat node"

timeout /t 4 /nobreak > nul

echo  Deploying smart contract...
cd blockchain
call npx hardhat run scripts/deploy.js --network localhost
cd ..

echo.
echo  Starting backend API...
start "BlockAuth Backend" cmd /k "cd backend && npm run dev"

timeout /t 3 /nobreak > nul

echo  Starting React dashboard...
start "BlockAuth Dashboard" cmd /k "cd dashboard && npm start"

echo.
echo  =============================================
echo   All services started!
echo   Dashboard : http://localhost:3000
echo   Backend   : http://localhost:3001
echo   Blockchain: http://localhost:8545
echo  =============================================
echo.
pause