
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const mobileRegex = /^\+?[0-9]{10,15}$/;

const sections = [
  "educationSection",
  "experienceSection",
  "developmentAreasSection",
  "skillsSection",
  "socialMediaLinks",
];

export const validateCreateProfile = (req, res, next) => {
  try {
    const {
      title,
      description,
      mobileNo,
      email,
      location,
      heroSection,
    } = req.body;

    // Required fields
    const requiredFields = {
      title,
      description,
      mobileNo,
      email,
      location,
    };

    for (const [field, value] of Object.entries(requiredFields)) {
      if (
        typeof value !== "string" ||
        !value.trim()
      ) {
        return res.status(400).json({
          success: false,
          message: `${field} is required`,
        });
      }
    }

    // Title validation
    if (title.trim().length < 3 || title.trim().length > 38) {
      return res.status(400).json({
        success: false,
        message: "Title must contain 3 to 38 characters",
      });
    }

    // Description validation
    if (
      description.trim().length < 10 ||
      description.trim().length > 300
    ) {
      return res.status(400).json({
        success: false,
        message: "Description must contain 10 to 300 characters",
      });
    }

    // Mobile validation
    if (!mobileRegex.test(mobileNo.trim())) {
      return res.status(400).json({
        success: false,
        message: "Invalid mobile number",
      });
    }

    // Email validation
    if (!emailRegex.test(email.trim())) {
      return res.status(400).json({
        success: false,
        message: "Invalid email address",
      });
    }

    // Location validation
    if (location.trim().length > 100) {
      return res.status(400).json({
        success: false,
        message: "Location cannot exceed 100 characters",
      });
    }

    // Hero section validation
    if (
      heroSection !== undefined &&
      (
        typeof heroSection !== "object" ||
        heroSection === null ||
        Array.isArray(heroSection)
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Hero section must be an object",
      });
    }

    // Validate related section arrays
    for (const section of sections) {
      if (
        req.body[section] !== undefined &&
        !Array.isArray(req.body[section])
      ) {
        return res.status(400).json({
          success: false,
          message: `${section} must be an array`,
        });
      }

      if (
        Array.isArray(req.body[section]) &&
        req.body[section].some(
          (item) =>
            !item ||
            typeof item !== "object" ||
            Array.isArray(item)
        )
      ) {
        return res.status(400).json({
          success: false,
          message: `Every item in ${section} must be an object`,
        });
      }
    }

    next();

  } catch (error) {
    next(error);
  }
};
