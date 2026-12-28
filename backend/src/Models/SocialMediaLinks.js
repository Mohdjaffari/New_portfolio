import mongoose from "mongoose";
const { Schema } = mongoose;
const REGEX={
     url: /^https?:\/\/(?:[\w-]+\.)+[a-zA-Z]{2,}(?::\d{1,5})?(?:[/?#][^\s]*)?$/,
     platform: /^[a-zA-Z0-9_]+$/,
}
const validateUrl = {
    validator: (value)  => !value || REGEX.url.test(value),
    message: "Please provide a valid HTTP or HTTPS URL.",
}
const socialMediaLinksSchema = new Schema({
 platform: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      match: REGEX.platform,
    },

    url: {
      type: String,
      required: true,
      trim: true,
      validate: validateUrl,
    },
})
export default mongoose.model("SocialMediaLinks", socialMediaLinksSchema);
