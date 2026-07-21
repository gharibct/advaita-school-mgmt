import { z } from "zod";

export const emailSchema = z.string().trim().min(1, "Email is required").email("Enter a valid email address.");

export const mobileSchema = z
  .string()
  .trim()
  .min(1, "Mobile number is required")
  .regex(/^\+?[0-9\s-]{10,15}$/, "Enter a valid mobile number.");

export const identifierSchema = z
  .string()
  .trim()
  .min(1, "Enter your email or mobile number.");

export const youtubeVideoIdSchema = z
  .string()
  .trim()
  .min(1, "YouTube video ID is required.")
  .regex(/^[A-Za-z0-9_-]{6,20}$/, "Enter a valid YouTube video ID.");

