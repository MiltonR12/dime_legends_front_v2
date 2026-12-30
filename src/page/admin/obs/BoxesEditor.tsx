import { useState } from "react"
import { GROUPS, mirrorBox, type Boxes, type GroupKey } from "@/broadcast/boxes"
import FilterTabs from "@/components/admin/FilterTabs"
import { Button } from "@/components/ui/button"
import DetectBoxes from "./DetectBoxes"

const GROUP_OPTIONS = GROUPS.map(({ key, label }) => ({ value: key, label }))

type Props = {
  src: string
  width: number
  height: number
  boxes: Boxes
  editing: boolean
  /** Reconoció tan pocos que los cuadros no deben calzar. */
  misfit?: boolean
  onEdit: (editing: boolean) => void
  onPlace: (boxes: Boxes) => void
}

/** La imagen del draft con sus cuadros, y los controles para acomodarlos. */
function BoxesEditor({ src, width, height, boxes, editing, misfit, onEdit, onPlace }: Props) {
  const [group, setGroup] = useState<GroupKey>("blue-ban")
  const twin = GROUPS.find(({ key }) => key === group)
  const other = GROUPS.find(({ kind, side }) => kind === twin?.kind && side !== twin?.side)
  const place = (next: Partial<Boxes>) => onPlace({ ...boxes, ...next })

  return (
    <div className="space-y-3">
      <DetectBoxes src={src} width={width} height={height} boxes={boxes} editing={editing} active={group} onActive={setGroup} onCommit={(key, box) => place({ [key]: box })} />
      {editing ? (
        <div className="space-y-3">
          {misfit && <p role="alert" className="text-sm text-admin-warning">Reconoció muy pocos: parece que los cuadros no calzan con esta pantalla.</p>}
          <p className="text-sm text-admin-muted">Arrastra cada zona hasta que sus 5 cuadros caigan justo sobre los personajes. Estírala desde las esquinas. Solo se hace una vez por cada tipo de pantalla.</p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
            <FilterTabs label="Zona" value={group} options={GROUP_OPTIONS} onChange={setGroup} />
            <label className="flex items-center gap-2 text-[13px] text-admin-muted">
              Separación
              <input
                type="range"
                min={0}
                max={1}
                step={0.02}
                value={boxes[group].gap}
                onChange={(event) => place({ [group]: { ...boxes[group], gap: Number(event.target.value) } })}
                className="w-32 accent-[rgb(var(--admin-accent))]"
              />
            </label>
            {other && <Button type="button" variant="outline" size="sm" onClick={() => place({ [other.key]: mirrorBox(boxes[group]) })}>Copiar a {other.label.toLowerCase()}</Button>}
            <Button type="button" size="sm" onClick={() => onEdit(false)}>Listo</Button>
          </div>
        </div>
      ) : (
        <Button type="button" variant="outline" size="sm" onClick={() => onEdit(true)}>Acomodar los cuadros</Button>
      )}
    </div>
  )
}

export default BoxesEditor
