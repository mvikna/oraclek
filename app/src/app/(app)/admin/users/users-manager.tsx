"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Label, Select } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  changeRoleAction,
  createUserAction,
  deleteUserAction,
  resetPasswordAction,
  type UserActionState,
} from "./actions";

type UserRow = {
  id: number;
  username: string;
  role: "administrateur" | "oracle";
  createdAt: string;
};

function Feedback({ state }: { state: UserActionState }) {
  if (state.error) {
    return (
      <p className="rounded-lg border border-[#f3c6c6] bg-[#fdecec] px-3 py-2 text-xs text-[#991b1b]">
        {state.error}
      </p>
    );
  }
  if (state.success) {
    return (
      <p className="rounded-lg border border-[#bbf7d0] bg-[#f0fdf4] px-3 py-2 text-xs text-[#166534]">
        {state.success}
      </p>
    );
  }
  return null;
}

function RoleForm({ user, isSelf }: { user: UserRow; isSelf: boolean }) {
  const [state, formAction, pending] = useActionState<UserActionState, FormData>(changeRoleAction, {});
  return (
    <form action={formAction} className="flex flex-wrap items-end gap-2">
      <input type="hidden" name="userId" value={user.id} />
      <div className="space-y-1">
        <Label htmlFor={`role-${user.id}`} className="text-xs">
          Rôle
        </Label>
        <Select id={`role-${user.id}`} name="role" defaultValue={user.role} disabled={isSelf} className="h-9 w-40">
          <option value="oracle">Oracle</option>
          <option value="administrateur">Administrateur</option>
        </Select>
      </div>
      <Button
        type="submit"
        variant="secondary"
        className="px-3 py-1.5 text-xs"
        disabled={pending || isSelf}
      >
        {pending ? "…" : "Appliquer"}
      </Button>
      <Feedback state={state} />
    </form>
  );
}

function PasswordForm({ user }: { user: UserRow }) {
  const [state, formAction, pending] = useActionState<UserActionState, FormData>(resetPasswordAction, {});
  return (
    <form action={formAction} className="space-y-2">
      <input type="hidden" name="userId" value={user.id} />
      <div className="grid gap-2 sm:grid-cols-2">
        <div className="space-y-1">
          <Label htmlFor={`password-${user.id}`} className="text-xs">
            Nouveau mot de passe
          </Label>
          <Input
            id={`password-${user.id}`}
            name="password"
            type="password"
            autoComplete="new-password"
            required
            minLength={12}
            placeholder="12 caractères minimum"
          />
        </div>
        <div className="space-y-1">
          <Label htmlFor={`confirm-${user.id}`} className="text-xs">
            Confirmation
          </Label>
          <Input
            id={`confirm-${user.id}`}
            name="confirm"
            type="password"
            autoComplete="new-password"
            required
            minLength={12}
          />
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="submit"
          variant="secondary"
          className="px-3 py-1.5 text-xs"
          disabled={pending}
        >
          {pending ? "…" : "Réinitialiser le mot de passe"}
        </Button>
        <Feedback state={state} />
      </div>
    </form>
  );
}

function DeleteForm({ user }: { user: UserRow }) {
  const [state, formAction, pending] = useActionState<UserActionState, FormData>(deleteUserAction, {});
  return (
    <form
      action={formAction}
      onSubmit={(event) => {
        if (!window.confirm(`Supprimer définitivement le compte « ${user.username} » ?`)) {
          event.preventDefault();
        }
      }}
      className="space-y-2"
    >
      <input type="hidden" name="userId" value={user.id} />
      <Button
        type="submit"
        variant="danger"
        className="px-3 py-1.5 text-xs"
        disabled={pending}
      >
        {pending ? "…" : "Supprimer le compte"}
      </Button>
      <Feedback state={state} />
    </form>
  );
}

export function UsersManager({
  users,
  currentUserId,
}: {
  users: UserRow[];
  currentUserId: number;
}) {
  const [createState, formAction, pending] = useActionState<UserActionState, FormData>(createUserAction, {});
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Créer un compte</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={formAction} className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="new-username">Identifiant</Label>
                <Input id="new-username" name="username" required minLength={3} autoComplete="off" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="new-role">Type de compte</Label>
                <Select id="new-role" name="role" defaultValue="oracle">
                  <option value="oracle">Oracle</option>
                  <option value="administrateur">Administrateur</option>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="new-password">Mot de passe</Label>
                <Input
                  id="new-password"
                  name="password"
                  type="password"
                  autoComplete="new-password"
                  required
                  minLength={12}
                  placeholder="12 caractères minimum"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="new-confirm">Confirmation</Label>
                <Input
                  id="new-confirm"
                  name="confirm"
                  type="password"
                  autoComplete="new-password"
                  required
                  minLength={12}
                />
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Button type="submit" disabled={pending}>
                {pending ? "Création…" : "Créer le compte"}
              </Button>
              <Feedback state={createState} />
            </div>
            <p className="text-xs text-[#6b7280]">
              Un compte Oracle accède à la pratique, aux clients et aux dossiers. Un compte
              Administrateur accède en plus à l&apos;administration, aux référentiels, à la sauvegarde et
              à cette page de gestion des comptes.
            </p>
          </form>
        </CardContent>
      </Card>

      <div className="space-y-4">
        {users.map((user) => {
          const isSelf = user.id === currentUserId;
          return (
            <Card key={user.id}>
              <CardContent className="space-y-4 py-5">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-serif text-lg font-semibold text-[#1e1b4b]">{user.username}</h2>
                  <Badge variant={user.role === "administrateur" ? "info" : "gold"}>
                    {user.role === "administrateur" ? "Administrateur" : "Oracle"}
                  </Badge>
                  {isSelf ? <Badge variant="success">Vous-même</Badge> : null}
                  <span className="text-xs text-[#6b7280]">
                    Créé le{" "}
                    {new Date(user.createdAt).toLocaleDateString("fr-FR", {
                      timeZone: "Africa/Abidjan",
                    })}
                  </span>
                </div>
                <RoleForm user={user} isSelf={isSelf} />
                <PasswordForm user={user} />
                {!isSelf ? <DeleteForm user={user} /> : null}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
