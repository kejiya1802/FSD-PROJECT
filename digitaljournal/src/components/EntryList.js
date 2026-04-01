import { useEffect, useState } from "react";
import { fetchEntries } from "../api/api";

export default function EntryList() {
  const [entries, setEntries] = useState([]);

  useEffect(() => {
    fetchEntries().then((data) => setEntries(data));
  }, []);

  return (
    <div>
      {entries.map((entry) => (
        <div key={entry.id}>
          <h3>{entry.title}</h3>
          <p>{entry.content}</p>
        </div>
      ))}
    </div>
  );
}