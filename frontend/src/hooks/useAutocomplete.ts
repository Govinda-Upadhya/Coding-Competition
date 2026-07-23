import { useState, useCallback, useRef } from "react";

export function useAutocomplete() {
  const [suggestion, setSuggestion] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const abortControllerRef = useRef<AbortController | null>(null);

  // Expose a direct async method for environments like Monaco that expect a Promise
  const getSuggestionAsync = useCallback(async (code: string, cursorPosition: number, signal?: AbortSignal) => {
    try {
      const response = await fetch("http://localhost:3000/api/ai/autocomplete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, cursorPosition }),
        signal,
      });

      if (!response.ok) throw new Error("Autocomplete request failed");

      const data = await response.json();
      return data.completion || "";
    } catch (error: any) {
      if (error.name !== "AbortError") {
        console.error("Autocomplete error:", error);
      }
      return "";
    }
  }, []);

  const fetchSuggestion = useCallback(async (code: string, cursorPosition: number) => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    abortControllerRef.current = new AbortController();
    setIsLoading(true);

    const completion = await getSuggestionAsync(code, cursorPosition, abortControllerRef.current.signal);
    
    if (completion) {
      setSuggestion(completion);
    }
    
    setIsLoading(false);
  }, [getSuggestionAsync]);

  const clearSuggestion = useCallback(() => {
    setSuggestion("");
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
  }, []);

  return { 
    suggestion, 
    isLoading, 
    fetchSuggestion, 
    getSuggestionAsync, 
    clearSuggestion 
  };
}
