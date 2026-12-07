import { create } from 'zustand';

const visibleMs = 2600;

interface ToastState {
  message?: string;
  show: (message: string) => void;
}

let timer: ReturnType<typeof setTimeout> | undefined;

export const useToast = create<ToastState>((set) => ({
  message: undefined,
  show: (message) => {
    clearTimeout(timer);
    set({ message });
    timer = setTimeout(() => set({ message: undefined }), visibleMs);
  },
}));
