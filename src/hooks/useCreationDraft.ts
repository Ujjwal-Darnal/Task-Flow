import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

// A stored draft means the creation form is open, even when every field is blank.
export function useCreationDraft<T extends object>(
  key: string,
  initial: T,
  parseDraft: (value: unknown) => T | null,
) {
  const location = useLocation();
  const navigate = useNavigate();
  const quickAction = location.state?.openCreateForm === true;

  const [draft, setDraft] = useState<T | null>(() => {
    try {
      const raw = sessionStorage.getItem(key);
      if (raw !== null) {
        const saved = parseDraft(JSON.parse(raw));
        if (saved) return saved;
      }
    } catch {
      // Storage may be blocked or the saved JSON may be damaged.
    }
    return quickAction ? initial : null;
  });

  // Keep edits in memory so they never replace a pending creation draft.
  const [edit, setEdit] = useState<{ id: number; fields: T } | null>(null);

  // Consume the dashboard action once so refresh after Cancel stays closed.
  useEffect(() => {
    if (!quickAction) return;
    navigate(
      {
        pathname: location.pathname,
        search: location.search,
        hash: location.hash,
      },
      { replace: true, state: { ...location.state, openCreateForm: false } },
    );
  }, [location, navigate, quickAction]);

  useEffect(() => {
    try {
      if (draft === null) sessionStorage.removeItem(key);
      else sessionStorage.setItem(key, JSON.stringify(draft));
    } catch {
      // The form still works in memory when the browser blocks storage.
      console.warn("Could not sync the form draft with session storage.");
    }
  }, [key, draft]);

  function update(fields: Partial<T>) {
    if (edit) {
      setEdit(
        (prev) => prev && { ...prev, fields: { ...prev.fields, ...fields } },
      );
    } else {
      setDraft((prev) => ({ ...(prev ?? initial), ...fields }));
    }
  }

  // Finishing an edit reveals any creation draft that was open beforehand.
  function closeForm() {
    if (edit) setEdit(null);
    else setDraft(null);
  }

  return {
    isOpen: edit !== null || draft !== null,
    editingId: edit?.id ?? null,
    fields: edit?.fields ?? draft ?? initial,
    openCreate: () => setDraft(initial),
    openEdit: (id: number, fields: T) => setEdit({ id, fields }),
    update,
    closeForm,
  };
}
