"use client";

import * as React from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Camera, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { updateProfileAvatarAction } from "@/server/actions/profile.actions";

interface AvatarUploaderProps {
  name: string;
  imageUrl?: string | null;
}

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export function AvatarUploader({ name, imageUrl }: AvatarUploaderProps) {
  const router = useRouter();
  const [previewUrl, setPreviewUrl] = React.useState<string | null>(
    imageUrl ?? null,
  );
  const [isUploading, setIsUploading] = React.useState(false);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const initials = name
    .split(" ")
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Selecione um arquivo de imagem (PNG, JPG ou WebP).");
      return;
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      toast.error("A imagem deve ter no máximo 5 MB.");
      return;
    }

    const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
    const uploadPreset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;

    if (!cloudName || !uploadPreset) {
      toast.error(
        "Configure NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME e NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET no .env para enviar fotos.",
      );
      return;
    }

    setIsUploading(true);
    const toastId = toast.loading("Enviando foto para o Cloudinary...");

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("upload_preset", uploadPreset);

      const response = await fetch(
        `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
        {
          method: "POST",
          body: formData,
        },
      );

      if (!response.ok) {
        throw new Error("Falha no upload para o Cloudinary.");
      }

      const data = (await response.json()) as { secure_url?: string };
      if (!data.secure_url) {
        throw new Error("URL segura não retornada pelo Cloudinary.");
      }

      const result = await updateProfileAvatarAction(data.secure_url);
      if (!result.success) {
        toast.error(result.message ?? "Erro ao salvar foto.", { id: toastId });
        return;
      }

      setPreviewUrl(data.secure_url);
      toast.success("Foto de perfil atualizada!", { id: toastId });
      router.refresh();
    } catch {
      toast.error("Não foi possível enviar a foto. Verifique seu preset no Cloudinary.", {
        id: toastId,
      });
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  return (
    <div className="relative shrink-0">
      <div className="relative flex h-20 w-20 items-center justify-center overflow-hidden rounded-full bg-brand text-2xl font-bold text-white shadow-md ring-4 ring-white dark:ring-neutral-900">
        {previewUrl ? (
          <Image
            src={previewUrl}
            alt={name}
            fill
            sizes="80px"
            className="object-cover"
          />
        ) : (
          <span>{initials || "EV"}</span>
        )}
      </div>

      <button
        type="button"
        disabled={isUploading}
        onClick={() => fileInputRef.current?.click()}
        aria-label="Alterar foto de perfil"
        title="Alterar foto de perfil"
        className="absolute -right-1 -bottom-1 flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-neutral-900 text-white shadow-sm transition-transform hover:scale-105 hover:bg-brand disabled:opacity-60 dark:border-neutral-900 cursor-pointer"
      >
        {isUploading ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
        ) : (
          <Camera className="h-3.5 w-3.5" />
        )}
      </button>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />
    </div>
  );
}
