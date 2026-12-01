import dotenv from "dotenv";
import path from "path";

dotenv.config({
    path: path.join(process.cwd(), ".env"),
});

const config = {
    node_env: process.env.NODE_ENV,
    port: process.env.PORT,
    db_connection_string: process.env.DATABASE_URL,
    jwt_secret_key: process.env.JWT_SECRET_KEY as string,
};

export default config;
