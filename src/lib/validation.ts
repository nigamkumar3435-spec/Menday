import { z } from "zod";
import {
  TICKET_CATEGORIES,
  TICKET_PRIORITIES,
  TICKET_STATUSES,
} from "@/lib/constants";

export type FieldErrors = Record<string, string>;

function isRealDate(value: string): boolean {
  const parsed = new Date(`${value}T00:00:00Z`);
  return (
    !Number.isNaN(parsed.getTime()) &&
    parsed.toISOString().slice(0, 10) === value
  );
}

const dateOnly = z
  .string()
  .trim()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a valid date.")
  .refine(isRealDate, "Choose a valid date.");

const targetDateField = z
  .string()
  .trim()
  .refine(
    (value) => value === "" || (/^\d{4}-\d{2}-\d{2}$/.test(value) && isRealDate(value)),
    "Choose a valid target date, or leave it empty.",
  );

export const ticketSchema = z
  .object({
    itemName: z
      .string()
      .trim()
      .min(2, "Give the item a name (at least 2 characters).")
      .max(80, "Keep the item name under 80 characters."),
    ownerName: z
      .string()
      .trim()
      .min(2, "Add the owner's name (at least 2 characters).")
      .max(80, "Keep the owner's name under 80 characters."),
    ownerContact: z
      .string()
      .trim()
      .max(120, "Keep contact details under 120 characters."),
    category: z.enum(TICKET_CATEGORIES, { message: "Choose a category." }),
    status: z.enum(TICKET_STATUSES, { message: "Choose a status." }),
    priority: z.enum(TICKET_PRIORITIES, { message: "Choose a priority." }),
    receivedOn: dateOnly,
    targetDate: targetDateField,
    issue: z
      .string()
      .trim()
      .min(10, "Describe the problem in at least 10 characters.")
      .max(1000, "Keep the problem description under 1,000 characters."),
  })
  .superRefine((data, ctx) => {
    if (data.targetDate && data.targetDate < data.receivedOn) {
      ctx.addIssue({
        code: "custom",
        path: ["targetDate"],
        message: "Target date must be on or after the intake date.",
      });
    }
  });

export type TicketInput = z.infer<typeof ticketSchema>;

export const ticketOutcomeSchema = z.object({
  diagnosis: z
    .string()
    .trim()
    .max(1500, "Keep the diagnosis under 1,500 characters."),
  resolutionNote: z
    .string()
    .trim()
    .max(1500, "Keep the resolution note under 1,500 characters."),
});

export const ticketStatusSchema = z.object({
  status: z.enum(TICKET_STATUSES, { message: "Choose a valid status." }),
});

const minutesField = z
  .string()
  .trim()
  .refine(
    (value) =>
      value === "" ||
      (/^\d+$/.test(value) && Number(value) >= 0 && Number(value) <= 600),
    "Enter whole minutes between 0 and 600, or leave it empty.",
  )
  .transform((value) => (value === "" ? null : Number(value)));

export const noteSchema = z.object({
  body: z
    .string()
    .trim()
    .min(2, "Write a short bench note (at least 2 characters).")
    .max(1000, "Keep the note under 1,000 characters."),
  minutesSpent: minutesField,
});

export type NoteInput = z.infer<typeof noteSchema>;

export const profileSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Add your name (at least 2 characters).")
    .max(80, "Keep your name under 80 characters."),
  workshopName: z
    .string()
    .trim()
    .max(80, "Keep the workshop name under 80 characters."),
  defaultPriority: z.enum(TICKET_PRIORITIES, {
    message: "Choose a default priority.",
  }),
});

export const emailSchema = z
  .string()
  .trim()
  .min(1, "Enter your email address.")
  .max(254, "That email address is too long.")
  .regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Enter a valid email address.");

export function fieldErrorsFrom(error: z.ZodError): FieldErrors {
  const out: FieldErrors = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}

export function formString(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

export function ticketInputFromForm(formData: FormData) {
  return {
    itemName: formString(formData, "itemName"),
    ownerName: formString(formData, "ownerName"),
    ownerContact: formString(formData, "ownerContact"),
    category: formString(formData, "category"),
    status: formString(formData, "status"),
    priority: formString(formData, "priority"),
    receivedOn: formString(formData, "receivedOn"),
    targetDate: formString(formData, "targetDate"),
    issue: formString(formData, "issue"),
  };
}

export function noteInputFromForm(formData: FormData) {
  return {
    body: formString(formData, "body"),
    minutesSpent: formString(formData, "minutesSpent"),
  };
}

export function outcomeInputFromForm(formData: FormData) {
  return {
    diagnosis: formString(formData, "diagnosis"),
    resolutionNote: formString(formData, "resolutionNote"),
  };
}

export function profileInputFromForm(formData: FormData) {
  return {
    fullName: formString(formData, "fullName"),
    workshopName: formString(formData, "workshopName"),
    defaultPriority: formString(formData, "defaultPriority"),
  };
}
