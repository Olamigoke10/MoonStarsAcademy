"use client";

import { useActionState, useEffect, useRef } from "react";
import type { FormAction, FormState } from "@/lib/form";

export type FieldSpec = {
  name: string;
  label: string;
  type?: "text" | "email" | "password" | "tel" | "date" | "textarea" | "select";
  options?: readonly (string | { value: string; label: string })[];
  hint?: string;
  optional?: boolean;
  half?: boolean;
  rows?: number;
  autoComplete?: string;
};

type Props = {
  action: FormAction;
  groups: { legend?: string; fields: FieldSpec[] }[];
  submit: string;
  busy?: string;
  initial?: Record<string, string>;
  /** Fixed values sent along with the form. */
  hidden?: Record<string, string>;
  /** Show only the thank-you once it is sent. */
  once?: boolean;
  /** Adds a hidden field that only bots fill in. */
  trap?: boolean;
};

export function ActionForm({ action, groups, submit, busy = "Saving…", initial, hidden, once, trap }: Props) {
  const [state, run, pending] = useActionState<FormState, FormData>(action, {});
  const form = useRef<HTMLFormElement>(null);
  const message = useRef<HTMLParagraphElement>(null);

  // Take people to the first thing that needs fixing, or to the result.
  useEffect(() => {
    const bad = form.current?.querySelector<HTMLElement>('[aria-invalid="true"]');
    (bad ?? message.current)?.focus();
  }, [state]);

  const note = (state.ok || state.error) && (
    <p ref={message} tabIndex={-1} role={state.ok ? "status" : "alert"} className={state.ok ? "notice" : "notice bad"}>
      {state.ok ?? state.error}
    </p>
  );
  if (once && state.ok) return note;

  return (
    <form ref={form} action={run} className="form" noValidate>
      {note}
      {hidden && Object.entries(hidden).map(([name, value]) => <input key={name} type="hidden" name={name} value={value} />)}
      {trap && (
        <div className="trap" aria-hidden="true">
          <label>Leave this empty<input name="website" tabIndex={-1} autoComplete="off" /></label>
        </div>
      )}
      {groups.map((group, i) => (
        <fieldset key={i} className="fields">
          {group.legend && <legend>{group.legend}</legend>}
          {group.fields.map((field) => (
            <Field key={field.name} field={field} problem={state.fields?.[field.name]}
              value={state.values?.[field.name] ?? initial?.[field.name] ?? ""} />
          ))}
        </fieldset>
      ))}
      <div><button className="button" disabled={pending}>{pending ? busy : submit}</button></div>
    </form>
  );
}

function Field({ field, problem, value }: { field: FieldSpec; problem?: string; value: string }) {
  const { name, label, type = "text", options, hint, optional, half, rows, autoComplete } = field;
  const id = `field-${name}`;
  const notes = [hint && `${id}-hint`, problem && `${id}-problem`].filter(Boolean).join(" ") || undefined;
  const shared = {
    id, name, defaultValue: value, required: !optional, autoComplete,
    "aria-invalid": problem ? true : undefined, "aria-describedby": notes,
  } as const;
  return (
    <div className={half ? "field half" : "field"}>
      <label htmlFor={id}>{label}{optional && <span> (optional)</span>}</label>
      {hint && <span id={`${id}-hint`} className="hint">{hint}</span>}
      {type === "textarea" ? <textarea {...shared} rows={rows ?? 4} />
        : type === "select" ? (
          // React resets a select to its first option after an action; the key re-applies the value.
          <select key={value} {...shared}>
            <option value="" disabled>Choose…</option>
            {options?.map((option) => {
              const { value: v, label: l } = typeof option === "string" ? { value: option, label: option } : option;
              return <option key={v} value={v}>{l}</option>;
            })}
          </select>
        ) : <input {...shared} type={type} />}
      {problem && <span id={`${id}-problem`} className="problem">{problem}</span>}
    </div>
  );
}
