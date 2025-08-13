"use client";
import { useEffect, useState } from "react";
import { useAddress } from "@chopinframework/react";

const OPTIONS = ["Option A", "Option B", "Option C"];

export default function VotingPage() {
  const { address, login, logout } = useAddress();
  const [selected, setSelected] = useState<string>("");
  const [voted, setVoted] = useState<string | null>(null);
  const [results, setResults] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchResults = async () => {
    const res = await fetch("/api/voting");
    const data = await res.json();
    setResults(data.results || {});
    setVoted(data.userVote || null);
  };

  useEffect(() => {
    if (address) fetchResults();
  }, [address]);

  const handleVote = async () => {
    if (!selected) return;
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/voting", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ option: selected }),
      });
      const data = await res.json();
      if (data.success) {
        setVoted(selected);
        fetchResults();
      } else {
        setError(data.error || "Vote failed");
      }
    } catch (e) {
      setError("Vote failed");
    }
    setLoading(false);
  };

  return (
    <main style={{ maxWidth: 400, margin: "2rem auto", padding: 16 }}>
      <h1>Simple Voting dApp</h1>
      {!address ? (
        <button onClick={login}>Login with Wallet</button>
      ) : (
        <>
          <div style={{ marginBottom: 16 }}>
            <b>Wallet:</b> {address}
            <button style={{ marginLeft: 8 }} onClick={logout}>Logout</button>
          </div>
          {voted ? (
            <div style={{ marginBottom: 16 }}>
              <b>You voted for:</b> {voted}
            </div>
          ) : (
            <div style={{ marginBottom: 16 }}>
              <b>Choose your option:</b>
              <ul style={{ listStyle: "none", padding: 0 }}>
                {OPTIONS.map(opt => (
                  <li key={opt}>
                    <label>
                      <input
                        type="radio"
                        name="vote"
                        value={opt}
                        checked={selected === opt}
                        onChange={() => setSelected(opt)}
                        disabled={!!voted}
                      />
                      {opt}
                    </label>
                  </li>
                ))}
              </ul>
              <button onClick={handleVote} disabled={!selected || loading}>
                Vote
              </button>
              {error && <div style={{ color: "red" }}>{error}</div>}
            </div>
          )}
          <div>
            <h2>Results</h2>
            <ul>
              {OPTIONS.map(opt => (
                <li key={opt}>
                  {opt}: {results[opt] || 0} votes
                </li>
              ))}
            </ul>
          </div>
        </>
      )}
    </main>
  );
}
