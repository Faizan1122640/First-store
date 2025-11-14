import { toast } from 'sonner';

// Utility function to truncate messages to 120 characters for better UX
const truncate = (message: string, maxLength: number = 120): string => {
  return message.length > maxLength ? `${message.slice(0, maxLength)}...` : message;
};

// Comprehensive notification system with WCAG-AA compliant colors
export const notify = {
  // Success notifications
  success: (message: string, options?: object) => {
    toast.success(truncate(message), {
      style: {
        background: '#f0fdf4', // green-50
        color: '#166534', // green-800
        border: '1px solid #bbf7d0', // green-200
      },
      duration: 4000,
      ...options
    } as any);
  },

  // Error notifications
  error: (message: string, options?: object) => {
    toast.error(truncate(message), {
      style: {
        background: '#fef2f2', // red-50
        color: '#991b1b', // red-800
        border: '1px solid #fecaca', // red-200
      },
      duration: 6000,
      ...options
    } as any);
  },

  // Info notifications
  info: (message: string, options?: object) => {
    toast.info(truncate(message), {
      style: {
        background: '#eff6ff', // blue-50
        color: '#1e40af', // blue-800
        border: '1px solid #bfdbfe', // blue-200
      },
      duration: 5000,
      ...options
    } as any);
  },

  // Warning notifications
  warning: (message: string, options?: object) => {
    toast.warning(truncate(message), {
      style: {
        background: '#fffbeb', // yellow-50
        color: '#92400e', // yellow-800
        border: '1px solid #fef3c7', // yellow-200
      },
      duration: 5000,
      ...options
    } as any);
  },

  // Loading notifications
  loading: (message: string, options?: object) => {
    return toast.loading(truncate(message), {
      style: {
        background: '#f8fafc', // slate-50
        color: '#1e293b', // slate-800
        border: '1px solid #e2e8f0', // slate-200
      },
      ...options
    });
  },

  // Promise-based notifications for async operations
  promise: <T,>(
    promise: Promise<T>,
    messages: {
      loading: string;
      success: string;
      error: string;
    },
    options?: object
  ) => {
    return toast.promise(promise, {
      loading: truncate(messages.loading),
      success: truncate(messages.success),
      error: truncate(messages.error),
      ...options
    });
  }
};

// Export the toast function for advanced usage
export { toast };