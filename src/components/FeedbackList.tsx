import { useOptimistic } from "react";
import { FeedbackEntry } from "../actions/feedback";

type Props = {
  confirmedList: FeedbackEntry[];
  pendingEntry: FeedbackEntry | null;
};

function FeedbackList({ confirmedList, pendingEntry }: Props) {
  // useOptimistic: instantly shows pendingEntry before server confirms
  const [optimisticList] = useOptimistic(
    confirmedList,
    (currentList, newEntry: FeedbackEntry) => [
      { ...newEntry, optimistic: true },
      ...currentList,
    ]
  );

  const displayList = pendingEntry
    ? [{ ...pendingEntry, optimistic: true }, ...confirmedList]
    : optimisticList;

  if (displayList.length === 0) {
    return <p>No feedback yet. Be the first!</p>;
  }

  return (
    <ul style={{ listStyle: "none", padding: 0 }}>
      {displayList.map((f: FeedbackEntry & { optimistic?: boolean }) => (
        <li key={f.id} style={{ marginBottom: "12px", opacity: f.optimistic ? 0.6 : 1 }}>
          <div>
            <strong>{f.name}</strong>
            {f.optimistic && <span style={{ fontSize: "12px", marginLeft: "6px" }}>(sending...)</span>}
            <span style={{ marginLeft: "8px", color: "orange" }}>
              {"★".repeat(f.rating)}{"☆".repeat(5 - f.rating)}
            </span>
          </div>
          <p style={{ margin: "4px 0", color: "gray" }}>{f.message}</p>
          <small>{f.time}</small>
        </li>
      ))}
    </ul>
  );
}

export default FeedbackList;