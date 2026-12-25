import { useState } from "react"
import { Palette, Plus } from "lucide-react"
import type { DesignStatus, TDesign } from "@/app/api/design/designApi"
import { baseLook } from "@/broadcast/looks"
import type { ScreenId } from "@/broadcast/types"
import EmptyState from "@/components/admin/EmptyState"
import PageHeader from "@/components/admin/PageHeader"
import PageLoading from "@/components/admin/PageLoading"
import StatusBadge from "@/components/admin/StatusBadge"
import DesignDialog, { type DesignDraft } from "@/components/broadcast/DesignDialog"
import { BASE_CHOICES, choiceOf, DesignGrid, ScreenTabs } from "@/components/broadcast/DesignGallery"
import ModalDelete from "@/components/modals/ModalDelete"
import { Button } from "@/components/ui/button"
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { useAuth } from "@/hooks/auth"
import { useDesignActions, useDesigns, usePendingDesigns } from "@/hooks/broadcast"
import { isSuperAdmin } from "@/lib/roles"
import type { Tone } from "@/lib/status"

const STATUS: Record<DesignStatus, { label: string; tone: Tone }> = {
  private: { label: "Solo tú", tone: "secondary" },
  pending: { label: "En revisión", tone: "warning" },
  approved: { label: "En la galería", tone: "success" },
  rejected: { label: "Rechazado", tone: "destructive" },
}

const NONE: TDesign[] = []

