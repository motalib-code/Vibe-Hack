#!/bin/bash

echo "Installing Devnovate Blog Platform..."
echo

echo "Installing backend dependencies..."
npm install
if [ $? -ne 0 ]; then
    echo "Error installing backend dependencies"
    exit 1
fi

echo
echo "Installing frontend dependencies..."
cd client
npm install
if [ $? -ne 0 ]; then
    echo "Error installing frontend dependencies"
    exit 1
fi
cd ..

echo
echo "Installation completed successfully!"
echo
echo "To start the development servers:"
echo "1. Backend: npm run server"
echo "2. Frontend: npm run client"
echo "3. Both: npm run dev"
echo
echo "Make sure to create a .env file with your configuration!"
echo
