"use client";

import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "../ui/dialog";
import { Button } from "../ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../ui/card";
import { Progress } from "../ui/progress";
import { Badge } from "../ui/badge";
import {
  Play,
  Pause,
  SkipForward,
  RotateCcw,
  CheckCircle,
  XCircle,
  Info,
} from "lucide-react";

interface TutorialStep {
  id: string;
  title: string;
  description: string;
  content: string;
  action?: {
    type: "click" | "drag" | "input" | "wait";
    target?: string;
    value?: string;
    duration?: number;
  };
  validation?: {
    check: () => boolean;
    message: string;
  };
  hint?: string;
  completed?: boolean;
}

interface InteractiveTutorialProps {
  tutorialId: string;
  title: string;
  description: string;
  steps: TutorialStep[];
  isOpen: boolean;
  onClose: () => void;
  onComplete?: () => void;
  autoStart?: boolean;
}

export function InteractiveTutorial({
  tutorialId,
  title,
  description,
  steps,
  isOpen,
  onClose,
  onComplete,
  autoStart = false,
}: InteractiveTutorialProps) {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [completedSteps, setCompletedSteps] = useState<Set<number>>(new Set());
  const [stepResults, setStepResults] = useState<Map<number, boolean>>(
    new Map()
  );

  const currentStep = steps[currentStepIndex];
  const progress = ((currentStepIndex + 1) / steps.length) * 100;

  useEffect(() => {
    if (autoStart && isOpen) {
      setIsPlaying(true);
    }
  }, [autoStart, isOpen]);

  const handleNext = () => {
    if (currentStepIndex < steps.length - 1) {
      setCurrentStepIndex(currentStepIndex + 1);
    } else {
      handleComplete();
    }
  };

  const handlePrevious = () => {
    if (currentStepIndex > 0) {
      setCurrentStepIndex(currentStepIndex - 1);
    }
  };

  const handleComplete = () => {
    setIsPlaying(false);
    onComplete?.();
  };

  const handleReset = () => {
    setCurrentStepIndex(0);
    setCompletedSteps(new Set());
    setStepResults(new Map());
    setIsPlaying(false);
  };

  const validateStep = (stepIndex: number): boolean => {
    const step = steps[stepIndex];
    if (!step.validation) return true;

    const isValid = step.validation.check();
    setStepResults(prev => new Map(prev).set(stepIndex, isValid));

    if (isValid) {
      setCompletedSteps(prev => new Set(prev).add(stepIndex));
    }

    return isValid;
  };

  const executeStepAction = (step: TutorialStep) => {
    if (!step.action) return;

    switch (step.action.type) {
      case "click":
        if (step.action.target) {
          const element = document.querySelector(
            step.action.target
          ) as HTMLElement;
          if (element) {
            element.click();
          }
        }
        break;
      case "wait":
        if (step.action.duration) {
          setTimeout(() => {
            if (step.validation) {
              validateStep(currentStepIndex);
            }
          }, step.action.duration);
        }
        break;
      // Add more action types as needed
    }
  };

  const handleStepAction = () => {
    executeStepAction(currentStep);

    if (currentStep.validation) {
      const isValid = validateStep(currentStepIndex);
      if (isValid) {
        setTimeout(() => {
          handleNext();
        }, 1000);
      }
    } else {
      handleNext();
    }
  };

  const getStepStatus = (stepIndex: number) => {
    if (completedSteps.has(stepIndex)) {
      return {
        status: "completed",
        icon: <CheckCircle className="w-4 h-4 text-green-500" />,
      };
    }
    if (stepResults.has(stepIndex) && !stepResults.get(stepIndex)) {
      return {
        status: "failed",
        icon: <XCircle className="w-4 h-4 text-red-500" />,
      };
    }
    if (stepIndex === currentStepIndex) {
      return {
        status: "current",
        icon: <Info className="w-4 h-4 text-blue-500" />,
      };
    }
    return { status: "pending", icon: null };
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Play className="w-5 h-5" />
            {title}
          </DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Progress */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Progress</span>
              <span className="text-sm text-gray-500">
                {currentStepIndex + 1} of {steps.length}
              </span>
            </div>
            <Progress value={progress} className="w-full" />
          </div>

          {/* Steps Navigation */}
          <div className="flex flex-wrap gap-2">
            {steps.map((step, index) => {
              const status = getStepStatus(index);
              return (
                <Badge
                  key={step.id}
                  variant={
                    status.status === "completed"
                      ? "default"
                      : status.status === "current"
                        ? "secondary"
                        : "outline"
                  }
                  className="cursor-pointer"
                  onClick={() => setCurrentStepIndex(index)}
                >
                  {status.icon}
                  <span className="ml-1">{index + 1}</span>
                </Badge>
              );
            })}
          </div>

          {/* Current Step */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                {getStepStatus(currentStepIndex).icon}
                Step {currentStepIndex + 1}: {currentStep.title}
              </CardTitle>
              <CardDescription>{currentStep.description}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="prose max-w-none">
                <div
                  dangerouslySetInnerHTML={{ __html: currentStep.content }}
                />
              </div>

              {currentStep.hint && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                  <div className="flex items-start gap-2">
                    <Info className="w-4 h-4 text-blue-500 mt-0.5" />
                    <div>
                      <h4 className="text-sm font-medium text-blue-800">
                        Hint
                      </h4>
                      <p className="text-sm text-blue-700 mt-1">
                        {currentStep.hint}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {currentStep.action && (
                <div className="bg-gray-50 border border-gray-200 rounded-lg p-3">
                  <h4 className="text-sm font-medium text-gray-800 mb-2">
                    Action Required:
                  </h4>
                  <div className="text-sm text-gray-600">
                    {currentStep.action.type === "click" &&
                      `Click on: ${currentStep.action.target}`}
                    {currentStep.action.type === "drag" &&
                      `Drag: ${currentStep.action.target}`}
                    {currentStep.action.type === "input" &&
                      `Enter: ${currentStep.action.value}`}
                    {currentStep.action.type === "wait" &&
                      `Wait: ${currentStep.action.duration}ms`}
                  </div>
                </div>
              )}

              {stepResults.has(currentStepIndex) && (
                <div
                  className={`border rounded-lg p-3 ${
                    stepResults.get(currentStepIndex)
                      ? "bg-green-50 border-green-200"
                      : "bg-red-50 border-red-200"
                  }`}
                >
                  <div className="flex items-start gap-2">
                    {stepResults.get(currentStepIndex) ? (
                      <CheckCircle className="w-4 h-4 text-green-500 mt-0.5" />
                    ) : (
                      <XCircle className="w-4 h-4 text-red-500 mt-0.5" />
                    )}
                    <div>
                      <h4
                        className={`text-sm font-medium ${
                          stepResults.get(currentStepIndex)
                            ? "text-green-800"
                            : "text-red-800"
                        }`}
                      >
                        {stepResults.get(currentStepIndex)
                          ? "Success!"
                          : "Try Again"}
                      </h4>
                      <p
                        className={`text-sm mt-1 ${
                          stepResults.get(currentStepIndex)
                            ? "text-green-700"
                            : "text-red-700"
                        }`}
                      >
                        {stepResults.get(currentStepIndex)
                          ? "Step completed successfully!"
                          : currentStep.validation?.message ||
                            "Please try again."}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Controls */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Button
                onClick={() => setIsPlaying(!isPlaying)}
                variant="outline"
                size="sm"
                className="gap-2"
              >
                {isPlaying ? (
                  <Pause className="w-4 h-4" />
                ) : (
                  <Play className="w-4 h-4" />
                )}
                {isPlaying ? "Pause" : "Play"}
              </Button>
              <Button
                onClick={handleReset}
                variant="outline"
                size="sm"
                className="gap-2"
              >
                <RotateCcw className="w-4 h-4" />
                Reset
              </Button>
            </div>

            <div className="flex items-center gap-2">
              <Button
                onClick={handlePrevious}
                disabled={currentStepIndex === 0}
                variant="outline"
              >
                Previous
              </Button>
              <Button
                onClick={currentStep.action ? handleStepAction : handleNext}
                className="gap-2"
              >
                {currentStepIndex === steps.length - 1 ? "Complete" : "Next"}
                {currentStepIndex < steps.length - 1 && (
                  <SkipForward className="w-4 h-4" />
                )}
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// Predefined tutorials
export const FIRST_COMPOSITION_TUTORIAL = {
  tutorialId: "first-composition",
  title: "Your First Composition",
  description:
    "Learn to create your first audio/visual composition step by step",
  steps: [
    {
      id: "welcome",
      title: "Welcome!",
      description: "Let's create your first composition together",
      content: `
        <p>Welcome to Patchwave! In this tutorial, we'll create a simple audio composition using nodes.</p>
        <p>You'll learn how to:</p>
        <ul>
          <li>Add nodes to your composition</li>
          <li>Connect nodes together</li>
          <li>Play your composition</li>
          <li>Adjust parameters</li>
        </ul>
      `,
    },
    {
      id: "add-oscillator",
      title: "Add an Oscillator",
      description: "Let's start by adding an oscillator node",
      content: `
        <p>An oscillator generates audio waveforms. Let's add one to your composition.</p>
        <p>Look for the Node Library on the left side of the screen. You should see various node types available.</p>
      `,
      action: {
        type: "click",
        target: '[data-tour="node-library"]',
      },
      validation: {
        check: () => {
          // Check if user clicked on node library
          return true; // Simplified for demo
        },
        message: "Great! Now try dragging an Oscillator node to the canvas.",
      },
      hint: "The Node Library is usually on the left side of the screen.",
    },
    {
      id: "add-output",
      title: "Add an Output Node",
      description: "Now let's add an output node to hear our audio",
      content: `
        <p>An output node sends audio to your speakers or headphones. Without it, you won't hear anything!</p>
        <p>Add an Output node to your composition.</p>
      `,
      action: {
        type: "click",
        target: '[data-tour="canvas"]',
      },
      validation: {
        check: () => {
          // Check if output node exists
          return true; // Simplified for demo
        },
        message: "Perfect! Now let's connect the nodes.",
      },
    },
    {
      id: "connect-nodes",
      title: "Connect the Nodes",
      description: "Connect the oscillator to the output",
      content: `
        <p>To hear your oscillator, you need to connect it to the output node.</p>
        <p>Click and drag from the output of the oscillator to the input of the output node.</p>
      `,
      action: {
        type: "drag",
        target: "oscillator-output",
      },
      validation: {
        check: () => {
          // Check if nodes are connected
          return true; // Simplified for demo
        },
        message: "Excellent! The nodes are now connected.",
      },
    },
    {
      id: "play-composition",
      title: "Play Your Composition",
      description: "Time to hear what you've created!",
      content: `
        <p>Now let's play your composition! Click the Play button or press the Spacebar.</p>
        <p>You should hear a tone from your oscillator.</p>
      `,
      action: {
        type: "click",
        target: '[data-tour="transport"]',
      },
      validation: {
        check: () => {
          // Check if composition is playing
          return true; // Simplified for demo
        },
        message: "Fantastic! You can hear your composition playing.",
      },
    },
    {
      id: "adjust-parameters",
      title: "Adjust Parameters",
      description: "Customize your oscillator",
      content: `
        <p>Try adjusting the oscillator's frequency to change the pitch of the tone.</p>
        <p>Select the oscillator node and look at the properties panel on the right.</p>
      `,
      action: {
        type: "click",
        target: '[data-tour="properties"]',
      },
      validation: {
        check: () => {
          // Check if properties panel is open
          return true; // Simplified for demo
        },
        message: "Great! You can now adjust the oscillator parameters.",
      },
    },
    {
      id: "completion",
      title: "Congratulations!",
      description: "You've created your first composition",
      content: `
        <p>Congratulations! You've successfully created your first audio composition in Patchwave.</p>
        <p>You've learned the basics of:</p>
        <ul>
          <li>Adding nodes to your composition</li>
          <li>Connecting nodes together</li>
          <li>Playing your composition</li>
          <li>Adjusting parameters</li>
        </ul>
        <p>Try experimenting with different node types and connections to create more complex compositions!</p>
      `,
    },
  ],
};