function DesignsPage() {
  const { user } = useAuth()
  const superAdmin = isSuperAdmin(user)
  const { data: designs = NONE, isLoading } = useDesigns()
  const { data: pending = NONE } = usePendingDesigns(superAdmin)
  const { publish, withdraw, remove, review } = useDesignActions()
  const [screen, setScreen] = useState<ScreenId>("presentacion")
  const [draft, setDraft] = useState<DesignDraft | null>(null)
  const [deleting, setDeleting] = useState<TDesign | null>(null)
  const [rejecting, setRejecting] = useState<TDesign | null>(null)
  const [reason, setReason] = useState("")

  if (isLoading) return <PageLoading />

  const mine = designs.filter((design) => design.mine)
  const shared = designs.filter((design) => design.status === "approved")
  const busy = publish.isPending || withdraw.isPending || review.isPending
  const create = () => setDraft({ name: "", look: baseLook("altiplano") })

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <PageHeader
        title="Diseños de transmisión"
        description="Para las pantallas de OBS en torneos de Mobile Legends. Se eligen dentro de cada torneo, en Transmisión."
        actions={<Button type="button" onClick={create}><Plus /> Crear diseño</Button>}
      />
      <Tabs defaultValue="galeria">
        <TabsList>
          <TabsTrigger value="galeria">Galería</TabsTrigger>
          <TabsTrigger value="mios">Mis diseños{mine.length > 0 && ` (${mine.length})`}</TabsTrigger>
          {superAdmin && <TabsTrigger value="revisar">Por revisar{pending.length > 0 && ` (${pending.length})`}</TabsTrigger>}
        </TabsList>
        <div className="mt-3"><ScreenTabs value={screen} onChange={setScreen} /></div>

        <TabsContent value="galeria" className="mt-3">
          <DesignGrid
            choices={[...BASE_CHOICES, ...shared.map(choiceOf)]}
            screen={screen}
            actions={(choice) => (
              <>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => setDraft({ name: `${choice.name} propio`.slice(0, 40), look: choice.look })}
                >
                  Crear a partir de este
                </Button>
                {choice.design && choice.design.uses > 0 && (
                  <span className="text-[13px] text-admin-muted">{choice.design.uses === 1 ? "Usado 1 vez" : `Usado ${choice.design.uses} veces`}</span>
                )}
                {superAdmin && choice.design && (
                  <Button type="button" size="sm" variant="ghost" onClick={() => setDeleting(choice.design ?? null)}>Eliminar</Button>
                )}
              </>
            )}
          />
        </TabsContent>

        <TabsContent value="mios" className="mt-3">
          {mine.length === 0 ? (
            <EmptyState
              icon={Palette}
              title="Todavía no tienes diseños"
              text="Parte de un estilo, cambia sus colores y su fondo, y guárdalo."
              action={<Button type="button" variant="outline" onClick={create}>Crear diseño</Button>}
            />
          ) : (
            <DesignGrid
              choices={mine.map(choiceOf)}
              screen={screen}
              actions={({ design }) =>
                design && (
                  <>
                    <div className="w-full space-y-1.5">
                      <StatusBadge status={STATUS[design.status]} />
                      {design.reason && <p className="break-words text-[13px] leading-5 text-admin-muted">Motivo: {design.reason}</p>}
                    </div>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => setDraft({ id: design._id, name: design.name, look: design.look, listed: design.status === "approved" || design.status === "pending" })}
                    >
                      Editar
                    </Button>
                    {design.status === "private" || design.status === "rejected" ? (
                      <Button type="button" size="sm" variant="outline" disabled={busy} onClick={() => publish.mutate(design._id)}>Enviar a la galería</Button>
                    ) : (
                      <Button type="button" size="sm" variant="outline" disabled={busy} onClick={() => withdraw.mutate(design._id)}>
                        {design.status === "pending" ? "Cancelar envío" : "Quitar de la galería"}
                      </Button>
                    )}
                    <Button type="button" size="sm" variant="ghost" onClick={() => setDeleting(design)}>Eliminar</Button>
                  </>
                )
              }
            />
          )}
        </TabsContent>

        {superAdmin && (
          <TabsContent value="revisar" className="mt-3">
            {pending.length === 0 ? (
              <EmptyState icon={Palette} title="No hay diseños por revisar" />
            ) : (
              <DesignGrid
                choices={pending.map(choiceOf)}
                screen={screen}
                actions={({ design }) =>
                  design && (
                    <>
                      <Button type="button" size="sm" disabled={busy} onClick={() => review.mutate({ id: design._id, approve: true, updatedAt: design.updatedAt })}>Aprobar</Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        disabled={busy}
                        onClick={() => {
                          setReason("")
                          setRejecting(design)
                        }}
                      >
                        Rechazar
                      </Button>
                    </>
                  )
                }
              />
            )}
          </TabsContent>
        )}
      </Tabs>

      <DesignDialog draft={draft} onClose={() => setDraft(null)} />
      <ModalDelete
        isOpen={deleting !== null}
        pending={remove.isPending}
        title={`¿Eliminar ${deleting?.name ?? "este diseño"}?`}
        description="Los torneos que ya lo usan no cambian."
        confirmLabel="Eliminar diseño"
        onClose={() => setDeleting(null)}
        onSuccess={() => deleting && remove.mutate(deleting._id, { onSettled: () => setDeleting(null) })}
      />
      <Dialog open={rejecting !== null} onOpenChange={(open) => !open && !review.isPending && setRejecting(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Rechazar {rejecting?.name}</DialogTitle>
            <DialogDescription>Quien lo hizo verá el motivo y podrá corregirlo.</DialogDescription>
          </DialogHeader>
          <DialogBody className="space-y-1.5">
            <Label htmlFor="motivo">Qué debe cambiar</Label>
            <Textarea id="motivo" value={reason} maxLength={200} onChange={(event) => setReason(event.target.value)} />
          </DialogBody>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setRejecting(null)}>Cancelar</Button>
            <Button
              type="button"
              variant="destructive"
              disabled={reason.trim().length < 3 || review.isPending}
              onClick={() =>
                rejecting &&
                review.mutate(
                  { id: rejecting._id, approve: false, reason: reason.trim(), updatedAt: rejecting.updatedAt },
                  { onSettled: () => setRejecting(null) },
                )
              }
            >
              Rechazar diseño
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default DesignsPage
