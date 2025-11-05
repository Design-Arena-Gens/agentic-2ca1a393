"use client";

import { useState } from "react";

export default function HomePage() {
  const [wpBaseUrl, setWpBaseUrl] = useState("");
  const [wpUsername, setWpUsername] = useState("");
  const [wpAppPassword, setWpAppPassword] = useState("");
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [postUrl, setPostUrl] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setStatus("Publishing post...");
    setPostUrl(null);
    setIsSubmitting(true);

    try {
      const res = await fetch("/api/publish", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ wpBaseUrl, wpUsername, wpAppPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || "Failed to publish");
      }
      setStatus("Post published successfully.");
      setPostUrl(data?.postUrl || null);
    } catch (err: any) {
      setError(err.message || "Unexpected error");
      setStatus(null);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main>
      <h1>Gold Rate Blog Publisher</h1>
      <p className="note">Enter your WordPress details and publish a fresh, image-rich gold rate post.</p>
      <form onSubmit={onSubmit} className="card" style={{ marginTop: 16 }}>
        <div className="row">
          <div>
            <label>WordPress Base URL</label>
            <input placeholder="https://example.com" value={wpBaseUrl} onChange={(e) => setWpBaseUrl(e.target.value)} required />
          </div>
          <div>
            <label>WordPress Username</label>
            <input placeholder="admin" value={wpUsername} onChange={(e) => setWpUsername(e.target.value)} required />
          </div>
        </div>
        <div style={{ marginTop: 8 }}>
          <label>WordPress Application Password</label>
          <input placeholder="abcd efgh ijkl mnop" value={wpAppPassword} onChange={(e) => setWpAppPassword(e.target.value)} required />
        </div>
        <div style={{ display: "flex", gap: 12, marginTop: 16 }}>
          <button type="submit" disabled={isSubmitting}>Publish Post</button>
          {status && <div className="success">{status}</div>}
          {error && <div className="error">{error}</div>}
        </div>
        {postUrl && (
          <p style={{ marginTop: 12 }}>
            View post: <a href={postUrl} target="_blank" rel="noreferrer">{postUrl}</a>
          </p>
        )}
      </form>

      <section style={{ marginTop: 24 }}>
        <h2>How it works</h2>
        <ul>
          <li>Fetches live gold price (XAUUSD) to calculate per-gram rates.</li>
          <li>Pulls free images from Wikimedia Commons and sets alt text.</li>
          <li>Uploads media to WordPress and sets the featured image.</li>
          <li>Publishes a 2300+ word SEO-friendly post with two external links.</li>
        </ul>
      </section>
    </main>
  );
}
