// Server Components - can be rendered on the server
// These components don't use browser APIs or client-side state

export { AuthWrapper } from "./AuthWrapper";
export { AuthClientWrapper } from "./AuthClientWrapper";
export { ProjectManagerWrapper } from "./ProjectManagerWrapper";
export { ProjectManagerClient } from "./ProjectManagerClient";

// Re-export server-safe UI components
export { Button } from "../ui/button";
export {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../ui/card";
export { Input } from "../ui/input";
export { Label } from "../ui/label";
export { Textarea } from "../ui/textarea";
export {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
export { Switch } from "../ui/switch";
export { Slider } from "../ui/slider";
export { Progress } from "../ui/progress";
export { Badge } from "../ui/badge";
export { Separator } from "../ui/separator";
export {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../ui/dialog";
export {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
export { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/tabs";
export {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "../ui/tooltip";
export { Alert, AlertDescription, AlertTitle } from "../ui/alert";
export { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
export { Checkbox } from "../ui/checkbox";
export { RadioGroup, RadioGroupItem } from "../ui/radio-group";
export { ScrollArea } from "../ui/scroll-area";
export {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "../ui/sheet";
export { Skeleton } from "../ui/skeleton";
export { Toaster } from "../ui/sonner";

// Layout components
export { Header } from "../layout/Header";
export { Footer } from "../layout/Footer";
