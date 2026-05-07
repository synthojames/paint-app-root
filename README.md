--- A simple paint application for Root App ---

Prerequisites;

Root DEV key, node and NPM installed

To install, clone the repo, create a .env file with your DEV KEY in PaintApp/server/

Then run the following commands;
NPM INSTALL
npm run build --workspace=@paintapp/networking
npm run build --workspace=@paintapp/server

Then you can start the server with
npm run server --workspace=@paintapp/server