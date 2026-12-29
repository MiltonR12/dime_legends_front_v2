import { useEffect, useRef, useState, type ClipboardEvent } from "react"
import { FieldArray, getIn, useFormikContext } from "formik"
import { Check, Plus, Trash2 } from "lucide-react"
import { usePlayerName } from "@/hooks/team"
import { isPlayerId, joinPlayerId, splitPlayerId } from "@/lib/mlbbId"
import { cn } from "@/lib/utils"

type Props = {
  name: string
  minPlayers?: number
  maxPlayers?: number
  disabled?: boolean
  /** Con el estilo del panel; sin él, con el de las páginas públicas. */
  panel?: boolean
}

const PANEL = {
  title: "text-sm font-medium leading-5 text-admin-text",
  help: "text-[13px] leading-5 text-admin-muted",
  count: "text-xs tabular-nums text-admin-muted",
  field:
    "h-10 min-w-0 rounded-md border border-admin-border-strong bg-admin-input px-3 text-base tabular-nums text-admin-text outline-none transition-colors duration-150 placeholder:text-admin-muted/80 focus-visible:border-admin-accent focus-visible:ring-2 focus-visible:ring-admin-accent/40 aria-[invalid=true]:border-admin-danger md:h-9 md:text-sm",
  error: "text-[13px] leading-5 text-admin-danger",
  found: "text-[13px] leading-5 text-admin-text",
  check: "text-admin-success",
  warn: "text-[13px] leading-5 text-admin-warning",
  remove: "h-10 w-10 rounded-md text-admin-muted hover:text-admin-danger focus-visible:ring-2 focus-visible:ring-admin-accent md:h-9 md:w-9",
  add: "h-9 rounded-md px-2 text-sm font-medium text-admin-text hover:bg-admin-row focus-visible:ring-2 focus-visible:ring-admin-accent",
}

const PUBLIC: typeof PANEL = {
  title: "titular text-4xl",
  help: "text-lg text-noche-100",
  count: "text-base tabular-nums text-noche-200",
  field:
    "h-12 min-w-0 border-2 border-noche-700 bg-noche-900 px-3 text-lg tabular-nums text-sal outline-none transition-colors duration-150 placeholder:text-noche-400 focus:border-aji-500 aria-[invalid=true]:border-aji-300",
  error: "text-base text-aji-300",
  found: "text-base text-sal",
  check: "text-maiz-500",
  warn: "text-base text-maiz-500",
  remove: "foco h-12 w-11 text-noche-200 hover:text-sal",
  add: "foco h-12 px-1 text-lg font-semibold text-maiz-500 hover:text-sal",
}

/** De quién es el ID, para confirmarlo. Es una ayuda: nunca impide inscribirse. */
function PlayerName({ player, style }: { player: string; style: typeof PANEL }) {
  const [settled, setSettled] = useState(player)
  useEffect(() => {
    // Se espera a que termine de escribir: "123456789 (123)" ya parece un ID completo.
    const timer = window.setTimeout(() => setSettled(player), 700)
    return () => window.clearTimeout(timer)
  }, [player])
  const ready = settled === player && isPlayerId(player)
  const { data, isFetching } = usePlayerName(player, ready)

  return (
    <div role="status">
      {!ready ? null : data?.status === "found" ? (
        <p className={cn("mt-1 flex items-center gap-1.5", style.found)}>
          <Check aria-hidden className={cn("h-4 w-4 shrink-0", style.check)} />
          <span className="min-w-0 truncate font-semibold">{data.name}</span>
        </p>
      ) : data?.status === "missing" ? (
        <p className={cn("mt-1", style.warn)}>No encontramos a este jugador. Revisa el ID y el servidor.</p>
      ) : isFetching ? (
        <p className={cn("mt-1", style.help)}>Buscando su nombre...</p>
      ) : null}
    </div>
  )
}

