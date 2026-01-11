import mongoose from "mongoose";

const connectMongoDB = async (url) => {
  return mongoose.connect(url);
};

export default connectMongoDB;
