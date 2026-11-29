import app from "./app";
import config from "./config";
import { initDB } from "./db";

const port = config.port;
const main = () => {
    initDB();
    app.listen(port, () => {
        console.log(`The EventHive server is running on the port: ${port}`);
    });
};

main();
