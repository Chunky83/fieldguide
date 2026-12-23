import type { Param } from "@/lib/params";

// Valid, but never the default, to prove that something follows a setting.
export function otherValues(param: Param): unknown[] {
  switch (param.kind) {
    case "range":
      return [param.min, param.max].filter((value) => value !== param.initial);
    case "choice":
      return param.options.filter((option) => option !== param.initial);
    case "toggle":
      return [!param.initial];
    case "color":
      return ["#123456"];
    case "text":
      return ["Go"];
    case "stage":
      return [param.sample];
  }
}
