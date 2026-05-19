import { toast } from "sonner";

type ToastType = "success" | "error" | "info" | "warning" | "loading";

interface ToastOptions {
  description?: string;
  duration?: number;
  action?: {
    label: string;
    onClick: () => void;
  };
}

export function useToast() {
  const show = (type: ToastType, title: string, options?: ToastOptions) => {
    const payload = {
      description: options?.description,
      duration: options?.duration,
      action: options?.action
        ? { label: options.action.label, onClick: options.action.onClick }
        : undefined,
    };

    switch (type) {
      case "success":
        return toast.success(title, payload);
      case "error":
        return toast.error(title, payload);
      case "warning":
        return toast.warning(title, payload);
      case "loading":
        return toast.loading(title, payload);
      default:
        return toast.info(title, payload);
    }
  };

  return {
    success: (title: string, options?: ToastOptions) => show("success", title, options),
    error: (title: string, options?: ToastOptions) => show("error", title, options),
    info: (title: string, options?: ToastOptions) => show("info", title, options),
    warning: (title: string, options?: ToastOptions) => show("warning", title, options),
    loading: (title: string, options?: ToastOptions) => show("loading", title, options),
    dismiss: toast.dismiss,
    promise: toast.promise,
  };
}
