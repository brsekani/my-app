import { isValidPhoneNumber } from "react-phone-number-input";
import * as Yup from "yup";

const passwordRules = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/;

const passwordValidation = (label = "Password") =>
  Yup.string()
    .min(5, `${label} must be at least 5 characters`)
    .test("password-rules", function (value) {
      if (!value) {
        return this.createError({ message: `${label} is required` });
      }

      const missing: string[] = [];

      if (!/[A-Z]/.test(value)) missing.push("one uppercase letter");
      if (!/[a-z]/.test(value)) missing.push("one lowercase letter");
      if (!/[0-9]/.test(value)) missing.push("one number");

      if (missing.length === 0) return true;

      return this.createError({
        message: `${label} must contain at least ${missing.join(", and ")}`,
      });
    })
    .required(`${label} is required`);

export const basicSchema = Yup.object().shape({
  firstName: Yup.string()
    .min(2, "First name must be at least 2 characters")
    .max(25, "First name is too long")
    .required("First name is required"),

  lastName: Yup.string()
    .min(2, "Last name must be at least 2 characters")
    .max(25, "Last name is too long")
    .required("Last name is required"),
  email: Yup.string().email("Invalid email").required(" Email is required"),
  password: passwordValidation("Password"),
  confirmPassword: Yup.string()
    .oneOf([Yup.ref("password")], "Passwords must match")
    .required("Confirm Password is required"),
});

export const whatsappSchema = Yup.object({
  whatsapp: Yup.string()
    .required("Phone number is required")
    .test("is-valid-phone", "Invalid phone number", (value) =>
      value ? isValidPhoneNumber(value) : false,
    ),
});

export const loginSchema = Yup.object().shape({
  email: Yup.string().email("Invalid email").required(" Email is required"),
  password: passwordValidation("Password"),
});

export const forgotPasswordSchema = Yup.object().shape({
  email: Yup.string().email("Invalid email").required(" Email is required"),
});

export const productSchema = Yup.object({
  images: Yup.array()
    .min(1, "At least one image is required")
    .max(3, "You can only upload 3 images"),

  productName: Yup.string().trim().required("Product name is required"),

  description: Yup.string().trim().required("Description is required"),

  stockQuantity: Yup.string().when("unlimitedStock", {
    is: false,
    then: (schema) =>
      schema
        .required("Stock quantity is required")
        .matches(/^[1-9][0-9]*$/, "Enter a valid quantity")
        .test(
          "positive",
          "Stock quantity must be at least 1",
          (value) => Number(value) >= 1,
        ),
    otherwise: (schema) => schema.notRequired(),
  }),

  category: Yup.string().notRequired(),

  price: Yup.string()
    .required("Price is required")
    .test("greater-than-zero", "Price must be greater than 0", (value) => {
      if (!value) return false;

      const numericValue = Number(value.replace(/,/g, ""));

      return numericValue > 0;
    }),
});

export const profileSchema = Yup.object({
  firstName: Yup.string().trim().required("First name is required"),

  lastName: Yup.string().trim().required("Last name is required"),

  email: Yup.string()
    .trim()
    .email("Enter a valid email address")
    .required("Email is required"),

  whatsapp: Yup.string()
    .required("Phone number is required")
    .test("is-valid-phone", "Invalid phone number", (value) =>
      value ? isValidPhoneNumber(value) : false,
    ),

  shopName: Yup.string().trim().required("Shop name is required"),

  shopBio: Yup.string().required("Shop bio is required"),
});

export const changePasswordSchema = Yup.object({
  currentPassword: Yup.string().required("Current password is required"),

  newPassword: passwordValidation("New password"),

  confirmPassword: Yup.string()
    .oneOf([Yup.ref("newPassword")], "Passwords do not match")
    .required("Please confirm your password"),
});

export const resetPasswordSchema = Yup.object().shape({
  password: Yup.string()
    .min(8, "Password must be at least 8 characters")
    .test("password-rules", function (value) {
      if (!value) {
        return this.createError({ message: "Password is required" });
      }

      const missing: string[] = [];

      if (!/[A-Z]/.test(value)) missing.push("one uppercase letter");
      if (!/[a-z]/.test(value)) missing.push("one lowercase letter");
      if (!/[0-9]/.test(value)) missing.push("one number");
      // Optional check for special character if desired, matching your UI bullet point
      if (!/[!@#$%^&*(),.?":{}|<>]/.test(value))
        missing.push("at least special character");

      if (missing.length === 0) return true;

      return this.createError({
        message: `Password must contain: At least ${missing.join(", ")}`,
      });
    })
    .required("Password is required"),

  confirmPassword: Yup.string()
    .oneOf([Yup.ref("password")], "Passwords don't match. Try again.")
    .required("Confirm Password is required"),
});

export const categorySchema = Yup.object({
  name: Yup.string()
    .trim()
    .required("Category name is required")
    .min(2, "Category name must be at least 2 characters")
    .max(50, "Category name cannot exceed 50 characters"),
});
