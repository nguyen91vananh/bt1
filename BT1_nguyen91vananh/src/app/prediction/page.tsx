"use client";
import { useEffect, useState } from "react";
import { useAddress } from "@chopinframework/react";

interface LeaderRow { address: string; points: number }

// Helper to fetch price via internal proxy with basic retry
async function fetchPrice(retries = 2): Promise<number> {
  let lastErr: unknown;
  for (let i = 0; i <= retries; i++) {
    try {
      const r = await fetch('/api/price?symbol=BTCUSDT', { cache: 'no-store' });
      if (!r.ok) throw new Error('Bad status ' + r.status);
      const j = await r.json();
      if (typeof j.price !== 'number' || isNaN(j.price)) throw new Error('Invalid price payload');
      return j.price;
    } catch (e) {
      lastErr = e;
      await new Promise(res => setTimeout(res, 300 * (i + 1))); // backoff
    }
  }
  throw lastErr || new Error('Unknown price error');
}

export default function PredictionBitcoin() {
  const { address, login, logout } = useAddress();
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState("");
  const [startPrice, setStartPrice] = useState<number | null>(null);
  const [actualPrice, setActualPrice] = useState<number | null>(null);
  const [leaderboard, setLeaderboard] = useState<LeaderRow[]>([]);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [predictionType, setPredictionType] = useState<"up" | "down" | null>(null);
  const [priceError, setPriceError] = useState<string | null>(null);

  const fetchLeaderboard = async () => {
    try {
      const res = await fetch("/api/leaderboard?limit=10", { cache: "no-store" });
      const data = await res.json();
      setLeaderboard(data.leaderboard || []);
    } catch (e) {
      console.error('Fetch leaderboard failed', e);
    }
  };
  useEffect(() => { fetchLeaderboard(); }, []);

  // Countdown effect
  useEffect(() => {
    if (countdown === null) return;
    if (countdown <= 0) return;
    const timer = setTimeout(() => setCountdown(c => (c ? c - 1 : 0)), 1000);
    return () => clearTimeout(timer);
  }, [countdown]);

  const handlePrediction = async (type: "up" | "down") => {
    if (!address) return;
    setLoading(true);
    setResult("");
    setStartPrice(null);
    setActualPrice(null);
    setPredictionType(type);
    setPriceError(null);
    try {
      const price = await fetchPrice();
      setStartPrice(price);
      setCountdown(15);

      {countdown !== null && countdown > 0 && <div style={{ color: "#60a5fa", marginTop: 8 }}>Chờ {countdown}s để kiểm tra kết quả...</div>}
      {actualPrice !== null && <div>Giá sau 15 giây: <b style={{ color: "#bbf7d0" }}>${actualPrice.toLocaleString()}</b></div>}
      {result && <div style={{ marginTop: 8, color: result.includes("đúng") ? "#a3e635" : "#f87171" }}>{result}</div>}
      <div style={{ marginTop: 28, textAlign: "left" }}>
        <h3 style={{ color: "#93c5fd", marginBottom: 12 }}>Leaderboard (Top 10)</h3>
        <div style={{ border: "1px solid #333", borderRadius: 8, overflow: "hidden" }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 3fr 1fr", background: "#111", padding: "8px 12px", color: "#9ca3af" }}>
            <div>#</div><div>Address</div><div style={{ textAlign: "right" }}>Points</div>
          </div>
          {leaderboard.map((row, idx) => (
            <div key={row.address} style={{ display: "grid", gridTemplateColumns: "1fr 3fr 1fr", padding: "10px 12px", background: address && row.address.toLowerCase() === address.toLowerCase() ? "#0b3a2c" : (idx % 2 ? "#1f2937" : "#111827") }}>
              <div style={{ color: "#9ca3af" }}>{idx + 1}</div>
              <div style={{ color: "#e5e7eb", wordBreak: "break-all" }}>{row.address}</div>
              <div style={{ color: "#fef9c3", textAlign: "right" }}>{row.points}</div>
            </div>
          ))}
          {leaderboard.length === 0 && <div style={{ padding: 12, color: "#9ca3af" }}>No entries yet.</div>}
        </div>
      </div>
      {predictionType && startPrice !== null && (
        <div style={{ marginTop: 16, fontSize: 14, color: '#9ca3af' }}>
          Bạn đã chọn: <b>{predictionType === 'up' ? 'Tăng' : 'Giảm'}</b> ở giá ${startPrice.toLocaleString()}
        </div>
      )}
    </div>
  );
}
"use client";
import { useEffect, useState } from "react";
import { useAddress } from "@chopinframework/react";

interface LeaderRow { address: string; points: number }

// Helper to fetch price via internal proxy with basic retry
async function fetchPrice(retries = 2): Promise<number> {
  let lastErr: unknown;
  for (let i = 0; i <= retries; i++) {
    try {
      const r = await fetch('/api/price?symbol=BTCUSDT', { cache: 'no-store' });
      if (!r.ok) throw new Error('Bad status ' + r.status);
      const j = await r.json();
      if (typeof j.price !== 'number' || isNaN(j.price)) throw new Error('Invalid price payload');
      return j.price;
    } catch (e) {
      lastErr = e;
      await new Promise(res => setTimeout(res, 300 * (i + 1))); // backoff
    }
  }
  throw lastErr || new Error('Unknown price error');
}

export default function PredictionBitcoin() {
  const { address, login, logout } = useAddress();
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState("");
  const [startPrice, setStartPrice] = useState<number | null>(null);
  const [actualPrice, setActualPrice] = useState<number | null>(null);
  const [leaderboard, setLeaderboard] = useState<LeaderRow[]>([]);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [predictionType, setPredictionType] = useState<"up" | "down" | null>(null);
  const [priceError, setPriceError] = useState<string | null>(null);

  const fetchLeaderboard = async () => {
    try {
      const res = await fetch("/api/leaderboard?limit=10", { cache: "no-store" });
      const data = await res.json();
      setLeaderboard(data.leaderboard || []);
    } catch (e) {
      console.error('Fetch leaderboard failed', e);
    }
  };
  useEffect(() => { fetchLeaderboard(); }, []);

  // Countdown effect
  useEffect(() => {
    if (countdown === null) return;
    if (countdown <= 0) return;
    const timer = setTimeout(() => setCountdown(c => (c ? c - 1 : 0)), 1000);
    return () => clearTimeout(timer);
  }, [countdown]);

  const handlePrediction = async (type: "up" | "down") => {
    if (!address) return;
    setLoading(true);
    setResult("");
    setStartPrice(null);
    setActualPrice(null);
    setPredictionType(type);
    setPriceError(null);
    try {
      const price = await fetchPrice();
      setStartPrice(price);
      setCountdown(15);

      {countdown !== null && countdown > 0 && <div style={{ color: "#60a5fa", marginTop: 8 }}>Chờ {countdown}s để kiểm tra kết quả...</div>}
      {actualPrice !== null && <div>Giá sau 15 giây: <b style={{ color: "#bbf7d0" }}>${actualPrice.toLocaleString()}</b></div>}
      {result && <div style={{ marginTop: 8, color: result.includes("đúng") ? "#a3e635" : "#f87171" }}>{result}</div>}
      <div style={{ marginTop: 28, textAlign: "left" }}>
        <h3 style={{ color: "#93c5fd", marginBottom: 12 }}>Leaderboard (Top 10)</h3>
        <div style={{ border: "1px solid #333", borderRadius: 8, overflow: "hidden" }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 3fr 1fr", background: "#111", padding: "8px 12px", color: "#9ca3af" }}>
            <div>#</div><div>Address</div><div style={{ textAlign: "right" }}>Points</div>
          </div>
          {leaderboard.map((row, idx) => (
            <div key={row.address} style={{ display: "grid", gridTemplateColumns: "1fr 3fr 1fr", padding: "10px 12px", background: address && row.address.toLowerCase() === address.toLowerCase() ? "#0b3a2c" : (idx % 2 ? "#1f2937" : "#111827") }}>
              <div style={{ color: "#9ca3af" }}>{idx + 1}</div>
              <div style={{ color: "#e5e7eb", wordBreak: "break-all" }}>{row.address}</div>
              <div style={{ color: "#fef9c3", textAlign: "right" }}>{row.points}</div>
            </div>
          ))}
          {leaderboard.length === 0 && <div style={{ padding: 12, color: "#9ca3af" }}>No entries yet.</div>}
        </div>
      </div>
      {predictionType && startPrice !== null && (
        <div style={{ marginTop: 16, fontSize: 14, color: '#9ca3af' }}>
          Bạn đã chọn: <b>{predictionType === 'up' ? 'Tăng' : 'Giảm'}</b> ở giá ${startPrice.toLocaleString()}
        </div>
      )}
    </div>
  );
}
// This file has been deleted. The prediction game is no longer part of the app.
