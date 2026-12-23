import * as React from "react"
import {
  Field,
  FieldDescription as FieldDescriptionPrimitive,
  FieldLabel as FieldLabelPrimitive,
} from "@ui-sdk/react/field"
import { cn } from "cn"

function FieldLabel({
  className,
  ...props
}: React.ComponentProps<typeof FieldLabelPrimitive> & { className?: string }) {
  return (
    <FieldLabelPrimitive
      className={cn("text-[0.8125rem] leading-5 font-medium text-foreground select-none", className)}
      {...props}
    />
  )
}

function FieldDescription({
  className,
  ...props
}: React.ComponentProps<typeof FieldDescriptionPrimitive> & { className?: string }) {
  return (
    <FieldDescriptionPrimitive
      className={cn("text-xs leading-4 text-pretty text-muted-foreground", className)}
      {...props}
    />
  )
}

export { Field, FieldDescription, FieldLabel }
