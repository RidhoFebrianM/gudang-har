"use client";

import { useActionState, useState } from "react";
import { masuk, type StateMasuk } from "./actions";

export function FormMasuk() {
  const [state, action, pending] = useActionState<StateMasuk, FormData>(masuk, {});
  const [lihat, setLihat] = useState(false);
  // Dikendalikan supaya NIP tidak ikut terhapus saat React mereset form setelah gagal masuk.
  const [nip, setNip] = useState("");

  return (
    <form action={action} className="flex flex-col gap-4 rounded-panel border border-line bg-panel p-4">
      <div className="flex flex-col gap-1.5">
        <label htmlFor="nip" className="text-[14px] font-semibold">NIP / username</label>
        <input
          id="nip"
          name="nip"
          value={nip}
          onChange={(e) => setNip(e.target.value)}
          autoComplete="username"
          autoCapitalize="none"
          required
          className="h-[52px] rounded-panel border border-input-border px-3.5 text-[16px]"
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="password" className="text-[14px] font-semibold">Password</label>
        <div className="flex h-[52px] rounded-panel border border-input-border focus-within:outline-2 focus-within:outline-ink">
          <input
            id="password"
            name="password"
            type={lihat ? "text" : "password"}
            autoComplete="current-password"
            required
            className="min-w-0 flex-1 rounded-l-panel px-3.5 text-[16px] outline-none"
          />
          <button
            type="button"
            onClick={() => setLihat(!lihat)}
            aria-pressed={lihat}
            className="min-w-[96px] border-l border-input-border px-3 text-[14px] font-semibold text-brand"
          >
            {lihat ? "Sembunyikan" : "Lihat"}
          </button>
        </div>
      </div>
      {state.error && (
        <p role="alert" className="rounded-panel border border-error-border bg-error-bg px-3 py-2.5 text-[13.5px] font-medium text-error-text">
          {state.error}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="h-14 rounded-panel bg-brand text-[17px] font-bold text-white hover:bg-brand-hover disabled:opacity-70"
      >
        {pending ? "Memproses…" : "Masuk"}
      </button>
    </form>
  );
}
