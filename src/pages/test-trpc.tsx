import { useState } from "react";
import { trpc } from "../lib/trpc-client";

export default function TestTRPC() {
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const testUserCreate = async () => {
    try {
      setError(null);
      const result = await trpc.user.create.mutate({
        email: "test@example.com",
        name: "Test User",
        password: "password123",
      });
      setResult(result);
    } catch (err: any) {
      setError(err.message);
    }
  };

  const testGraphCreate = async () => {
    try {
      setError(null);
      const result = await trpc.graph.create.mutate({
        name: "Test Graph",
        description: "A test graph",
        isPublic: false,
      });
      setResult(result);
    } catch (err: any) {
      setError(err.message);
    }
  };

  const testNodeCreate = async () => {
    try {
      setError(null);
      const result = await trpc.node.create.mutate({
        graphId: "test-graph-id",
        type: "text",
        data: { content: "Hello World" },
        position: { x: 100, y: 100 },
      });
      setResult(result);
    } catch (err: any) {
      setError(err.message);
    }
  };

  return (
    <div style={{ padding: "20px", fontFamily: "Arial, sans-serif" }}>
      <h1>tRPC Test Page</h1>

      <div style={{ marginBottom: "20px" }}>
        <button
          onClick={testUserCreate}
          style={{ marginRight: "10px", padding: "10px" }}
        >
          Test User Create
        </button>

        <button
          onClick={testGraphCreate}
          style={{ marginRight: "10px", padding: "10px" }}
        >
          Test Graph Create
        </button>

        <button
          onClick={testNodeCreate}
          style={{ marginRight: "10px", padding: "10px" }}
        >
          Test Node Create
        </button>
      </div>

      {error && (
        <div style={{ color: "red", marginBottom: "20px" }}>
          <strong>Error:</strong> {error}
        </div>
      )}

      {result && (
        <div
          style={{
            backgroundColor: "#f5f5f5",
            padding: "15px",
            borderRadius: "5px",
          }}
        >
          <h3>Result:</h3>
          <pre>{JSON.stringify(result, null, 2)}</pre>
        </div>
      )}
    </div>
  );
}
