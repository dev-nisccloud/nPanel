import { zodFormResolver } from "@/lib/zod-form-resolver";
import { type FieldValues, type UseFormProps, useForm } from "react-hook-form";
import type { z } from "zod";

type Parsed<T extends z.ZodType> = z.output<T> extends FieldValues ? z.output<T> : never;

export const useZodForm = <T extends z.ZodType>(
  schema: T,
  options?: Omit<UseFormProps<Parsed<T>>, "resolver">,
) => {
  return useForm<Parsed<T>>({
    resolver: zodFormResolver(schema),
    ...options,
  });
};
