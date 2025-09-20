"use client";

import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../ui/dialog";
import { Button } from "../ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/tabs";
import { Label } from "../ui/label";
import { Switch } from "../ui/switch";
import { Slider } from "../ui/slider";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { Input } from "../ui/input";
import { useUserPreferences } from "../../hooks/useUserPreferences";
import {
  Settings,
  Palette,
  Globe,
  Volume2,
  Eye,
  Keyboard,
  Bell,
  RotateCcw,
} from "lucide-react";

interface UserPreferencesModalProps {
  trigger?: React.ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function UserPreferencesModal({
  trigger,
  open,
  onOpenChange,
}: UserPreferencesModalProps) {
  const {
    preferences,
    setTheme,
    setLanguage,
    setAutoSave,
    setDefaultBPM,
    updateEditorPreferences,
    updateAudioPreferences,
    updateAccessibilityPreferences,
    updateNotificationPreferences,
    resetPreferences,
  } = useUserPreferences();

  const [internalOpen, setInternalOpen] = useState(false);
  const isOpen = open !== undefined ? open : internalOpen;
  const setIsOpen = onOpenChange || setInternalOpen;

  const handleReset = () => {
    if (
      confirm(
        "Are you sure you want to reset all preferences to default values?"
      )
    ) {
      resetPreferences();
    }
  };

  const defaultTrigger = (
    <Button variant="outline" className="gap-2">
      <Settings className="w-4 h-4" />
      Preferences
    </Button>
  );

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>{trigger || defaultTrigger}</DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Settings className="w-5 h-5" />
            User Preferences
          </DialogTitle>
          <DialogDescription>
            Customize your Patchwave experience with these settings.
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="general" className="w-full">
          <TabsList className="grid w-full grid-cols-6">
            <TabsTrigger value="general">General</TabsTrigger>
            <TabsTrigger value="appearance">Appearance</TabsTrigger>
            <TabsTrigger value="editor">Editor</TabsTrigger>
            <TabsTrigger value="audio">Audio</TabsTrigger>
            <TabsTrigger value="accessibility">Accessibility</TabsTrigger>
            <TabsTrigger value="notifications">Notifications</TabsTrigger>
          </TabsList>

          <TabsContent value="general" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Globe className="w-4 h-4" />
                  General Settings
                </CardTitle>
                <CardDescription>Basic application preferences</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="language">Language</Label>
                  <Select
                    value={preferences.language}
                    onValueChange={setLanguage}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select language" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="en">English</SelectItem>
                      <SelectItem value="es">Español</SelectItem>
                      <SelectItem value="fr">Français</SelectItem>
                      <SelectItem value="de">Deutsch</SelectItem>
                      <SelectItem value="ja">日本語</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="defaultBPM">Default BPM</Label>
                  <div className="flex items-center space-x-2">
                    <Slider
                      value={[preferences.defaultBPM]}
                      onValueChange={([value]) => setDefaultBPM(value)}
                      min={60}
                      max={200}
                      step={1}
                      className="flex-1"
                    />
                    <span className="text-sm text-gray-500 min-w-[3rem]">
                      {preferences.defaultBPM}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label htmlFor="autoSave">Auto Save</Label>
                    <p className="text-sm text-gray-500">
                      Automatically save your work
                    </p>
                  </div>
                  <Switch
                    id="autoSave"
                    checked={preferences.autoSave}
                    onCheckedChange={setAutoSave}
                  />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="appearance" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Palette className="w-4 h-4" />
                  Appearance
                </CardTitle>
                <CardDescription>Customize the look and feel</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="theme">Theme</Label>
                  <Select value={preferences.theme} onValueChange={setTheme}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select theme" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="light">Light</SelectItem>
                      <SelectItem value="dark">Dark</SelectItem>
                      <SelectItem value="system">System</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="visualQuality">Visual Quality</Label>
                  <Select
                    value={preferences.visualQuality}
                    onValueChange={value =>
                      updatePreferences({ visualQuality: value as any })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select quality" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Low</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="high">High</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="editor" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Keyboard className="w-4 h-4" />
                  Editor Settings
                </CardTitle>
                <CardDescription>Flow editor preferences</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label htmlFor="showGrid">Show Grid</Label>
                    <p className="text-sm text-gray-500">
                      Display grid lines in the editor
                    </p>
                  </div>
                  <Switch
                    id="showGrid"
                    checked={preferences.editor.showGrid}
                    onCheckedChange={checked =>
                      updateEditorPreferences({ showGrid: checked })
                    }
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label htmlFor="snapToGrid">Snap to Grid</Label>
                    <p className="text-sm text-gray-500">
                      Snap nodes to grid positions
                    </p>
                  </div>
                  <Switch
                    id="snapToGrid"
                    checked={preferences.editor.snapToGrid}
                    onCheckedChange={checked =>
                      updateEditorPreferences({ snapToGrid: checked })
                    }
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="gridSize">Grid Size</Label>
                  <div className="flex items-center space-x-2">
                    <Slider
                      value={[preferences.editor.gridSize]}
                      onValueChange={([value]) =>
                        updateEditorPreferences({ gridSize: value })
                      }
                      min={10}
                      max={50}
                      step={5}
                      className="flex-1"
                    />
                    <span className="text-sm text-gray-500 min-w-[3rem]">
                      {preferences.editor.gridSize}px
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label htmlFor="showMinimap">Show Minimap</Label>
                    <p className="text-sm text-gray-500">
                      Display minimap in the editor
                    </p>
                  </div>
                  <Switch
                    id="showMinimap"
                    checked={preferences.editor.showMinimap}
                    onCheckedChange={checked =>
                      updateEditorPreferences({ showMinimap: checked })
                    }
                  />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="audio" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Volume2 className="w-4 h-4" />
                  Audio Settings
                </CardTitle>
                <CardDescription>Audio engine preferences</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="sampleRate">Sample Rate</Label>
                  <Select
                    value={preferences.audio.defaultSampleRate.toString()}
                    onValueChange={value =>
                      updateAudioPreferences({
                        defaultSampleRate: parseInt(value),
                      })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select sample rate" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="44100">44.1 kHz</SelectItem>
                      <SelectItem value="48000">48 kHz</SelectItem>
                      <SelectItem value="88200">88.2 kHz</SelectItem>
                      <SelectItem value="96000">96 kHz</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="bufferSize">Buffer Size</Label>
                  <Select
                    value={preferences.audio.defaultBufferSize.toString()}
                    onValueChange={value =>
                      updateAudioPreferences({
                        defaultBufferSize: parseInt(value),
                      })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select buffer size" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="256">256 samples</SelectItem>
                      <SelectItem value="512">512 samples</SelectItem>
                      <SelectItem value="1024">1024 samples</SelectItem>
                      <SelectItem value="2048">2048 samples</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label htmlFor="enableVisualization">
                      Audio Visualization
                    </Label>
                    <p className="text-sm text-gray-500">
                      Show audio visualizations
                    </p>
                  </div>
                  <Switch
                    id="enableVisualization"
                    checked={preferences.audio.enableAudioVisualization}
                    onCheckedChange={checked =>
                      updateAudioPreferences({
                        enableAudioVisualization: checked,
                      })
                    }
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label htmlFor="showAudioMeters">Audio Meters</Label>
                    <p className="text-sm text-gray-500">
                      Display audio level meters
                    </p>
                  </div>
                  <Switch
                    id="showAudioMeters"
                    checked={preferences.audio.showAudioMeters}
                    onCheckedChange={checked =>
                      updateAudioPreferences({ showAudioMeters: checked })
                    }
                  />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="accessibility" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Eye className="w-4 h-4" />
                  Accessibility
                </CardTitle>
                <CardDescription>
                  Improve accessibility and usability
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label htmlFor="highContrast">High Contrast</Label>
                    <p className="text-sm text-gray-500">
                      Use high contrast colors
                    </p>
                  </div>
                  <Switch
                    id="highContrast"
                    checked={preferences.accessibility.highContrast}
                    onCheckedChange={checked =>
                      updateAccessibilityPreferences({ highContrast: checked })
                    }
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label htmlFor="reduceMotion">Reduce Motion</Label>
                    <p className="text-sm text-gray-500">
                      Minimize animations and transitions
                    </p>
                  </div>
                  <Switch
                    id="reduceMotion"
                    checked={preferences.accessibility.reduceMotion}
                    onCheckedChange={checked =>
                      updateAccessibilityPreferences({ reduceMotion: checked })
                    }
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label htmlFor="keyboardNavigation">
                      Keyboard Navigation
                    </Label>
                    <p className="text-sm text-gray-500">
                      Enable enhanced keyboard navigation
                    </p>
                  </div>
                  <Switch
                    id="keyboardNavigation"
                    checked={preferences.accessibility.keyboardNavigation}
                    onCheckedChange={checked =>
                      updateAccessibilityPreferences({
                        keyboardNavigation: checked,
                      })
                    }
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="fontSize">Font Size</Label>
                  <Select
                    value={preferences.accessibility.fontSize}
                    onValueChange={value =>
                      updateAccessibilityPreferences({ fontSize: value as any })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select font size" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="small">Small</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="large">Large</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="notifications" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Bell className="w-4 h-4" />
                  Notifications
                </CardTitle>
                <CardDescription>
                  Control notification preferences
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label htmlFor="emailNotifications">
                      Email Notifications
                    </Label>
                    <p className="text-sm text-gray-500">
                      Receive notifications via email
                    </p>
                  </div>
                  <Switch
                    id="emailNotifications"
                    checked={preferences.notifications.email}
                    onCheckedChange={checked =>
                      updateNotificationPreferences({ email: checked })
                    }
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label htmlFor="pushNotifications">
                      Push Notifications
                    </Label>
                    <p className="text-sm text-gray-500">
                      Receive push notifications
                    </p>
                  </div>
                  <Switch
                    id="pushNotifications"
                    checked={preferences.notifications.push}
                    onCheckedChange={checked =>
                      updateNotificationPreferences({ push: checked })
                    }
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label htmlFor="collaborationNotifications">
                      Collaboration
                    </Label>
                    <p className="text-sm text-gray-500">
                      Notifications for collaboration events
                    </p>
                  </div>
                  <Switch
                    id="collaborationNotifications"
                    checked={preferences.notifications.collaboration}
                    onCheckedChange={checked =>
                      updateNotificationPreferences({ collaboration: checked })
                    }
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label htmlFor="exportNotifications">Exports</Label>
                    <p className="text-sm text-gray-500">
                      Notifications when exports complete
                    </p>
                  </div>
                  <Switch
                    id="exportNotifications"
                    checked={preferences.notifications.exports}
                    onCheckedChange={checked =>
                      updateNotificationPreferences({ exports: checked })
                    }
                  />
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Footer */}
        <div className="flex items-center justify-between pt-4 border-t">
          <Button variant="outline" onClick={handleReset} className="gap-2">
            <RotateCcw className="w-4 h-4" />
            Reset to Defaults
          </Button>
          <Button onClick={() => setIsOpen(false)}>Close</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
