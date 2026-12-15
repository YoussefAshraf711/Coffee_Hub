"use client";

import { useActionState, useEffect, useState } from "react";
import { AlertCircle, CheckCircle2, Star } from "lucide-react";
import { toast } from "sonner";

import { submitReviewAction } from "@/actions/reviews";
import { Field, Textarea } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import { initialActionResult } from "@/lib/forms";
import { cn } from "@/lib/utils";

export function ReviewForm({
  productId,
  defaultRating,
  defaultComment,
  isUpdate,
}: {
  productId: number;
  defaultRating?: number;
  defaultComment?: string;
  isUpdate: boolean;
}) {
  const [rating, setRating] = useState(defaultRating ?? 5);

  const [state, formAction] = useActionState(
    async (previous: typeof initialActionResult, formData: FormData) => {
      const result = await submitReviewAction(previous, formData);
      if (result.status === "success" && !isUpdate) setRating(5);
      return result;
    },
    initialActionResult,
  );

  useEffect(() => {
    if (state.status === "success" && state.message) {
      toast.success(state.message);
    }
  }, [state]);

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="productId" value={productId} />

      {state.status === "success" ? (
        <div className="border-sage-200 bg-sage-50 text-sage-800 flex items-start gap-2.5 rounded-2xl border px-4 py-3 text-sm">
          <CheckCircle2 className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <p>{state.message}</p>
        </div>
      ) : null}
      {state.status === "error" ? (
        <div className="flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <p>{state.message}</p>
        </div>
      ) : null}

      <fieldset>
        <legend className="text-bean-800 text-sm font-semibold">
          {isUpdate ? "Your rating" : "How was it?"}
        </legend>
        <div className="mt-2 flex items-center gap-1">
          {[1, 2, 3, 4, 5].map((value) => (
            <label key={value} className="cursor-pointer p-0.5">
              <input
                type="radio"
                name="rating"
                value={value}
                checked={rating === value}
                onChange={() => setRating(value)}
                className="peer sr-only"
              />
              <Star
                className={cn(
                  "peer-focus-visible:outline-copper-500 size-7 transition-colors peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2",
                  value <= rating ? "fill-gold-500 text-gold-500" : "text-bean-200",
                )}
                aria-hidden="true"
              />
              <span className="sr-only">
                {value} star{value === 1 ? "" : "s"}
              </span>
            </label>
          ))}
          <span className="text-bean-500 ml-2 text-sm font-medium">{rating} / 5</span>
        </div>
      </fieldset>

      <Field
        label="Tasting notes"
        htmlFor="comment"
        hint="Optional — what did you taste, and how did you brew it?"
        error={state.errors?.comment}
      >
        <Textarea
          id="comment"
          name="comment"
          defaultValue={defaultComment}
          maxLength={1200}
          placeholder="Brewed as a V60 at 93°C. Jasmine on the nose, peach and honey in the cup…"
        />
      </Field>

      <SubmitButton pendingText="Publishing…">
        {isUpdate ? "Update review" : "Publish review"}
      </SubmitButton>
    </form>
  );
}
