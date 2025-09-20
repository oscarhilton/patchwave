"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/server";
import { AudioVisualizationWrapper } from "@/components/client/AudioVisualizationWrapper";
import { TransportControlsWrapper } from "@/components/client/TransportControlsWrapper";

export function ComponentsDemoClient() {
  const [showAudioViz, setShowAudioViz] = useState(false);
  const [showTransport, setShowTransport] = useState(false);

  return (
    <div className="space-y-8">
      <Card>
        <CardHeader>
          <CardTitle>Interactive Demo</CardTitle>
          <CardDescription>
            Click the buttons below to load client components dynamically
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-4">
            <Button
              onClick={() => setShowAudioViz(!showAudioViz)}
              variant={showAudioViz ? "destructive" : "default"}
            >
              {showAudioViz ? "Hide" : "Show"} Audio Visualization
            </Button>
            <Button
              onClick={() => setShowTransport(!showTransport)}
              variant={showTransport ? "destructive" : "default"}
            >
              {showTransport ? "Hide" : "Show"} Transport Controls
            </Button>
          </div>

          {showAudioViz && (
            <div className="border rounded-lg p-4">
              <h3 className="text-lg font-semibold mb-2">
                Audio Visualization (Client Component)
              </h3>
              <p className="text-sm text-gray-600 mb-4">
                This component uses canvas and requires client-side rendering
              </p>
              <AudioVisualizationWrapper
                type="both"
                width={400}
                height={200}
                className="border rounded"
              />
            </div>
          )}

          {showTransport && (
            <div className="border rounded-lg p-4">
              <h3 className="text-lg font-semibold mb-2">
                Transport Controls (Client Component)
              </h3>
              <p className="text-sm text-gray-600 mb-4">
                This component manages audio state and requires client-side
                rendering
              </p>
              <TransportControlsWrapper
                showAdvanced={true}
                className="border rounded p-4"
              />
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Component Architecture</CardTitle>
          <CardDescription>
            How components are organized for optimal Next.js performance
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-semibold text-green-600 mb-2">
                Server Components
              </h4>
              <ul className="text-sm space-y-1">
                <li>• Rendered on the server</li>
                <li>• Smaller JavaScript bundle</li>
                <li>• Better SEO and performance</li>
                <li>• No browser APIs needed</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-blue-600 mb-2">
                Client Components
              </h4>
              <ul className="text-sm space-y-1">
                <li>• Rendered in the browser</li>
                <li>• Access to browser APIs</li>
                <li>• Interactive state management</li>
                <li>• Real-time features</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
