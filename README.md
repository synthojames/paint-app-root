--- A simple paint application for Root App ---
Allows for multiple users to collaborate on whiteboards. with multiple boards/pages.

Prerequisites;

Root DEV key, node and NPM installed

To install, clone the repo, create a .env file with your DEV KEY in PaintApp/server/

Then run the following commands;
NPM INSTALL
npm run build --workspace=@paintapp/networking
npm run build --workspace=@paintapp/server

Then you can start the server with
npm run server --workspace=@paintapp/server
in a seperate terminal, start the client for testing with
npm run client --workspace=@paintapp/client

--- Known Bugs/Limitations --- 
- Light/Dark mode is broken
- Currently capped at 10,000 operations.
- UI needs polish -> color picker, delete confirmation window
- Anyone can delete/create boards