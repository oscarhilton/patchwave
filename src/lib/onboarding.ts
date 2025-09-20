// Dynamic imports for client-side only libraries
let introJs: any = null;

const getIntroJs = async () => {
  if (typeof window === 'undefined') return null;
  if (!introJs) {
    const intro = await import("intro.js");
    introJs = intro.default;
    await import("intro.js/introjs.css");
  }
  return introJs;
};

export interface OnboardingStep {
  element?: string;
  title: string;
  intro: string;
  position?:
    | "top"
    | "bottom"
    | "left"
    | "right"
    | "top-left"
    | "top-right"
    | "bottom-left"
    | "bottom-right";
  highlightClass?: string;
  tooltipClass?: string;
  action?: () => void;
  skipIfMissing?: boolean;
}

export interface OnboardingTour {
  id: string;
  name: string;
  description: string;
  steps: OnboardingStep[];
  autoStart?: boolean;
  showProgress?: boolean;
  showBullets?: boolean;
  exitOnEsc?: boolean;
  exitOnOverlayClick?: boolean;
  nextLabel?: string;
  prevLabel?: string;
  skipLabel?: string;
  doneLabel?: string;
}

export class OnboardingManager {
  private currentTour: OnboardingTour | null = null;
  private completedTours: Set<string> = new Set();
  private skippedTours: Set<string> = new Set();

  constructor() {
    this.loadTourState();
  }

  private loadTourState() {
    if (typeof window !== "undefined") {
      const completed = localStorage.getItem("onboarding-completed-tours");
      const skipped = localStorage.getItem("onboarding-skipped-tours");

      if (completed) {
        this.completedTours = new Set(JSON.parse(completed));
      }

      if (skipped) {
        this.skippedTours = new Set(JSON.parse(skipped));
      }
    }
  }

  private saveTourState() {
    if (typeof window !== "undefined") {
      localStorage.setItem(
        "onboarding-completed-tours",
        JSON.stringify([...this.completedTours])
      );
      localStorage.setItem(
        "onboarding-skipped-tours",
        JSON.stringify([...this.skippedTours])
      );
    }
  }

  public async startTour(tour: OnboardingTour): Promise<void> {
    if (this.completedTours.has(tour.id) || this.skippedTours.has(tour.id)) {
      return;
    }

    this.currentTour = tour;

    // Configure intro.js
    const introJsInstance = await getIntroJs();
    if (!introJsInstance) return;
    
    const intro = introJsInstance();

    // Set options
    intro.setOptions({
      steps: tour.steps.map(step => ({
        element: step.element,
        intro: `<h3>${step.title}</h3><p>${step.intro}</p>`,
        position: step.position || "bottom",
        highlightClass: step.highlightClass,
        tooltipClass: step.tooltipClass,
        action: step.action,
      })),
      showProgress: tour.showProgress !== false,
      showBullets: tour.showBullets !== false,
      exitOnEsc: tour.exitOnEsc !== false,
      exitOnOverlayClick: tour.exitOnOverlayClick !== false,
      nextLabel: tour.nextLabel || "Next",
      prevLabel: tour.prevLabel || "Previous",
      skipLabel: tour.skipLabel || "Skip",
      doneLabel: tour.doneLabel || "Done",
    });

    // Add event listeners
    intro.onexit(() => {
      this.handleTourExit(tour.id, false);
    });

    intro.oncomplete(() => {
      this.handleTourComplete(tour.id);
    });

    // Start the tour
    intro.start();
  }

  public skipTour(tourId: string): void {
    this.skippedTours.add(tourId);
    this.saveTourState();
  }

  public completeTour(tourId: string): void {
    this.completedTours.add(tourId);
    this.saveTourState();
  }

  public resetTour(tourId: string): void {
    this.completedTours.delete(tourId);
    this.skippedTours.delete(tourId);
    this.saveTourState();
  }

  public resetAllTours(): void {
    this.completedTours.clear();
    this.skippedTours.clear();
    this.saveTourState();
  }

  public isTourCompleted(tourId: string): boolean {
    return this.completedTours.has(tourId);
  }

  public isTourSkipped(tourId: string): boolean {
    return this.skippedTours.has(tourId);
  }

  public getCompletedTours(): string[] {
    return [...this.completedTours];
  }

