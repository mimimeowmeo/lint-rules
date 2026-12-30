import { useEffect, useState } from "react";

export function Effects({ load, id }: { load: (id: string) => void; id: string }) {
  useEffect(() => {
    load(id);
  }, []); // ✗ react-hooks/exhaustive-deps
  useEffect(() => {
    load(id);
  }, [load, id]);
  if (id) useState(0); // ✗ react-hooks/rules-of-hooks
  return null;
}

export function Html({ name }: { name: string }) {
  document.body.innerHTML = name; // ✗ lint-rules/raw-html ✗ react-hooks/immutability
  document.body.insertAdjacentHTML("beforeend", name); // ✗ lint-rules/raw-html
  return (
    <>
      <p dangerouslySetInnerHTML={{ __html: name }} /> {/* ✗ lint-rules/raw-html */}
      <p>{name}</p>
    </>
  );
}

export function Send({ send }: { send: () => void }) {
  return (
    <>
      <button
        onClick={async () => {
          await Promise.resolve();
          send();
        }}
      />
      <input
        onKeyDown={(e) => {
          if (e.key === "Enter") send(); // ✗ lint-rules/enter-while-typing
        }}
      />
      <input
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.nativeEvent.isComposing) send(); // ✗ lint-rules/enter-while-typing
        }}
      />
      <input
        onKeyDown={(e) => {
          switch (e.key) {
            case "Enter": // ✗ lint-rules/enter-while-typing
              send();
          }
        }}
      />
      <input
        onKeyDown={(e) => {
          if (e.nativeEvent.isComposing || e.keyCode === 229) return;
          if (e.key === "Enter") send();
        }}
      />
      <input
        onKeyDown={(e) => {
          if (e.key === "Escape") send();
        }}
      />
    </>
  );
}

const env = process.env;
export const secrets = [
  env.VITE_OLLAMA_API_KEY, // ✗ lint-rules/web-secret
  env.NEXT_PUBLIC_JWT_SECRET, // ✗ lint-rules/web-secret
  env["EXPO_PUBLIC_DB_PASSWORD"], // ✗ lint-rules/web-secret
  env.OLLAMA_API_KEY,
  env.VITE_API_URL,
];
