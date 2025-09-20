import { useState } from "react";
import { trpc } from "../lib/trpc-client";

export default function APIDocs() {
  const [activeTab, setActiveTab] = useState("overview");

  const tabs = [
    { id: "overview", label: "Overview" },
    { id: "users", label: "Users" },
    { id: "graphs", label: "Graphs" },
    { id: "nodes", label: "Nodes" },
    { id: "edges", label: "Edges" },
    { id: "assets", label: "Assets" },
  ];

  const renderOverview = () => (
    <div>
      <h2>API Overview</h2>
      <p>
        The Patchwave API is built with tRPC and provides type-safe endpoints
        for managing users, graphs, nodes, edges, and assets.
      </p>

      <h3>Base URL</h3>
      <code>/api/trpc</code>

      <h3>Authentication</h3>
      <p>
        Most endpoints require authentication. Include a valid JWT token in the
        Authorization header.
      </p>

      <h3>Rate Limiting</h3>
      <ul>
        <li>General endpoints: 10 requests per 10 seconds</li>
        <li>Sensitive operations: 5 requests per minute</li>
      </ul>

      <h3>Error Handling</h3>
      <p>
        All errors follow a consistent format with error codes and messages.
        Validation errors include detailed field-level information.
      </p>
    </div>
  );

  const renderUsers = () => (
    <div>
      <h2>Users API</h2>

      <h3>Create User</h3>
      <pre>{`POST /api/trpc/user.create
{
  "email": "user@example.com",
  "name": "User Name",
  "password": "password123"
}`}</pre>

      <h3>Get User</h3>
      <pre>{`GET /api/trpc/user.get?input={"id":"user_id"}`}</pre>

      <h3>Update User</h3>
      <pre>{`POST /api/trpc/user.update
{
  "id": "user_id",
  "email": "newemail@example.com",
  "name": "New Name"
}`}</pre>

      <h3>Delete User</h3>
      <pre>{`POST /api/trpc/user.delete
{
  "id": "user_id"
}`}</pre>

      <h3>List Users</h3>
      <pre>{`GET /api/trpc/user.list?input={"limit":10,"offset":0}`}</pre>
    </div>
  );

  const renderGraphs = () => (
    <div>
      <h2>Graphs API</h2>

      <h3>Create Graph</h3>
      <pre>{`POST /api/trpc/graph.create
{
  "name": "Graph Name",
  "description": "Graph Description",
  "isPublic": false
}`}</pre>

      <h3>Get Graph</h3>
      <pre>{`GET /api/trpc/graph.get?input={"id":"graph_id"}`}</pre>

      <h3>Update Graph</h3>
      <pre>{`POST /api/trpc/graph.update
{
  "id": "graph_id",
  "name": "Updated Name",
  "description": "Updated Description"
}`}</pre>

      <h3>Delete Graph</h3>
      <pre>{`POST /api/trpc/graph.delete
{
  "id": "graph_id"
}`}</pre>

      <h3>List Graphs</h3>
      <pre>{`GET /api/trpc/graph.list?input={"limit":10,"offset":0,"isPublic":false}`}</pre>
    </div>
  );

  const renderNodes = () => (
    <div>
      <h2>Nodes API</h2>

      <h3>Create Node</h3>
      <pre>{`POST /api/trpc/node.create
{
  "graphId": "graph_id",
  "type": "text",
  "data": {"content": "Hello World"},
  "position": {"x": 100, "y": 100}
}`}</pre>

      <h3>Get Node</h3>
      <pre>{`GET /api/trpc/node.get?input={"id":"node_id"}`}</pre>

      <h3>Update Node</h3>
      <pre>{`POST /api/trpc/node.update
{
  "id": "node_id",
  "type": "image",
  "data": {"src": "image.jpg"},
  "position": {"x": 200, "y": 200}
}`}</pre>

      <h3>Delete Node</h3>
      <pre>{`POST /api/trpc/node.delete
{
  "id": "node_id"
}`}</pre>

      <h3>List Nodes</h3>
      <pre>{`GET /api/trpc/node.list?input={"graphId":"graph_id","limit":10,"offset":0}`}</pre>
    </div>
  );

  const renderEdges = () => (
    <div>
      <h2>Edges API</h2>

      <h3>Create Edge</h3>
      <pre>{`POST /api/trpc/edge.create
{
  "graphId": "graph_id",
  "sourceNodeId": "node_1",
  "targetNodeId": "node_2",
  "type": "connection",
  "data": {}
}`}</pre>

      <h3>Get Edge</h3>
      <pre>{`GET /api/trpc/edge.get?input={"id":"edge_id"}`}</pre>

      <h3>Update Edge</h3>
      <pre>{`POST /api/trpc/edge.update
{
  "id": "edge_id",
  "type": "connection",
  "data": {"weight": 1.0}
}`}</pre>

      <h3>Delete Edge</h3>
      <pre>{`POST /api/trpc/edge.delete
{
  "id": "edge_id"
}`}</pre>

      <h3>List Edges</h3>
      <pre>{`GET /api/trpc/edge.list?input={"graphId":"graph_id","limit":10,"offset":0}`}</pre>
    </div>
  );

  const renderAssets = () => (
    <div>
      <h2>Assets API</h2>

      <h3>Upload Asset</h3>
      <pre>{`POST /api/trpc/asset.upload
{
  "filename": "image.jpg",
  "contentType": "image/jpeg",
  "size": 1024,
  "graphId": "graph_id"
}`}</pre>

      <h3>Get Asset</h3>
      <pre>{`GET /api/trpc/asset.get?input={"id":"asset_id"}`}</pre>

      <h3>Delete Asset</h3>
      <pre>{`POST /api/trpc/asset.delete
{
  "id": "asset_id"
}`}</pre>

      <h3>List Assets</h3>
      <pre>{`GET /api/trpc/asset.list?input={"graphId":"graph_id","limit":10,"offset":0}`}</pre>
    </div>
  );

  const renderContent = () => {
    switch (activeTab) {
      case "overview":
        return renderOverview();
      case "users":
        return renderUsers();
      case "graphs":
        return renderGraphs();
      case "nodes":
        return renderNodes();
      case "edges":
        return renderEdges();
      case "assets":
        return renderAssets();
      default:
        return renderOverview();
    }
  };

  return (
    <div style={{ padding: "20px", fontFamily: "Arial, sans-serif" }}>
      <h1>Patchwave API Documentation</h1>

      <div style={{ marginBottom: "20px" }}>
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            style={{
              marginRight: "10px",
              padding: "10px 20px",
              backgroundColor: activeTab === tab.id ? "#007bff" : "#f8f9fa",
              color: activeTab === tab.id ? "white" : "black",
              border: "1px solid #dee2e6",
              borderRadius: "4px",
              cursor: "pointer",
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div
        style={{
          backgroundColor: "#f8f9fa",
          padding: "20px",
          borderRadius: "4px",
        }}
      >
        {renderContent()}
      </div>
    </div>
  );
}
