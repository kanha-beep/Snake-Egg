# Heart Snake

A game inspired by the supplied clip: pink snake, dark purple maze, eggs and a heart chamber. The game fills the board without a facecam.

## Web

Install Node.js 20+ and run:

    npm install
    npm run dev

Open http://localhost:3000. Each arrow key press, WASD press, swipe or on-screen button tap moves the snake one step. The snake has 11 units from the start. Pick up the egg, carry it on the sixth body segment to the yellow plate, then enter the heart chamber. Restart after a collision.

## Expo Go

Find your computer's LAN IP address (on Windows, run `ipconfig`). Copy `expo/.env.example` to `expo/.env` and replace the example IP with that address. Keep the phone and computer on the same Wi-Fi network. The Next.js server must be running and reachable on port 3000.

    cd expo
    npm install
    npx expo start

Scan the QR code in Expo Go. The mobile app opens the web game inside a WebView. For use outside your network, deploy the web app over HTTPS and set `EXPO_PUBLIC_GAME_URL` to its public address.

## Scores with Express and MongoDB

Start a local MongoDB instance or use a MongoDB Atlas connection string. Copy `server/.env.example` to `server/.env` and set `MONGODB_URI`. Then:

    cd server
    npm install
    npm run dev

The game offers score saving after a round. Next.js forwards score requests to Express at port 5000. Set `SCORE_API_URL` in the web project's `.env.local` if the API runs elsewhere. Without the score service the game still plays.

## Android build

Expo Go is for development. To create an installable APK later, configure EAS Build for the Expo project and use an Android build profile with `android.buildType: apk`. Set the public HTTPS game URL in the build environment.
"# Snake-Egg" 
