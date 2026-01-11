import dotenv from "dotenv";
import express from "express";
import connectMongoDB from "./connection.js"
import userRouter from "./Routes/user.routes.js";
import { authMiddleware } from "./Middleware/auth.middleware.js";

dotenv.config();
const app = express();
const port = process.env.PORT || 8000;



 //connection of the mongodb
connectMongoDB(process.env.MONGODB_URL)
  .then(() => {
    console.log("MongoDB connected");
  })
  .catch((err) => {
    console.error("MongoDB connection failed:", err);
  });


   //middlewares
  app.use(express.json())
  app.use(authMiddleware)
  app.use("/users", userRouter);




app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});
