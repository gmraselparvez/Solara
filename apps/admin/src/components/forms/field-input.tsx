"use client";

import { Button } from "@astryxdesign/core/Button";
import { NumberInput } from "@astryxdesign/core/NumberInput";
import { Selector } from "@astryxdesign/core/Selector";
import { Switch } from "@astryxdesign/core/Switch";
import { TextArea } from "@astryxdesign/core/TextArea";
import { TextInput } from "@astryxdesign/core/TextInput";
import type { FieldDef } from "@salora/cms/fields";
import { emptyValue } from "@salora/cms/fields";
import { MediaPicker, type MediaItem } from "../media/media-picker";

type Value = unknown;
type Obj = Record<string, unknown>;

/** Renders the right Astryx input for one field definition (recursive for groups and lists). */
export function FieldInput({
  field,
  value,
  onChange,
  media,
}: {
  field: FieldDef;
  value: Value;
  onChange: (value: Value) => void;
  media: MediaItem[];
}) {
  switch (field.kind) {
    case "text":
    case "url":
      return (
        <TextInput
          label={field.label}
          description={field.help ?? (field.kind === "url" ? "A path like /plans or a full https:// link" : undefined)}
          value={String(value ?? "")}
          onChange={(v) => onChange(v)}
          isRequired={"required" in field && field.required}
          width="100%"
        />
      );
    case "textarea":
      return (
        <TextArea
          label={field.label}
          description={field.help}
          value={String(value ?? "")}
          onChange={(v) => onChange(v)}
          rows={field.rows ?? 3}
          isRequired={field.required}
          width="100%"
        />
      );
    case "number":
      return (
        <NumberInput
          label={field.label}
          description={field.help}
          value={typeof value === "number" ? value : undefined}
          onChange={(v) => onChange(v)}
          min={field.min}
          max={field.max}
          step={field.step}
          width="100%"
        />
      );
    case "boolean":
      return <Switch label={field.label} description={field.help} value={Boolean(value)} onChange={(v) => onChange(v)} />;
    case "color":
      return (
        <div className="flex items-end gap-3">
          <input
            type="color"
            aria-label={`${field.label} picker`}
            value={/^#[0-9a-fA-F]{6}$/.test(String(value)) ? String(value) : "#000000"}
            onChange={(e) => onChange(e.target.value.toUpperCase())}
            className="h-10 w-12 cursor-pointer rounded-md border border-line bg-white p-1"
          />
          <div className="flex-1">
            <TextInput label={field.label} description={field.help} value={String(value ?? "")} onChange={(v) => onChange(v)} width="100%" />
          </div>
        </div>
      );
    case "select":
      return (
        <Selector
          label={field.label}
          description={field.help}
          value={String(value ?? field.options[0]?.value ?? "")}
          onChange={(v) => onChange(v)}
          options={field.options.map((o) => ({ value: o.value, label: o.label }))}
          width="100%"
        />
      );
    case "media":
      return (
        <MediaPicker
          label={field.label}
          accept={field.accept}
          media={media}
          value={typeof value === "string" ? value : null}
          onChange={(id) => onChange(id)}
        />
      );
    case "link": {
      const link = (value as { label?: string; href?: string }) ?? {};
      return (
        <fieldset className="rounded-lg border border-line p-3">
          <legend className="px-1 text-small font-semibold">{field.label}</legend>
          <div className="grid gap-3 sm:grid-cols-2">
            <TextInput label="Button text" value={link.label ?? ""} onChange={(v) => onChange({ ...link, label: v })} width="100%" />
            <TextInput
              label="Link"
              description="/page, /#section or https://"
              value={link.href ?? ""}
              onChange={(v) => onChange({ ...link, href: v })}
              width="100%"
            />
          </div>
        </fieldset>
      );
    }
    case "group":
      return (
        <fieldset className="space-y-3 rounded-lg border border-line p-3">
          <legend className="px-1 text-small font-semibold">{field.label}</legend>
          <FieldList fields={field.fields} value={(value as Obj) ?? {}} onChange={onChange} media={media} />
        </fieldset>
      );
    case "list":
      return <ListInput field={field} value={Array.isArray(value) ? (value as Obj[]) : []} onChange={onChange} media={media} />;
  }
}

/** All fields of an object, stacked. */
export function FieldList({
  fields,
  value,
  onChange,
  media,
}: {
  fields: readonly FieldDef[];
  value: Obj;
  onChange: (value: Obj) => void;
  media: MediaItem[];
}) {
  return (
    <div className="space-y-4">
      {fields.map((f) => (
        <FieldInput key={f.name} field={f} value={value[f.name]} onChange={(v) => onChange({ ...value, [f.name]: v })} media={media} />
      ))}
    </div>
  );
}

function ListInput({
  field,
  value,
  onChange,
  media,
}: {
  field: Extract<FieldDef, { kind: "list" }>;
  value: Obj[];
  onChange: (value: Obj[]) => void;
  media: MediaItem[];
}) {
  const update = (index: number, item: Obj) => onChange(value.map((v, i) => (i === index ? item : v)));
  const move = (index: number, to: number) => {
    if (to < 0 || to >= value.length) return;
    const next = [...value];
    const [item] = next.splice(index, 1);
    next.splice(to, 0, item!);
    onChange(next);
  };
  const atMax = field.max !== undefined && value.length >= field.max;

  return (
    <fieldset className="space-y-3">
      <legend className="text-small font-semibold">{field.label}</legend>
      {value.map((item, index) => (
        <div key={index} className="rounded-lg border border-line bg-white p-3">
          <div className="mb-3 flex items-center justify-between gap-2">
            <p className="text-small font-semibold text-ink-muted">
              {field.itemLabel} {index + 1}
            </p>
            <div className="flex gap-1">
              <Button label="Move up" size="sm" variant="ghost" isDisabled={index === 0} onClick={() => move(index, index - 1)} />
              <Button label="Move down" size="sm" variant="ghost" isDisabled={index === value.length - 1} onClick={() => move(index, index + 1)} />
              <Button label="Remove" size="sm" variant="ghost" onClick={() => onChange(value.filter((_, i) => i !== index))} />
            </div>
          </div>
          <FieldList fields={field.fields} value={item} onChange={(v) => update(index, v)} media={media} />
        </div>
      ))}
      <Button
        label={`Add ${field.itemLabel.toLowerCase()}`}
        size="sm"
        isDisabled={atMax}
        onClick={() => onChange([...value, emptyValue(field.fields)])}
      />
    </fieldset>
  );
}
