"use client";

import { Send } from "lucide-react";
import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";

export function ContactForm() {
  const { showToast } = useToast();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    showToast({
      title: "Pratinjau formulir kontak",
      description:
        "Pengiriman pesan otomatis akan aktif di tahap backend. Untuk respons langsung, silakan hubungi WhatsApp kami.",
      variant: "success",
    });

    setName("");
    setPhone("");
    setMessage("");
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5 rounded-3xl border border-line bg-white p-7 sm:p-8"
    >
      <div>
        <h2 className="text-2xl font-semibold text-olive">Kirim Pesan</h2>
        <p className="mt-1 text-sm text-ink-muted">
          Tulis pertanyaan atau kebutuhan Anda di formulir berikut.
        </p>
      </div>

      <div className="space-y-4">
        <label className="block space-y-1.5 text-sm">
          <span className="font-medium text-ink">Nama Lengkap</span>
          <input
            type="text"
            required
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Masukkan nama Anda"
            className="h-11 w-full rounded-xl border border-line bg-cream/50 px-4 text-sm text-ink placeholder:text-ink-muted/70 focus:border-olive focus:bg-white focus:outline-none"
          />
        </label>

        <label className="block space-y-1.5 text-sm">
          <span className="font-medium text-ink">Nomor WhatsApp</span>
          <input
            type="tel"
            required
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            placeholder="Contoh: 0812 3456 7890"
            className="h-11 w-full rounded-xl border border-line bg-cream/50 px-4 text-sm text-ink placeholder:text-ink-muted/70 focus:border-olive focus:bg-white focus:outline-none"
          />
        </label>

        <label className="block space-y-1.5 text-sm">
          <span className="font-medium text-ink">Pesan</span>
          <textarea
            rows={4}
            required
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            placeholder="Tulis pertanyaan seputar produk, ketersediaan, atau kerja sama..."
            className="w-full rounded-xl border border-line bg-cream/50 px-4 py-3 text-sm text-ink placeholder:text-ink-muted/70 focus:border-olive focus:bg-white focus:outline-none"
          />
        </label>
      </div>

      <Button type="submit" variant="primary" size="lg" className="w-full sm:w-auto">
        <Send className="size-4" aria-hidden />
        Kirim Pesan
      </Button>
    </form>
  );
}
