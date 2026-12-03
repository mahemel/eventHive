import app from "./app";
import config from "./config/env";
import { initDB } from "./config/db";

const port = config.port;
const main = () => {
    try {
        initDB();
        app.listen(port, () => {
            console.log(`The EventHive server is running on the port: ${port}`);
        });
    } catch (error) {
        console.error("Failed to connect server", error);
    }
};

main();
