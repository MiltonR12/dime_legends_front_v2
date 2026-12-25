import { toast } from "@/components/ui/use-toast";

// El mensaje va como título: el icono ya dice si salió bien o mal.
export const CustomToast = {
  success: (message: string) => toast({ title: message, variant: "success" }),
  error: (message: string) => toast({ title: message, variant: "destructive", duration: 8000 }),
  warning: (message: string) => toast({ title: message, variant: "warning" }),
  info: (message: string) => toast({ title: message }),
  default: (message: string) => toast({ title: message }),
};