/** ID y servidor de cada jugador de Mobile Legends. Pegar "123456789 (1234)" llena los dos campos. */
function PlayerIdsInput({ name, minPlayers = 1, maxPlayers = 10, disabled, panel }: Props) {
  const { values, errors, touched, submitCount, setFieldValue, setFieldTouched } = useFormikContext()
  const box = useRef<HTMLFieldSetElement>(null)
  const rows = (getIn(values, name) ?? []) as string[]
  const style = panel ? PANEL : PUBLIC
  const canAdd = !disabled && rows.length < maxPlayers

  const paste = (event: ClipboardEvent, index: number) => {
    const text = event.clipboardData.getData("text").trim()
    if (!isPlayerId(text)) return
    event.preventDefault()
    const { id, server } = splitPlayerId(text)
    setFieldValue(`${name}.${index}`, joinPlayerId(id, server))
  }

  return (
    <fieldset ref={box} disabled={disabled} className="min-w-0">
      <legend className={cn("flex w-full items-baseline justify-between gap-3", style.title)}>
        ID de los jugadores
        <span className={cn("font-sans font-normal normal-case", style.count)}>
          {rows.length} de {maxPlayers}
        </span>
      </legend>
      <p className={cn("mb-3 mt-1", style.help)}>
        Cada jugador lo ve en Mobile Legends: toca su foto de perfil y copia los números, por ejemplo 123456789 (1234). En el torneo se verá su nombre del juego; el ID no se publica.
      </p>
      <FieldArray name={name}>
        {({ push, remove }) => (
          <div className={panel ? "space-y-2" : "space-y-3"}>
            {rows.map((row, index) => {
              const path = `${name}.${index}`
              const { id, server } = splitPlayerId(row)
              const error = getIn(errors, path)
              const shown = typeof error === "string" && (submitCount > 0 || !!getIn(touched, path)) ? error : undefined
              const field = {
                type: "text",
                inputMode: "numeric" as const,
                autoComplete: "off",
                "aria-invalid": !!shown,
                "aria-describedby": shown ? `${path}-error` : undefined,
                onPaste: (event: ClipboardEvent) => paste(event, index),
              }
              return (
                <div key={index}>
                  <div className="flex items-center gap-2">
                    <input
                      {...field}
                      aria-label={`ID del jugador ${index + 1}`}
                      placeholder={`ID jugador ${index + 1}`}
                      maxLength={12}
                      value={id}
                      onChange={(event) => setFieldValue(path, joinPlayerId(event.target.value.replace(/\D/g, ""), server))}
                      className={cn("flex-1", style.field)}
                    />
                    <input
                      {...field}
                      aria-label={`Servidor del jugador ${index + 1}`}
                      placeholder="Servidor"
                      maxLength={6}
                      value={server}
                      onChange={(event) => setFieldValue(path, joinPlayerId(id, event.target.value.replace(/\D/g, "")))}
                      onBlur={() => setFieldTouched(path, true)}
                      className={cn("w-28 shrink-0", style.field)}
                    />
                    {!disabled && rows.length > minPlayers && (
                      <button type="button" aria-label={`Quitar jugador ${index + 1}`} onClick={() => remove(index)} className={cn("grid shrink-0 place-items-center outline-none", style.remove)}>
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                  {!shown && <PlayerName player={row} style={style} />}
                  {shown && (
                    <p id={`${path}-error`} role="alert" className={cn("mt-1", style.error)}>
                      {shown}
                    </p>
                  )}
                </div>
              )
            })}
            {canAdd && (
              <button
                type="button"
                onClick={() => {
                  push("")
                  requestAnimationFrame(() => box.current?.querySelectorAll<HTMLInputElement>('input[aria-label^="ID"]')[rows.length]?.focus())
                }}
                className={cn("inline-flex items-center gap-1.5 outline-none", style.add)}
              >
                <Plus className="h-4 w-4" /> Añadir jugador
              </button>
            )}
          </div>
        )}
      </FieldArray>
    </fieldset>
  )
}

export default PlayerIdsInput