  public getSkippedTours(): string[] {
    return [...this.skippedTours];
  }

  private handleTourComplete(tourId: string): void {
    this.completeTour(tourId);
    this.currentTour = null;

    // Emit custom event
    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent("onboarding-complete", {
          detail: { tourId },
        })
      );
    }
  }

  private handleTourExit(tourId: string, completed: boolean): void {
    if (!completed) {
      this.skipTour(tourId);
    }
    this.currentTour = null;

    // Emit custom event
    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent("onboarding-exit", {
          detail: { tourId, completed },
        })
      );
    }
  }
}

// Predefined tours
export const WELCOME_TOUR: OnboardingTour = {
  id: "welcome",
  name: "Welcome to Patchwave",
  description: "Get started with your first audio/visual composition",
  showProgress: true,
  steps: [
    {
      element: '[data-tour="dashboard"]',
      title: "Welcome to Patchwave! 🎵",
      intro:
        "This is your dashboard where you can manage your compositions, collaborations, and account settings.",
      position: "bottom",
    },
    {
      element: '[data-tour="compositions"]',
      title: "Your Compositions",
      intro:
        'Here you can see all your audio/visual compositions. Click "Create New" to start your first project.',
      position: "bottom",
    },
    {
      element: '[data-tour="collaborations"]',
      title: "Collaborate with Others",
      intro:
        "Invite friends and colleagues to work together on shared projects in real-time.",
      position: "bottom",
    },
    {
      element: '[data-tour="account"]',
      title: "Account Settings",
      intro: "Manage your preferences, theme, and account information here.",
      position: "top",
    },
  ],
};

export const EDITOR_TOUR: OnboardingTour = {
  id: "editor",
  name: "Flow Editor Tour",
  description: "Learn how to use the node-based flow editor",
  showProgress: true,
  steps: [
    {
      element: '[data-tour="node-library"]',
      title: "Node Library",
      intro:
        "Drag nodes from here to create your audio/visual chain. Each node processes audio or visual data.",
      position: "right",
    },
    {
      element: '[data-tour="canvas"]',
      title: "Canvas",
      intro:
        "This is where you build your composition. Connect nodes to create audio/visual effects.",
      position: "top",
    },
    {
      element: '[data-tour="transport"]',
      title: "Transport Controls",
      intro:
        "Control playback, recording, and tempo. Use spacebar to play/pause, or click these buttons.",
      position: "top",
    },
    {
      element: '[data-tour="properties"]',
      title: "Properties Panel",
      intro:
        "Select any node to adjust its properties here. Each node has unique settings.",
      position: "left",
    },
  ],
};

export const KEYBOARD_SHORTCUTS_TOUR: OnboardingTour = {
  id: "shortcuts",
  name: "Keyboard Shortcuts",
  description: "Learn essential keyboard shortcuts for productivity",
  showProgress: true,
  steps: [
    {
      title: "Essential Shortcuts",
      intro: `
        <div style="text-align: left;">
          <p><strong>Spacebar</strong> - Play/Pause</p>
          <p><strong>Ctrl+S</strong> - Save project</p>
          <p><strong>Ctrl+Z</strong> - Undo</p>
          <p><strong>Ctrl+Y</strong> - Redo</p>
          <p><strong>Delete</strong> - Delete selected nodes</p>
          <p><strong>Ctrl+D</strong> - Duplicate selected nodes</p>
          <p><strong>Escape</strong> - Clear selection</p>
          <p><strong>Ctrl+?</strong> - Show all shortcuts</p>
        </div>
      `,
      position: "top",
    },
  ],
};

// Global instance
export const onboardingManager = new OnboardingManager();

// Utility functions
export const startWelcomeTour = () => onboardingManager.startTour(WELCOME_TOUR);
export const startEditorTour = () => onboardingManager.startTour(EDITOR_TOUR);
export const startShortcutsTour = () =>
  onboardingManager.startTour(KEYBOARD_SHORTCUTS_TOUR);

export const isNewUser = (): boolean => {
  return (
    !onboardingManager.isTourCompleted("welcome") &&
    !onboardingManager.isTourSkipped("welcome")
  );
};

export const shouldShowOnboarding = (): boolean => {
  return isNewUser();
};
