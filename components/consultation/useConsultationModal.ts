"use client";

import { useEffect, useState } from "react";

export interface OpenConsultationOptions {
  topic?: string;
  propertyType?: string;
}

export const CONSULTATION_MODAL_EVENT = "techbes_open_consultation_modal";

export function openConsultationModal(options?: OpenConsultationOptions) {
  if (typeof window !== "undefined") {
    window.dispatchEvent(
      new CustomEvent(CONSULTATION_MODAL_EVENT, { detail: options || {} })
    );
  }
}

export function useConsultationModalListener() {
  const [isOpen, setIsOpen] = useState(false);
  const [options, setOptions] = useState<OpenConsultationOptions>({});

  useEffect(() => {
    const handler = (event: Event) => {
      const customEvent = event as CustomEvent<OpenConsultationOptions>;
      setOptions(customEvent.detail || {});
      setIsOpen(true);
    };

    window.addEventListener(CONSULTATION_MODAL_EVENT, handler);
    return () => {
      window.removeEventListener(CONSULTATION_MODAL_EVENT, handler);
    };
  }, []);

  return {
    isOpen,
    setIsOpen,
    options,
  };
}
