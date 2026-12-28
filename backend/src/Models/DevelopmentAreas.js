import mongoose from "mongoose";
const { Schema } = mongoose;
const developmentAreasSchema = new Schema({
    name:{
        type: String,
        required: true,
        trim: true,
    },
    description:{
        type: String,
        trim: true,
    },
    technologies:{
        type: [String],
        trim: true,
    }
})
export default mongoose.model("DevelopmentAreas", developmentAreasSchema);
