import { z } from "zod";

/**
 * A field definition describes one editable value. The same definition is used to
 * 1) validate stored JSON (zod schema built by `schemaFromFields`) and
 * 2) render the matching input in the admin dashboard.
 * Adding a field here is all it takes to make it editable and type-safe.
 */
export type FieldDef =
  | { kind: "text"; name: string; label: string; help?: string; required?: boolean; max?: number }
  | { kind: "textarea"; name: string; label: string; help?: string; required?: boolean; max?: number; rows?: number }
  | { kind: "number"; name: string; label: string; help?: string; required?: boolean; min?: number; max?: number; step?: number }
  | { kind: "boolean"; name: string; label: string; help?: string }
  | { kind: "url"; name: string; label: string; help?: string; required?: boolean }
  | { kind: "color"; name: string; label: string; help?: string; required?: boolean }
  | { kind: "media"; name: string; label: string; help?: string; required?: boolean; accept: "image" | "video" | "any" }
  | { kind: "select"; name: string; label: string; help?: string; options: readonly { value: string; label: string }[] }
  | { kind: "link"; name: string; label: string; help?: string }
  | { kind: "group"; name: string; label: string; help?: string; fields: readonly FieldDef[] }
  | { kind: "list"; name: string; label: string; help?: string; itemLabel: string; fields: readonly FieldDef[]; max?: number };

export interface LinkValue {
  label: string;
  href: string;
}

type FieldValue<F> = F extends { kind: "text" | "textarea" | "url" | "color" }
  ? string
  : F extends { kind: "number" }
    ? number | undefined
    : F extends { kind: "boolean" }
      ? boolean
      : F extends { kind: "media" }
        ? string | null
        : F extends { kind: "select"; options: readonly { value: infer V }[] }
          ? V
          : F extends { kind: "link" }
            ? LinkValue
            : F extends { kind: "group"; fields: infer G extends readonly FieldDef[] }
              ? InferFields<G>
              : F extends { kind: "list"; fields: infer G extends readonly FieldDef[] }
                ? InferFields<G>[]
                : never;

/** The TypeScript type of the data described by a field list. */
export type InferFields<T extends readonly FieldDef[]> = { [K in T[number] as K["name"]]: FieldValue<K> };

const HEX = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/;
/** Internal paths ("/plans", "#menu") or absolute http(s)/mailto/tel URLs. */
const HREF = /^(\/|#|https?:\/\/|mailto:|tel:)/;

const optionalText = (max = 2000) => z.string().trim().max(max).default("");

function schemaForField(field: FieldDef): z.ZodType {
  switch (field.kind) {
    case "text":
    case "textarea": {
      const max = field.max ?? (field.kind === "text" ? 300 : 5000);
      return field.required ? z.string().trim().min(1, `${field.label} is required`).max(max) : optionalText(max);
    }
    case "number": {
      let s = z.number();
      if (field.min !== undefined) s = s.min(field.min);
      if (field.max !== undefined) s = s.max(field.max);
      return field.required ? s : s.optional();
    }
    case "boolean":
      return z.boolean().default(false);
    case "url": {
      const s = z.string().trim().regex(HREF, "Use a path like /plans or a full https:// link");
      return field.required ? s : s.or(z.literal("")).default("");
    }
    case "color": {
      const s = z.string().trim().regex(HEX, "Use a hex colour like #034D2C");
      return field.required ? s : s.or(z.literal("")).default("");
    }
    case "media":
      return field.required ? z.uuid() : z.uuid().nullable().default(null);
    case "select": {
      // A missing or retired value (e.g. a removed icon) falls back to the first
      // option, so adding a select to an existing section never hides it.
      const values = field.options.map((o) => o.value) as [string, ...string[]];
      return z.enum(values).catch(values[0]);
    }
    case "link":
      return z
        .object({
          label: optionalText(80),
          href: z.string().trim().regex(HREF, "Use a path like /plans or a full https:// link").or(z.literal("")).default(""),
        })
        .default({ label: "", href: "" });
    case "group":
      // prefault: a missing group is parsed as {} so its own field defaults apply.
      return schemaFromFields(field.fields).prefault({});
    case "list": {
      const s = z.array(schemaFromFields(field.fields));
      return (field.max ? s.max(field.max) : s).default([]);
    }
  }
}

export function schemaFromFields(fields: readonly FieldDef[]) {
  const shape: Record<string, z.ZodType> = {};
  for (const field of fields) shape[field.name] = schemaForField(field);
  return z.object(shape);
}

/** Collect every media id referenced anywhere in a value described by `fields`. */
export function collectMediaIds(fields: readonly FieldDef[], value: unknown, into = new Set<string>()): Set<string> {
  if (!value || typeof value !== "object") return into;
  const record = value as Record<string, unknown>;
  for (const field of fields) {
    const v = record[field.name];
    if (field.kind === "media" && typeof v === "string") into.add(v);
    else if (field.kind === "group") collectMediaIds(field.fields, v, into);
    else if (field.kind === "list" && Array.isArray(v)) for (const item of v) collectMediaIds(field.fields, item, into);
  }
  return into;
}

/** Empty value for a field list, used when an editor adds a section or list item. */
export function emptyValue(fields: readonly FieldDef[]): Record<string, unknown> {
  return schemaFromFields(fields).parse(
    Object.fromEntries(
      fields.flatMap((f): [string, unknown][] => {
        if (f.kind === "select") return [[f.name, f.options[0]?.value]];
        if ((f.kind === "text" || f.kind === "textarea") && f.required) return [[f.name, f.label]];
        if (f.kind === "group") return [[f.name, emptyValue(f.fields)]];
        return [];
      }),
    ),
  );
}
