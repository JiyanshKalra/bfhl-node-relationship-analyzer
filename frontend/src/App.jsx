import { useState } from "react";
import "./App.css";

function App() {
  const [text, setText] = useState(`A->B
A->C
B->D
C->E
E->F
X->Y
Y->Z
Z->X
P->Q
Q->R
G->H
G->H
G->I
hello
1->2
A->`);

  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const apiBase = import.meta.env.VITE_API_BASE || "http://localhost:5000";

  const handleSubmit = async () => {
    setError("");
    setResult(null);

    const data = text
      .split(/[\n,]+/)
      .map((item) => item.trim())
      .filter((item) => item.length > 0);

    try {
      const res = await fetch(`${apiBase}/bfhl`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ data })
      });

      const json = await res.json();

      if (!res.ok) {
        setError(json.error || "Something went wrong");
        return;
      }

      setResult(json);
    } catch (err) {
      setError("Could not connect to the API");
    }
  };

  return (
    <div className="container">
      <h1>BFHL Hierarchy Processor</h1>
      <p className="intro">
        Enter node edges like A-&gt;B, one per line or separated by commas.
      </p>

      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
      />

      <button onClick={handleSubmit}>Submit</button>

      {error && <p className="error">{error}</p>}

      {result && (
        <div className="output">
          <h2>Response</h2>

          <p><b>User ID:</b> {result.user_id}</p>
          <p><b>Email:</b> {result.email_id}</p>
          <p><b>Roll Number:</b> {result.college_roll_number}</p>

          <h3>Summary</h3>
          <p><b>Total Trees:</b> {result.summary.total_trees}</p>
          <p><b>Total Cycles:</b> {result.summary.total_cycles}</p>
          <p><b>Largest Tree Root:</b> {result.summary.largest_tree_root || "-"}</p>

          <h3>Full JSON</h3>
          <pre>{JSON.stringify(result, null, 2)}</pre>
        </div>
      )}
    </div>
  );
}

export default App;