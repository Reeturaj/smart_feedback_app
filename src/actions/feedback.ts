export type FeedbackEntry = {
  id: number;
  name: string;
  rating: number;
  message: string;
  time: string;
};

export type FeedbackState = {
  error?: string;
  success?: boolean;
  data?: FeedbackEntry;
} | null;

export async function submitFeedbackAction(
  prevState: FeedbackState,
  formData: FormData
): Promise<FeedbackState> {
  await new Promise((r) => setTimeout(r, 1800));

  const name = formData.get("name") as string;
  const rating = formData.get("rating") as string;
  const message = formData.get("message") as string;

  if (!name || !rating || !message) {
    return { error: "Please fill in all fields and select a rating." };
  }

  if (Math.random() < 0.15) {
    return { error: "Server error — please try again." };
  }

  return {
    success: true,
    data: {
      id: Date.now(),
      name,
      rating: parseInt(rating),
      message,
      time: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    },
  };
}