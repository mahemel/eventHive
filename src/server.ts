import app from "./app";
import config from "./config";

const port = config.port;
const main = () => {
    app.listen(port, () => {
        console.log(`The EventHive server is running on the port: ${port}`);
    });
};

main();
