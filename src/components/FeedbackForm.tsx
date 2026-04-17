"use client";

import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";
import { submitFeedbackAction, FeedbackEntry, FeedbackState } from "../actions/feedback";
import FeedbackList from "./FeedbackList";

// useFormStatus: must be a CHILD component of <form>
function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <button type="submit" disabled={pending}>
      {pending ? "Submitting..." : "Submit Feedback"}
    </button>
  );
}

function FeedbackForm() {
  const [rating, setRating] = useState<number>(0);
  const [confirmedList, setConfirmedList] = useState<FeedbackEntry[]>([]);
  const [pendingEntry, setPendingEntry] = useState<FeedbackEntry | null>(null);

  // useActionState: runs server action, stores result state
  const [state, formAction] = useActionState(
    async (prevState: FeedbackState, formData: FormData): Promise<FeedbackState> => {
      formData.set("rating", String(rating));

      const optimisticEntry: FeedbackEntry = {
        id: Date.now(),
        name: formData.get("name") as string,
        rating,
        message: formData.get("message") as string,
        time: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      };

      // show optimistic entry instantly
      setPendingEntry(optimisticEntry);

      const result = await submitFeedbackAction(prevState, formData);

      // clear optimistic entry after server responds
      setPendingEntry(null);

      if (result?.success && result.data) {
        setConfirmedList((prev) => [result.data!, ...prev]);
        setRating(0);
      }

      return result;
    },
    null
  );

  return (
    <div>
      {/* FORM — useActionState wires formAction */}
      <form action={formAction}>
        <div>
          <label>Name</label><br />
          <input type="text" name="name" placeholder="Your name" />
        </div>

        <div style={{ margin: "12px 0" }}>
          <label>Rating</label><br />
          {[1, 2, 3, 4, 5].map((star) => (
            <span
              key={star}
              onClick={() => setRating(star)}
              style={{ cursor: "pointer", fontSize: "24px", color: star <= rating ? "orange" : "gray" }}
            >
              ★
            </span>
          ))}
        </div>

        <div>
          <label>Message</label><br />
          <textarea name="message" placeholder="Share your experience..." rows={3} />
        </div>

        {/* useFormStatus lives inside SubmitButton (child of form) */}
        <SubmitButton />
      </form>

      {/* useActionState: show server error or success */}
      {state?.error && <p style={{ color: "red" }}>{state.error}</p>}
      {state?.success && <p style={{ color: "green" }}>✓ Feedback submitted!</p>}

      <hr />

      {/* FeedbackList handles useOptimistic */}
      <FeedbackList confirmedList={confirmedList} pendingEntry={pendingEntry} />
    </div>
  );
}

export default FeedbackForm;