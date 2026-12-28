import mongoose from "mongoose";
import HeroSection from "./HeroSection.js";
import Education from "./Education.js";
import Experience from "./Experience.js";
import DevelopmentAreas from "./DevelopmentAreas.js";
import Skills from "./Skills.js";
import SocialMediaLinks from "./SocialMediaLinks.js";
const {Schema} = mongoose;
const profileSchema = new Schema({
    title:{
        type:String,
        required:[true,"Profile title is required"],
        trim:true,
        minlength:[3,"Profile title must be at least 3 characters"],
        maxlength:[38,"Profile title cannot exceed 38 characters"],
    },
    description:{
        type:String,
        required:[true,"Profile description is required"],
        trim:true,
        minlength:[10,"Profile description must be at least 10 characters"],
        maxlength:[300,"Profile description cannot exceed 300 characters"],
    },
    mobileNo:{
        type:String,
        trim:true,
        required:[true,"Mobile number is required"],
    },
    email:{
        type:String,
        required:[true,"Email is required"],
        trim:true,
        lowercase:true,
        match:/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/
    },
    location:{
        type:String,
        required:[true,"Location is required"],
        trim:true,
    },
    profileImage:{
        type:String,
        trim:true,
        default:"",
    },
    heroSection:{
        type:HeroSection.schema,
        default:null,
    },
    educationSection:{
        type:[Education.schema],
        default:[],
    },
    experienceSection:{
        type:[Experience.schema],
        default:[],
    },
    developmentAreasSection:{
        type:[DevelopmentAreas.schema],
        default:[],
    },
    skillsSection:{
        type:[Skills.schema],
        default:[],
    },
    socialMediaLinks:{
        type:[SocialMediaLinks.schema],
        default:[],
    },
});
const Profile = mongoose.model("Profile",profileSchema);
export default Profile;

