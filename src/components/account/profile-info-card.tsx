"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Pencil, Check, X } from "lucide-react";
import type { BiologicalSex, BloodType, UserRole } from "@prisma/client";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { updateProfileAction } from "@/server/actions/profile.actions";
import {
  BLOOD_TYPE_LABELS,
  DONOR_BLOOD_TYPES,
  formatBloodType,
} from "@/domain/blood-compatibility";
import { BRAZILIAN_STATES } from "@/lib/formatters";

interface ProfileInfoCardProps {
  user: {
    name: string;
    role: UserRole;
    bloodType: BloodType | null;
    age: number | null;
    sex: BiologicalSex | null;
    addressCity: string | null;
    addressState: string | null;
    conditions: string | null;
  };
}

const SEX_LABELS: Record<BiologicalSex, string> = {
  MALE: "Masculino (intervalo de 60 dias)",
  FEMALE: "Feminino (intervalo de 90 dias)",
  OTHER: "Prefiro não informar",
};

export function ProfileInfoCard({ user }: ProfileInfoCardProps) {
  const router = useRouter();
  const [isEditing, setIsEditing] = React.useState(false);
  const [name, setName] = React.useState(user.name);
  const [bloodType, setBloodType] = React.useState<string>(user.bloodType ?? "");
  const [age, setAge] = React.useState<string>(user.age ? String(user.age) : "");
  const [sex, setSex] = React.useState<string>(user.sex ?? "");
  const [addressCity, setAddressCity] = React.useState(user.addressCity ?? "");
  const [addressState, setAddressState] = React.useState(user.addressState ?? "");
  const [conditions, setConditions] = React.useState(user.conditions ?? "");
  const [feedback, setFeedback] = React.useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [isPending, setIsPending] = React.useState(false);

  async function handleSave(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFeedback(null);
    setIsPending(true);

    try {
      const result = await updateProfileAction({
        name,
        bloodType: bloodType ? (bloodType as Exclude<BloodType, "ALL">) : null,
        age: age ? Number(age) : null,
        sex: sex ? (sex as BiologicalSex) : null,
        addressCity: addressCity || null,
        addressState: addressState || null,
        conditions: conditions || null,
      });

      if (!result.success) {
        setFeedback({
          type: "error",
          text: result.message ?? "Não foi possível salvar.",
        });
        return;
      }

      setFeedback({ type: "success", text: "Perfil atualizado com sucesso!" });
      setIsEditing(false);
      router.refresh();
    } catch {
      setFeedback({ type: "error", text: "Erro inesperado ao salvar perfil." });
    } finally {
      setIsPending(false);
    }
  }

  function handleCancel() {
    setName(user.name);
    setBloodType(user.bloodType ?? "");
    setAge(user.age ? String(user.age) : "");
    setSex(user.sex ?? "");
    setAddressCity(user.addressCity ?? "");
    setAddressState(user.addressState ?? "");
    setConditions(user.conditions ?? "");
    setFeedback(null);
    setIsEditing(false);
  }

  return (
    <Card className="col-span-full">
      <CardHeader>
        <CardTitle>
          {user.role === "HOSPITAL" ? "Dados da Instituição" : "Suas Informações"}
        </CardTitle>
        {!isEditing && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              setFeedback(null);
              setIsEditing(true);
            }}
          >
            <Pencil className="h-3.5 w-3.5" />
            Editar
          </Button>
        )}
      </CardHeader>

      {feedback && (
        <div
          className={`mb-4 rounded-xl px-4 py-3 text-sm font-medium ${
            feedback.type === "success"
              ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200"
              : "bg-red-50 text-red-700 ring-1 ring-red-200"
          }`}
        >
          {feedback.text}
        </div>
      )}

      {!isEditing ? (
        <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-xl bg-neutral-50 p-3.5">
            <dt className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
              Nome
            </dt>
            <dd className="mt-1 text-sm font-semibold text-neutral-900">
              {user.name}
            </dd>
          </div>

          <div className="rounded-xl bg-neutral-50 p-3.5">
            <dt className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
              Cidade / UF
            </dt>
            <dd className="mt-1 text-sm font-semibold text-neutral-900">
              {[user.addressCity, user.addressState].filter(Boolean).join(" - ") || "--"}
            </dd>
          </div>

          {user.role === "DOADOR" && (
            <>
              <div className="rounded-xl bg-neutral-50 p-3.5">
                <dt className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
                  Tipo Sanguíneo
                </dt>
                <dd className="mt-1 text-sm font-bold text-brand">
                  {formatBloodType(user.bloodType)}
                </dd>
              </div>

              <div className="rounded-xl bg-neutral-50 p-3.5">
                <dt className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
                  Idade
                </dt>
                <dd className="mt-1 text-sm font-semibold text-neutral-900">
                  {user.age ? `${user.age} anos` : "--"}
                </dd>
              </div>

              <div className="rounded-xl bg-neutral-50 p-3.5">
                <dt className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
                  Regra de Intervalo
                </dt>
                <dd className="mt-1 text-sm font-semibold text-neutral-900">
                  {user.sex ? SEX_LABELS[user.sex] : "Padrão (60 dias)"}
                </dd>
              </div>

              <div className="rounded-xl bg-neutral-50 p-3.5">
                <dt className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
                  Observações Médicas
                </dt>
                <dd className="mt-1 text-sm font-semibold text-neutral-900">
                  {user.conditions || "Nenhuma"}
                </dd>
              </div>
            </>
          )}
        </dl>
      ) : (
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Nome"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />

            <div className="grid grid-cols-3 gap-3">
              <div className="col-span-2">
                <Input
                  label="Cidade"
                  placeholder="Ex: Campinas"
                  value={addressCity}
                  onChange={(e) => setAddressCity(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-sm font-semibold text-neutral-700">
                  UF
                </label>
                <select
                  value={addressState}
                  onChange={(e) => setAddressState(e.target.value)}
                  className="h-12 w-full rounded-xl border border-accent/60 bg-white px-2.5 text-sm text-neutral-900 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
                >
                  <option value="">--</option>
                  {BRAZILIAN_STATES.map((uf) => (
                    <option key={uf} value={uf}>
                      {uf}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {user.role === "DOADOR" && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="space-y-1.5">
                <label className="block text-sm font-semibold text-neutral-700">
                  Tipo Sanguíneo
                </label>
                <select
                  value={bloodType}
                  onChange={(e) => setBloodType(e.target.value)}
                  className="h-12 w-full rounded-xl border border-accent/60 bg-white px-3 text-sm text-neutral-900 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
                >
                  <option value="">Selecione</option>
                  {DONOR_BLOOD_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {BLOOD_TYPE_LABELS[type]}
                    </option>
                  ))}
                </select>
              </div>

              <Input
                label="Idade"
                type="number"
                min={16}
                max={99}
                placeholder="Ex: 24"
                value={age}
                onChange={(e) => setAge(e.target.value)}
              />

              <div className="space-y-1.5">
                <label className="block text-sm font-semibold text-neutral-700">
                  Sexo Biológico
                </label>
                <select
                  value={sex}
                  onChange={(e) => setSex(e.target.value)}
                  className="h-12 w-full rounded-xl border border-accent/60 bg-white px-3 text-sm text-neutral-900 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
                >
                  <option value="">Não informado</option>
                  <option value="MALE">Masculino (60 dias)</option>
                  <option value="FEMALE">Feminino (90 dias)</option>
                  <option value="OTHER">Outro</option>
                </select>
              </div>
            </div>
          )}

          {user.role === "DOADOR" && (
            <Input
              label="Condições médicas ou observações (opcional)"
              placeholder="Ex: Nenhuma restrição"
              value={conditions}
              onChange={(e) => setConditions(e.target.value)}
            />
          )}

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={handleCancel}>
              <X className="h-4 w-4" />
              Cancelar
            </Button>
            <Button type="submit" isLoading={isPending}>
              <Check className="h-4 w-4" />
              Salvar Alterações
            </Button>
          </div>
        </form>
      )}
    </Card>
  );
}
